/**
 * 学历与职业库:学历 → 职业池 → 收入区间(万/年),职业带背景声望分。
 */

export type EducationLevel = 'high' | 'college' | 'bachelor' | 'master' | 'phd';

export interface EducationConfig {
    level: EducationLevel;
    label: string;
    /** 生成时的抽样权重 */
    weight: number;
    /** 学历维度的基础分(0-100,博士>硕士>本科>大专>高中) */
    educationScore: number;
}

export const EDUCATION_CONFIGS: readonly EducationConfig[] = [
    { level: 'high', label: '高中及以下', weight: 15, educationScore: 30 },
    { level: 'college', label: '大专', weight: 25, educationScore: 45 },
    { level: 'bachelor', label: '本科', weight: 38, educationScore: 62 },
    { level: 'master', label: '硕士', weight: 17, educationScore: 78 },
    { level: 'phd', label: '博士', weight: 5, educationScore: 92 },
];

export interface Occupation {
    id: string;
    name: string;
    /** 年收入区间(万/年) */
    minIncome: number;
    maxIncome: number;
    /** 职业声望(0-100,保留字段,当前不参与六维评分) */
    prestige: number;
}

export const OCCUPATIONS: Record<EducationLevel, readonly Occupation[]> = {
    high: [
        { id: 'courier', name: '快递员', minIncome: 6, maxIncome: 12, prestige: 35 },
        { id: 'rider', name: '外卖骑手', minIncome: 7, maxIncome: 13, prestige: 35 },
        { id: 'barber', name: '理发师', minIncome: 6, maxIncome: 14, prestige: 40 },
        { id: 'chef', name: '厨师', minIncome: 7, maxIncome: 15, prestige: 45 },
        { id: 'driver', name: '网约车司机', minIncome: 7, maxIncome: 14, prestige: 38 },
        { id: 'coach', name: '健身教练', minIncome: 7, maxIncome: 15, prestige: 50 },
        { id: 'agent', name: '房产中介', minIncome: 6, maxIncome: 18, prestige: 45 },
        { id: 'store_manager', name: '超市店长', minIncome: 6, maxIncome: 12, prestige: 42 },
    ],
    college: [
        { id: 'nurse', name: '护士', minIncome: 8, maxIncome: 16, prestige: 55 },
        { id: 'kg_teacher', name: '幼儿园老师', minIncome: 6, maxIncome: 12, prestige: 50 },
        { id: 'ec_ops', name: '电商运营', minIncome: 8, maxIncome: 17, prestige: 50 },
        { id: 'mechanic', name: '汽修技师', minIncome: 9, maxIncome: 17, prestige: 48 },
        { id: 'barista', name: '咖啡师', minIncome: 6, maxIncome: 10, prestige: 45 },
        { id: 'pet_groomer', name: '宠物美容师', minIncome: 6, maxIncome: 13, prestige: 48 },
        { id: 'rail_attendant', name: '铁路乘务员', minIncome: 7, maxIncome: 14, prestige: 52 },
        { id: 'design_assistant', name: '室内设计助理', minIncome: 7, maxIncome: 14, prestige: 50 },
    ],
    bachelor: [
        { id: 'programmer', name: '程序员', minIncome: 12, maxIncome: 35, prestige: 65 },
        { id: 'pm', name: '产品经理', minIncome: 12, maxIncome: 30, prestige: 62 },
        { id: 'teacher', name: '中学老师', minIncome: 8, maxIncome: 16, prestige: 60 },
        { id: 'accountant', name: '会计', minIncome: 7, maxIncome: 14, prestige: 55 },
        { id: 'banker', name: '银行职员', minIncome: 9, maxIncome: 18, prestige: 60 },
        { id: 'graphic_designer', name: '平面设计师', minIncome: 8, maxIncome: 18, prestige: 58 },
        { id: 'civil_servant', name: '公务员', minIncome: 8, maxIncome: 15, prestige: 68 },
        { id: 'editor', name: '新媒体编辑', minIncome: 7, maxIncome: 14, prestige: 52 },
        { id: 'me_engineer', name: '机械工程师', minIncome: 9, maxIncome: 18, prestige: 58 },
    ],
    master: [
        { id: 'algo_engineer', name: '算法工程师', minIncome: 20, maxIncome: 45, prestige: 75 },
        { id: 'lawyer', name: '律师', minIncome: 12, maxIncome: 40, prestige: 72 },
        { id: 'doctor', name: '主治医师', minIncome: 15, maxIncome: 30, prestige: 75 },
        { id: 'counselor', name: '大学辅导员', minIncome: 9, maxIncome: 15, prestige: 62 },
        { id: 'fin_analyst', name: '金融分析师', minIncome: 15, maxIncome: 35, prestige: 70 },
        { id: 'architect', name: '建筑师', minIncome: 12, maxIncome: 25, prestige: 66 },
        { id: 'psychologist', name: '心理咨询师', minIncome: 10, maxIncome: 25, prestige: 62 },
    ],
    phd: [
        { id: 'professor', name: '高校教授', minIncome: 20, maxIncome: 40, prestige: 85 },
        { id: 'researcher', name: '科研院所研究员', minIncome: 18, maxIncome: 35, prestige: 82 },
        { id: 'chief_physician', name: '主任医师', minIncome: 25, maxIncome: 50, prestige: 88 },
        { id: 'chip_expert', name: '芯片设计专家', minIncome: 30, maxIncome: 60, prestige: 85 },
        { id: 'quant', name: '量化研究员', minIncome: 30, maxIncome: 80, prestige: 82 },
    ],
};

/** 查找职业所属学历(用于统计/成就) */
export function findOccupation(id: string): Occupation | undefined {
    for (const list of Object.values(OCCUPATIONS)) {
        const hit = list.find((o) => o.id === id);
        if (hit) return hit;
    }
    return undefined;
}
