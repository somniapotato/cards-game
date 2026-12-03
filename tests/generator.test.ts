import { describe, expect, it } from 'vitest';
import { GEN_VERSION } from '../assets/scripts/core/config';
import { generatePerson } from '../assets/scripts/core/generator/person';
import { mulberry32, sampleN, weightedPick } from '../assets/scripts/core/generator/rng';
import { DIMENSION_KEYS } from '../assets/scripts/core/scoring/score';

describe('generator: 确定性', () => {
    it('同 seed 两次生成 deep-equal', () => {
        const a = generatePerson(123456789);
        const b = generatePerson(123456789);
        expect(a).toEqual(b);
        expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    });

    it('不同 seed 生成不同人物', () => {
        const a = generatePerson(1);
        const b = generatePerson(2);
        const c = generatePerson(3);
        const fingerprints = new Set(
            [a, b, c].map((p) => `${p.name}|${p.age}|${p.occupationId}|${p.totalScore}`),
        );
        expect(fingerprints.size).toBe(3);
    });

    it('genVersion 记录在卡片上,不支持的版本抛错', () => {
        expect(GEN_VERSION).toBe(2);
        expect(generatePerson(42).genVersion).toBe(GEN_VERSION);
        expect(() => generatePerson(42, GEN_VERSION + 1)).toThrow();
    });
});

describe('generator: 属性范围与相关性', () => {
    it('批量生成的字段均在合法范围', () => {
        for (let seed = 1; seed <= 500; seed++) {
            const p = generatePerson(seed);
            expect(p.age).toBeGreaterThanOrEqual(22);
            expect(p.age).toBeLessThanOrEqual(45);
            expect(p.annualIncome).toBeGreaterThan(0);
            expect(p.height).toBeGreaterThan(140);
            expect(p.height).toBeLessThan(210);
            for (const key of DIMENSION_KEYS) {
                expect(p.dimensions[key]).toBeGreaterThanOrEqual(0);
                expect(p.dimensions[key]).toBeLessThanOrEqual(100);
            }
            expect(p.personalityTags.length).toBeGreaterThanOrEqual(2);
            expect(p.lifeTags.length).toBeGreaterThanOrEqual(2);
            expect(p.emotionTags.length).toBeGreaterThanOrEqual(1);
            expect(p.hobbies.length).toBeGreaterThanOrEqual(2);
            expect(p.flavor.length).toBeGreaterThan(0);
            expect(p.flavor).not.toContain('{name}');
        }
    });

    it('职业与学历相关(职业池不跨学历)', () => {
        // 博士学历只会出现博士职业池的职业
        const phdOccupations = new Set(['professor', 'researcher', 'chief_physician', 'chip_expert', 'quant']);
        for (let seed = 1; seed <= 2000; seed++) {
            const p = generatePerson(seed);
            if (p.education === 'phd') {
                expect(phdOccupations.has(p.occupationId)).toBe(true);
            }
        }
    });

    it('生活/情感标签保留在人物数据与文案素材中,但不作为六维维度参与评分', () => {
        // 六维 key 为新口径,旧维度 key 已移除
        for (const legacy of ['economy', 'background', 'life', 'emotion']) {
            expect(DIMENSION_KEYS).not.toContain(legacy);
        }
        for (let seed = 1; seed <= 200; seed++) {
            const p = generatePerson(seed);
            // 生活/情感标签照常生成,供卡面/详情展示与文案使用
            expect(p.lifeTags.length).toBeGreaterThanOrEqual(2);
            expect(p.emotionTags.length).toBeGreaterThanOrEqual(1);
            // 六维分只含新口径六个 key
            expect(Object.keys(p.dimensions).sort()).toEqual([...DIMENSION_KEYS].sort());
        }
    });

    it('学历维度按学历层次单调映射(博士>硕士>本科>大专>高中)', () => {
        const byEdu = new Map<string, number>();
        for (let seed = 1; seed <= 3000; seed++) {
            const p = generatePerson(seed);
            if (!byEdu.has(p.education)) byEdu.set(p.education, p.dimensions.education);
        }
        expect(byEdu.get('phd')).toBeGreaterThan(byEdu.get('master')!);
        expect(byEdu.get('master')).toBeGreaterThan(byEdu.get('bachelor')!);
        expect(byEdu.get('bachelor')).toBeGreaterThan(byEdu.get('college')!);
        expect(byEdu.get('college')).toBeGreaterThan(byEdu.get('high')!);
    });
});

describe('rng 工具', () => {
    it('mulberry32 同 seed 同序列', () => {
        const a = mulberry32(7);
        const b = mulberry32(7);
        for (let i = 0; i < 100; i++) expect(a()).toBe(b());
    });

    it('sampleN 不重复且不修改原数组', () => {
        const rng = mulberry32(1);
        const src = [1, 2, 3, 4, 5];
        const sampled = sampleN(rng, src, 3);
        expect(new Set(sampled).size).toBe(3);
        expect(src).toEqual([1, 2, 3, 4, 5]);
    });

    it('weightedPick 权重 0 的项不会被抽中', () => {
        const rng = mulberry32(99);
        for (let i = 0; i < 1000; i++) {
            const v = weightedPick(rng, ['a', 'b'], (x) => (x === 'a' ? 1 : 0));
            expect(v).toBe('a');
        }
    });
});
