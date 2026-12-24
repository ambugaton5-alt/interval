package app.interval.mobile.preview;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.*;
import java.util.Arrays;
import java.util.Collections;

public final class IntervalActivity extends Activity {
    // A private HTTPS origin also selects Interval's existing no-service-worker local mode.
    private static final String HOST = "interval.localhost";
    private static final Uri ORIGIN = Uri.parse("https://" + HOST);
    private static final int MIC = 1, OPEN = 2, SAVE = 3, PACK = 4;
    private WebView page;
    private PermissionRequest microphone;
    private ValueCallback<Uri[]> picker;
    private ExportChannel exports;
    private SoundPacks sounds;

    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority());
    }

    private static String mime(String path) {
        String ext = path.substring(path.lastIndexOf('.') + 1);
        switch (ext) {
            case "js": return "application/javascript";
            case "wasm": return "application/wasm";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "woff": case "woff2": return "font/" + ext;
            case "svg": return "image/svg+xml";
            case "wav": return "audio/wav";
            default:
                String type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                return type == null ? "application/octet-stream" : type;
        }
    }

    private final class LocalPages extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri uri = req.getUrl();
            if (!local(uri)) return null; // linked media can use the network
            String path = uri.getPath();
            if (path == null || path.equals("/")) path = "/index.html";
            if ("GET".equals(req.getMethod()) && path.matches("/[a-zA-Z0-9_./-]+") && !path.contains("..")) {
                try {
                    InputStream body = sounds.open("www" + path);
                    return new WebResourceResponse(mime(path), null, 200, "OK",
                        Collections.singletonMap("Cache-Control", "no-store"), body);
                } catch (IOException missing) { /* never fall back to a local server */ }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri url = req.getUrl();
            if (local(url) || !req.isForMainFrame()) return false;
            if (req.hasGesture() && "https".equals(url.getScheme())) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, url)); }
                catch (ActivityNotFoundException e) { notice("No browser available"); }
            }
            return true;
        }

        @Override public void onPageFinished(WebView view, String url) {
            if (!local(Uri.parse(url)) || exports != null) return;
            exports = new ExportChannel(IntervalActivity.this, SAVE);
            exports.attach(view, ORIGIN);
        }

        @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
            if (exports != null) exports.close();
            exports = null;
        }
    }

    private final class Controls extends WebChromeClient {
        @Override public void onPermissionRequest(PermissionRequest request) {
            if (microphone != null || !local(request.getOrigin()) ||
                !Arrays.asList(request.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) {
                request.deny();
                return;
            }
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            } else {
                microphone = request;
                requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC);
            }
        }

        @Override public void onPermissionRequestCanceled(PermissionRequest request) {
            if (microphone == request) microphone = null;
        }

        @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                                    FileChooserParams params) {
            if (picker != null || !local(Uri.parse(view.getUrl()))) return false;
            picker = callback;
            try {
                startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OPEN);
            } catch (ActivityNotFoundException e) {
                picker = null;
                return false;
            }
            return true;
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        if (code != MIC || microphone == null) return;
        if (results.length == 1 && results[0] == PackageManager.PERMISSION_GRANTED)
            microphone.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else microphone.deny();
        microphone = null;
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (uri != null && !"content".equals(uri.getScheme())) uri = null;
        if (code == OPEN && picker != null) {
            picker.onReceiveValue(uri == null ? null : new Uri[]{uri});
            picker = null;
        }
        if (code == SAVE && exports != null) exports.destination(uri);
        if (code == PACK && uri != null) {
            notice("Checking sound pack…");
            sounds.install(uri, (added, message) -> {
                if (isDestroyed()) return;
                notice(message);
                if (added) page.reload();
            });
        }
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        shortcut(intent);
    }

    private boolean porcelain() {
        return "app.interval.mobile.porcelain".equals(getPackageName());
    }

    private String startUrl() {
        if (PackHashes.OPAL) return ORIGIN + "/index.html#/jam";
        if (!porcelain()) return ORIGIN + "/index.html";
        String[] modes = {"?markers=porcelain", "?markers=porcelain&finish=black",
            "?markers=porcelain&finish=ivory", ""};
        int finish = getPreferences(MODE_PRIVATE).getInt("finish", 0);
        return ORIGIN + "/index.html" + modes[finish] + "#/jam";
    }

    private void shortcut(Intent intent) {
        if (PackHashes.OPAL && PackHashes.VALUES.length == 0) return;
        if (!PackHashes.OPAL && porcelain() && "app.interval.mobile.porcelain.FINISH".equals(intent.getAction())) {
            String[] labels = {"Mixed porcelain", "Black selected notes", "Ivory tones", "Original markers"};
            int current = getPreferences(MODE_PRIVATE).getInt("finish", 0);
            new android.app.AlertDialog.Builder(this)
                .setTitle("Fretboard marker finish")
                .setSingleChoiceItems(labels, current, null)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Reload Jam", (dialog, which) -> {
                    int choice = ((android.app.AlertDialog) dialog).getListView().getCheckedItemPosition();
                    if (choice < 0 || choice >= labels.length || choice == current) return;
                    getPreferences(MODE_PRIVATE).edit().putInt("finish", choice).apply();
                    page.loadUrl(startUrl());
                }).show();
            return;
        }
        if (!"app.interval.mobile.preview.ADD_SOUNDS".equals(intent.getAction())) return;
        try {
            startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), PACK);
        } catch (ActivityNotFoundException e) { notice("No file picker available"); }
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        sounds = new SoundPacks(getApplicationContext());
        FrameLayout root = new FrameLayout(this);
        if (Build.VERSION.SDK_INT >= 35) {
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets i = insets.getInsets(WindowInsets.Type.systemBars() |
                    WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
            root.post(() -> {
                if (root.getWindowInsetsController() != null)
                    root.getWindowInsetsController().setSystemBarsAppearance(
                android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
            });
        }
        page = new WebView(this);
        root.addView(page);
        setContentView(root);
        WebSettings settings = page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        page.setWebViewClient(new LocalPages());
        page.setWebChromeClient(new Controls());
        page.loadUrl(startUrl());
        if (state == null) shortcut(getIntent());
    }

    void notice(String message) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }

    @Override public void onBackPressed() {
        if (page.canGoBack()) page.goBack();
        else super.onBackPressed();
    }

    @Override protected void onPause() { page.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); page.onResume(); }
    @Override protected void onDestroy() {
        if (exports != null) exports.close();
        if (picker != null) picker.onReceiveValue(null);
        ((FrameLayout) page.getParent()).removeView(page);
        page.destroy();
        super.onDestroy();
    }
}
