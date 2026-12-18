"""開発用サーバー。/shorts/<id> へのアクセスはすべて harness.html を返す。

    python3 dev/serve.py [port]
"""

import http.server
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HARNESS = ROOT / "dev" / "harness.html"


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/" or path == "/shorts" or path.startswith("/shorts/"):
            body = HARNESS.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)
            return
        if path == "/extension/src/popup/popup.html":
            # ポップアップを普通のページとして開くため、モックの chrome.* を先に読み込ませる。
            html = (ROOT / path.lstrip("/")).read_text(encoding="utf-8")
            body = html.replace("<head>", '<head>\n    <script src="/dev/chrome-shim.js"></script>', 1).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8787
    print(f"ShortsABS harness: http://127.0.0.1:{port}/shorts/")
    http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
