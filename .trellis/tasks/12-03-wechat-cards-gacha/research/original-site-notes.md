# 原站调研笔记 — 100bcards.com(2026-12-03)

> 用途:玩法框架参考。**禁止**复制其素材、数据、文案;以下仅为机制层面的事实记录。

## 抓取方式

`curl -sL https://100bcards.com/` 得到 7.3MB 单文件 HTML(全部逻辑/样式内联,DOM + Canvas 渲染,109 处 canvas 引用,无外部 JS bundle,无框架)。

## 机制事实

- 标题《1 in 100 Billion》,meta 描述:"Open card packs and discover people from across human history"
- 卡包分级(从 i18n 字符串确认):Basic pack / Rare pack / Super rare pack / Gold pack;Gold pack 定时刷新("Goldpack erneuert sich")
- 稀有度:R / SR / SSR / UR(CSS class `rarity-frame.R/.SR/.SSR`,文案 "5% of SSR"、"rarity UR")
- 稀有度语义:按人物"功绩/能力"(merit)划分("rarity is set by merit alone")
- 卡片带人物语录/心愿文案(多语言文案字符串)
- 有收藏图鉴、"Open all basic packs" 批量开包、gift 兑换码入口
- 存档:`localStorage`(key 含 STORE / LANG_KEY),无后端、无登录
- 多语言:英/德/法/意等(从字符串确认)
- 样式:深色底(#07070d),卡片有 aura/holo 光效,rarity chip 展示

## 对本作的启示

- 稀有度金字塔 + 定时回复卡包是核心留存钩子,本作沿用(基础包 30 分钟回复)
- 卡片详情页是内容消费主场景,六维雷达图是本作差异化点
- 概率公示:原站未显著展示;国内上架必须做,本作数据驱动配置直接支持
