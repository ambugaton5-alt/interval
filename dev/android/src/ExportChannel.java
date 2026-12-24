package app.interval.mobile.preview;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import android.webkit.*;
import java.io.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

// Only write to a document explicitly picked by the user. One chunk travels at a time.
final class ExportChannel extends WebMessagePort.WebMessageCallback {
    private final IntervalActivity activity;
    private final int saveCode;
    private final ExecutorService writer = Executors.newSingleThreadExecutor();
    private WebMessagePort port;
    private OutputStream file;
    private boolean selecting;
    private boolean closed;

    ExportChannel(IntervalActivity activity, int saveCode) {
        this.activity = activity;
        this.saveCode = saveCode;
    }

    void attach(WebView page, Uri origin) {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                activity.getAssets().open("export.js"), "UTF-8"))) {
            StringBuilder source = new StringBuilder();
            for (String line; (line = reader.readLine()) != null;) source.append(line).append('\n');
            WebMessagePort[] pair = page.createWebMessageChannel();
            port = pair[0];
            port.setWebMessageCallback(this);
            page.evaluateJavascript(source.toString(), ignored -> {
                if (!closed) page.postWebMessage(new WebMessage("interval-save",
                    new WebMessagePort[]{pair[1]}), origin);
            });
        } catch (IOException e) { activity.notice("File export unavailable"); }
    }

    @Override public void onMessage(WebMessagePort sender, WebMessage message) {
        if (closed || selecting || message.getData() == null) return;
        String data = message.getData();
        if (data.startsWith("save:")) {
            String name = data.substring(5).replaceAll("[\\\\/\\p{Cntrl}]", "_");
            String type = android.webkit.MimeTypeMap.getSingleton()
                .getMimeTypeFromExtension(name.substring(name.lastIndexOf('.') + 1));
            selecting = true;
            try {
                activity.startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE, name)
                    .setType(type == null ? "application/octet-stream" : type), saveCode);
            } catch (ActivityNotFoundException e) {
                selecting = false;
                reply("failed", "No file picker available");
            }
        } else {
            writer.execute(() -> {
                try {
                    if (file == null) return;
                    if (data.equals("end")) {
                        file.close();
                        file = null;
                        reply("confirmed", "File saved");
                    } else if (data.startsWith("data:") && data.length() <= 131077) {
                        file.write(Base64.decode(data.substring(5), Base64.DEFAULT));
                        reply("next", null);
                    } else fail();
                } catch (IOException | RuntimeException e) { fail(); }
            });
        }
    }

    void destination(Uri uri) {
        if (!selecting || closed) return;
        selecting = false;
        if (uri == null) { reply("cancelled", "Save canceled"); return; }
        writer.execute(() -> {
            try {
                file = activity.getContentResolver().openOutputStream(uri, "wt");
                if (file == null) fail();
                else reply("next", null);
            } catch (IOException | RuntimeException e) { fail(); }
        });
    }

    private void reply(String value, String notice) {
        activity.runOnUiThread(() -> {
            if (closed) return;
            if (notice != null) activity.notice(notice);
            port.postMessage(new WebMessage(value));
        });
    }

    private void finishFile() {
        try { if (file != null) file.close(); } catch (IOException ignored) {}
        file = null;
    }

    private void fail() {
        finishFile();
        reply("failed", "Could not save file");
    }

    void close() {
        closed = true;
        if (port != null) port.close();
        writer.execute(this::finishFile);
        writer.shutdown();
    }
}
