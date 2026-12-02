/**
 * 城市线级库:影响收入系数与城市名。
 */

export interface CityTier {
    id: string;
    label: string;
    /** 收入系数 */
    incomeMultiplier: number;
    weight: number;
    cities: readonly string[];
}

export const CITY_TIERS: readonly CityTier[] = [
    {
        id: 'tier1',
        label: '一线城市',
        incomeMultiplier: 1.3,
        weight: 15,
        cities: ['北京', '上海', '广州', '深圳'],
    },
    {
        id: 'tier2',
        label: '二线城市',
        incomeMultiplier: 1.0,
        weight: 30,
        cities: ['杭州', '成都', '武汉', '南京', '苏州', '重庆', '西安', '长沙'],
    },
    {
        id: 'tier3',
        label: '三线城市',
        incomeMultiplier: 0.8,
        weight: 30,
        cities: ['洛阳', '芜湖', '绵阳', '保定', '烟台', '遵义', '桂林', '湛江'],
    },
    {
        id: 'county',
        label: '小县城',
        incomeMultiplier: 0.6,
        weight: 25,
        cities: ['义乌', '昆山', '晋江', '慈溪', '诸暨', '浏阳', '神木', '温岭'],
    },
];
