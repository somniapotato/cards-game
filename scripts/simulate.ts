/**
 * 稀有度分布模拟:10 万次抽样,校准阈值至 R≈70 / SR≈22 / SSR≈6 / UR≈1(±1.5pp)。
 * 运行:npx tsx scripts/simulate.ts [样本数]
 */
import { RARITY_THRESHOLDS } from '../assets/scripts/core/config';
import { generatePerson } from '../assets/scripts/core/generator/person';
import { RARITY_ORDER, type Rarity } from '../assets/scripts/core/scoring/score';

const SAMPLES = Number(process.argv[2] ?? 100_000);
const TARGET: Record<Rarity, number> = { R: 0.70, SR: 0.22, SSR: 0.06, UR: 0.01 };
const TOLERANCE = 0.015;

const counts: Record<Rarity, number> = { R: 0, SR: 0, SSR: 0, UR: 0 };
const scores: number[] = [];

for (let i = 0; i < SAMPLES; i++) {
    const card = generatePerson(i + 1);
    counts[card.rarity] += 1;
    scores.push(card.totalScore);
}

scores.sort((a, b) => a - b);
const percentile = (p: number) => scores[Math.min(scores.length - 1, Math.floor((p / 100) * scores.length))];

console.log(`样本数: ${SAMPLES}`);
console.log(`阈值配置: SR>=${RARITY_THRESHOLDS.SR}  SSR>=${RARITY_THRESHOLDS.SSR}  UR>=${RARITY_THRESHOLDS.UR}`);
console.log(`综合分分位点: P50=${percentile(50)}  P71=${percentile(71)}  P93=${percentile(93)}  P99=${percentile(99)}  max=${scores[scores.length - 1]}`);
console.log('');
console.log('稀有度分布:');
let allPass = true;
for (const r of RARITY_ORDER) {
    const ratio = counts[r] / SAMPLES;
    const diff = ratio - TARGET[r];
    const pass = Math.abs(diff) <= TOLERANCE;
    if (!pass) allPass = false;
    console.log(
        `  ${r.padEnd(3)} ${(ratio * 100).toFixed(2)}%  (目标 ${(TARGET[r] * 100).toFixed(0)}%, 偏差 ${(diff * 100).toFixed(2)}pp)  ${pass ? 'PASS' : 'FAIL'}`,
    );
}
console.log('');
console.log(allPass ? '校准结果: PASS(全部档位在 ±1.5pp 内)' : '校准结果: FAIL(需要调整 RARITY_THRESHOLDS)');
process.exit(allPass ? 0 : 1);
