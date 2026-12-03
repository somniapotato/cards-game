/**
 * i18n 文案字典。本期仅 zh-CN,结构上按 locale 分桶,后续可加 en 等。
 * UI 文案一律走 t(),卡包名/成就名等数据文案由 core 配置自带。
 */

const zhCN = {
    'app.title': '千亿挑一',
    'app.subtitle': '茫茫人海,遇见这一个',

    'nav.home': '主页',
    'nav.collection': '图鉴',
    'nav.achievements': '成就',

    'home.resourceTitle': '我的卡包',
    'home.regen.full': '已满',
    'home.regen.countdown': '回复中 {time}',
    'home.openPack': '开包',
    'home.noPack': '卡包不足,去成就页看看奖励吧',
    'home.probability': '概率公示',

    'pack.tapToFlip': '点击卡牌翻开',
    'pack.draw.detail': '查看详情',
    'pack.draw.again': '再开一包(剩 {count})',
    'pack.draw.back': '返回主页',
    'pack.newAchievement': '成就达成「{name}」,去成就页领取奖励',

    'detail.title': '卡片详情',
    'detail.favorite': '☆ 收藏',
    'detail.favorited': '★ 已收藏',
    'detail.score': '综合分 {score}',
    'detail.radar': '六维评分',
    'detail.attrs': '基本资料',
    'detail.tags': '标签',
    'detail.hobbies': '爱好',
    'detail.missing': '卡片不存在',

    'attr.gender': '性别',
    'attr.age': '年龄',
    'attr.city': '城市',
    'attr.education': '学历',
    'attr.occupation': '职业',
    'attr.income': '年收入',
    'attr.height': '身高',
    'attr.house': '房车',
    'attr.family': '家庭',
    'attr.gender.male': '男',
    'attr.gender.female': '女',
    'attr.age.value': '{age} 岁',
    'attr.income.value': '{income} 万',
    'attr.height.value': '{height} cm',
    'attr.house.both': '有房有车',
    'attr.house.house': '有房无车',
    'attr.house.car': '无房有车',
    'attr.house.none': '无房无车',

    'dim.appearance': '外形',
    'dim.assets': '资产',
    'dim.income': '收入',
    'dim.education': '学历',
    'dim.personality': '性格',
    'dim.family': '家庭背景',

    'collection.title': '图鉴',
    'collection.count': '共 {count} 张',
    'collection.empty': '图鉴还是空的,先去开一包吧',
    'collection.emptyFiltered': '没有符合筛选条件的卡',
    'collection.filter.rarity': '稀有度',
    'collection.filter.occupation': '职业',
    'collection.filter.tag': '标签',
    'filter.all': '全部',
    'filter.favoriteOnly': '只看收藏',

    'ach.title': '成就',
    'ach.claim': '领取',
    'ach.claimed': '已领取',
    'ach.locked': '未达成',
    'ach.reward': '{pack} ×{count}',
    'ach.claim.toast': '获得 {pack} ×{count}',

    'prob.title': '概率公示',
    'prob.floor': '稀有度下限:{rarity}',
    'prob.noFloor': '无稀有度下限',
    'prob.note': '以上概率与抽取逻辑读取同一份配置,实际抽取严格满足下限承诺。',

    'common.back': '返回',
    'common.cancel': '取消',
} as const;

export type Locale = 'zh-CN';
export type I18nKey = keyof typeof zhCN;

const DICTS: Record<Locale, Record<I18nKey, string>> = {
    'zh-CN': zhCN,
};

let currentLocale: Locale = 'zh-CN';

export function setLocale(locale: Locale): void {
    currentLocale = locale;
}

/** 取文案并做 {name} 占位符插值 */
export function t(key: I18nKey, params?: Record<string, string | number>): string {
    let text: string = DICTS[currentLocale][key];
    if (params) {
        for (const [k, v] of Object.entries(params)) {
            text = text.split(`{${k}}`).join(String(v));
        }
    }
    return text;
}
