# 构建前审计报告

日期：2026-12-03

## 自动化校验

| 项目 | 命令 | 结果 |
|---|---|---|
| 依赖安装 | `npm install` | 通过，安装 50 个包 |
| 类型检查 | `npx tsc -p tsconfig.json --noEmit` | 通过，0 error |
| 单元测试 | `npx vitest run` | 6 个文件 / 50 个测试全部通过 |
| 稀有度分布 | `npx tsx scripts/simulate.ts` | 100000 样本：R 70.79% / SR 22.01% / SSR 6.19% / UR 1.01%，全部 PASS |

## 工程配置审计

- `settings/v2/packages/project.json`：设计分辨率 750×1334，`fitHeight: true`，与 UI 代码设计基准一致。
- `assets/scenes/main.scene`：Canvas 节点包含 `cc.UITransform`、`cc.Canvas`、`cc.Camera` 与 Bootstrap 组件。
- Bootstrap 组件 `__type__` = `881dcS6YGpLtbt+gYKDkQ+7`，由 `Bootstrap.ts.meta` 的 UUID `881dc4ba-606a-4bb5-bb7e-818283910fbb` 按 Cocos 规则压缩（保留前 5 位 hex，剩余每 3 hex → 2 base64 字符）得到，匹配正确。
- Bootstrap 注册 home / collection / achievements 三个 tab，默认 openTab('home')；PackOpen、CardDetail、Probability 通过 push 可达。
- core 层无 `from 'cc'`；game 层与 core 层无直接 `wx.` 调用。平台能力经 `IPlatform` / `LocalPlatform` 隔离。
- `LocalPlatform` 检测全局 `wx` 的三个 storage API，小游戏环境自动走 `wx.setStorageSync/getStorageSync`。

## 页面可达性

| 页面 | 入口 |
|---|---|
| HomeScreen | Bootstrap 默认 tab |
| PackOpenScreen | HomeScreen 点击卡包 |
| CardDetailScreen | PackOpenScreen「查看详情」/ CollectionScreen 卡片点击 |
| CollectionScreen | 底部导航 tab |
| AchievementsScreen | 底部导航 tab |
| ProbabilityScreen | HomeScreen「概率公示」 |

## 命令行构建环境注意事项

当前 WorkBuddy shell 预设了 `ELECTRON_RUN_AS_NODE=1` 和 `NODE_OPTIONS`，会让 Cocos Creator 的 Electron 入口被当成普通 Node 执行，表现为：

```
CocosCreator: bad option: --project
```

正确的命令行构建方式需要先清除这两个变量：

```bash
env -u ELECTRON_RUN_AS_NODE -u NODE_OPTIONS \
  "/Applications/Cocos/Creator/3.8.8/CocosCreator.app/Contents/MacOS/CocosCreator" \
  --project /Users/huatong/Dev/work/games/cards-game \
  --build "platform=wechatgame;debug=true;appid=wx6ac3f5090a6b99c5;orientation=portrait"
```

进程退出码：32=构建参数不合法，34=构建过程出错，36=构建成功。

此外，Cocos 自身的 Electron 沙箱在当前 macOS 环境初始化失败（`sandbox initialization failed: Operation not permitted`），需再加 `ELECTRON_DISABLE_SANDBOX=1` 并传 `--no-sandbox --disable-gpu`。扩展市场的 `AxiosError 400`（扩展更新检查）是联网噪声，不影响构建。

完整可用命令：

```bash
env -u ELECTRON_RUN_AS_NODE -u NODE_OPTIONS ELECTRON_DISABLE_SANDBOX=1 \
  "/Applications/Cocos/Creator/3.8.8/CocosCreator.app/Contents/MacOS/CocosCreator" \
  --no-sandbox --disable-gpu \
  --project /Users/huatong/Dev/work/games/cards-game \
  --build "platform=wechatgame;debug=true;appid=wx6ac3f5090a6b99c5;orientation=portrait"
```

## 构建中发现的阻塞问题与修复

首次命令行构建时，构建任务在反序列化场景阶段崩溃：

```
TypeError: Cannot read properties of undefined (reading '__type__')
  at BuildAssetLibrary.getRawInstanceFromData ...
```

定位到 `assets/scenes/main.scene` 中 `__id__` 引用整体偏移 1：索引 0–6 的引用正确，但从索引 7 起所有引用都比目标对象位置多 1。其中 `[8]/postSettings` 引用 `__id__: 17`，而场景数组只有 0–16，越界读到 `undefined` 触发崩溃。受影响字段还包括 `_globals`、`_cameraComponent`、Camera 的 `_components[0]` 以及 SceneGlobals 的 8 个环境配置字段。

修复：将全部 `__id__ >= 7` 的引用减 1（共 11 处）。修复后校验：无越界引用，`_cameraComponent` 正确指向 `cc.Camera`，SceneGlobals 各字段类型一一对应。原文件备份于 `/tmp/main.scene.bak`。

这是原工程自带的场景数据缺陷（与 Cocos 版本无关），不修复则场景无法被构建器反序列化，属于必须修复的最小阻塞项。

## 结论

代码层面自动化校验全部通过；发现并修复了场景文件引用偏移这一构建阻塞缺陷。构建参数：平台=微信小游戏、AppID=`wx6ac3f5090a6b99c5`、设备方向=Portrait、Debug=true、不配置资源服务器。
