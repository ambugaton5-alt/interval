package app.interval.mobile.preview;

import android.content.Context;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import java.io.*;
import java.security.MessageDigest;
import java.util.function.BiConsumer;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

/** Only the two exact, build-pinned audio archives are accepted. Never extract user ZIPs. */
final class SoundPacks {
    private final Context context;

    SoundPacks(Context context) { this.context = context; }

    private File location(String hash) {
        return new File(context.getFilesDir(), hash + ".zip");
    }

    InputStream open(String path) throws IOException {
        try { return context.getAssets().open(path); }
        catch (IOException missing) {
            if (!path.startsWith("www/inst/")) throw missing;
            for (String hash : PackHashes.VALUES) {
                File pack = location(hash);
                if (!pack.exists()) continue;
                ZipFile zip = new ZipFile(pack);
                try {
                    ZipEntry entry = zip.getEntry(path);
                    if (entry != null) {
                        return new FilterInputStream(zip.getInputStream(entry)) {
                            @Override public void close() throws IOException {
                                try { super.close(); } finally { zip.close(); }
                            }
                        };
                    }
                } catch (IOException e) {
                    zip.close();
                    throw e;
                }
                zip.close();
            }
            throw missing;
        }
    }

    void install(Uri uri, BiConsumer<Boolean,String> result) {
        Handler ui = new Handler(Looper.getMainLooper());
        new Thread(() -> {
            File temp = null;
            try {
                temp = File.createTempFile("sounds", ".part", context.getFilesDir());
                MessageDigest sha = MessageDigest.getInstance("SHA-256");
                try (InputStream in = context.getContentResolver().openInputStream(uri);
                     OutputStream out = new FileOutputStream(temp)) {
                    if (in == null) throw new IOException();
                    byte[] buffer = new byte[65536];
                    long size = 0;
                    for (int n; (n = in.read(buffer)) != -1;) {
                        size += n;
                        if (size > 100 * 1024 * 1024) throw new IOException();
                        sha.update(buffer, 0, n);
                        out.write(buffer, 0, n);
                    }
                }
                StringBuilder digest = new StringBuilder();
                for (byte b : sha.digest()) digest.append(String.format("%02x", b & 255));
                for (String hash : PackHashes.VALUES) {
                    if (!hash.contentEquals(digest)) continue;
                    File dest = location(hash);
                    if (dest.exists()) {
                        ui.post(() -> result.accept(false, "Sound pack already installed"));
                        return;
                    }
                    if (!temp.renameTo(dest)) throw new IOException();
                    ui.post(() -> result.accept(true, "Added sounds. Reloading Interval…"));
                    return;
                }
                ui.post(() -> result.accept(false, "Choose an original Interval sound pack ZIP"));
            } catch (Exception e) {
                ui.post(() -> result.accept(false, "Could not add sounds. Check storage and the ZIP file."));
            } finally {
                if (temp != null) temp.delete();
            }
        }, "Interval sound pack").start();
    }
}
