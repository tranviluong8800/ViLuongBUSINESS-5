const fs = require("fs");
const path = require("path");

const rootDir = process.cwd();
const outDir = path.join(rootDir, "www");

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function ensureAndroidPermissions() {
  const manifestPath = path.join(rootDir, "android", "app", "src", "main", "AndroidManifest.xml");
  if (!fs.existsSync(manifestPath)) return;

  let xml = fs.readFileSync(manifestPath, "utf8");
  const requiredPermissions = [
    '<uses-permission android:name="android.permission.INTERNET" />',
    '<uses-permission android:name="android.permission.RECORD_AUDIO" />',
    '<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />',
    '<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />',
    '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />'
  ];

  for (const perm of requiredPermissions) {
    if (!xml.includes(perm)) {
      xml = xml.replace(/<manifest([^>]*)>/, `<manifest$1>\n    ${perm}`);
    }
  }

  fs.writeFileSync(manifestPath, xml, "utf8");
  console.log("Da cap nhat quyen AndroidManifest.xml thanh cong.");
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const rootIndex = path.join(rootDir, "index.html");
const srcIndex = path.join(rootDir, "src", "index.html");

if (fs.existsSync(rootIndex)) {
  fs.copyFileSync(rootIndex, path.join(outDir, "index.html"));
} else if (fs.existsSync(srcIndex)) {
  fs.copyFileSync(srcIndex, path.join(outDir, "index.html"));
}

copyRecursive(path.join(rootDir, "src"), path.join(outDir, "src"));
ensureAndroidPermissions();

console.log("Da chuan bi thu muc www/ thanh cong.");
