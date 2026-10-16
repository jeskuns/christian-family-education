// 全站断链体检：扫描所有 HTML 的 href/src + data.js 里动态引用的路径
const fs = require("fs");
const path = require("path");

const ROOT = __dirname.replace(/[\\/]scripts$/, "");
const missing = [];
const checked = { html: 0, jsRef: 0 };

// 1) 扫描 HTML 内的 href / src
function scanHtml(file) {
  const dir = path.dirname(file);
  const html = fs.readFileSync(file, "utf8");
  const re = /(?:href|src)\s*=\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const ref = m[1].trim();
    if (/^(https?:|mailto:|tel:|javascript:|#|data:)/i.test(ref)) continue;
    const target = path.normalize(path.join(dir, decodeURI(ref)));
    if (!fs.existsSync(target)) {
      missing.push({ from: path.relative(ROOT, file), ref, resolved: path.relative(ROOT, target), kind: "html" });
    }
    checked.html++;
  }
}

// 2) 解析 data.js 里的路径字符串（file:"..." | page:"..." | cover:"assets/..." | src:"assets/..."）
function scanDataJs() {
  const file = path.join(ROOT, "assets/js/data.js");
  const js = fs.readFileSync(file, "utf8");
  const re = /(?:file|page|cover|src)\s*:\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(js))) {
    const ref = m[1].trim();
    if (/^(https?:|mailto:|#|data:)/i.test(ref)) continue;
    if (!/\//.test(ref)) continue; // 跳过 emoji / 纯文本封面（如 🌱）
    const target = path.normalize(path.join(ROOT, decodeURI(ref)));
    if (!fs.existsSync(target)) {
      missing.push({ from: "assets/js/data.js", ref, resolved: path.relative(ROOT, target), kind: "data.js:" + (m[0].split(":")[0]) });
    }
    checked.jsRef++;
  }
}

// 递归收集 html
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "node_modules" || e.name === ".git" || e.name === "scripts") continue;
      walk(p);
    } else if (e.name.endsWith(".html")) {
      scanHtml(p);
    }
  }
}

walk(ROOT);
scanDataJs();

console.log("扫描完成：HTML 引用 " + checked.html + " 处，data.js 路径 " + checked.jsRef + " 处");
if (!missing.length) {
  console.log("✅ 未发现断链");
} else {
  console.log("❌ 发现 " + missing.length + " 处断链：\n");
  for (const x of missing) {
    console.log(`[${x.kind}] ${x.from}\n   引用: ${x.ref}\n   缺失: ${x.resolved}\n`);
  }
}
