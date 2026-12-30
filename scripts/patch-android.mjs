import fs from "fs";
import path from "path";

// 1. Patch AndroidManifest.xml with network, audio & legacy gallery permissions
const manifestPath = path.join("android", "app", "src", "main", "AndroidManifest.xml");
if (fs.existsSync(manifestPath)) {
  let xml = fs.readFileSync(manifestPath, "utf8");
  const simplePermissions = [
    "android.permission.INTERNET",
    "android.permission.ACCESS_NETWORK_STATE",
    "android.permission.WAKE_LOCK",
  ];
  for (const perm of simplePermissions) {
    if (!xml.includes(perm)) {
      xml = xml.replace(
        /<manifest([^>]*)>/,
        `<manifest$1>\n    <uses-permission android:name="${perm}" />`
      );
    }
  }
  if (!xml.includes("android.permission.WRITE_EXTERNAL_STORAGE")) {
    xml = xml.replace(
      /<manifest([^>]*)>/,
      `<manifest$1>\n    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />`
    );
  }
  if (!xml.includes("android:usesCleartextTraffic")) {
    xml = xml.replace(/<application/, `<application android:usesCleartextTraffic="true"`);
  }
  fs.writeFileSync(manifestPath, xml, "utf8");
  console.log("Patched AndroidManifest.xml");
} else {
  console.warn("AndroidManifest.xml not found, skipping manifest patch.");
}

// 2. Patch MainActivity.java:
//    - Safe-area window insets (status bar + notch + gesture bar) for Android 8..15
//    - Direct MediaStore Gallery video saver bridge (window.NoorReelAndroid)
//    - WebView audio autoplay & mixed content support
function findMainActivities(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findMainActivities(full));
    } else if (entry.name === "MainActivity.java") {
      results.push(full);
    }
  }
  return results;
}

const mainActivityTemplate = (pkg) => `package ${pkg};

import android.content.ContentResolver;
import android.content.ContentValues;
import android.graphics.Color;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Keep status bar & navigation bar dark to match NoorReel theme (#0A0D0C)
        int bgColor = Color.parseColor("#0A0D0C");
        getWindow().getDecorView().setBackgroundColor(bgColor);
        if (Build.VERSION.SDK_INT < 35) {
            getWindow().setStatusBarColor(bgColor);
            getWindow().setNavigationBarColor(bgColor);
        }
        WindowInsetsControllerCompat insetsController =
                new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        insetsController.setAppearanceLightStatusBars(false);
        insetsController.setAppearanceLightNavigationBars(false);

        // Push app cleanly below Android status bar/notch & above gesture navigation bar
        View rootView = findViewById(android.R.id.content);
        if (rootView != null) {
            rootView.setBackgroundColor(bgColor);
            ViewCompat.setOnApplyWindowInsetsListener(rootView, (v, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                        WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
            ViewCompat.requestApplyInsets(rootView);
        }

        // Configure WebView for loud direct Quran audio & register native Gallery bridge
        if (this.getBridge() != null && this.getBridge().getWebView() != null) {
            WebView wv = this.getBridge().getWebView();
            wv.setBackgroundColor(bgColor);
            WebSettings ws = wv.getSettings();
            ws.setMediaPlaybackRequiresUserGesture(false);
            ws.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            ws.setDomStorageEnabled(true);
            ws.setJavaScriptEnabled(true);
            wv.addJavascriptInterface(new NoorReelGalleryBridge(), "NoorReelAndroid");
        }
    }

    private class NoorReelGalleryBridge {
        private File tempFile = null;
        private FileOutputStream tempOut = null;
        private String pendingName = "noorreel-video.mp4";
        private String pendingMime = "video/mp4";

        private String sanitizeName(String raw) {
            if (raw == null || raw.trim().isEmpty()) return "noorreel-video.mp4";
            String cleaned = raw.replaceAll("[^a-zA-Z0-9._-]", "-");
            if (cleaned.length() > 100) cleaned = cleaned.substring(0, 100);
            return cleaned;
        }

        private void cleanupTemp() {
            if (tempOut != null) {
                try {
                    tempOut.close();
                } catch (Exception ignored) {
                }
                tempOut = null;
            }
            if (tempFile != null) {
                try {
                    if (tempFile.exists()) tempFile.delete();
                } catch (Exception ignored) {
                }
                tempFile = null;
            }
        }

        private String jsonEscape(String s) {
            if (s == null) return "";
            return s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", " ");
        }

        @JavascriptInterface
        public synchronized String beginVideoSave(String fileName, String mimeType) {
            try {
                cleanupTemp();
                pendingName = sanitizeName(fileName);
                pendingMime = (mimeType != null && !mimeType.trim().isEmpty())
                        ? mimeType.split(";")[0].trim()
                        : (pendingName.endsWith(".webm") ? "video/webm" : "video/mp4");
                tempFile = new File(getCacheDir(), "export-" + System.currentTimeMillis() + "-" + pendingName);
                tempOut = new FileOutputStream(tempFile);
                return "{\\"ok\\":true}";
            } catch (Exception e) {
                cleanupTemp();
                return "{\\"ok\\":false,\\"error\\":\\"" + jsonEscape(e.getMessage()) + "\\"}";
            }
        }

        @JavascriptInterface
        public synchronized String appendVideoChunk(String base64Chunk) {
            try {
                if (tempOut == null) {
                    return "{\\"ok\\":false,\\"error\\":\\"Save stream not started\\"}";
                }
                byte[] decoded = Base64.decode(base64Chunk, Base64.DEFAULT);
                tempOut.write(decoded);
                return "{\\"ok\\":true}";
            } catch (Exception e) {
                cleanupTemp();
                return "{\\"ok\\":false,\\"error\\":\\"" + jsonEscape(e.getMessage()) + "\\"}";
            }
        }

        @JavascriptInterface
        public synchronized String finishVideoSave() {
            if (tempFile == null || tempOut == null) {
                return "{\\"ok\\":false,\\"error\\":\\"No video data received\\"}";
            }
            try {
                tempOut.flush();
                tempOut.close();
                tempOut = null;

                String savedLocation;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentResolver resolver = getContentResolver();
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Video.Media.DISPLAY_NAME, pendingName);
                    values.put(MediaStore.Video.Media.MIME_TYPE, pendingMime);
                    values.put(
                            MediaStore.Video.Media.RELATIVE_PATH,
                            Environment.DIRECTORY_MOVIES + "/NoorReel"
                    );
                    values.put(MediaStore.Video.Media.IS_PENDING, 1);

                    Uri uri = resolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) {
                        throw new Exception("Could not create Gallery entry");
                    }
                    try (OutputStream out = resolver.openOutputStream(uri);
                         FileInputStream in = new FileInputStream(tempFile)) {
                        if (out == null) throw new Exception("Could not open Gallery stream");
                        byte[] buf = new byte[65536];
                        int len;
                        while ((len = in.read(buf)) > 0) {
                            out.write(buf, 0, len);
                        }
                        out.flush();
                    }
                    values.clear();
                    values.put(MediaStore.Video.Media.IS_PENDING, 0);
                    resolver.update(uri, values, null, null);
                    savedLocation = "Movies/NoorReel/" + pendingName;
                } else {
                    File moviesDir = new File(
                            Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MOVIES),
                            "NoorReel"
                    );
                    if (!moviesDir.exists()) moviesDir.mkdirs();
                    File destFile = new File(moviesDir, pendingName);
                    if (!moviesDir.canWrite()) {
                        File fallbackDir = getExternalFilesDir(Environment.DIRECTORY_MOVIES);
                        if (fallbackDir != null && !fallbackDir.exists()) fallbackDir.mkdirs();
                        destFile = new File(fallbackDir != null ? fallbackDir : getCacheDir(), pendingName);
                    }
                    try (OutputStream out = new FileOutputStream(destFile);
                         FileInputStream in = new FileInputStream(tempFile)) {
                        byte[] buf = new byte[65536];
                        int len;
                        while ((len = in.read(buf)) > 0) {
                            out.write(buf, 0, len);
                        }
                        out.flush();
                    }
                    MediaScannerConnection.scanFile(
                            MainActivity.this,
                            new String[]{destFile.getAbsolutePath()},
                            new String[]{pendingMime},
                            null
                    );
                    savedLocation = destFile.getAbsolutePath();
                }

                cleanupTemp();
                final String msg = "Saved to Gallery: Movies/NoorReel";
                runOnUiThread(() -> Toast.makeText(MainActivity.this, msg, Toast.LENGTH_LONG).show());
                return "{\\"ok\\":true,\\"location\\":\\"" + jsonEscape(savedLocation) + "\\"}";
            } catch (Exception e) {
                cleanupTemp();
                return "{\\"ok\\":false,\\"error\\":\\"" + jsonEscape(e.getMessage()) + "\\"}";
            }
        }
    }
}
`;

for (const mainJava of findMainActivities(path.join("android", "app", "src", "main", "java"))) {
  const src = fs.readFileSync(mainJava, "utf8");
  const pkgMatch = src.match(/package\s+([^;]+);/);
  const pkg = pkgMatch ? pkgMatch[1].trim() : "com.noorreel.studio";
  fs.writeFileSync(mainJava, mainActivityTemplate(pkg), "utf8");
  console.log("Patched MainActivity.java (safe-area + Gallery bridge + audio):", mainJava);
}
