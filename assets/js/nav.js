// 共享站点导航：注入到 <div id="nav-root" data-page="xxx"></div>
(function () {
  const PAGES = [
    { key: "index",    label: "首页",     href: "index.html",     icon: "🏠" },
    { key: "methods",  label: "教育方法", href: "methods.html",   icon: "🧭" },
    { key: "books",    label: "书库",     href: "books.html",     icon: "📖" },
    { key: "courses",  label: "系统课程", href: "courses.html",   icon: "🎓" },
    { key: "lectures", label: "主题讲座", href: "lectures.html",  icon: "🎤" },
  ];
  const root = document.getElementById("nav-root");
  if (!root) return;
  root.classList.add("nav");
  // 子目录页面（courses/、topics/）需要 ../ 前缀
  const dir = location.pathname.substring(0, location.pathname.lastIndexOf("/"));
  const base = dir.split("/").filter(Boolean).length > 0 ? "../" : "";
  const current = root.dataset.page || "";
  const links = PAGES.map(
    (p) => `<a href="${base}${p.href}" class="${p.key === current ? "active" : ""}">${p.icon} ${p.label}</a>`
  ).join("");
  root.innerHTML =
    `<div class="wrap">` +
      `<a class="brand" href="${base}index.html"><span class="logo">❤</span><span>家庭教育</span></a>` +
      `<button class="nav-toggle" aria-label="菜单">☰</button>` +
      `<div class="nav-links">${links}</div>` +
    `</div>`;

  // 移动端折叠
  const toggle = root.querySelector(".nav-toggle");
  const linksBox = root.querySelector(".nav-links");
  if (toggle) {
    toggle.addEventListener("click", () => linksBox.classList.toggle("open"));
  }
  linksBox.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => linksBox.classList.remove("open"))
  );
})();
