/* 家庭教育 · 书库/讲座页「新收录」渲染：读取管线生成的 assets/js/auto-data.js */
(function () {
  function esc(s) {
    return (s || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function cover(img) {
    return img
      ? '<img class="auto-cover" src="' + esc(img) + '" alt="" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'">'
      : "";
  }
  function bookCard(b) {
    return (
      '<a class="auto-card" href="' + esc(b.url) + '" target="_blank" rel="noopener">' +
      cover(b.image) +
      '<div class="auto-body">' +
      '<div class="auto-meta"><span>' + esc(b.source || "") + "</span><span>" + esc(b.published || "") + "</span></div>" +
      "<h4>" + esc(b.title) + "</h4>" +
      (b.summary ? '<p class="desc">' + esc(b.summary) + "</p>" : "") +
      '<div class="auto-go">查看详情 →</div>' +
      "</div></a>"
    );
  }
  function lectureCard(l) {
    return (
      '<a class="auto-card" href="' + esc(l.url) + '" target="_blank" rel="noopener">' +
      cover(l.image) +
      '<div class="auto-body">' +
      '<div class="auto-meta"><span>' + esc(l.source || "") + "</span><span>" + esc(l.published || "") + "</span></div>" +
      "<h4>" + esc(l.title) + "</h4>" +
      (l.summary ? '<p class="desc">' + esc(l.summary) + "</p>" : "") +
      '<div class="auto-go">观看 / 详情 →</div>' +
      "</div></a>"
    );
  }
  function render() {
    var d = window.AUTO_DATA;
    if (!d) return;
    var booksSec = document.getElementById("auto-books-section");
    var booksEl = document.getElementById("auto-books");
    if (booksEl && d.books && d.books.length) {
      if (booksSec) booksSec.hidden = false;
      booksEl.innerHTML = d.books.map(bookCard).join("");
    }
    var lecSec = document.getElementById("auto-lectures-section");
    var lecEl = document.getElementById("auto-lectures");
    if (lecEl && d.lectures && d.lectures.length) {
      if (lecSec) lecSec.hidden = false;
      lecEl.innerHTML = d.lectures.map(lectureCard).join("");
    }
  }
  if (document.readyState !== "loading") render();
  else document.addEventListener("DOMContentLoaded", render);
})();
