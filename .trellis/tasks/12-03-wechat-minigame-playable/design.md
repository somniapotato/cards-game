# 技术设计 — Cocos 工程构建微信小游戏试玩版

## 总体方案

不生成平行工程。现有 Cocos Creator 3.8.5 项目即为交付主体；本任务的工作是**把工程调整到可构建状态、完成自动化校验、并给出确定的构建参数与操作步骤**。

```
assets/scripts/core/**       纯 TS 逻辑（不依赖 cc/wx）
assets/scripts/platform/**   IPlatform + LocalPlatform（自动识别 wx storage）
assets/scripts/game/**       Cocos UI：Bootstrap / Screens / Widgets / Render
assets/scenes/main.scene     唯一引导场景：Canvas + Bootstrap
settings/v2/packages/project.json  设计分辨率 750×1334，fitHeight
```

## 关键组件关系

- `main.scene` 的 Canvas 节点挂载 `cc.UITransform`、`cc.Canvas`、`cc.Camera` 与 Bootstrap 脚本组件。
- Bootstrap `__type__` 为压缩 UUID `881dcS6YGpLtbt+gYKDkQ+7`，由 `Bootstrap.ts.meta` 的 `881dc4ba-606a-4bb5-bb7e-818283910fbb` 按 Cocos 规则压缩（保留前 5 位 hex，其余每 3 hex → 2 base64 字符）得到，已验证一一对应。
- Bootstrap 启动时初始化 `LocalPlatform` → `GameState.load()` → `ScreenManager`，注册 home/collection/achievements 三个 tab，并默认打开 home。
- `LocalPlatform` 检测全局 `wx`，有三个 storage API 时自动切到 `wx.setStorageSync/getStorageSync`，因此无需为小游戏另写存档层。

## 构建参数（微信小游戏）

| 项目 | 值 | 说明 |
|---|---|---|
| 发布平台 | 微信小游戏 | Cocos Creator 构建发布面板 |
| AppID | `wx6ac3f5090a6b99c5` | 面板默认值，仅用于测试 |
| 设备方向 | Portrait | 写入 `game.json` |
| 调试模式 | 开启 | 便于试玩排查，构建体积略大可接受 |
| 资源服务器地址 | 留空 | 无网络资源，全部本地 |
| 初始场景分包 | 不勾选 | 单场景小游戏无需分包 |
| 分离引擎 / 引擎插件 | 不勾选 | 避免额外插件依赖 |
| 输出目录 | `build/wechatgame/` | 包含 `game.json` 与 `project.config.json` |

## 构建链路

1. 用户安装 Cocos Creator 3.8.x 与微信开发者工具。
2. Creator 打开本仓库根目录；首次打开会扫描 `.meta`，UUID 已存在，不应重新生成。
3. 项目 → 构建发布 → 发布平台选微信小游戏 → 按上表设置 → 构建。
4. 构建完成后，点击构建任务的「运行」或手动用微信开发者工具「导入项目」选择 `build/wechatgame/`。
5. 若 Creator 报 `Please ensure that the IDE has been properly installed`，先手动启动一次微信开发者工具再重试。

## 风险与回滚

- **风险：本机无法执行 Build** — 通过严格的代码/配置审计 + 自动化校验降低概率；最终以用户本机 Build 结果为准。
- **风险：依赖未安装导致校验误报** — 先 `npm install`，再执行 tsc / vitest / simulate。
- **风险：用户安装 Creator 后 .meta 被重写** — UUID 已正确，正常不会重写；若重写，场景与脚本会同步更新，不会丢失代码。
- **回滚点**：本任务不修改核心源码；若必须修复，仅做最小改动并在报告中列出文件。
