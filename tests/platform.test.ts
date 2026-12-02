import { afterEach, describe, expect, it } from 'vitest';
import { LocalPlatform } from '../assets/scripts/platform/LocalPlatform';

const g = globalThis as Record<string, unknown>;

afterEach(() => {
    delete g.wx;
    delete g.localStorage;
});

function mockWxStorage() {
    const map = new Map<string, string>();
    const api = {
        getStorageSync: (k: string) => map.get(k) ?? '',
        setStorageSync: (k: string, v: string) => void map.set(k, v),
        removeStorageSync: (k: string) => void map.delete(k),
    };
    g.wx = api;
    return map;
}

function mockDomStorage() {
    const map = new Map<string, string>();
    g.localStorage = {
        getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
        setItem: (k: string, v: string) => void map.set(k, v),
        removeItem: (k: string) => void map.delete(k),
        clear: () => map.clear(),
        key: () => null,
        get length() {
            return map.size;
        },
    };
    return map;
}

describe('platform: LocalPlatform 环境分支', () => {
    it('检测到 wx 全局时使用 wx storage', () => {
        const wxMap = mockWxStorage();
        const platform = new LocalPlatform();
        platform.storage.setItem('save', '{"v":1}');
        expect(wxMap.get('save')).toBe('{"v":1}');
        expect(platform.storage.getItem('save')).toBe('{"v":1}');
        platform.storage.removeItem('save');
        expect(platform.storage.getItem('save')).toBeNull();
    });

    it('无 wx 时使用 localStorage', () => {
        const lsMap = mockDomStorage();
        const platform = new LocalPlatform();
        platform.storage.setItem('save', 'abc');
        expect(lsMap.get('save')).toBe('abc');
        expect(platform.storage.getItem('save')).toBe('abc');
        platform.storage.removeItem('save');
        expect(platform.storage.getItem('save')).toBeNull();
    });

    it('wx 优先于 localStorage', () => {
        const wxMap = mockWxStorage();
        const lsMap = mockDomStorage();
        const platform = new LocalPlatform();
        platform.storage.setItem('k', 'v');
        expect(wxMap.get('k')).toBe('v');
        expect(lsMap.has('k')).toBe(false);
    });

    it('两者都没有时退化为内存存储(进程内有效)', () => {
        const platform = new LocalPlatform();
        platform.storage.setItem('k', 'v');
        expect(platform.storage.getItem('k')).toBe('v');
        const another = new LocalPlatform();
        expect(another.storage.getItem('k')).toBeNull();
    });
});

describe('platform: 登录/分享/广告本期不可用', () => {
    it('login 返回不可用', async () => {
        const platform = new LocalPlatform();
        const result = await platform.login();
        expect(result.available).toBe(false);
    });

    it('share 返回不可用', async () => {
        const platform = new LocalPlatform();
        const result = await platform.share({ title: 'test' });
        expect(result.available).toBe(false);
        expect(result.shared).toBe(false);
    });

    it('rewardedAd 不可用', async () => {
        const platform = new LocalPlatform();
        expect(platform.rewardedAd.isAvailable()).toBe(false);
        const result = await platform.rewardedAd.show();
        expect(result.available).toBe(false);
        expect(result.rewarded).toBe(false);
    });
});
