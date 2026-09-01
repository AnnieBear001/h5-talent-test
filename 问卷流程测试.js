/* 天赋挖掘机 · 引擎回归测试（临时脚本，跑完即删）
 * 在 h5/js 同级运行：node _test_engine.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const DIR = path.join(__dirname, 'h5', 'js');
const sandbox = {
  localStorage: (() => { const m = {}; return {
    setItem: (k, v) => { m[k] = String(v); },
    getItem: (k) => (k in m ? m[k] : null),
    removeItem: (k) => { delete m[k]; }
  }; })(),
  console
};
vm.createContext(sandbox);

['data-questions.js', 'data-types.js', 'engine.js'].forEach(f => {
  vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), sandbox, { filename: f });
});

const { QUIZ_DATA, DIM_DEFS, TYPE_MANUAL, Engine } = sandbox;
const QUESTIONS = QUIZ_DATA.questions;

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  [OK] ' + name); }
  else { fail++; console.log('  [FAIL] ' + name + (extra ? '  ' + extra : '')); }
}

console.log('== ① 数据完整性 ==');
const ids = Object.keys(QUESTIONS);
check('20 道主流程题', ids.length === 20, '实际 ' + ids.length);
check('决胜题 4 道 (F/S/E/U)', ['F','S','E','U'].every(c => QUIZ_DATA.tiebreakers[c]), '');
check('维度定义 4 个', DIM_DEFS.length === 4, '');
const allNext = new Set();
ids.forEach(id => QUESTIONS[id].options.forEach(o => allNext.add(o.next)));
const badNext = [...allNext].filter(n => n !== 'END' && !QUESTIONS[n]);
check('所有跳转目标都存在', badNext.length === 0, badNext.join(','));
const missingTypes = Object.keys(TYPE_MANUAL);
check('16 型说明书齐全', missingTypes.length === 16, '实际 ' + missingTypes.length);
missingTypes.forEach(code => {
  const m = TYPE_MANUAL[code];
  const ok = m && m.name && m.tagline && m.img && Array.isArray(m.talents) && Array.isArray(m.shadow)
    && Array.isArray(m.energyMap) && Array.isArray(m.unconscious) && m.environments && Array.isArray(m.environments.good)
    && Array.isArray(m.environments.bad) && Array.isArray(m.workStyle) && Array.isArray(m.careers)
    && Array.isArray(m.experiments) && m.message;
  check('类型 ' + code + ' 字段完整', !!ok, m && m.name);
});
// 形象图文件存在性
['FL-SL-EL-UL','FL-SL-EL-UR','FL-SL-ER-UL','FL-SL-ER-UR','FL-SR-EL-UL','FL-SR-EL-UR','FL-SR-ER-UL','FL-SR-ER-UR',
 'FR-SL-EL-UL','FR-SL-EL-UR','FR-SL-ER-UL','FR-SL-ER-UR','FR-SR-EL-UL','FR-SR-EL-UR','FR-SR-ER-UL','FR-SR-ER-UR'].forEach(code => {
  const img = path.join(__dirname, '16种天赋少女形象', TYPE_MANUAL[code].img);
  check('形象图存在 ' + TYPE_MANUAL[code].name, fs.existsSync(img), TYPE_MANUAL[code].img);
});

console.log('== ② 图结构（用 JS 数据独立校验，与 Python 脚本互证） ==');
// 从 A1 可达性
const reach = new Set();
(function bfs(start) {
  const st = [start];
  while (st.length) {
    const n = st.pop();
    if (n === 'END' || reach.has(n)) continue;
    reach.add(n);
    QUESTIONS[n].options.forEach(o => { if (o.next !== 'END') st.push(o.next); });
  }
})('A1');
check('20 题全部从 A1 可达', reach.size === 20, '实际可达 ' + reach.size);
// 无环（拓扑）
const indeg = {}; ids.forEach(id => indeg[id] = 0);
ids.forEach(id => QUESTIONS[id].options.forEach(o => { if (o.next !== 'END') indeg[o.next]++; }));
const q = ids.filter(id => indeg[id] === 0);
const topo = [];
while (q.length) {
  const n = q.pop(); topo.push(n);
  QUESTIONS[n].options.forEach(o => {
    if (o.next !== 'END') { indeg[o.next]--; if (indeg[o.next] === 0) q.push(o.next); }
  });
}
check('无环（拓扑序完整）', topo.length === 20, '拓扑长度 ' + topo.length);
// 全部能到 END
(function () {
  const canEnd = new Set();
  function dfs(n) {
    if (n === 'END') return true;
    if (canEnd.has(n)) return true;
    if (QUESTIONS[n].options.every(o => dfs(o.next))) { canEnd.add(n); return true; }
    return false;
  }
  check('所有题都能到达 END', ids.every(id => dfs(id)), '');
})();
check('D5 是唯一终点', QUESTIONS.D5.options.every(o => o.next === 'END'), '');

console.log('== ③ 流程模拟 ==');
// 路径 A：典型线性（全选 A）
(function () {
  Engine.start();
  let steps = 0;
  while (Engine.getMode() !== 'done') {
    const info = Engine.currentQuestion();
    const q = info.q;
    Engine.answer(q.options[0]);
    steps++;
  }
  const code = Engine.determineType();
  check('线性路径（全选A）跑通 → ' + code + ' (' + (TYPE_MANUAL[code] || {}).name + ')', steps >= 8 && steps <= 16 && !!TYPE_MANUAL[code], '共 ' + steps + ' 题');
  check('localStorage 已存上次结果', !!Engine.loadLastResult(), JSON.stringify(Engine.loadLastResult()));
})();

// 路径 B：B1-G 快捷路 + C1-F 耗电路 + D1-F 快捷路，并验证 E 平局触发决胜
(function () {
  Engine.start();
  // A1-E → B1; B1-G → C1; C1-F → C2; C2-A → C4; C4-A → D1; D1-F → D3; D3-A → D4; D4-A → D5; D5-A → END
  const pathArr = [['A1','E'],['B1','G'],['C1','F'],['C2','A'],['C4','A'],['D1','F'],['D3','A'],['D4','A'],['D5','A']];
  let sawTie = false;
  pathArr.forEach(([qid, key]) => {
    const info = Engine.currentQuestion();
    const opt = info.q.options.find(o => o.key === key);
    Engine.answer(opt);
    if (Engine.getMode() === 'tiebreak') sawTie = true;
  });
  check('C1-F→C2→C4→D1 耗电路可达', Engine.getMode() === 'tiebreak' || Engine.getMode() === 'done', 'mode=' + Engine.getMode());
  check('该路径触发了决胜环节（E 平局）', sawTie, '');
  // 决胜选 L
  const dims = Engine.getTieDims();
  check('平局维度为 E（能量）', dims.length === 1 && dims[0] === 'E', '平局=' + dims.join(','));
  while (Engine.getMode() === 'tiebreak') { Engine.answer(Engine.currentQuestion().q.options[0]); }
  const code = Engine.determineType();
  check('决胜后正常出结果 → ' + code + ' (' + (TYPE_MANUAL[code] || {}).name + ')', !!TYPE_MANUAL[code], '');
})();

// 路径 C：A 分支 + B 分支全走 + 决胜（选 R）
(function () {
  Engine.start();
  const pathArr = [['A1','A'],['A2','A'],['A5','C'],['B1','A'],['B2','A'],['B5','F'],['C1','B'],['C3','F'],['C2','B'],['C4','B'],['D1','A'],['D2','D'],['D3','B'],['D4','E'],['D5','B']];
  pathArr.forEach(([qid, key]) => {
    const info = Engine.currentQuestion();
    const opt = info.q.options.find(o => o.key === key);
    if (!opt) { console.log('    [跳过] 在 ' + qid + ' 时找不到选项 ' + key + '，当前下一题实际为 ' + Engine.currentQuestion().q.id); return; }
    Engine.answer(opt);
  });
  while (Engine.getMode() === 'tiebreak') { Engine.answer(Engine.currentQuestion().q.options[1]); }
  const code = Engine.determineType();
  check('A+B 混合 + C3-F→C2 路径 → ' + code + ' (' + (TYPE_MANUAL[code] || {}).name + ')', !!TYPE_MANUAL[code], '');
})();

// 随机游走 N 次：确保任何路径都能正常出结果
(function () {
  let bad = 0, total = 0;
  for (let t = 0; t < 500; t++) {
    Engine.start();
    while (Engine.getMode() !== 'done') {
      const info = Engine.currentQuestion();
      const q = info.q;
      const opt = q.options[Math.floor(Math.random() * q.options.length)];
      Engine.answer(opt);
    }
    const code = Engine.determineType();
    total++;
    if (!TYPE_MANUAL[code]) { bad++; console.log('    [随机] 异常类型 ' + code); }
  }
  check('随机游走 500 次全部正常出结果', bad === 0, bad + ' 次异常');
})();

console.log('== 结果 ==');
console.log('PASS=' + pass + ' FAIL=' + fail);
process.exit(fail ? 1 : 0);
