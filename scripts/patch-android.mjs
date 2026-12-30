import fs from "fs";
import path from "path";

// 1. Patch AndroidManifest.xml with network/audio permissions & cleartext support
const manifestPath = path.join("android", "app", "src", "main", "AndroidManifest.xml");
if (fs.existsSync(manifestPath)) {
  let xml = fs.readFileSync(manifestPath, "utf8");
  const requiredPermissions = [
    "android.permission.INTERNET",
    "android.permission.ACCESS_NETWORK_STATE",
    "android.permission.WAKE_LOCK",
  ];
  for (const perm of requiredPermissions) {
    if (!xml.includes(perm)) {
      xml = xml.replace(
        /<manifest([^>]*)>/,
        `<manifest$1>\n    <uses-permission android:name="${perm}" />`
      );
    }
  }
  if (!xml.includes("android:usesCleartextTraffic")) {
    xml = xml.replace(/<application/, `<application android:usesCleartextTraffic="true"`);
  }
  fs.writeFileSync(manifestPath, xml, "utf8");
  console.log("Patched AndroidManifest.xml");
} else {
  console.warn("AndroidManifest.xml not found, skipping manifest patch.");
}

// 2. Patch MainActivity.java so WebView allows direct Qari audio playback & streaming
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

const webSettingsSnippet = [
  "        if (this.getBridge() != null && this.getBridge().getWebView() != null) {",
  "            WebSettings ws = this.getBridge().getWebView().getSettings();",
  "            ws.setMediaPlaybackRequiresUserGesture(false);",
  "            ws.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);",
  "            ws.setDomStorageEnabled(true);",
  "            ws.setJavaScriptEnabled(true);",
  "        }",
].join("\n");

const onCreateBlock = [
  "",
  "    @Override",
  "    public void onCreate(Bundle savedInstanceState) {",
  "        super.onCreate(savedInstanceState);",
  webSettingsSnippet,
  "    }",
  "}",
  "",
].join("\n");

for (const mainJava of findMainActivities(path.join("android", "app", "src", "main", "java"))) {
  let src = fs.readFileSync(mainJava, "utf8");
  if (src.includes("setMediaPlaybackRequiresUserGesture")) {
    console.log("MainActivity already patched:", mainJava);
    continue;
  }

  if (!src.includes("import android.os.Bundle;")) {
    src = src.replace(
      /package ([^;]+);/,
      "package $1;\n\nimport android.os.Bundle;\nimport android.webkit.WebSettings;"
    );
  } else if (!src.includes("import android.webkit.WebSettings;")) {
    src = src.replace(
      "import android.os.Bundle;",
      "import android.os.Bundle;\nimport android.webkit.WebSettings;"
    );
  }

  if (/(public|protected)\s+void\s+onCreate\s*\([^)]*\)\s*\{/.test(src)) {
    src = src.replace(/(super\.onCreate\([^)]*\);)/, `$1\n${webSettingsSnippet}`);
  } else if (/\}\s*$/.test(src)) {
    src = src.replace(/\}\s*$/, onCreateBlock);
  } else {
    console.warn("Could not find class closing brace in:", mainJava);
    continue;
  }

  fs.writeFileSync(mainJava, src, "utf8");
  console.log("Patched MainActivity.java:", mainJava);
}
