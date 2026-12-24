# Open the Beginners preview on a phone

1. Connect the phone and the Windows PC to the same trusted home network. Use the main Wi-Fi instead of a guest network.
2. On the PC, double-click `Open-on-phone.cmd`. If it lists several connections, choose the home Wi-Fi or Ethernet adapter.
3. Scan the QR code with the phone camera, or type the displayed address into the phone browser. Keep the command window open.

Ctrl+C stops the preview. The link expires after 20 minutes. Each launch creates a fresh link. Anyone on the same subnet with that link can open the mockup during that time. Only the single HTML file is served. This is local HTTP. Keep the link private.

The launcher uses Node.js 18.2 or newer and the QR helper bundled with the Windows npm installation when available. It makes no firewall changes. If a firewall or Wi-Fi isolation blocks the link, the self-contained `Interval-Beginners.html` one folder up still opens on the PC.

For a developer check, run `node --test dev/design/beginners/phone/test.cjs` from the project root. The tests use loopback only.
