/* AI时代的家庭教育 · 翻页课件 脚本（独立文件，与主项目无关） */
(function(){
  var stage = document.getElementById('stage');
  var slides = Array.prototype.slice.call(stage.querySelectorAll('.slide'));
  var total = slides.length;
  var cur = 0;
  var videoSlide = 6; /* 视频页索引（从 0 开始） */
  var CHROME_H = 58;  /* 底部操作栏高度，缩放时预留 */
  var video = document.getElementById('lectureVideo');

  /* ---- 缩放舞台：translate(-50%,-50%) + scale，任何窗口尺寸都精确居中 ---- */
  function fit(){
    var s = Math.min(window.innerWidth/1600, (window.innerHeight-CHROME_H)/900);
    stage.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }
  window.addEventListener('resize', fit); fit();

  /* ---- 翻页 ---- */
  function update(){
    document.getElementById('progress').style.width = ((cur+1)/total*100) + '%';
    document.getElementById('counter').innerHTML = '<b>' + (cur+1) + '</b> / ' + total;
    Array.prototype.forEach.call(document.querySelectorAll('#tocList .row'), function(r,i){
      r.classList.toggle('cur', i === cur);
    });
    if (cur !== videoSlide && video && !video.paused) video.pause();
    try { history.replaceState(null, '', '#s' + (cur+1)); } catch(e){}
  }
  function go(n){
    n = Math.max(0, Math.min(total-1, n));
    if (n === cur) return;
    var dir = n > cur ? 1 : -1;
    var oldS = slides[cur], newS = slides[n];
    oldS.classList.remove('active');
    oldS.classList.add(dir > 0 ? 'exit-left' : 'exit-right');
    setTimeout(function(){ oldS.classList.remove('exit-left','exit-right'); }, 600);
    newS.classList.remove('exit-left','exit-right');
    void newS.offsetWidth;
    newS.classList.add('active');
    cur = n; update();
  }
  function next(){ go(cur+1); }
  function prev(){ go(cur-1); }

  document.getElementById('btnNext').addEventListener('click', next);
  document.getElementById('btnPrev').addEventListener('click', prev);

  /* ---- 键盘 ---- */
  document.addEventListener('keydown', function(e){
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' '){ e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp'){ e.preventDefault(); prev(); }
    else if (k === 'Home'){ go(0); }
    else if (k === 'End'){ go(total-1); }
    else if (k === 't' || k === 'T'){ toggleToc(); }
    else if (k === 'f' || k === 'F'){ toggleFs(); }
    else if (k === 'Escape'){ closeToc(); var tm = document.getElementById('topicModal'); if (tm) tm.classList.remove('open'); }
  });

  /* ---- 触屏 ---- */
  var tx = 0, ty = 0;
  stage.addEventListener('touchstart', function(e){ tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, {passive:true});
  stage.addEventListener('touchend', function(e){
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? next() : prev(); }
  }, {passive:true});

  /* ---- 目录浮层 ---- */
  var tocEl = document.getElementById('toc');
  var tocList = document.getElementById('tocList');
  var sections = ['首页','目录','AI 介绍','AI 介绍','AI 介绍','AI 介绍','视频播放','内容总结','内容总结','内容总结','内容总结','内容总结','内容总结','问题研讨','结语'];
  var html = '', lastGroup = '';
  slides.forEach(function(s, i){
    var g = sections[i] || '';
    if (g && g !== lastGroup){ html += '<div class="group">' + g + '</div>'; lastGroup = g; }
    html += '<div class="row" data-i="' + i + '"><span class="no">' + String(i+1).padStart(2,'0') + '</span><span class="t">' + s.getAttribute('data-title') + '</span></div>';
  });
  tocList.innerHTML = html;
  tocList.addEventListener('click', function(e){
    var row = e.target.closest('.row'); if (!row) return;
    go(parseInt(row.getAttribute('data-i'),10)); closeToc();
  });
  function toggleToc(){ tocEl.classList.toggle('open'); }
  function closeToc(){ tocEl.classList.remove('open'); }
  document.getElementById('btnToc').addEventListener('click', toggleToc);
  tocEl.addEventListener('click', function(e){ if (e.target === tocEl) closeToc(); });

  /* ---- 目录页跳转按钮 ---- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function(b){
    b.addEventListener('click', function(){ go(parseInt(b.getAttribute('data-go'),10)); });
  });

  /* ---- 视频章节 ---- */
  Array.prototype.forEach.call(document.querySelectorAll('#chapters .chip-btn'), function(b){
    b.addEventListener('click', function(){
      var sec = parseInt(b.getAttribute('data-sec'),10);
      if (!isNaN(sec) && video){ video.currentTime = sec; video.play().catch(function(){}); }
    });
  });

  /* ---- 研讨话题：点击展开详情 + 参考答案 ---- */
  var TOPIC_ANSWERS = {
    "0": "孩子在互联网上做的事，我们往往一无所知——沈奕斐坦言自己也不了解孩子的网络世界。他们的语言体系（如游戏里的「我的」「伟大无需多言」）来自网络而非学校。\n\n做法：以「学习者」而非「审查者」的姿态，请孩子当老师，了解而不监视；把网络纳入家庭对话，而不是一禁了之。",
    "1": "后喻时代下，父母天然的权威性已经瓦解。该放下的是「我比你懂、我为你做主」的姿态，要守住的是底线——不做损害他人的事。\n\n被「文化反哺」时，先接住孩子的分享与纠正，再平等讨论，而不是否定或说教。",
    "2": "禁网行不通：孩子的社交与自学都在线上。规则应由家庭共同制定（权责利一致），按孩子年龄与成熟度分阶段给手机 / 微信。\n\n重点不是「几岁给」，而是「给了之后，怎么陪他一起用」。",
    "3": "考砸了依然可以正面标签：「虽然考得不好，但我发现你这次拼音全对了」「我看到你昨晚自己定好了闹钟」。\n\n对照「爹味回应」（趁机教育审题的重要）与「捧哏回应」（先一起笑一笑），把纠错换成对可复制正确行为的表扬。",
    "4": "夫妻不必「一致」，但需要「权责利一致」：一个唱红脸、一个唱白脸本是互补。\n\n关键是——我批评时你别抢话；你安慰，可以晚一点点。避免三个坑：活性反应物、情绪三角形、钻空子。",
    "5": "解压是刚需，尤其初高中；没有快乐场合（打牌、旅行、做饭），孩子很难支撑下去。\n\n列出三件「与学习无关」的家庭乐事并真的去做，让「我希望你快乐」落到具体安排上，而不是一句空话。"
  };
  var topicModal = document.getElementById('topicModal');
  if (topicModal){
    Array.prototype.forEach.call(document.querySelectorAll('.topic[data-topic]'), function(c){
      c.addEventListener('click', function(){
        var idx = c.getAttribute('data-topic');
        document.getElementById('tmTag').textContent = c.querySelector('.tag').textContent;
        document.getElementById('tmTitle').textContent = c.querySelector('h3').textContent;
        document.getElementById('tmDesc').textContent = c.querySelector('p').textContent;
        var ans = document.getElementById('tmAnswer');
        ans.innerHTML = (TOPIC_ANSWERS[idx] || '暂未提供参考答案。').replace(/\n/g, '<br/>');
        ans.classList.remove('show');
        document.getElementById('tmToggle').textContent = '显示参考答案';
        topicModal.classList.add('open');
      });
    });
    document.getElementById('tmToggle').addEventListener('click', function(){
      var ans = document.getElementById('tmAnswer');
      var show = ans.classList.toggle('show');
      this.textContent = show ? '收起参考答案' : '显示参考答案';
    });
    document.getElementById('tmClose').addEventListener('click', function(){ topicModal.classList.remove('open'); });
    topicModal.addEventListener('click', function(e){ if (e.target === topicModal) topicModal.classList.remove('open'); });
  }

  /* ---- 全屏 ---- */
  function toggleFs(){
    if (!document.fullscreenElement){
      (document.documentElement.requestFullscreen || function(){}).call(document.documentElement);
    } else if (document.exitFullscreen){ document.exitFullscreen(); }
  }
  document.getElementById('btnFs').addEventListener('click', toggleFs);
  document.addEventListener('fullscreenchange', fit);

  /* ---- 初始位置（支持 #sN） ---- */
  var m = /^#s(\d+)$/.exec(location.hash || '');
  if (m){ var n0 = parseInt(m[1],10)-1; if (n0 > 0 && n0 < total){ slides[0].classList.remove('active'); slides[n0].classList.add('active'); cur = n0; } }
  update();

  /* ---- hash 变化时跳转（支持浏览器前进/后退与 #sN 深链接） ---- */
  window.addEventListener('hashchange', function(){
    var mm = /^#s(\d+)$/.exec(location.hash || '');
    if (mm){ var n = parseInt(mm[1],10)-1; if (n >= 0 && n < total && n !== cur) go(n); }
  });
})();
