# 执行计划 — Cocos 工程构建微信小游戏试玩版

## 实施清单（按序）

### 1. 依赖安装与自动化校验
- [ ] 在项目根目录执行 `npm install`，安装 `typescript` / `vitest` / `tsx` / `@types/node`。
- [ ] `npx tsc -p tsconfig.json --noEmit`：类型检查通过。
- [ ] `npx vitest run`：core 单测全绿。
- [ ] `npx tsx scripts/simulate.ts`：稀有度分布校准通过。
- 记录实际命令输出；若失败，只修复阻塞构建的最小问题，并记录修改文件。

### 2. 构建前审计
- [ ] 审计 `assets/scenes/main.scene`：Canvas、UITransform、Camera、Bootstrap 组件齐全。
- [ ] 核对 Bootstrap 压缩 UUID 与 `.meta` UUID（已完成，结果一致）。
- [ ] 审计 `settings/v2/packages/project.json`：设计分辨率 750×1334、fitHeight=true。
- [ ] 检查 core 层无 `from 'cc'`；game/core 层无直接 `wx.` 调用。
- [ ] 检查 `LocalPlatform` 的 wx storage 分支存在且可用。

### 3. 构建参数与交付说明
- [ ] 整理构建参数：微信小游戏 / 测试 AppID / Portrait / Debug / 不填资源服务器 / 不分包。
- [ ] 整理操作步骤：Creator 打开项目 → 构建发布面板 → 构建 → `build/wechatgame/` → 微信开发者工具导入/运行。
- [ ] 整理首次运行注意事项：先手动打开一次微信开发者工具。
- [ ] 整理试玩验收清单：六个页面、存档恢复、离线回复、概率一致性。

### 4. 视觉与功能复核（基于代码）
- [ ] 复核六个页面组件代码：`HomeScreen` / `PackOpenScreen` / `CardDetailScreen` / `CollectionScreen` / `AchievementsScreen` / `ProbabilityScreen` 均在 Bootstrap 注册或可达。
- [ ] 复核翻牌 Tween、SSR/UR 光晕、雷达图、程序化头像、收藏筛选、成就领取代码路径完整。
- [ ] 若发现明显阻塞构建的问题（如缺失 import、UUID 不匹配），做最小修复并重新执行第 1 步校验。

## 验证命令

```bash
npm install
npx tsc -p tsconfig.json --noEmit
npx vitest run
npx tsx scripts/simulate.ts
```

## 风险文件 / 回滚点

- 优先不修改任何源码；如需修复，仅改报错指向的最小文件，并在最终报告列出。
- 构建产物 `build/wechatgame/` 由用户在本机生成，不在本任务中提交。

## task.py start 前检查

- [x] `prd.md` / `design.md` / `implement.md` 齐备
- [x] `implement.jsonl` / `check.jsonl` 各至少一条真实 spec 引用
- [ ] 用户评审并明确批准规划摘要
