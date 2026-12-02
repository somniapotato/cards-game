/**
 * 平台适配层接口:game 层只允许通过 IPlatform 访问平台能力。
 * 本期实现 LocalPlatform;上架时新增 WechatPlatform(登录/云存档/激励视频广告)。
 */

export interface LoginResult {
    available: boolean;
    /** 平台侧用户标识,本地环境为空 */
    openId?: string;
    message?: string;
}

export interface SharePayload {
    title: string;
    /** 分享图/卡片参数等,平台自行解释 */
    imageKey?: string;
    query?: string;
}

export interface ShareResult {
    available: boolean;
    shared: boolean;
}

export interface AdResult {
    available: boolean;
    /** 广告完整看完才发放奖励 */
    rewarded: boolean;
}

export interface IStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
}

export interface IPlatform {
    readonly name: string;
    readonly storage: IStorage;
    login(): Promise<LoginResult>;
    share(payload: SharePayload): Promise<ShareResult>;
    rewardedAd: {
        isAvailable(): boolean;
        show(): Promise<AdResult>;
    };
}
