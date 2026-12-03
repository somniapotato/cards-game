/**
 * 标签库:性格 / 生活 / 情感 / 家庭标签,每个标签带维度加减分。
 * 内容全部原创,玩梗但不贬低任何群体。
 *
 * 2026-12-03 六维口径修订:生活/情感类标签降级为非评分内容(照常展示与
 * 参与文案),其加减分改挂到语义最接近的新维度(外形/资产/收入/学历/性格/家庭背景)。
 */

/** 标签加减分挂载的维度(新六维 key) */
export type TagDimension = 'appearance' | 'assets' | 'income' | 'education' | 'personality' | 'family';

export interface Tag {
    id: string;
    text: string;
    /** 该标签影响的维度 */
    dimension: TagDimension;
    /** 维度加减分 */
    delta: number;
}

/** 性格标签(影响性格维度) */
export const PERSONALITY_TAGS: readonly Tag[] = [
    { id: 'humor', text: '幽默,梗比头发多', dimension: 'personality', delta: 10 },
    { id: 'stable', text: '情绪稳定,吵架先递水', dimension: 'personality', delta: 12 },
    { id: 'gentle', text: '温柔,说话轻声细语', dimension: 'personality', delta: 8 },
    { id: 'social', text: '自来熟,三句话称兄道弟', dimension: 'personality', delta: 5 },
    { id: 'slow_warm', text: '慢热,熟了是话痨', dimension: 'personality', delta: 3 },
    { id: 'sharp_tongue', text: '毒舌但心软', dimension: 'personality', delta: 2 },
    { id: 'controlling', text: '控制欲略强', dimension: 'personality', delta: -8 },
    { id: 'mama_boy', text: '口头禅是"我妈说"', dimension: 'personality', delta: -10 },
    { id: 'cold_war', text: '冷暴力十级学者', dimension: 'personality', delta: -14 },
    { id: 'fragile', text: '玻璃心,已读不回会乱想', dimension: 'personality', delta: -6 },
    { id: 'buddha', text: '佛系,万事"都行"', dimension: 'personality', delta: 2 },
    { id: 'grinder', text: '卷王,周末也在自我提升', dimension: 'personality', delta: -4 },
    { id: 'boundary', text: '边界感清晰', dimension: 'personality', delta: 8 },
    { id: 'sweet_talk', text: '会夸人,嘴甜', dimension: 'personality', delta: 6 },
    { id: 'proud', text: '面子薄,道歉靠转账', dimension: 'personality', delta: -2 },
    { id: 'listener', text: '合格的树洞,守口如瓶', dimension: 'personality', delta: 9 },
];

/** 生活标签(非评分内容;加减分挂到语义最近的新维度) */
export const LIFE_TAGS: readonly Tag[] = [
    { id: 'cook', text: '会做饭,拿手菜能开馆子', dimension: 'family', delta: 12 },
    { id: 'early_bird', text: '作息规律,十点睡六点起', dimension: 'personality', delta: 8 },
    { id: 'no_smoke_drink', text: '烟酒不沾', dimension: 'personality', delta: 8 },
    { id: 'sporty', text: '爱运动,健身房常客', dimension: 'appearance', delta: 6 },
    { id: 'cat', text: '养了一只猫,猫毛过敏者慎入', dimension: 'personality', delta: 4 },
    { id: 'tidy', text: '会收纳,家里像样板间', dimension: 'personality', delta: 6 },
    { id: 'night_owl', text: '熬夜冠军,凌晨两点在线', dimension: 'personality', delta: -6 },
    { id: 'takeout_v8', text: '外卖会员 V8', dimension: 'personality', delta: -5 },
    { id: 'sock_week', text: '袜子攒一周一起洗', dimension: 'personality', delta: -8 },
    { id: 'fishing', text: '钓鱼佬,周末消失术', dimension: 'personality', delta: -3 },
    { id: 'script_kill', text: '剧本杀重度玩家', dimension: 'personality', delta: 2 },
    { id: 'camping', text: '露营爱好者,装备比车贵', dimension: 'personality', delta: 4 },
    { id: 'accounting', text: '记账十年,Excel 人生', dimension: 'assets', delta: 6 },
    { id: 'moonlight', text: '月光族,花呗常驻嘉宾', dimension: 'assets', delta: -8 },
    { id: 'traveler', text: '爱旅行,攻略做得比论文细', dimension: 'personality', delta: 5 },
    { id: 'gamer', text: '游戏段位比工资高', dimension: 'personality', delta: -4 },
];

/** 情感标签(非评分内容;加减分挂到语义最近的新维度) */
export const EMOTION_TAGS: readonly Tag[] = [
    { id: 'first_love_intact', text: '母胎单身,理论经验丰富', dimension: 'personality', delta: -3 },
    { id: 'one_ex', text: '谈过一段,和平分手', dimension: 'personality', delta: 0 },
    { id: 'three_loves', text: '恋爱三次,依旧相信爱情', dimension: 'personality', delta: 2 },
    { id: 'ex_like', text: '前任已成点赞之交', dimension: 'personality', delta: 3 },
    { id: 'divorced_no_kid', text: '离异无孩,好聚好散', dimension: 'personality', delta: -6 },
    { id: 'divorced_with_kid', text: '离异带娃,孩子很乖', dimension: 'family', delta: -10 },
    { id: 'urged_marriage', text: '被催婚十年,心态平和', dimension: 'personality', delta: 2 },
    { id: 'thirty_dates', text: '相亲三十次,战绩可查', dimension: 'personality', delta: -5 },
    { id: 'crush_married', text: '暗恋过的人结婚了', dimension: 'personality', delta: -2 },
    { id: 'anniversary', text: '纪念日记得比生日牢', dimension: 'personality', delta: 5 },
    { id: 'decent_breakup', text: '分手从不拉黑,体面人', dimension: 'personality', delta: 4 },
    { id: 'love_letter', text: '会手写情书,字如其人', dimension: 'personality', delta: 5 },
];

/** 家庭标签(影响家庭背景维度) */
export const FAMILY_TAGS: readonly Tag[] = [
    { id: 'parents_pension', text: '父母双职工,退休金无忧', dimension: 'family', delta: 8 },
    { id: 'demolition', text: '家里拆迁分了三套房', dimension: 'family', delta: 12 },
    { id: 'only_child', text: '独生子女,全家宠爱一身', dimension: 'family', delta: 4 },
    { id: 'siblings', text: '兄弟姐妹,各忙各的', dimension: 'family', delta: 0 },
    { id: 'open_parents', text: '父母开明,从不催婚', dimension: 'family', delta: 6 },
    { id: 'independent_early', text: '从小独立,报喜不报忧', dimension: 'family', delta: 0 },
    { id: 'small_business', text: '家里做点小生意', dimension: 'family', delta: 6 },
    { id: 'farming_family', text: '务农家庭,朴实本分', dimension: 'family', delta: -2 },
    { id: 'sick_parents', text: '父母身体欠佳,需要照顾', dimension: 'family', delta: -8 },
    { id: 'big_family_chat', text: '家族群红包永远抢不到', dimension: 'family', delta: -1 },
];

/** 爱好池(展示用,少量加成性格) */
export const HOBBIES: readonly string[] = [
    '羽毛球', '徒步', '烘焙', '摄影', '撸猫', '养鱼', '拼图', '拼乐高',
    '骑行', '飞盘', '桌游', '麻将(娱乐局)', '看展', 'livehouse', '手冲咖啡',
    '阳台种菜', '毛笔字', '街舞', '爬山', '逛菜市场',
];
