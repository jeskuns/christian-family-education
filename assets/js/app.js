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

  // ---- 书籍卡片（点击打开介绍弹窗） ----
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
        <div class="book${localOnly ? " local-only" : ""}" data-id="${b.id}" role="button" tabindex="0">
          <div class="cover" style="background-image:${b.img ? `url('${esc(b.img)}'), ` : ''}url('assets/img/book-placeholder.svg'), linear-gradient(135deg, ${c.color}, ${c.color}aa)">
            <span class="fmt">${esc(fmt)}</span>
            ${localOnly ? '<span class="fmt local">仅本地</span>' : ""}
            <span class="cat-icon">${c.icon}</span>
            <span class="cover-title">${esc(b.title)}</span>
            ${b.author ? `<span class="cover-author">${esc(b.author)}</span>` : ""}
            <span class="cover-open">查看介绍 →</span>
          </div>
          <div class="body">
            <div class="tag-row">
              <span class="tag" data-cat="${b.category}" style="border-color:${c.color}66;color:${c.color}">${c.icon} ${esc(c.name)}</span>
              ${fmt ? `<span class="tag fmt">${esc(fmt)}</span>` : ""}
              ${localOnly ? `<span class="tag local">仅本地</span>` : ""}
            </div>
            <div class="desc">${esc(b.desc)}</div>
            ${localOnly ? '<div class="local-note">文件超过 20MB，线上未部署，请从本地资料库打开</div>' : ""}
          </div>
        </div>`;
      })
      .join("");

    // 点击卡片 → 打开介绍弹窗
    bookGrid.querySelectorAll(".book").forEach((card) => {
      card.addEventListener("click", () => openBookModal(+card.dataset.id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openBookModal(+card.dataset.id);
        }
      });
    });

    // 分类标签点击 → 按该分类筛选（不触发弹窗）
    bookGrid.querySelectorAll(".book .tag").forEach((tag) => {
      tag.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        activeCat = tag.dataset.cat;
        renderChips();
        renderBooks();
        const anchor = document.getElementById("books");
        if (anchor) anchor.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  /* ============================================================
     书籍介绍弹窗：介绍 / 预览 / 下载 三个标签
     预览：PDF 直接用浏览器内嵌阅读器，EPUB 加载 epub.js 专门阅读器
     ============================================================ */
  const modalState = { book: null, previewReady: false, rendition: null, epubBook: null };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error("脚本加载失败: " + src));
      document.head.appendChild(s);
    });
  }

  // epub.js 依赖 JSZip（其 dist 未内置），需先加载 JSZip
  function loadEpubJs() {
    if (window.ePub) return Promise.resolve();
    if (!loadEpubJs._p) {
      loadEpubJs._p = (window.JSZip ? Promise.resolve()
        : loadScript("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js")
      ).then(() => loadScript("https://cdn.jsdelivr.net/npm/epubjs@0.3/dist/epub.min.js"));
    }
    return loadEpubJs._p;
  }

  function ensureBookModal() {
    let mask = document.getElementById("book-modal");
    if (mask) return mask;
    mask = document.createElement("div");
    mask.id = "book-modal";
    mask.className = "bm-mask";
    mask.innerHTML = `
      <div class="bm-card" role="dialog" aria-modal="true">
        <button class="bm-close" aria-label="关闭">✕</button>
        <div class="bm-tabs">
          <button class="bm-tab active" data-tab="intro">📖 介绍</button>
          <button class="bm-tab" data-tab="preview">👁 预览</button>
          <button class="bm-tab" data-tab="download">⬇️ 下载</button>
        </div>
        <div class="bm-body">
          <div class="bm-pane bm-pane-intro active"></div>
          <div class="bm-pane bm-pane-preview"></div>
          <div class="bm-pane bm-pane-download"></div>
        </div>
      </div>`;
    document.body.appendChild(mask);

    mask.addEventListener("click", (e) => { if (e.target === mask) closeBookModal(); });
    mask.querySelector(".bm-close").addEventListener("click", closeBookModal);
    mask.querySelectorAll(".bm-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchBookTab(tab.dataset.tab));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mask.classList.contains("open")) closeBookModal();
    });
    return mask;
  }

  function destroyPreview() {
    if (modalState.rendition) {
      try { modalState.rendition.destroy(); } catch (e) {}
      modalState.rendition = null;
    }
    if (modalState.epubBook) {
      try { modalState.epubBook.destroy(); } catch (e) {}
      modalState.epubBook = null;
    }
    const pane = document.querySelector(".bm-pane-preview");
    if (pane) pane.innerHTML = "";
    modalState.previewReady = false;
  }

  function closeBookModal() {
    const mask = document.getElementById("book-modal");
    if (!mask) return;
    mask.classList.remove("open");
    document.body.classList.remove("bm-lock");
    destroyPreview();
    modalState.book = null;
  }

  function switchBookTab(name) {
    const mask = document.getElementById("book-modal");
    if (!mask) return;
    mask.querySelectorAll(".bm-tab").forEach((t) =>
      t.classList.toggle("active", t.dataset.tab === name)
    );
    mask.querySelectorAll(".bm-pane").forEach((p) =>
      p.classList.toggle("active", p.classList.contains("bm-pane-" + name))
    );
    if (name === "preview" && !modalState.previewReady) buildPreview();
  }

  function buildPreview() {
    const b = modalState.book;
    const pane = document.querySelector(".bm-pane-preview");
    if (!b || !pane) return;
    modalState.previewReady = true;

    const localOnly = LOCAL_ONLY_BOOKS.indexOf(b.id) !== -1;
    const localNote = localOnly
      ? `<div class="bm-note">⚠️ 该书文件超过 20MB，线上未部署，仅本地资料库可预览；若下方空白属正常现象。</div>`
      : "";

    if (b.format === "pdf") {
      pane.innerHTML = localNote + `
        <iframe class="bm-frame" src="${link(b.file)}#view=FitH" title="${esc(b.title)}"></iframe>
        <div class="bm-preview-foot">
          <a href="${link(b.file)}" target="_blank" rel="noopener">在浏览器新标签页打开 ↗</a>
        </div>`;
      return;
    }

    if (b.format === "epub") {
      pane.innerHTML = localNote + `
        <div class="bm-reader-wrap">
          <button class="bm-arrow bm-prev" aria-label="上一页">‹</button>
          <div class="bm-reader" id="bm-reader"></div>
          <button class="bm-arrow bm-next" aria-label="下一页">›</button>
        </div>
        <div class="bm-preview-foot"><span class="bm-reader-status">正在加载 EPUB 阅读器…</span></div>`;
      const status = pane.querySelector(".bm-reader-status");
      loadEpubJs()
        .then(() => {
          const area = pane.querySelector("#bm-reader");
          const book = window.ePub(link(b.file));
          const rendition = book.renderTo(area, {
            width: "100%", height: "100%", flow: "paginated", spread: "none",
          });
          modalState.epubBook = book;
          modalState.rendition = rendition;
          rendition.display();
          rendition.on("relocated", () => {
            status.textContent = "使用左右箭头或键盘方向键翻页";
          });
          const prev = pane.querySelector(".bm-prev");
          const next = pane.querySelector(".bm-next");
          prev.addEventListener("click", () => rendition.prev());
          next.addEventListener("click", () => rendition.next());
          const keyHandler = (e) => {
            if (!modalState.rendition) return;
            if (e.key === "ArrowLeft") rendition.prev();
            if (e.key === "ArrowRight") rendition.next();
          };
          document.addEventListener("keydown", keyHandler);
          rendition.on("destroy", () => document.removeEventListener("keydown", keyHandler));
        })
        .catch(() => {
          status.textContent = "EPUB 阅读器加载失败（可能是网络问题），请改用下载后阅读。";
        });
      return;
    }

    // mobi 等其他格式：浏览器无法直接预览
    pane.innerHTML = `
      <div class="bm-unsupported">
        <div class="emo">📕</div>
        <div class="t">${esc((b.format || "").toUpperCase())} 格式暂不支持在线预览</div>
        <div class="muted">请切换到「下载」标签，下载后用 Kindle、静读天下等阅读器打开。</div>
      </div>`;
  }

  function openBookModal(id) {
    const b = BOOKS.find((x) => x.id === id);
    if (!b) return;
    const mask = ensureBookModal();
    destroyPreview();
    modalState.book = b;

    const c = CATEGORIES[b.category];
    const fmt = (b.format || "").toUpperCase();
    const localOnly = LOCAL_ONLY_BOOKS.indexOf(b.id) !== -1;
    const fileName = b.file.split("/").pop();

    mask.querySelector(".bm-pane-intro").innerHTML = `
      <div class="bm-intro">
        <div class="bm-cover" style="background:linear-gradient(135deg, ${c.color}, ${c.color}aa)">
          <span class="fmt">${esc(fmt)}</span>
          <span class="cat-icon">${c.icon}</span>
          <span class="cover-title">${esc(b.title)}</span>
          ${b.author ? `<span class="cover-author">${esc(b.author)}</span>` : ""}
        </div>
        <div class="bm-meta">
          <h2>${esc(b.title)}</h2>
          ${b.author ? `<div class="bm-author">作者：${esc(b.author)}</div>` : ""}
          <div class="bm-tags">
            <span class="bm-tag">${c.icon} ${esc(c.name)}</span>
            <span class="bm-tag">${esc(fmt)}</span>
            ${localOnly ? '<span class="bm-tag warn">仅本地可读</span>' : ""}
          </div>
          <p class="bm-desc">${esc(b.desc)}</p>
          ${localOnly ? '<div class="bm-note">⚠️ 文件超过 20MB，线上未部署，仅本地资料库可预览与下载。</div>' : ""}
          <div class="bm-actions">
            <button class="btn btn-primary" data-go="preview">👁 在线预览</button>
            <button class="btn btn-ghost" data-go="download">⬇️ 下载书籍</button>
          </div>
        </div>
      </div>`;

    mask.querySelector(".bm-pane-download").innerHTML = `
      <div class="bm-download">
        <div class="emo">📦</div>
        <div class="bm-file-name">${esc(fileName)}</div>
        <div class="muted">格式：${esc(fmt)}${localOnly ? " · 仅本地资料库可用（线上未部署）" : ""}</div>
        <a class="btn btn-primary bm-dl-btn" href="${link(b.file)}" download>⬇️ 下载到本地</a>
        <a class="bm-open-link" href="${link(b.file)}" target="_blank" rel="noopener">或直接在浏览器新标签页打开 ↗</a>
      </div>`;

    mask.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => switchBookTab(btn.dataset.go));
    });

    // 重置到「介绍」标签
    mask.querySelectorAll(".bm-tab").forEach((t) =>
      t.classList.toggle("active", t.dataset.tab === "intro")
    );
    mask.querySelectorAll(".bm-pane").forEach((p) =>
      p.classList.toggle("active", p.classList.contains("bm-pane-intro"))
    );

    mask.classList.add("open");
    document.body.classList.add("bm-lock");
  }

  // ---- 课程 ----
  function renderCourses() {
    if (!courseBox) return;
    courseBox.innerHTML = COURSES.map((co) => {
      const files = co.files
        .map((f) => {
          const ext = esc(f.file.split(".").pop().toUpperCase());
          if (f.localOnly) {
            return `<span class="file-link local" title="文件过大，线上未部署，请从本地资料库获取">
               <span>${esc(f.name)}</span><span class="ext">仅本地 · ${ext}</span>
             </span>`;
          }
          return `<a class="file-link" href="${link(f.file)}" target="_blank" rel="noopener">
               <span>${esc(f.name)}</span><span class="ext">${ext}</span>
             </a>`;
        })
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
        <div class="topic-cover" style="background-image:${t.cover ? `url('${esc(t.cover)}')` : 'linear-gradient(135deg,var(--primary),var(--sage))'}">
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
      media = `<div class="lec-pending"><span class="emo">🎬</span><div class="t">本地资料库视频</div>
        <div class="muted">文件较大未随仓库上线，线上无法播放；请在本地资料库打开，或见下方来源标注在各平台观看。</div></div>`;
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
