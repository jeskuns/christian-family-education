// 家庭教育网站交互逻辑
(function () {
  "use strict";

  const bookGrid = document.getElementById("book-grid");
  const chipsBox = document.getElementById("chips");
  const searchInput = document.getElementById("search");
  const courseBox = document.getElementById("course-grid");
  const lectureBox = document.getElementById("lecture-box");

  // 弹窗 / 阅读器
  const modal = document.getElementById("modal");
  const mCover = document.getElementById("modal-cover");
  const mCat = document.getElementById("modal-cat");
  const mTitle = document.getElementById("modal-title");
  const mAuthor = document.getElementById("modal-author");
  const mDesc = document.getElementById("modal-desc");
  const mRead = document.getElementById("modal-read");
  const mDownload = document.getElementById("modal-download");

  const reader = document.getElementById("reader");
  const readerFrame = document.getElementById("reader-frame");
  const readerTitle = document.getElementById("reader-title");
  const readerClose = document.getElementById("reader-close");

  let activeCat = "all";
  let keyword = "";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
  function link(path) { return encodeURI(path); }

  // ---- 分类筛选条 ----
  function renderChips() {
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

  // ---- 书籍卡片 ----
  function renderBooks() {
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
        return `
        <article class="book" data-id="${b.id}">
          <div class="cover" style="background:linear-gradient(135deg, ${c.color}, ${c.color}cc)">
            <span class="fmt">${esc(b.format.toUpperCase())}</span>
            <span class="cat-icon">${c.icon}</span>
          </div>
          <div class="body">
            <span class="tag" data-cat="${b.category}">${c.icon} ${esc(c.name)}</span>
            <div class="title">${esc(b.title)}</div>
            ${b.author ? `<div class="author">${esc(b.author)}</div>` : ""}
            <div class="desc">${esc(b.desc)}</div>
            <div class="more">查看介绍 →</div>
          </div>
        </article>`;
      })
      .join("");

    // 卡片点击 → 显示书籍介绍
    bookGrid.querySelectorAll(".book").forEach((card) => {
      card.addEventListener("click", (e) => {
        const tag = e.target.closest(".tag");
        if (tag) {
          // 点击分类标签 → 按该分类筛选
          activeCat = tag.dataset.cat;
          renderChips();
          renderBooks();
          document.getElementById("books").scrollIntoView({ behavior: "smooth" });
          return;
        }
        openModal(Number(card.dataset.id));
      });
    });
  }

  // ---- 书籍介绍弹窗 ----
  function openModal(id) {
    const b = BOOKS.find((x) => x.id === id);
    if (!b) return;
    const c = CATEGORIES[b.category];
    mCover.style.background = `linear-gradient(135deg, ${c.color}, ${c.color}cc)`;
    mCover.textContent = c.icon;
    mCat.textContent = `${c.icon} ${c.name}`;
    mCat.style.color = c.color;
    mTitle.textContent = b.title;
    mAuthor.textContent = b.author ? "作者：" + b.author : "";
    mDesc.textContent = b.desc;
    mRead.dataset.file = b.file;
    mRead.dataset.fmt = b.format;
    mRead.dataset.title = b.title;
    mDownload.href = link(b.file);
    mDownload.download = "";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  // ---- 站内阅读器 ----
  function openReader(file, title, fmt) {
    closeModal();
    if (fmt === "pdf") {
      readerTitle.textContent = title;
      readerFrame.src = link(file);
      reader.hidden = false;
      document.body.style.overflow = "hidden";
    } else {
      // epub / mobi 浏览器无法直接渲染，退回新标签页打开
      window.open(link(file), "_blank", "noopener");
    }
  }
  function closeReader() {
    reader.hidden = true;
    readerFrame.src = "about:blank";
    document.body.style.overflow = "";
  }

  mRead.addEventListener("click", () => {
    openReader(mRead.dataset.file, mRead.dataset.title, mRead.dataset.fmt);
  });
  modal.querySelectorAll("[data-close]").forEach((el) =>
    el.addEventListener("click", closeModal)
  );
  readerClose.addEventListener("click", closeReader);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (!reader.hidden) closeReader(); else if (!modal.hidden) closeModal(); }
  });

  // ---- 课程 ----
  function renderCourses() {
    courseBox.innerHTML = COURSES.map((co) => {
      const files = co.files
        .map(
          (f) =>
            `<a class="file-link" href="${link(f.file)}" target="_blank" rel="noopener">
               <span>${esc(f.name)}</span><span class="ext">${esc(f.file.split(".").pop().toUpperCase())}</span>
             </a>`
        )
        .join("");
      return `
        <div class="course">
          <div class="top"><span class="emoji">${co.cover}</span><h3>${esc(co.title)}</h3></div>
          <p class="desc">${esc(co.desc)}</p>
          <div class="files">${files}</div>
        </div>`;
    }).join("");
  }

  // ---- 讲座 ----
  function renderLectures() {
    lectureBox.innerHTML = LECTURES.map(
      (le) => `
      <div class="lecture-card">
        <video controls preload="metadata" src="${link(le.file)}"></video>
        <div class="lecture-meta">
          <h3>${esc(le.title)}</h3>
          <p>${esc(le.desc)}</p>
        </div>
      </div>`
    ).join("");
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
  renderLectures();

  const statBooks = document.getElementById("stat-books");
  const statCourses = document.getElementById("stat-courses");
  const statLectures = document.getElementById("stat-lectures");
  if (statBooks) statBooks.textContent = BOOKS.length;
  if (statCourses) statCourses.textContent = COURSES.length;
  if (statLectures) statLectures.textContent = LECTURES.length;
})();
