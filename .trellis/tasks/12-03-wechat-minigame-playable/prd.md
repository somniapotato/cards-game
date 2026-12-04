# 基于现有 Cocos 工程构建微信小游戏试玩版

## Goal

以现有 Cocos Creator 3.8.5 工程《千亿挑一》为唯一代码来源，完成构建前审计与依赖校验，输出一份可直接照做的微信小游戏构建步骤，让用户安装 Cocos Creator 3.8 与微信开发者工具后，Build 出视觉与原工程 1:1 的试玩包。

## Background

- 用户最初对比了 Canvas 2D 重绘与 Cocos 构建路线，明确选择 Cocos 路线，因为试玩版要给人看视觉效果，追求最高视觉保真。
- 本机当前未安装 Cocos Creator 3.8 与微信开发者工具，无法在此环境完成实际 Build / 真机预览。
- 现有仓库已包含完整 Cocos 工程：core / platform / game 三层代码、`assets/scenes/main.scene`、单测、模拟器脚本。
- 已核对：`main.scene` 中 Bootstrap 组件的压缩 UUID `881dcS6YGpLtbt+gYKDkQ+7` 与 `Bootstrap.ts.meta` 的 UUID `881dc4ba-606a-4bb5-bb7e-818283910fbb` 一致（Cocos 使用保留前 5 位的压缩规则），组件挂载关系正确。

## Requirements

1. **不重写、不迁移**
   - 以现有 `assets/scripts/` 为唯一实现；不新增 Canvas 2D 平行工程，不改核心玩法与数值。
   - 用户重视视觉效果，保持 Cocos 原有 `Graphics` 绘制、程序化头像、雷达图、翻牌 Tween 与 SSR/UR 光效，不在无预览环境下做高风险视觉改造。

2. **构建前校验**
   - 安装 `package.json` 中 devDependencies，使本地类型检查与单测可执行。
   - `tsc -p tsconfig.json --noEmit` 通过。
   - `vitest run` 全部通过。
   - `npx tsx scripts/simulate.ts` 分布校准通过。
   - 审计工程关键项：设计分辨率 750×1334（fitHeight）、场景 UUID 对应关系、Bootstrap 为场景唯一入口、core 不依赖 `cc`、game/core 不直接调用 `wx.*`。

3. **构建交付**
   - 输出微信小游戏构建参数：平台=微信小游戏、AppID=测试号 `wx6ac3f5090a6b99c5`、设备方向=Portrait、Debug 模式开启（便于试玩）、不配置资源服务器。
   - 构建产物路径：`build/wechatgame/`（内含 `game.json` 与 `project.config.json`）。
   - 给出微信开发者工具导入与运行步骤，以及首次运行需先手动打开一次开发者工具的注意事项。

4. **验收清单**
   - 编辑器预览/开发者工具中完整可玩：领包 → 开包翻牌 → 卡片详情（雷达/属性/文案）→ 收藏 → 图鉴筛选 → 成就领取 → 概率公示。
   - 杀进程重进后卡包、收藏、成就、统计保留；离线回复计时生效。
   - 概率公示数值与 `core/config.ts` 一致。

## Acceptance Criteria

- [ ] `npm install` 后类型检查、单测、分布模拟全部通过。
- [ ] 构建前审计报告记录关键工程项均正常，无阻塞问题。
- [ ] 用户按交付步骤可在 Cocos Creator 3.8 中成功 Build 出 `build/wechatgame/`。
- [ ] 微信开发者工具导入产物后，完整流程可玩且视觉与原工程一致。
- [ ] 如用户安装后遇到构建错误，能依据审计报告快速定位。

## Out of Scope

- 在本机实际执行 Cocos Build / 真机预览（缺少 Creator 与开发者工具）。
- 微信登录、云存档、广告、内购、上架提审。
- 大规模视觉重做或新增素材。
