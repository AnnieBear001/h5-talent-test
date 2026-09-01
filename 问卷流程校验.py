# -*- coding: utf-8 -*-
"""
天赋挖掘机 · 问卷流程与计分校验脚本
数据来源：《16种天赋人格类型·测评问卷.md》
运行: PYTHONIOENCODING=utf-8 python 问卷流程校验.py

说明：问卷跳转图是有向无环图(DAG)，全部作答路径约 4300 万条，
因此本脚本用动态规划精确统计，而不是逐条枚举。
"""
import sys
from collections import defaultdict, Counter
from functools import lru_cache
from itertools import product

sys.setrecursionlimit(100000)

# ---------- 题目跳转表: 题号 -> {选项 -> 下一题} ----------
# 2026-09 新流程（用户设计）：A→B→C→D 线性递进，20 题全参与，D5 为唯一终点
JUMPS = {
    'A1': {'A': 'A2', 'B': 'A3', 'C': 'A4', 'D': 'A4', 'E': 'B1', 'F': 'A3'},
    'A2': {'A': 'A5', 'B': 'A5', 'C': 'A5', 'D': 'A5', 'E': 'A5'},
    'A3': {'A': 'A5', 'B': 'A5', 'C': 'A5', 'D': 'A5', 'E': 'A5'},
    'A4': {'A': 'A5', 'B': 'A5', 'C': 'A5', 'D': 'A5', 'E': 'A5'},
    'A5': {'A': 'B1', 'B': 'B1', 'C': 'B1', 'D': 'B1', 'E': 'B1'},
    'B1': {'A': 'B2', 'B': 'B3', 'C': 'B4', 'D': 'B4', 'E': 'B4', 'F': 'B4', 'G': 'C1'},
    'B2': {'A': 'B5', 'B': 'B5', 'C': 'B5', 'D': 'B5', 'E': 'B5'},
    'B3': {'A': 'B5', 'B': 'B5', 'C': 'B5', 'D': 'B5', 'E': 'B5'},
    'B4': {'A': 'B5', 'B': 'B5', 'C': 'B5', 'D': 'B5', 'E': 'B5', 'F': 'B5'},
    'B5': {'A': 'B6', 'B': 'B6', 'C': 'B6', 'D': 'B6', 'E': 'B6', 'F': 'C1'},
    'B6': {'A': 'C1', 'B': 'C1', 'C': 'C1', 'D': 'C1', 'E': 'C1'},
    'C1': {'A': 'C3', 'B': 'C3', 'C': 'C3', 'D': 'C3', 'E': 'C3', 'F': 'C2'},
    'C2': {'A': 'C4', 'B': 'C4', 'C': 'C4', 'D': 'C4', 'E': 'C4', 'F': 'C4'},
    'C3': {'A': 'D1', 'B': 'D1', 'C': 'D1', 'D': 'D1', 'E': 'D1', 'F': 'C2'},
    'C4': {'A': 'D1', 'B': 'D1', 'C': 'D1', 'D': 'D1', 'E': 'D1'},
    'D1': {'A': 'D2', 'B': 'D2', 'C': 'D2', 'D': 'D2', 'E': 'D2', 'F': 'D3'},
    'D2': {'A': 'D3', 'B': 'D3', 'C': 'D3', 'D': 'D3', 'E': 'D3'},
    'D3': {'A': 'D4', 'B': 'D4', 'C': 'D4', 'D': 'D4', 'E': 'D4', 'F': 'D4'},
    'D4': {'A': 'D5', 'B': 'D5', 'C': 'D5', 'D': 'D5', 'E': 'D5', 'F': 'D5'},
    'D5': {'A': 'END', 'B': 'END', 'C': 'END', 'D': 'END', 'E': 'END'},
}

# ---------- 选项得分: 题号 -> {选项 -> {维度: 分数}} ----------
SCORES = {
    'A2': {'A': {'心流-FL': 3}, 'B': {'心流-FR': 2}, 'C': {'心流-FL': 3}, 'D': {'心流-FL': 1}, 'E': {'心流-FR': 2}},
    'A3': {'A': {'心流-FR': 3}, 'B': {'心流-FR': 3}, 'C': {'心流-FR': 2}, 'D': {'心流-FL': 2}, 'E': {'心流-FL': 1}},
    'A4': {'A': {'心流-FR': 3}, 'B': {'心流-FR': 2}, 'C': {'心流-FL': 2}, 'D': {'心流-FL': 2}, 'E': {'心流-FR': 1}},
    'A5': {'A': {'心流-FL': 3}, 'B': {'心流-FL': 2}, 'C': {'心流-FR': 3}, 'D': {'心流-FR': 2}, 'E': {'心流-FL': 1}},
    'B2': {'A': {'阴影-SL': 3}, 'B': {'阴影-SR': 3}, 'C': {'阴影-SL': 2}, 'D': {'阴影-SR': 1}, 'E': {'阴影-SL': 1}},
    'B3': {'A': {'阴影-SL': 3}, 'B': {'阴影-SL': 2}, 'C': {'阴影-SR': 2}, 'D': {'阴影-SL': 3}, 'E': {'阴影-SR': 2}},
    'B4': {'A': {'阴影-SL': 3}, 'B': {'阴影-SL': 3}, 'C': {'阴影-SR': 2}, 'D': {'阴影-SR': 2}, 'E': {'阴影-SR': 1}, 'F': {'阴影-SL': 3}},
    'B6': {'A': {'阴影-SR': 3}, 'B': {'阴影-SL': 3}, 'C': {'阴影-SR': 2}, 'D': {'阴影-SL': 2}, 'E': {'阴影-SR': 1}},
    'C3': {'A': {'能量-EL': 3}, 'B': {'能量-ER': 3}, 'C': {'能量-EL': 3}, 'D': {'能量-EL': 2}, 'E': {'能量-ER': 3}, 'F': {'能量-ER': 2}},
    'C4': {'A': {'能量-EL': -1}, 'B': {'能量-ER': -1}, 'C': {'能量-ER': -1}, 'D': {'能量-EL': -1}, 'E': {'能量-ER': -1}},
    'D2': {'A': {'无意识-UL': 3}, 'B': {'无意识-UL': 2}, 'C': {'无意识-UL': 2}, 'D': {'无意识-UR': 2}, 'E': {'无意识-UR': 3}},
    'D3': {'A': {'无意识-UL': 2, '能量-EL': 1}, 'B': {'无意识-UR': 2, '心流-FR': 1}, 'C': {'无意识-UR': 1, '阴影-SR': 2}, 'D': {'无意识-UL': 2, '能量-EL': 1}, 'E': {'无意识-UL': 2, '阴影-SL': 1}, 'F': {'无意识-UR': 2, '心流-FR': 1}},
    'D4': {'A': {'心流-FL': 1}, 'B': {'心流-FL': 1}, 'C': {'无意识-UL': 1}, 'D': {'阴影-SL': 1}, 'E': {'心流-FR': 1}, 'F': {}},
    'D5': {'A': {'阴影-SL': 2}, 'B': {'心流-FR': 1}, 'C': {'心流-FL': 1}, 'D': {'阴影-SR': 2}, 'E': {}},
}

DIMS = ['心流-FL', '心流-FR', '阴影-SL', '阴影-SR', '能量-EL', '能量-ER', '无意识-UL', '无意识-UR']
PAIRS = [('心流-FL', '心流-FR', 'F'), ('阴影-SL', '阴影-SR', 'S'), ('能量-EL', '能量-ER', 'E'), ('无意识-UL', '无意识-UR', 'U')]

TYPES = {
    'FL-SL-EL-UL': '深潜分析师', 'FL-SL-EL-UR': '孤岛预言家', 'FL-SL-ER-UL': '思想策展人', 'FL-SL-ER-UR': '智慧布道者',
    'FL-SR-EL-UL': '解构造物主', 'FL-SR-EL-UR': '叛逆翻译官', 'FL-SR-ER-UL': '社群炼金师', 'FL-SR-ER-UR': '狂欢哲学家',
    'FR-SL-EL-UL': '匠心隐士', 'FR-SL-EL-UR': '沉默造物主', 'FR-SL-ER-UL': '仪式建筑师', 'FR-SL-ER-UR': '故事炼金士',
    'FR-SR-EL-UL': '系统诗人', 'FR-SR-EL-UR': '跨界通灵者', 'FR-SR-ER-UL': '即兴建造家', 'FR-SR-ER-UR': '太阳召唤师',
}

NODES = list(JUMPS.keys())

# 预计算每条有向边的信息: (目标, 计分维度frozenset, 四个维度的L-R差值)
EDGES = {}
for q, opts in JUMPS.items():
    EDGES[q] = []
    for opt, tgt in opts.items():
        dims = SCORES.get(q, {}).get(opt, {})
        delta = tuple((dims.get(L, 0) - dims.get(R, 0)) for L, R, _ in PAIRS)
        EDGES[q].append((opt, tgt, frozenset(dims), delta))


def determine_type(diffs):
    parts = []
    for i, (_, _, label) in enumerate(PAIRS):
        parts.append(label + ('L' if diffs[i] >= 0 else 'R'))
    return '-'.join(parts)


# ---------- 工具：路径计数 / 长度 / 访问次数（DP） ----------
@lru_cache(maxsize=None)
def count(node):
    if node == 'END':
        return 1
    return sum(count(tgt) for _, tgt, _, _ in EDGES[node])


@lru_cache(maxsize=None)
def minlen(node):
    if node == 'END':
        return 0
    return 1 + min(minlen(tgt) for _, tgt, _, _ in EDGES[node])


@lru_cache(maxsize=None)
def maxlen(node):
    if node == 'END':
        return 0
    return 1 + max(maxlen(tgt) for _, tgt, _, _ in EDGES[node])


@lru_cache(maxsize=None)
def waysin(node):
    if node == 'A1':
        return 1
    total = 0
    for q in NODES:
        for _, tgt, _, _ in EDGES[q]:
            if tgt == node:
                total += waysin(q)
    return total


def main():
    print('=' * 64)
    print('① 完整性检查：跳转目标是否存在 / 是否有自环')
    print('=' * 64)
    ok = True
    for q, opts in JUMPS.items():
        for opt, target in opts.items():
            if target != 'END' and target not in JUMPS:
                print(f'  [FAIL] {q} 选项 {opt} 跳转到不存在的题目 {target}')
                ok = False
            if target == q:
                print(f'  [FAIL] {q} 选项 {opt} 跳回自身')
                ok = False
    print('  [OK] 所有跳转目标存在' if ok else '  [FAIL] 存在无效跳转')

    print()
    print('=' * 64)
    print('② 连通性：从 A1 出发能到达哪些题？哪些是孤儿题？')
    print('=' * 64)
    incoming = defaultdict(set)
    for q in NODES:
        for _, tgt, _, _ in EDGES[q]:
            if tgt != 'END':
                incoming[tgt].add(q)
    reachable = set()

    def bfs(start):
        st = [start]
        while st:
            n = st.pop()
            if n == 'END' or n in reachable:
                continue
            reachable.add(n)
            for _, tgt, _, _ in EDGES[n]:
                if tgt != 'END':
                    st.append(tgt)

    bfs('A1')
    orphan = [n for n in NODES if not incoming[n]]
    stuck = [n for n in NODES if count(n) == 0 and n != 'A1']
    print(f'  全部题目: {len(NODES)} 道')
    print(f'  从 A1 实际可达: {len(reachable)} 道: {sorted(reachable)}')
    print(f'  无入边(没有任何题目跳向它)的题: {sorted(orphan)}  <== 用户永远答不到')
    print(f'  无法到达 END 的题: {sorted(stuck) if stuck else "无"}')

    print()
    print('=' * 64)
    print('③ 环检测（有向无环图？）')
    print('=' * 64)
    # 拓扑排序判断 DAG
    from collections import deque
    indeg = {n: 0 for n in NODES}
    for q in NODES:
        for _, tgt, _, _ in EDGES[q]:
            if tgt != 'END':
                indeg[tgt] += 1
    dq = deque([n for n in NODES if indeg[n] == 0])
    topo = []
    while dq:
        n = dq.popleft()
        topo.append(n)
        for _, tgt, _, _ in EDGES[n]:
            if tgt != 'END':
                indeg[tgt] -= 1
                if indeg[tgt] == 0:
                    dq.append(tgt)
    print('  [OK] 无环，跳转图是有向无环图' if len(topo) == len(NODES) else f'  [FAIL] 存在环, 拓扑序长度 {len(topo)}/{len(NODES)}')

    print()
    print('=' * 64)
    print('④ 完整作答路径统计（DP 精确值）')
    print('=' * 64)
    total_paths = count('A1')
    print(f'  全部作答路径总数: {total_paths:,}')
    print(f'  实际答题数范围: {minlen("A1")} ~ {maxlen("A1")} 题/人')
    print(f'  （启动页文案写 “18 道题” / “不到 20 道”）')
    print(f'  各题出现在多少条完整路径中（可看出“必答题/选答题”）：')
    for q in sorted(NODES):
        v = waysin(q) * count(q) if q in reachable else 0
        mark = '  <== 不可达' if q not in reachable else ''
        pct = v * 100.0 / total_paths if total_paths else 0
        print(f'    {q}: {v:>10,} 条 ({pct:4.1f}%){mark}')

    print()
    print('=' * 64)
    print('⑤ 计分覆盖：每个维度在所有路径中“至少被计分一次”的比例')
    print('=' * 64)

    @lru_cache(maxsize=None)
    def g_forbidden(node, forbidden):
        if node == 'END':
            return 1
        total = 0
        for _, tgt, dims, _ in EDGES[node]:
            if dims & forbidden:
                continue
            total += g_forbidden(tgt, forbidden)
        return total

    for d in DIMS:
        never = g_forbidden('A1', frozenset({d}))
        covered = total_paths - never
        print(f'    {d:<9}: 有计分路径 {covered:>10,}/{total_paths:,} ({covered * 100.0 / total_paths:5.1f}%)')

    print()
    print('=' * 64)
    print('⑥ 类型分布（精确 DP；平局维度由决胜题 50/50 展开）')
    print('=' * 64)

    # 每个维度在当前分值下最终打平(diff==0)的路径数（决胜题触发率）
    @lru_cache(maxsize=None)
    def tie_count(node, diffs, dim):
        if node == 'END':
            return 1 if diffs[dim] == 0 else 0
        total = 0
        for _, tgt, _, delta in EDGES[node]:
            nd = tuple(diffs[i] + delta[i] for i in range(4))
            total += tie_count(tgt, nd, dim)
        return total

    for i, (L, R, label) in enumerate(PAIRS):
        tc = tie_count('A1', (0, 0, 0, 0), i)
        # 该维度两侧都从未被计分 => 必然平局（无信号）
        never_both = g_forbidden('A1', frozenset({L, R}))
        cancel = tc - never_both
        print(f'    维度 {label} ({L} vs {R}): 平局路径 {tc:,}/{total_paths:,} '
              f'({tc * 100.0 / total_paths:.1f}%)  其中「从未计分」{never_both:,} '
              f'({never_both * 100.0 / total_paths:.1f}%)、「计分后抵消」{cancel:,} ({cancel * 100.0 / total_paths:.1f}%)')

    # 结束时的差值状态分布（找出平局最常发生在哪类路径上）
    @lru_cache(maxsize=None)
    def end_states(node, diffs):
        if node == 'END':
            return Counter({diffs: 1})
        res = Counter()
        for _, tgt, _, delta in EDGES[node]:
            nd = tuple(diffs[i] + delta[i] for i in range(4))
            res.update(end_states(tgt, nd))
        return res

    est = end_states('A1', (0, 0, 0, 0))
    print('    结束差值状态 Top12（F/S/E/U 的 L-R 差值，0 表示该维度平局）:')
    for diffs, cnt in est.most_common(12):
        marks = ''.join('=' if v == 0 else ('L' if v > 0 else 'R') for v in diffs)
        print(f'      (F{diffs[0]:+d} S{diffs[1]:+d} E{diffs[2]:+d} U{diffs[3]:+d})  {cnt:>9,} 条 ({cnt * 100.0 / total_paths:4.1f}%)  判定:{marks}')
    print()

    @lru_cache(maxsize=None)
    def f(node, diffs):
        if node == 'END':
            # 决胜题机制：平局维度由该维度决胜题 50/50 决定（两选项等概率）
            # 非平局维度直接按 L>=R 判定；平局维度展开为 L/R 两种结果
            res = Counter()
            tie_idx = [i for i in range(4) if diffs[i] == 0]
            for combo in product('LR', repeat=len(tie_idx)):
                parts = []
                ci = 0
                for i, (_, _, label) in enumerate(PAIRS):
                    if diffs[i] == 0:
                        side = combo[ci]
                        ci += 1
                    else:
                        side = 'L' if diffs[i] > 0 else 'R'
                    parts.append(label + side)
                res['-'.join(parts)] += 1
            return res
        res = Counter()
        for _, tgt, _, delta in EDGES[node]:
            nd = tuple(diffs[i] + delta[i] for i in range(4))
            res.update(f(tgt, nd))
        return res

    dist = f('A1', (0, 0, 0, 0))
    total = sum(dist.values())
    print(f'  全部作答路径（含决胜题展开）: {total:,}')
    print(f'  （决胜题两选项按 50/50 计入；非平局按文档 L>=R 判定）')
    for code, cnt in dist.most_common():
        name = TYPES.get(code, code)
        print(f'    {code:<11} {name:<8} {cnt:>10,} 条 ({cnt * 100.0 / total:5.1f}%)')

    print()
    print('=' * 64)
    print('⑦ 结论要点')
    print('=' * 64)
    unreach = sorted(set(NODES) - reachable)
    print(f'  - 不可达题目: {unreach if unreach else "无（20 题全部可达）"}')
    print(f'  - 每人主流程答题 {minlen("A1")}~{maxlen("A1")} 题，另加 0~4 道决胜题')
    total2 = sum(dist.values())
    most = dist.most_common(1)[0]
    least = dist.most_common()[-1]
    print(f'  - 最常判定的类型: {TYPES.get(most[0], most[0])} {most[0]} ({most[1] * 100.0 / total2:.1f}%)')
    print(f'  - 最少判定的类型: {TYPES.get(least[0], least[0])} {least[0]} ({least[1] * 100.0 / total2:.1f}%)')


if __name__ == '__main__':
    main()
