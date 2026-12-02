/**
 * 本地平台实现:
 * - 检测到微信小游戏全局(wx)则用 wx storage;
 * - 否则用浏览器 localStorage(编辑器预览);
 * - 两者都没有(Node 单测)退化为内存 Map。
 * login / share / rewardedAd 本期均返回"不可用"。
 */
import type {
    AdResult,
    IPlatform,
    IStorage,
    LoginResult,
    SharePayload,
    ShareResult,
} from './IPlatform';

/** 微信小游戏 storage API 的最小类型子集 */
interface WxStorageApi {
    getStorageSync(key: string): string;
    setStorageSync(key: string, value: string): void;
    removeStorageSync(key: string): void;
}

function detectWx(): WxStorageApi | null {
    const g = globalThis as Record<string, unknown>;
    const w = g.wx as WxStorageApi | undefined;
    if (
        w &&
        typeof w.getStorageSync === 'function' &&
        typeof w.setStorageSync === 'function' &&
        typeof w.removeStorageSync === 'function'
    ) {
        return w;
    }
    return null;
}

function detectLocalStorage(): Storage | null {
    const g = globalThis as Record<string, unknown>;
    const ls = g.localStorage as Storage | undefined;
    if (ls && typeof ls.getItem === 'function') return ls;
    return null;
}

class WxStorage implements IStorage {
    constructor(private readonly wxApi: WxStorageApi) {}
    getItem(key: string): string | null {
        const v = this.wxApi.getStorageSync(key);
        return v === '' || v === undefined || v === null ? null : String(v);
    }
    setItem(key: string, value: string): void {
        this.wxApi.setStorageSync(key, value);
    }
    removeItem(key: string): void {
        this.wxApi.removeStorageSync(key);
    }
}

class DomStorage implements IStorage {
    constructor(private readonly ls: Storage) {}
    getItem(key: string): string | null {
        return this.ls.getItem(key);
    }
    setItem(key: string, value: string): void {
        this.ls.setItem(key, value);
    }
    removeItem(key: string): void {
        this.ls.removeItem(key);
    }
}

class MemoryStorage implements IStorage {
    private readonly map = new Map<string, string>();
    getItem(key: string): string | null {
        return this.map.has(key) ? this.map.get(key)! : null;
    }
    setItem(key: string, value: string): void {
        this.map.set(key, value);
    }
    removeItem(key: string): void {
        this.map.delete(key);
    }
}

export class LocalPlatform implements IPlatform {
    readonly name = 'local';
    readonly storage: IStorage;

    constructor() {
        const wxApi = detectWx();
        if (wxApi) {
            this.storage = new WxStorage(wxApi);
            return;
        }
        const ls = detectLocalStorage();
        this.storage = ls ? new DomStorage(ls) : new MemoryStorage();
    }

    async login(): Promise<LoginResult> {
        return { available: false, message: '本地模式不支持登录' };
    }

    async share(_payload: SharePayload): Promise<ShareResult> {
        return { available: false, shared: false };
    }

    readonly rewardedAd = {
        isAvailable(): boolean {
            return false;
        },
        async show(): Promise<AdResult> {
            return { available: false, rewarded: false };
        },
    };
}
