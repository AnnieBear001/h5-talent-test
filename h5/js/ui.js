/* =====================================================================
 * 天赋挖掘机 · UI 层（三屏渲染，不包含计分逻辑）
 * 职责：启动页渲染、答题页渲染（维度指示/选项/决胜插页）、结果页渲染（形象图+完整说明书）
 * ===================================================================== */
var UI = (function () {
  var SCREENS = { start: 'screen-start', quiz: 'screen-quiz', result: 'screen-result' };
  var IMG_DIR = '../16种天赋少女形象/';
  var EXP_KEY_PREFIX = 'talentMiner:exp:';
  var currentOptions = null;
  var initialized = false;

  function $(id) { return document.getElementById(id); }

  function showScreen(name) {
    var keys = Object.keys(SCREENS);
    for (var i = 0; i < keys.length; i++) {
      $(SCREENS[keys[i]]).hidden = (keys[i] !== name);
    }
    window.scrollTo(0, 0);
  }

  function section(title, inner) {
    return '<div class="r-section"><div class="r-section-title">' + title + '</div>' + inner + '</div>';
  }

  /* ---------------- 启动页 ---------------- */

  function renderStart() {
    $('start-title').textContent = START_COPY.title;
    $('start-tagline').textContent = START_COPY.tagline;
    var body = '';
    START_COPY.paragraphs.forEach(function (p) { body += '<p>' + p + '</p>'; });
    $('start-body').innerHTML = body;
    $('btn-start').textContent = START_COPY.button;
    $('start-footer').textContent = START_COPY.footer;
    $('start-share-hint').textContent = START_COPY.shareHint;

    var last = Engine.loadLastResult();
    var lastEl = $('start-last');
    if (last && TYPE_MANUAL[last.code]) {
      lastEl.innerHTML = '<button class="last-chip" id="btn-last">上次测出：' + TYPE_MANUAL[last.code].name + ' · 再看看</button>';
      $('btn-last').addEventListener('click', function () { showResult(last.code, false); });
    } else {
      lastEl.innerHTML = '';
    }
  }

  /* ---------------- 答题页 ---------------- */

  function buildDimChips() {
    var html = '';
    DIM_DEFS.forEach(function (d) { html += '<div class="dim-chip" id="chip-' + d.code + '">' + d.label + '</div>'; });
    $('dim-chips').innerHTML = html;
  }

  function updateChips() {
    var tieDims = Engine.getTieDims();
    DIM_DEFS.forEach(function (d) {
      var el = $('chip-' + d.code);
      el.className = 'dim-chip';
      if (tieDims.indexOf(d.code) !== -1) { el.classList.add('pulse'); }
      else if (Engine.dimScored(d.code)) { el.classList.add('lit'); }
    });
  }

  function startQuiz() {
    Engine.start();
    $('quiz-interstitial').hidden = true;
    showScreen('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    var info = Engine.currentQuestion();
    var q = info.q;
    var html = '';

    if (info.tiebreak) {
      html += '<span class="q-badge tb">✨ 决胜环节 · 加问一题</span>';
      $('quiz-counter').textContent = '决胜环节';
    } else {
      html += '<span class="q-badge">第 ' + Engine.questionNumber() + ' 问</span>';
      $('quiz-counter').textContent = '第 ' + Engine.questionNumber() + ' 问';
    }
    html += '<div class="q-prompt">' + q.prompt + '</div>';

    currentOptions = q.options;
    q.options.forEach(function (opt, i) {
      html += '<button class="option-card" data-i="' + i + '">'
        + '<span class="option-letter">' + opt.key + '</span>'
        + '<span>' + opt.text + '</span>'
        + '</button>';
    });
    $('quiz-main').innerHTML = html;

    var btns = $('quiz-main').querySelectorAll('.option-card');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', (function (idx) {
        return function () { onOptionClick(currentOptions[idx]); };
      })(i));
    }
    updateChips();
    window.scrollTo(0, 0);
  }

  function onOptionClick(option) {
    var prevMode = Engine.answer(option);
    var mode = Engine.getMode();
    if (mode === 'done') {
      showResult(Engine.determineType(), true);
    } else if (prevMode === 'main' && mode === 'tiebreak') {
      showInterstitial(Engine.tieCount());
    } else {
      renderQuestion();
    }
  }

  function showInterstitial(count) {
    $('interstitial-title').textContent = '主线完成，还有 ' + count + ' 道灵魂拷问';
    $('quiz-interstitial').hidden = false;
    setTimeout(function () {
      $('quiz-interstitial').hidden = true;
      renderQuestion();
    }, 1600);
  }

  /* ---------------- 结果页 ---------------- */

  function showResult(code, animate) {
    showScreen('result');
    $('result-content').hidden = true;
    if (animate) {
      $('result-loading').hidden = false;
      setTimeout(function () { renderResult(code); }, 1900);
    } else {
      $('result-loading').hidden = true;
      renderResult(code);
    }
  }

  function renderResult(code) {
    var m = TYPE_MANUAL[code];
    var el = $('result-content');
    var html = '';

    if (!m) {
      html = '<div class="result-fallback">很抱歉，找不到「' + code + '」的数据。请回到首页重新测一次。</div>'
        + '<div class="result-actions"><button class="btn-primary" id="btn-retest">🔁 回到首页</button></div>';
    } else {
      html += '<div class="result-hero">'
        + '<div class="result-img-wrap"><img class="result-img" src="' + IMG_DIR + m.img
        + '" alt="' + m.name + '" onerror="this.style.display=\'none\'"></div>'
        + '<div class="result-code">' + m.code + '</div>'
        + '<h1 class="result-name">' + m.name + '</h1>'
        + '<p class="result-tagline">' + m.tagline + '</p></div>';

      html += section('🧩 核心天赋', m.talents.map(function (t) {
        return '<div class="card"><b>' + t.title + '</b><p>' + t.body + '</p></div>';
      }).join(''));

      html += section('🎭 阴影面（曾被误认为缺点的部分）', m.shadow.map(function (s) {
        return '<div class="shadow-pair"><div class="shadow-crit">' + s.criticism
          + '</div><div class="shadow-truth">' + s.truth + '</div></div>';
      }).join(''));

      html += section('🔋 能量地图', '<div class="energy-table">' + m.energyMap.map(function (e) {
        return '<div class="energy-row"><span class="energy-status">' + e.status
          + '</span><span class="energy-act">' + e.activity
          + '</span><span class="energy-delta">' + e.delta + '</span></div>';
      }).join('') + '</div>');

      html += section('🧠 无意识优势区（你觉得“这还用学？”）', '<ul class="dot-list">' + m.unconscious.map(function (u) {
        return '<li>' + u + '</li>';
      }).join('') + '</ul>');

      html += section('🏞️ 高光环境 vs 死亡环境', '<div class="env-grid">'
        + '<div class="env-col env-good"><h4>✅ 高光环境</h4><ul>' + m.environments.good.map(function (x) {
          return '<li>' + x + '</li>';
        }).join('') + '</ul></div>'
        + '<div class="env-col env-bad"><h4>❌ 死亡环境</h4><ul>' + m.environments.bad.map(function (x) {
          return '<li>' + x + '</li>';
        }).join('') + '</ul></div></div>');

      html += section('🛠️ 适合的工作方式与合作方式', '<ul class="dot-list">' + m.workStyle.map(function (w) {
        return '<li>' + w + '</li>';
      }).join('') + '</ul>');

      html += section('🧭 职业方向参考', '<div class="chips">' + m.careers.map(function (c) {
        return '<span class="chip">' + c + '</span>';
      }).join('') + '</div>');

      html += section('🧪 30天天赋实验清单', experimentsHtml(code, m.experiments));

      html += '<div class="result-message">' + m.message + '</div>';
      html += '<div class="result-actions"><button class="btn-primary" id="btn-retest">🔁 再测一次</button></div>';
    }

    el.innerHTML = html;
    $('result-loading').hidden = true;
    el.hidden = false;

    var retest = $('btn-retest');
    if (retest) {
      retest.addEventListener('click', function () { showScreen('start'); renderStart(); });
    }
    bindExperiments(code);
    window.scrollTo(0, 0);
  }

  /* ---------------- 30 天实验（可勾选，按类型存 localStorage） ---------------- */

  function experimentsHtml(code, list) {
    var saved = loadExp(code) || {};
    return '<div class="exp-list">' + list.map(function (x, i) {
      var checked = saved[i] ? ' checked' : '';
      var done = saved[i] ? ' done' : '';
      return '<label class="experiment' + done + '">'
        + '<input type="checkbox" data-exp="' + i + '"' + checked + '><span>' + x + '</span></label>';
    }).join('') + '</div>';
  }

  function bindExperiments(code) {
    var labels = document.querySelectorAll('.experiment');
    for (var i = 0; i < labels.length; i++) {
      labels[i].addEventListener('change', function () {
        var input = this.querySelector('input');
        var idx = +input.getAttribute('data-exp');
        var saved = loadExp(code) || {};
        saved[idx] = input.checked;
        saveExp(code, saved);
        this.classList.toggle('done', input.checked);
      });
    }
  }

  function loadExp(code) {
    try { return JSON.parse(localStorage.getItem(EXP_KEY_PREFIX + code)) || null; }
    catch (e) { return null; }
  }
  function saveExp(code, data) {
    try { localStorage.setItem(EXP_KEY_PREFIX + code, JSON.stringify(data)); }
    catch (e) { /* ignore */ }
  }

  /* ---------------- 初始化 ---------------- */

  function init() {
    if (initialized) return;
    initialized = true;
    buildDimChips();
    renderStart();
    $('btn-start').addEventListener('click', startQuiz);
  }

  document.addEventListener('DOMContentLoaded', init);
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    init();
  }
})();
