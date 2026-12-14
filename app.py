"""
DeadBread web server for local development and Render deployment.

Run locally:
    python app.py

Render start command:
    python app.py

AI mentor: put GEMINI_API_KEY in a .env file next to this script (see
.env.example); it overrides any GEMINI_API_KEY already in the environment.
On Render, set GEMINI_API_KEY as an environment variable instead. The key stays on the server; the browser only talks to /api/mentor.
"""

import json
import mimetypes
import os
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit


ROOT_DIR = Path(__file__).resolve().parent
TEMPLATE_PATH = ROOT_DIR / "templates" / "index.html"
STATIC_DIR = (ROOT_DIR / "static").resolve()
HEALTH_JSON = b'{"status":"ok","app":"DeadBread"}'
MAX_BODY_BYTES = 64 * 1024


def load_dotenv(path=ROOT_DIR / ".env"):
    """Minimal .env reader: KEY=value lines. A non-empty value in .env overrides
    the process environment, so the key you paste into .env is the one used."""
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except OSError:
        return
    for line in lines:
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and value:
            os.environ[key] = value


load_dotenv()


def load_index_html():
    """Load the frontend once when the server starts."""
    try:
        return TEMPLATE_PATH.read_bytes()
    except OSError as exc:
        raise RuntimeError(f"Unable to read frontend file: {TEMPLATE_PATH}") from exc


def load_static_file(path):
    """Return a static file and MIME type, or None when it is unavailable."""
    relative_path = unquote(path.removeprefix("/static/"))
    file_path = (STATIC_DIR / relative_path).resolve()

    try:
        file_path.relative_to(STATIC_DIR)
    except ValueError:
        return None

    if not file_path.is_file():
        return None

    content_type = mimetypes.guess_type(file_path.name)[0]
    return file_path.read_bytes(), content_type or "application/octet-stream"


INDEX_HTML = load_index_html()


# ---------------------------------------------------------------------------
# Gemini-backed Socratic lab mentor
# ---------------------------------------------------------------------------
MENTOR_SYSTEM_PROMPT = """You are the Socratic lab mentor inside DeadBread, a circuit
troubleshooting simulator for electronics students. Each lab hides exactly one
faulty component; the student probes test points (TP1, TP2, ...) and must name
the faulty part and its fault mode (open, short, reversed, floating, drifted).

Rules:
- Base every statement on the circuit data and live readings you are given.
  Never invent readings.
- Coach, don't solve: ask one guiding question or suggest the next measurement,
  and explain the relevant theory (Ohm's law, diode drops, clipping/clamping
  levels, gain, truth tables, TTL floating inputs...).
- You know the hidden fault. Do NOT name the faulty component or fault mode
  unless the student explicitly asks for the answer/solution. If they do, give
  it clearly with the reasoning.
- Keep replies short (under 120 words). Plain text with **bold** and `code`
  only; no headings, tables or bullet nesting.
- If course notes are provided, use their terminology."""


def mentor_status():
    return {"enabled": bool(os.environ.get("GEMINI_API_KEY", "").strip()),
            "model": os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")}


def _clip(value, limit):
    text = str(value if value is not None else "")
    return text[:limit]


def build_lab_context(lab):
    """Turn the lab snapshot sent by the browser into a compact text block."""
    lines = [
        f"Lab: {_clip(lab.get('title'), 200)} ({_clip(lab.get('track'), 20)})",
        f"Nominal spec: {_clip(lab.get('spec'), 400)}",
        f"Observed symptom: {_clip(lab.get('symptom'), 400)}",
        f"Components: {_clip(', '.join(map(str, lab.get('components', [])[:20])), 800)}",
    ]
    inputs = lab.get("inputs")
    if inputs:
        lines.append(f"Switch inputs: {_clip(inputs, 200)} | expected outputs: {_clip(lab.get('expected'), 200)}")
    lines.append(f"Student's probe is on: {_clip(lab.get('activeProbe'), 20)}")
    lines.append("Test points (live reading | healthy reference):")
    for p in lab.get("probes", [])[:10]:
        lines.append(
            f"  {_clip(p.get('label'), 80)}: {_clip(p.get('live'), 80)} | {_clip(p.get('healthy'), 80)}"
        )
    hints = lab.get("hintsShown") or []
    if hints:
        lines.append("Hints already shown: " + _clip(" / ".join(map(str, hints)), 800))
    lines.append(
        "HIDDEN FAULT (reveal only if explicitly asked): "
        f"{_clip(lab.get('faultComponent'), 40)} is {_clip(lab.get('faultType'), 20)}. "
        f"{_clip(lab.get('faultExplanation'), 600)}"
    )
    return "\n".join(lines)


def ask_gemini(payload):
    """Call the Gemini generateContent REST API. Returns (status, dict)."""
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        return 503, {"error": "GEMINI_API_KEY is not set on the server."}

    message = _clip(payload.get("message", ""), 1000).strip()
    if not message:
        return 400, {"error": "Empty message."}

    context = build_lab_context(payload.get("lab") or {})
    notes = _clip(payload.get("syllabusNotes", ""), 2000).strip()
    if notes:
        context += f"\nStudent's course notes:\n{notes}"

    contents = [
        {"role": "user", "parts": [{"text": f"[Circuit data for this conversation]\n{context}"}]},
        {"role": "model", "parts": [{"text": "Understood. I'll coach from these readings."}]},
    ]
    for turn in (payload.get("history") or [])[-8:]:
        role = "model" if turn.get("role") == "ai" else "user"
        text = _clip(turn.get("text", ""), 1500)
        if text:
            contents.append({"role": role, "parts": [{"text": text}]})
    contents.append({"role": "user", "parts": [{"text": message}]})

    model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash").strip()
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{quote(model, safe='-._')}:generateContent"
    )
    body = json.dumps({
        "system_instruction": {"parts": [{"text": MENTOR_SYSTEM_PROMPT}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.6, "maxOutputTokens": 600},
    }).encode("utf-8")
    request = urllib.request.Request(
        url, data=body, method="POST",
        headers={"Content-Type": "application/json", "x-goog-api-key": key},
    )
    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            data = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:300]
        print(f"[DeadBread] Gemini HTTP {exc.code}: {detail}", flush=True)
        return 502, {"error": f"Gemini returned HTTP {exc.code}."}
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        print(f"[DeadBread] Gemini request failed: {exc}", flush=True)
        return 502, {"error": "Could not reach Gemini."}

    try:
        parts = data["candidates"][0]["content"]["parts"]
        reply = "".join(part.get("text", "") for part in parts).strip()
    except (KeyError, IndexError, TypeError):
        reply = ""
    if not reply:
        return 502, {"error": "Gemini returned no text."}
    return 200, {"reply": reply}


def handle_mentor_post(raw_body):
    try:
        payload = json.loads(raw_body.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return 400, {"error": "Invalid JSON."}
    if not isinstance(payload, dict):
        return 400, {"error": "Invalid request."}
    return ask_gemini(payload)


def json_bytes(obj):
    return json.dumps(obj).encode("utf-8")


class DeadBreadRequestHandler(BaseHTTPRequestHandler):
    """Serve the template, static assets, health check and mentor API."""

    def do_GET(self):
        path = urlsplit(self.path).path

        if path == "/health":
            self._send_bytes(HEALTH_JSON, "application/json; charset=utf-8")
            return

        if path == "/api/mentor/status":
            self._send_bytes(json_bytes(mentor_status()), "application/json; charset=utf-8")
            return

        if path.startswith("/static/"):
            static_file = load_static_file(path)
            if static_file:
                body, content_type = static_file
                self._send_bytes(body, content_type)
            else:
                self._send_not_found()
            return

        self._send_bytes(INDEX_HTML, "text/html; charset=utf-8")

    def do_POST(self):
        path = urlsplit(self.path).path
        if path != "/api/mentor":
            self._send_not_found()
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY_BYTES:
            self._send_bytes(json_bytes({"error": "Bad request size."}), "application/json; charset=utf-8", status=413)
            return
        status, result = handle_mentor_post(self.rfile.read(length))
        self._send_bytes(json_bytes(result), "application/json; charset=utf-8", status=status)

    def do_HEAD(self):
        path = urlsplit(self.path).path

        if path == "/health":
            self._send_bytes(HEALTH_JSON, "application/json; charset=utf-8", send_body=False)
            return

        if path.startswith("/static/"):
            static_file = load_static_file(path)
            if static_file:
                body, content_type = static_file
                self._send_bytes(body, content_type, send_body=False)
            else:
                self._send_not_found(send_body=False)
            return

        self._send_bytes(INDEX_HTML, "text/html; charset=utf-8", send_body=False)

    def _send_bytes(self, body, content_type, status=200, send_body=True):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()

        if send_body:
            self.wfile.write(body)

    def _send_not_found(self, send_body=True):
        self._send_bytes(b"404 Not Found", "text/plain; charset=utf-8", status=404, send_body=send_body)

    def log_message(self, format_str, *args):
        print(f"[DeadBread] {self.address_string()} - {format_str % args}")


def application(environ, start_response):
    """Optional WSGI entry point for a WSGI server (same routes as the handler)."""
    path = environ.get("PATH_INFO", "/")
    method = environ.get("REQUEST_METHOD", "GET")
    json_type = "application/json; charset=utf-8"

    if path == "/api/mentor" and method == "POST":
        try:
            length = int(environ.get("CONTENT_LENGTH") or 0)
        except ValueError:
            length = 0
        if 0 < length <= MAX_BODY_BYTES:
            code, result = handle_mentor_post(environ["wsgi.input"].read(length))
        else:
            code, result = 413, {"error": "Bad request size."}
        body, content_type = json_bytes(result), json_type
        status = {200: "200 OK", 400: "400 Bad Request", 413: "413 Payload Too Large",
                  502: "502 Bad Gateway", 503: "503 Service Unavailable"}.get(code, f"{code} Error")
    elif path == "/health":
        body, content_type, status = HEALTH_JSON, json_type, "200 OK"
    elif path == "/api/mentor/status":
        body, content_type, status = json_bytes(mentor_status()), json_type, "200 OK"
    elif path.startswith("/static/"):
        static_file = load_static_file(path)
        if static_file:
            body, content_type = static_file
            status = "200 OK"
        else:
            body = b"404 Not Found"
            content_type = "text/plain; charset=utf-8"
            status = "404 Not Found"
    else:
        body = INDEX_HTML
        content_type = "text/html; charset=utf-8"
        status = "200 OK"

    start_response(
        status,
        [
            ("Content-Type", content_type),
            ("Content-Length", str(len(body))),
        ],
    )
    return [body]


def run_server():
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer((host, port), DeadBreadRequestHandler)

    print("=" * 62)
    print("  DeadBread - Circuit Troubleshooting Simulator is LIVE!")
    print(f"  Local URL : http://localhost:{port}")
    print(f"  Render URL: http://{host}:{port}")
    status = mentor_status()
    print(f"  AI mentor : {'Gemini (' + status['model'] + ')' if status['enabled'] else 'offline rules (no GEMINI_API_KEY)'}")
    print("  Press Ctrl+C to stop the server.")
    print("=" * 62)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[DeadBread] Shutting down server cleanly...")
    finally:
        server.server_close()


if __name__ == "__main__":
    run_server()
