"""
DeadBread web server for local development and Render deployment.

Run locally:
    python app.py

Render start command:
    python app.py
"""

import mimetypes
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT_DIR = Path(__file__).resolve().parent
TEMPLATE_PATH = ROOT_DIR / "templates" / "index.html"
STATIC_DIR = (ROOT_DIR / "static").resolve()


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


class DeadBreadRequestHandler(BaseHTTPRequestHandler):
    """Serve the template, static assets, and Render health check."""

    def do_GET(self):
        path = urlsplit(self.path).path

        if path == "/health":
            self._send_bytes(
                b'{"status":"ok","app":"DeadBread"}',
                "application/json; charset=utf-8",
            )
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

    def do_HEAD(self):
        path = urlsplit(self.path).path

        if path == "/health":
            self._send_bytes(
                b'{"status":"ok","app":"DeadBread"}',
                "application/json; charset=utf-8",
                send_body=False,
            )
            return

        if path.startswith("/static/"):
            static_file = load_static_file(path)
            if static_file:
                body, content_type = static_file
                self._send_bytes(body, content_type, send_body=False)
            else:
                self._send_not_found(send_body=False)
            return

        self._send_bytes(
            INDEX_HTML,
            "text/html; charset=utf-8",
            send_body=False,
        )

    def _send_bytes(self, body, content_type, status=200, send_body=True):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()

        if send_body:
            self.wfile.write(body)

    def _send_not_found(self, send_body=True):
        body = b"404 Not Found"
        self._send_bytes(
            body,
            "text/plain; charset=utf-8",
            status=404,
            send_body=send_body,
        )

    def log_message(self, format_str, *args):
        print(f"[DeadBread] {self.address_string()} - {format_str % args}")


def application(environ, start_response):
    """Optional WSGI entry point for a WSGI server."""
    path = environ.get("PATH_INFO", "/")

    if path == "/health":
        body = b'{"status":"ok","app":"DeadBread"}'
        content_type = "application/json; charset=utf-8"
        status = "200 OK"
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
