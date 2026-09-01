/* =====================================================================
 * 天赋挖掘机 · 流程引擎（纯逻辑，不碰 DOM）
 * 职责：状态机（main → tiebreak → done）、计分、平局检测、决胜追加、类型判定、localStorage
 * ===================================================================== */
var Engine = (function () {
  var LS_KEY = 'talentMiner:lastResult';
  var SCORE_KEYS = ['FL', 'FR', 'SL', 'SR', 'EL', 'ER', 'UL', 'UR'];
  var state = null;

  function freshState() {
    var scores = {};
    SCORE_KEYS.forEach(function (k) { scores[k] = 0; });
    return { mode: 'main', currentId: 'A1', scores: scores, answered: [], tieQueue: [] };
  }

  function dimDef(code) {
    for (var i = 0; i < DIM_DEFS.length; i++) {
      if (DIM_DEFS[i].code === code) return DIM_DEFS[i];
    }
    return null;
  }

  function diffOf(code) {
    var d = dimDef(code);
    return (state.scores[d.L] || 0) - (state.scores[d.R] || 0);
  }

  function applyScore(score) {
    if (!score) return;
    for (var k in score) {
      if (Object.prototype.hasOwnProperty.call(score, k)) {
        state.scores[k] += score[k];
      }
    }
  }

  /** 新一局：重置状态，从 A1 开始。 */
  function start() {
    state = freshState();
    return state;
  }

  /** 作答当前选项。返回作答前的 mode（'main' 或 'tiebreak'），供 UI 判断转场。 */
  function answer(option) {
    var prevMode = state.mode;
    applyScore(option.score);
    state.answered.push(state.currentId);
    if (prevMode === 'main') {
      if (option.next === 'END') {
        enterTiebreak();
      } else {
        state.currentId = option.next;
      }
    } else {
      advanceTiebreak();
    }
    return prevMode;
  }

  /** 主线到 END 后：收集平局维度（按 F→S→E→U 顺序），逐道追加决胜题。 */
  function enterTiebreak() {
    state.tieQueue = DIM_DEFS.map(function (d) { return d.code; }).filter(function (code) {
      return diffOf(code) === 0;
    });
    if (!state.tieQueue.length) { finish(); return; }
    state.mode = 'tiebreak';
  }

  function advanceTiebreak() {
    state.tieQueue.shift();
    if (!state.tieQueue.length) { finish(); return; }
  }

  function finish() {
    state.mode = 'done';
    var code = determineType();
    saveLastResult(code);
    return code;
  }

  /** 判定类型：每维度 L>=R 归 L（与文档规则一致；决胜题 +2 后理论无平局，此处仅兜底）。 */
  function determineType() {
    var parts = DIM_DEFS.map(function (d) {
      var diff = (state.scores[d.L] || 0) - (state.scores[d.R] || 0);
      return d.code + (diff >= 0 ? 'L' : 'R');
    });
    return parts.join('-');
  }

  /* ---------- UI 查询接口 ---------- */

  function currentQuestion() {
    if (state.mode === 'tiebreak') {
      return { tiebreak: true, q: QUIZ_DATA.tiebreakers[state.tieQueue[0]] };
    }
    return { tiebreak: false, q: QUIZ_DATA.questions[state.currentId] };
  }

  function getMode() { return state ? state.mode : null; }
  function tieCount() { return state ? state.tieQueue.length : 0; }
  function questionNumber() { return state.answered.length + 1; }
  function getScores() { return state.scores; }
  function getTieDims() { return state.tieQueue.slice(); }

  /** 该维度是否已经计过至少一分（用于维度指示灯点亮）。 */
  function dimScored(code) {
    var d = dimDef(code);
    return (state.scores[d.L] || 0) !== 0 || (state.scores[d.R] || 0) !== 0;
  }

  /* ---------- localStorage（只存上次结果，不存中途进度） ---------- */

  function saveLastResult(code) {
    var m = TYPE_MANUAL[code] || {};
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ code: code, name: m.name || code, date: Date.now() }));
    } catch (e) { /* file:// 下 Safari 可能抛错，静默降级 */ }
  }

  function loadLastResult() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function clearLastResult() {
    try { localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ }
  }

  return {
    start: start,
    answer: answer,
    determineType: determineType,
    currentQuestion: currentQuestion,
    getMode: getMode,
    tieCount: tieCount,
    questionNumber: questionNumber,
    getScores: getScores,
    getTieDims: getTieDims,
    dimScored: dimScored,
    loadLastResult: loadLastResult,
    clearLastResult: clearLastResult
  };
})();
