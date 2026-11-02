// 共享站点导航：顶部品牌栏 + 底部 Tab 栏（iOS 风格）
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

  // 子目录页面（courses/、topics/）需要 ../ 前缀
  const dir = location.pathname.substring(0, location.pathname.lastIndexOf("/"));
  const base = dir.split("/").filter(Boolean).length > 0 ? "../" : "";
  const current = root.dataset.page || "";
  const currentLabel = (PAGES.find((p) => p.key === current) || {}).label || "";

  // 顶部品牌栏（PC 显示横向导航；手机隐藏，由底部 Tab 栏承担）
  root.classList.add("nav");
  root.innerHTML =
    `<div class="wrap nav-inner">` +
      `<a class="brand" href="${base}index.html"><span class="logo">❤</span><span>家庭教育</span></a>` +
      `<nav class="nav-links">` +
        PAGES.map((p) => `<a href="${base}${p.href}" class="${p.key === current ? "active" : ""}">${p.label}</a>`).join("") +
      `</nav>` +
      (currentLabel ? `<span class="nav-cur">${currentLabel}</span>` : "") +
    `</div>`;

  var _navInner = root.querySelector(".nav-inner");
  if (_navInner) { var _pd = document.createElement("div"); _pd.className = "palette-picker"; _pd.innerHTML = PALETTE_DOTS; _navInner.appendChild(_pd); }

  // 底部 Tab 栏（主导航）
  const tabbar = document.createElement("nav");
  tabbar.className = "app-tabbar";
  tabbar.innerHTML = PAGES.map(
    (p) =>
      `<button class="app-tab ${p.key === current ? "active" : ""}" data-href="${base}${p.href}">` +
        `<span class="ico">${p.icon}</span><span class="lbl">${p.label}</span>` +
      `</button>`
  ).join("");
  document.body.appendChild(tabbar);
  tabbar.querySelectorAll(".app-tab").forEach((b) =>
    b.addEventListener("click", () => { location.href = b.dataset.href; })
  );
})();

(function(){
  var KEY='fe-palette';
  var P=["monet","matisse","morandi","macaron","rococo","vangogh","hokusai"];
  function apply(n){if(P.indexOf(n)===-1)return false;document.documentElement.setAttribute('data-palette',n);try{localStorage.setItem(KEY,n);}catch(e){}sync();return true;}
  function sync(){var c=document.documentElement.getAttribute('data-palette');var d=document.querySelectorAll('.palette-dot');for(var i=0;i<d.length;i++){d[i].setAttribute('aria-pressed',d[i].getAttribute('data-palette')===c?'true':'false');}}
  function init(){var cur=document.documentElement.getAttribute('data-palette');var d=document.querySelectorAll('.palette-dot');for(var i=0;i<d.length;i++){(function(b){b.addEventListener('click',function(){apply(b.getAttribute('data-palette'));});})(d[i]);if(d[i].getAttribute('data-palette')===cur)d[i].setAttribute('aria-pressed','true');}try{var s=localStorage.getItem(KEY);if(s&&s!==cur)apply(s);}catch(e){}}
  if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
})();
