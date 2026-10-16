// 家庭教育网站交互逻辑
(function () {
  "use strict";

  const bookGrid = document.getElementById("book-grid");
  const chipsBox = document.getElementById("chips");
  const searchInput = document.getElementById("search");
  const courseBox = document.getElementById("course-grid");
  const topicGrid = document.getElementById("topic-grid");
  const topicLectures = document.getElementById("topic-lectures");
  const methodGrid = document.getElementById("method-grid");
  const faithGrid = document.getElementById("faith-grid");
  const churchGrid = document.getElementById("church-grid");

  let activeCat = "all";
  let keyword = "";

  // 超过 Cloudflare Pages 单文件 20MB 上限、未随仓库上线的书籍（本地可读，线上会提示）
  const LOCAL_ONLY_BOOKS = [6, 7, 25, 26, 27, 29, 30, 32, 36, 37, 40, 42];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
  function link(path) { return encodeURI(path); }

  // ---- 分类筛选条 ----
  function renderChips() {
    if (!chipsBox) return;
    const items = [{ key: "all", name: "全部", icon: "📚" }].concat(
      Object.keys(CATEGORIES).map((k) => ({
        key: k, name: CATEGORIES[k].name, icon: CATEGORIES[k].icon,
      }))
    );
    chipsBox.innerHTML = items
      .map(
        (it) =>
          `<button class="chip ${it.key === activeCat ? "active" : ""}" data-cat="${it.key}">${it.icon} ${esc(it.name)}</button>`
      )
      .join("");
    chipsBox.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.cat;
        renderChips();
        renderBooks();
      });
    });
  }

  // ---- 书籍卡片（直接链接到文件） ----
  function renderBooks() {
    if (!bookGrid) return;
    const kw = keyword.trim().toLowerCase();
    const list = BOOKS.filter((b) => {
      const okCat = activeCat === "all" || b.category === activeCat;
      if (!okCat) return false;
      if (!kw) return true;
      const hay = (b.title + " " + b.author + " " + b.desc).toLowerCase();
      return hay.includes(kw);
    });

    if (!list.length) {
      bookGrid.innerHTML = `<div class="empty">没有找到匹配的书籍，换个关键词试试～</div>`;
      return;
    }

    bookGrid.innerHTML = list
      .map((b) => {
        const c = CATEGORIES[b.category];
        const fmt = (b.format || "").toUpperCase();
        const localOnly = LOCAL_ONLY_BOOKS.indexOf(b.id) !== -1;
        return `
        <a class="book${localOnly ? " local-only" : ""}" href="${link(b.file)}" target="_blank" rel="noopener">
          <div class="cover" style="background:linear-gradient(135deg, ${c.color}, ${c.color}aa)">
            <span class="fmt">${esc(fmt)}</span>
            ${localOnly ? '<span class="fmt local">仅本地</span>' : ""}
            <span class="cat-icon">${c.icon}</span>
            <span class="cover-title">${esc(b.title)}</span>
            ${b.author ? `<span class="cover-author">${esc(b.author)}</span>` : ""}
            <span class="cover-open">${localOnly ? "本地打开 →" : "打开书籍 →"}</span>
          </div>
          <div class="body">
            <span class="tag" data-cat="${b.category}">${c.icon} ${esc(c.name)}</span>
            <div class="desc">${esc(b.desc)}</div>
            ${localOnly ? '<div class="local-note">文件超过 20MB，线上未部署，请从本地资料库打开</div>' : ""}
          </div>
        </a>`;
      })
      .join("");

    // 分类标签点击 → 按该分类筛选（阻止跳转）
    bookGrid.querySelectorAll(".book .tag").forEach((tag) => {
      tag.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        activeCat = tag.dataset.cat;
        renderChips();
        renderBooks();
        document.getElementById("books").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // ---- 课程 ----
  function renderCourses() {
    if (!courseBox) return;
    courseBox.innerHTML = COURSES.map((co) => {
      const files = co.files
        .map(
          (f) =>
            `<a class="file-link" href="${link(f.file)}" target="_blank" rel="noopener">
               <span>${esc(f.name)}</span><span class="ext">${esc(f.file.split(".").pop().toUpperCase())}</span>
             </a>`
        )
        .join("");
      const page = co.page
        ? `<a class="page-link" href="${encodeURI(co.page)}"><span>📖 图文导读</span><span class="go">进入课程页 →</span></a>`
        : "";
      return `
        <div class="course">
          <div class="top"><span class="emoji">${co.cover}</span><h3>${esc(co.title)}</h3></div>
          <p class="desc">${esc(co.desc)}</p>
          ${page}
          <div class="files">${files}</div>
        </div>`;
    }).join("");
  }

  // ---- 主题讲座：主题卡片 ----
  function renderTopics() {
    if (!topicGrid || !TOPICS) return;
    topicGrid.innerHTML = TOPICS.map(
      (t) => `
      <a class="topic-card" href="${encodeURI(t.page)}">
        <div class="topic-cover" style="background-image:url('${esc(t.cover)}')">
          <span class="topic-icon">${esc(t.icon)}</span>
        </div>
        <div class="topic-body">
          <h3>${esc(t.title)}</h3>
          <p>${esc(t.desc)}</p>
          <span class="topic-go">进入主题 →</span>
        </div>
      </a>`
    ).join("");
  }

  // ---- 主题内讲座列表（用于 topics/*.html） ----
  function lectureCard(le) {
    const speaker = le.speaker ? `<span class="lec-speaker">主讲：${esc(le.speaker)}</span>` : "";
    const source = le.source ? `<span class="lec-source">${esc(le.source)}</span>` : "";
    let media;
    if (le.page) {
      media = `<a class="lec-page" href="${link(le.page)}" target="_blank" rel="noopener">
        <span class="emo">📑</span>
        <div class="t">翻页课件 · 点击查看</div>
        <div class="muted">逐页翻阅的图文课件（新标签页打开）</div>
      </a>`;
    } else if (le.file && !le.localOnly) {
      media = `<video controls preload="metadata" src="${link(le.file)}"></video>`;
    } else if (le.file && le.localOnly) {
      media = `<video controls preload="metadata" src="${link(le.file)}"></video>
        <div class="local-note">视频文件较大，线上未部署；本地资料库可正常播放，或见下方来源标注在各平台观看。</div>`;
    } else {
      media = `<div class="lec-pending"><span class="emo">🎬</span><div class="t">视频待补充</div>
        <div class="muted">${esc(le.source || "可于对应平台或本地资料库观看")}</div></div>`;
    }
    const watch = le.url
      ? `<a class="lec-link" href="${esc(le.url)}" target="_blank" rel="noopener">${esc(le.linkLabel || "前往观看")} →</a>`
      : "";
    return `<div class="lecture-card">
      ${media}
      <div class="lecture-meta">
        <h3>${esc(le.title)}</h3>
        <p>${esc(le.desc)}</p>
        <div class="lec-tags">${speaker}${source}</div>
        ${watch}
      </div>
    </div>`;
  }
  function renderTopicLectures() {
    if (!topicLectures || !LECTURES) return;
    const tid = topicLectures.dataset.topic;
    const list = LECTURES.filter((l) => l.topic === tid);
    topicLectures.innerHTML = list.length
      ? list.map(lectureCard).join("")
      : `<div class="empty">该主题内容整理中，敬请期待。</div>`;
  }

  // ---- 教育方法 / 信仰根基 ----
  function renderMethods() {
    if (!methodGrid || !window.Methods) return;
    const html = window.Methods.render();
    methodGrid.innerHTML = html.methods;
    if (faithGrid) faithGrid.innerHTML = html.faith;
    if (churchGrid) churchGrid.innerHTML = html.church;
  }

  // ---- 搜索 ----
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      keyword = e.target.value;
      renderBooks();
    });
  }

  // ---- 初始化 ----
  renderChips();
  renderBooks();
  renderCourses();
  renderTopics();
  renderTopicLectures();
  renderMethods();

  const statBooks = document.getElementById("stat-books");
  const statCourses = document.getElementById("stat-courses");
  const statLectures = document.getElementById("stat-lectures");
  const statMethods = document.getElementById("stat-methods");
  if (statBooks) statBooks.textContent = BOOKS.length;
  if (statCourses) statCourses.textContent = COURSES.length;
  if (statLectures) statLectures.textContent = (TOPICS ? TOPICS.length : 0);
  if (statMethods) {
    const total = (window.METHODS ? window.METHODS.length : 0) +
                  (window.CHURCH_EDU ? window.CHURCH_EDU.length : 0);
    statMethods.textContent = total;
  }
})();
