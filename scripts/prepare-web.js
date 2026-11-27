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

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const rootIndex = path.join(rootDir, "index.html");
if (fs.existsSync(rootIndex)) {
  fs.copyFileSync(rootIndex, path.join(outDir, "index.html"));
}

const srcIndex = path.join(rootDir, "src", "index.html");
if (!fs.existsSync(rootIndex) && fs.existsSync(srcIndex)) {
  fs.copyFileSync(srcIndex, path.join(outDir, "index.html"));
}

copyRecursive(path.join(rootDir, "src"), path.join(outDir, "src"));

console.log("Da chuan bi thu muc www/ thanh cong.");
