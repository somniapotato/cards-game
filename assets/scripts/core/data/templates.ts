/**
 * 卡片文案模板(原创)。{name} / {occupation} / {hobby} / {city} 为占位符。
 */

export const FLAVOR_TEMPLATES: readonly string[] = [
    '「{hobby}是疲惫生活里的解药。」——{name}',
    '介绍人备注:{occupation},人比简历有趣。',
    '问{name}的理想型,答案是"聊得来"。翻译过来就是玄学。',
    '据说{name}的{hobby}水平,已经能开班收徒。',
    '红娘评价:条件写在纸上,心动要见了面才知道。',
    '朋友锐评:{name}什么都好,就是太爱讲冷笑话。',
    '备注:第一次见面别约火锅,{name}怕辣。',
    '「不赶时间,在等一个刚刚好的人。」——{name}',
    '择偶要求写了三条,删掉的草稿有三十条。',
    '{name}的签名:已读必回,晚回必解释。',
    '据说{name}做饭从不看菜谱,看心情。',
    '亲友团认证:{name}的脾气,比外卖准时率还稳。',
    '{city}的晚风里,{name}刚结束第 N 次被催婚。',
    '{name}的{hobby}搭子已经集齐,还差一个吃饭搭子。',
    '同事评价:{name}的会议纪要,比本人还幽默。',
    '「房子是租的,但生活不是。」{name}对此深信不疑。',
];

export function renderFlavor(
    template: string,
    vars: { name: string; occupation: string; hobby: string; city: string },
): string {
    return template
        .replaceAll('{name}', vars.name)
        .replaceAll('{occupation}', vars.occupation)
        .replaceAll('{hobby}', vars.hobby)
        .replaceAll('{city}', vars.city);
}
