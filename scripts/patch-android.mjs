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
    "android.permission.RECORD_AUDIO",
    "android.permission.MODIFY_AUDIO_SETTINGS",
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

// 2. Find MainActivity.java and emit:
//    - NoorReelGalleryPlugin.java (official Capacitor 7 @CapacitorPlugin registered BEFORE super.onCreate)
//    - MainActivity.java (registerPlugin + safe-area insets + WebView audio autoplay)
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

const pluginTemplate = (pkg) => `package ${pkg};

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.media.MediaMetadataRetriever;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;
import android.widget.Toast;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "NoorReelGallery")
public class NoorReelGalleryPlugin extends Plugin {
    private File tempFile = null;
    private FileOutputStream tempOut = null;
    private String pendingName = "noorreel-video.mp4";
    private String pendingMime = "video/mp4";
    private Uri lastSavedUri = null;
    private String lastSavedMime = "video/mp4";

    private String sanitizeName(String raw) {
        if (raw == null || raw.trim().isEmpty()) return "noorreel-video.mp4";
        String cleaned = raw.replaceAll("[^a-zA-Z0-9._-]", "-");
        if (cleaned.length() > 96) cleaned = cleaned.substring(0, 96);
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

    private void copyFileToStream(File src, OutputStream out) throws Exception {
        try (FileInputStream in = new FileInputStream(src)) {
            byte[] buf = new byte[65536];
            int len;
            while ((len = in.read(buf)) > 0) {
                out.write(buf, 0, len);
            }
            out.flush();
        }
    }

    @PluginMethod
    public synchronized void checkReady(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("ready", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void setKeepScreenOn(PluginCall call) {
        final boolean enabled = call.getBoolean("enabled", false);
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> {
                if (enabled) {
                    getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } else {
                    getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }
        JSObject ret = new JSObject();
        ret.put("ok", true);
        call.resolve(ret);
    }

    @PluginMethod
    public synchronized void saveBegin(PluginCall call) {
        try {
            cleanupTemp();
            String fileName = call.getString("fileName", "noorreel-video.mp4");
            String mimeType = call.getString("mimeType", "");
            pendingName = sanitizeName(fileName);
            String rawMime = (mimeType != null && !mimeType.trim().isEmpty())
                    ? mimeType.split(";")[0].trim().toLowerCase()
                    : (pendingName.toLowerCase().endsWith(".webm") ? "video/webm" : "video/mp4");
            if (!rawMime.equals("video/mp4") && !rawMime.equals("video/webm")) {
                rawMime = pendingName.toLowerCase().endsWith(".webm") ? "video/webm" : "video/mp4";
            }
            pendingMime = rawMime;
            tempFile = new File(
                    getContext().getCacheDir(),
                    "export-" + System.currentTimeMillis() + "-" + pendingName
            );
            tempOut = new FileOutputStream(tempFile);
            JSObject ret = new JSObject();
            ret.put("ok", true);
            call.resolve(ret);
        } catch (Exception e) {
            cleanupTemp();
            call.reject("Could not start video save: " + e.getMessage());
        }
    }

    @PluginMethod
    public synchronized void saveChunk(PluginCall call) {
        try {
            if (tempOut == null) {
                call.reject("Save stream not started");
                return;
            }
            String data = call.getString("data", "");
            if (data != null && !data.isEmpty()) {
                byte[] decoded = Base64.decode(data, Base64.DEFAULT);
                tempOut.write(decoded);
            }
            JSObject ret = new JSObject();
            ret.put("ok", true);
            call.resolve(ret);
        } catch (Exception e) {
            cleanupTemp();
            call.reject("Failed writing video chunk: " + e.getMessage());
        }
    }

    @PluginMethod
    public synchronized void saveFinish(PluginCall call) {
        if (tempFile == null || tempOut == null) {
            call.reject("No video data received");
            return;
        }
        try {
            tempOut.flush();
            tempOut.close();
            tempOut = null;

            long byteSize = tempFile.length();
            if (byteSize <= 0) {
                throw new Exception("Recorded video file is empty (0 bytes)");
            }

            long requestedDurationMs = call.getLong("durationMs", 0L);
            long realDurationMs = 0L;
            try {
                MediaMetadataRetriever mmr = new MediaMetadataRetriever();
                mmr.setDataSource(tempFile.getAbsolutePath());
                String durStr = mmr.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
                if (durStr != null && !durStr.isEmpty()) {
                    realDurationMs = Long.parseLong(durStr);
                }
                mmr.release();
            } catch (Exception ignored) {
            }
            long durationMs = realDurationMs > 0 ? realDurationMs : requestedDurationMs;
            int width = call.getInt("width", 0);
            int height = call.getInt("height", 0);
            long nowMs = System.currentTimeMillis();
            long nowSec = nowMs / 1000L;

            String savedLocation = "";
            Uri savedUri = null;

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentResolver resolver = getContext().getContentResolver();
                String[] candidatePaths = new String[]{
                        Environment.DIRECTORY_MOVIES + "/NoorReel",
                        Environment.DIRECTORY_DCIM + "/NoorReel",
                        Environment.DIRECTORY_MOVIES
                };
                Exception lastErr = null;
                for (String relPath : candidatePaths) {
                    Uri uri = null;
                    try {
                        ContentValues values = new ContentValues();
                        values.put(MediaStore.Video.Media.DISPLAY_NAME, pendingName);
                        values.put(MediaStore.Video.Media.MIME_TYPE, pendingMime);
                        values.put(MediaStore.Video.Media.RELATIVE_PATH, relPath);
                        values.put(MediaStore.Video.Media.DATE_ADDED, nowSec);
                        values.put(MediaStore.Video.Media.DATE_MODIFIED, nowSec);
                        values.put(MediaStore.Video.Media.DATE_TAKEN, nowMs);
                        values.put(MediaStore.Video.Media.SIZE, byteSize);
                        if (durationMs > 0) {
                            values.put(MediaStore.Video.Media.DURATION, durationMs);
                        }
                        if (width > 0 && height > 0) {
                            values.put(MediaStore.Video.Media.WIDTH, width);
                            values.put(MediaStore.Video.Media.HEIGHT, height);
                        }
                        values.put(MediaStore.Video.Media.IS_PENDING, 1);

                        uri = resolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values);
                        if (uri == null) {
                            throw new Exception("MediaStore insert returned null for " + relPath);
                        }
                        try (OutputStream out = resolver.openOutputStream(uri, "w")) {
                            if (out == null) throw new Exception("Could not open Gallery stream");
                            copyFileToStream(tempFile, out);
                        }

                        ContentValues doneValues = new ContentValues();
                        doneValues.put(MediaStore.Video.Media.IS_PENDING, 0);
                        doneValues.put(MediaStore.Video.Media.DATE_MODIFIED, System.currentTimeMillis() / 1000L);
                        if (durationMs > 0) {
                            doneValues.put(MediaStore.Video.Media.DURATION, durationMs);
                        }
                        resolver.update(uri, doneValues, null, null);
                        resolver.notifyChange(uri, null);
                        resolver.notifyChange(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, null);

                        savedUri = uri;
                        savedLocation = relPath + "/" + pendingName;
                        lastErr = null;
                        break;
                    } catch (Exception e) {
                        lastErr = e;
                        if (uri != null) {
                            try {
                                resolver.delete(uri, null, null);
                            } catch (Exception ignored) {
                            }
                        }
                    }
                }
                if (savedUri == null) {
                    throw lastErr != null ? lastErr : new Exception("Could not save video to Gallery");
                }
            } else {
                File moviesDir = new File(
                        Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MOVIES),
                        "NoorReel"
                );
                if (!moviesDir.exists()) moviesDir.mkdirs();
                File destFile = new File(moviesDir, pendingName);
                if (!moviesDir.canWrite()) {
                    File fallbackDir = getContext().getExternalFilesDir(Environment.DIRECTORY_MOVIES);
                    if (fallbackDir != null && !fallbackDir.exists()) fallbackDir.mkdirs();
                    destFile = new File(fallbackDir != null ? fallbackDir : getContext().getCacheDir(), pendingName);
                }
                try (OutputStream out = new FileOutputStream(destFile)) {
                    copyFileToStream(tempFile, out);
                }
                MediaScannerConnection.scanFile(
                        getContext(),
                        new String[]{destFile.getAbsolutePath()},
                        new String[]{pendingMime},
                        null
                );
                savedUri = Uri.fromFile(destFile);
                savedLocation = destFile.getAbsolutePath();
            }

            lastSavedUri = savedUri;
            lastSavedMime = pendingMime;
            cleanupTemp();

            final String toastMsg = "Video saved to Gallery (" + savedLocation + ")";
            getActivity().runOnUiThread(() ->
                    Toast.makeText(getContext(), toastMsg, Toast.LENGTH_LONG).show()
            );

            JSObject ret = new JSObject();
            ret.put("ok", true);
            ret.put("location", savedLocation);
            ret.put("uri", savedUri.toString());
            ret.put("bytes", byteSize);
            ret.put("realDurationMs", durationMs);
            call.resolve(ret);
        } catch (Exception e) {
            cleanupTemp();
            call.reject("Gallery save failed: " + e.getMessage());
        }
    }

    @PluginMethod
    public synchronized void openLastVideo(PluginCall call) {
        if (lastSavedUri == null) {
            call.reject("No saved video available");
            return;
        }
        final Uri uriToOpen = lastSavedUri;
        final String mimeToOpen = lastSavedMime;
        getActivity().runOnUiThread(() -> {
            try {
                Intent intent = new Intent(Intent.ACTION_VIEW);
                intent.setDataAndType(uriToOpen, mimeToOpen);
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getActivity().startActivity(intent);
            } catch (Exception e) {
                Toast.makeText(getContext(), "Open Gallery → Movies/NoorReel to view video.", Toast.LENGTH_LONG).show();
            }
        });
        JSObject ret = new JSObject();
        ret.put("ok", true);
        call.resolve(ret);
    }

    @PluginMethod
    public synchronized void shareLastVideo(PluginCall call) {
        if (lastSavedUri == null) {
            call.reject("No saved video available");
            return;
        }
        final Uri uriToShare = lastSavedUri;
        final String mimeToShare = lastSavedMime;
        getActivity().runOnUiThread(() -> {
            try {
                Intent share = new Intent(Intent.ACTION_SEND);
                share.setType(mimeToShare);
                share.putExtra(Intent.EXTRA_STREAM, uriToShare);
                share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                Intent chooser = Intent.createChooser(share, "Share NoorReel Video");
                chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getActivity().startActivity(chooser);
            } catch (Exception e) {
                Toast.makeText(getContext(), "Could not open share sheet.", Toast.LENGTH_SHORT).show();
            }
        });
        JSObject ret = new JSObject();
        ret.put("ok", true);
        call.resolve(ret);
    }
}
`;

const mainActivityTemplate = (pkg) => `package ${pkg};

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private ValueCallback<Uri[]> pendingAudioCallback = null;
    private ActivityResultLauncher<Intent> nativeAudioLauncher;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Register official Capacitor 7 native Gallery plugin BEFORE super.onCreate()
        // so window.Capacitor.Plugins.NoorReelGallery is ALWAYS ready on first load!
        registerPlugin(NoorReelGalleryPlugin.class);

        nativeAudioLauncher = registerForActivityResult(
                new ActivityResultContracts.StartActivityForResult(),
                result -> {
                    if (pendingAudioCallback == null) return;
                    Uri[] results = null;
                    if (result.getResultCode() == Activity.RESULT_OK && result.getData() != null) {
                        Uri dataUri = result.getData().getData();
                        if (dataUri != null) {
                            results = new Uri[]{dataUri};
                        } else if (result.getData().getClipData() != null && result.getData().getClipData().getItemCount() > 0) {
                            results = new Uri[]{result.getData().getClipData().getItemAt(0).getUri()};
                        }
                    }
                    pendingAudioCallback.onReceiveValue(results);
                    pendingAudioCallback = null;
                }
        );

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

        // Configure WebView for loud direct Quran audio & streaming
        if (this.getBridge() != null && this.getBridge().getWebView() != null) {
            WebView wv = this.getBridge().getWebView();
            wv.setBackgroundColor(bgColor);
            WebSettings ws = wv.getSettings();
            ws.setMediaPlaybackRequiresUserGesture(false);
            ws.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            ws.setDomStorageEnabled(true);
            ws.setJavaScriptEnabled(true);

            // Extend BridgeWebChromeClient so <input type="file"> keeps working,
            // capture="user" audio/* opens the phone's native Voice Recorder,
            // and live microphone permission works inside WebView.
            wv.setWebChromeClient(new com.getcapacitor.BridgeWebChromeClient(this.getBridge()) {
                @Override
                public boolean onShowFileChooser(
                        WebView webView,
                        ValueCallback<Uri[]> filePathCallback,
                        FileChooserParams fileChooserParams
                ) {
                    boolean wantsAudio = false;
                    if (fileChooserParams != null && fileChooserParams.getAcceptTypes() != null) {
                        for (String t : fileChooserParams.getAcceptTypes()) {
                            if (t != null && t.toLowerCase().contains("audio")) {
                                wantsAudio = true;
                                break;
                            }
                        }
                    }
                    if (wantsAudio && fileChooserParams != null && fileChooserParams.isCaptureEnabled()) {
                        if (pendingAudioCallback != null) {
                            pendingAudioCallback.onReceiveValue(null);
                            pendingAudioCallback = null;
                        }
                        Intent recordIntent = new Intent(MediaStore.Audio.Media.RECORD_SOUND_ACTION);
                        if (recordIntent.resolveActivity(getPackageManager()) != null) {
                            pendingAudioCallback = filePathCallback;
                            try {
                                nativeAudioLauncher.launch(Intent.createChooser(recordIntent, "Record Audio"));
                                return true;
                            } catch (Exception ignored) {
                                pendingAudioCallback = null;
                            }
                        }
                    }
                    return super.onShowFileChooser(webView, filePathCallback, fileChooserParams);
                }

                @Override
                public void onPermissionRequest(final PermissionRequest request) {
                    runOnUiThread(() -> {
                        if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO)
                                != PackageManager.PERMISSION_GRANTED) {
                            ActivityCompat.requestPermissions(
                                    MainActivity.this,
                                    new String[]{Manifest.permission.RECORD_AUDIO},
                                    101
                            );
                        }
                        request.grant(request.getResources());
                    });
                }
            });
        }
    }
}
`;

for (const mainJava of findMainActivities(path.join("android", "app", "src", "main", "java"))) {
  const src = fs.readFileSync(mainJava, "utf8");
  const pkgMatch = src.match(/package\s+([^;]+);/);
  const pkg = pkgMatch ? pkgMatch[1].trim() : "com.noorreel.studio";
  const pluginPath = path.join(path.dirname(mainJava), "NoorReelGalleryPlugin.java");
  fs.writeFileSync(pluginPath, pluginTemplate(pkg), "utf8");
  fs.writeFileSync(mainJava, mainActivityTemplate(pkg), "utf8");
  console.log("Wrote NoorReelGalleryPlugin.java + patched MainActivity.java:", pkg);
}

// 3. Replace ALL Android launcher icons (legacy + round + Adaptive API 26+) & splash screens
//    with the user's COMPLETE NoorReel brand logo (matching #12102B background).
const resRoot = path.join("android", "app", "src", "main", "res");
if (fs.existsSync(resRoot)) {
  const fullIcon = fs.existsSync("public/android-launcher-full.png")
    ? "public/android-launcher-full.png"
    : "public/pwa-512x512.png";
  const adaptiveFg = fs.existsSync("public/android-adaptive-fg.png")
    ? "public/android-adaptive-fg.png"
    : fullIcon;
  const splashSrc = fs.existsSync("public/android-splash.png")
    ? "public/android-splash.png"
    : null;

  // Background color matching Main_2x_853b65f8.png (#12102B)
  const valuesDir = path.join(resRoot, "values");
  fs.mkdirSync(valuesDir, { recursive: true });
  fs.writeFileSync(
    path.join(valuesDir, "ic_launcher_background.xml"),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#12102B</color>\n</resources>\n`,
    "utf8"
  );

  // Adaptive icon XMLs (used by Android 8, 9, 10, 11, 12, 13, 14, 15 launchers!)
  const anydpiDir = path.join(resRoot, "mipmap-anydpi-v26");
  fs.mkdirSync(anydpiDir, { recursive: true });
  const adaptiveXml =
    `<?xml version="1.0" encoding="utf-8"?>\n` +
    `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n` +
    `    <background android:drawable="@color/ic_launcher_background"/>\n` +
    `    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n` +
    `</adaptive-icon>\n`;
  fs.writeFileSync(path.join(anydpiDir, "ic_launcher.xml"), adaptiveXml, "utf8");
  fs.writeFileSync(path.join(anydpiDir, "ic_launcher_round.xml"), adaptiveXml, "utf8");

  // All mipmap densities: full icon + round icon + adaptive foreground
  if (fs.existsSync(fullIcon) && fs.existsSync(adaptiveFg)) {
    for (const d of [
      "mipmap-mdpi",
      "mipmap-hdpi",
      "mipmap-xhdpi",
      "mipmap-xxhdpi",
      "mipmap-xxxhdpi",
    ]) {
      const mDir = path.join(resRoot, d);
      fs.mkdirSync(mDir, { recursive: true });
      fs.copyFileSync(fullIcon, path.join(mDir, "ic_launcher.png"));
      fs.copyFileSync(fullIcon, path.join(mDir, "ic_launcher_round.png"));
      fs.copyFileSync(adaptiveFg, path.join(mDir, "ic_launcher_foreground.png"));
    }
    console.log("Installed full NoorReel launcher & adaptive icons (all densities + v26 XML)");
  }

  // Replace splash screens wherever Capacitor generated drawable*/splash.png
  if (splashSrc) {
    let splashCount = 0;
    for (const entry of fs.readdirSync(resRoot, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.startsWith("drawable")) {
        const sp = path.join(resRoot, entry.name, "splash.png");
        if (fs.existsSync(sp)) {
          fs.copyFileSync(splashSrc, sp);
          splashCount += 1;
        }
      }
    }
    console.log(`Updated ${splashCount} Android splash screen(s) with full NoorReel logo`);
  }
}

