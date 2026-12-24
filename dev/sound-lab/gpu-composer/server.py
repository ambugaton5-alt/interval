"""Localhost RTX 4080 Co-Composer HTTP Server for Stage 7 Interactive Workbench.

Binds strictly to 127.0.0.1:41737 and serves both the Interval Stage 7 UI
static assets (when visited directly at http://127.0.0.1:41737/) and JSON API
endpoints (/health, /presets, /generate).
"""

from __future__ import annotations

import json
import os
import sys
import threading
import time
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

from composer_engine import _MANAGER, generate_arrangement, generate_causal_turn
from harmonic_guard import PRESET_CHARTS

HOST = "127.0.0.1"
PORT = int(os.environ.get("INTERVAL_GPU_PORT", "41737"))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.abspath(os.path.join(HERE, "..", "out", "gpu-composer"))
GEN_LOCK = threading.Lock()


class CoComposerHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=OUT_DIR, **kwargs)

    def _cors_headers(self):
        origin = self.headers.get("Origin") or ""
        if origin.startswith("http://127.0.0.1:") or origin.startswith("http://localhost:") or origin == "null":
            self.send_header("Access-Control-Allow-Origin", origin)
        else:
            self.send_header("Access-Control-Allow-Origin", f"http://{HOST}:{PORT}")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _send_json(self, code: int, data: dict):
        body = json.dumps(data).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self._cors_headers()
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(HTTPStatus.NO_CONTENT)
        self._cors_headers()
        self.end_headers()

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/health":
            self._send_json(200, _MANAGER.status())
            return
        if path == "/presets":
            self._send_json(200, {"presets": list(PRESET_CHARTS.values())})
            return
        if path == "/favicon.ico":
            self.send_response(HTTPStatus.NO_CONTENT)
            self.end_headers()
            return
        if path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self):
        path = urlparse(self.path).path
        if path not in ("/generate", "/stream-turn"):
            self._send_json(404, {"error": "Not found"})
            return
        try:
            length = int(self.headers.get("Content-Length") or "0")
            raw_body = self.rfile.read(length) if length > 0 else b"{}"
            req = json.loads(raw_body.decode("utf-8"))
        except Exception as exc:
            self._send_json(400, {"error": f"Invalid JSON request: {exc}"})
            return

        preset_id = req.get("preset")
        chart = req.get("chart")
        if not chart:
            chart = PRESET_CHARTS.get(preset_id or "jazz-p24", PRESET_CHARTS["jazz-p24"])
        seed = int(req.get("seed") or 11)
        temperature = float(req.get("temperature") or 0.95)
        top_p = float(req.get("topP") or 0.96)
        guard_strength = float(req.get("guardStrength") if req.get("guardStrength") is not None else 0.9)

        if path == "/stream-turn":
            try:
                with GEN_LOCK:
                    result = generate_causal_turn(
                        chart=chart,
                        player_notes=req.get("playerNotes") or [],
                        turn_start_beat=float(req.get("turnStartBeat") or 0.0),
                        turn_bars=int(req.get("turnBars") or 2),
                        seed=seed,
                        temperature=temperature,
                        top_p=top_p,
                        max_new_events=int(req.get("maxEvents") or 96),
                        guard_strength=guard_strength,
                        confidence=float(req.get("confidence") if req.get("confidence") is not None else 1.0),
                    )
                self._send_json(200, result)
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return

        mode = str(req.get("mode") or "accompany")
        if mode not in ("accompany", "infill", "continue"):
            mode = "accompany"
        max_events = int(req.get("maxEvents") or 220)

        try:
            with GEN_LOCK:
                result = generate_arrangement(
                    chart=chart,
                    mode=mode,
                    seed=seed,
                    temperature=temperature,
                    top_p=top_p,
                    max_new_events=max_events,
                    guard_strength=guard_strength,
                )
            self._send_json(200, result)
        except Exception as exc:
            self._send_json(500, {"error": str(exc)})

    def log_message(self, format, *args):
        # Quiet logging unless INTERVAL_GPU_VERBOSE=1
        if os.environ.get("INTERVAL_GPU_VERBOSE") == "1":
            super().log_message(format, *args)


def main():
    _MANAGER.ensure_loaded()
    srv = ThreadingHTTPServer((HOST, PORT), CoComposerHandler)
    st = _MANAGER.status()
    print(f"GPU_COMPOSER_READY http://{HOST}:{PORT}/ | {st['gpuName']} | model={st['modelId']} | vram={st['vramAllocatedMb']}MB", flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()


if __name__ == "__main__":
    main()
