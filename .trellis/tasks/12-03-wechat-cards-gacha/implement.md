# 执行计划 — 《千亿挑一》微信小游戏

## 前置依赖(需要用户配合)

- [ ] 安装 Cocos Creator 3.8.x(通过 Cocos Dashboard)
- [ ] 安装微信开发者工具(步骤 9 构建验证时需要)

## 实施清单(按序执行)

### 1. 工程骨架
- [x] 生成 Cocos Creator 3.8 工程:`package.json`、`tsconfig.json`、`project.json`、`settings/`、`assets/scenes/main.scene`(引导场景:Canvas + Bootstrap)
- [x] 配置 vitest(core 层单测,Node 环境)
- 验证:`npx vitest run` 可运行(空测试通过);**用户在编辑器打开工程不报错**(回滚点:编辑器不认骨架 → 用户 Dashboard 建空工程,合入 assets/)

### 2. core 层:数据池 + 生成器 + 评分
- [x] `core/data/`:姓氏/名字库、职业库(含学历→职业映射、收入区间)、性格/生活/情感标签库、文案模板
- [x] `core/generator/`:seed 确定性随机(mulberry32 类)、相关性采样管线
- [x] `core/scoring/`:六维评分、加权综合分、稀有度映射
- [x] 分布模拟脚本 `scripts/simulate.ts`:10 万次抽样输出稀有度分布,校准阈值至 R≈70 / SR≈22 / SSR≈6 / UR≈1
- 验证:`npx vitest run` 全绿;模拟分布落在目标 ±1.5pp 内;同 seed 两次生成结果 deep-equal

### 3. core 层:卡包 + 存档 + 成就
- [x] `core/gacha/`:三种卡包配置(稀有度下限、概率表)、抽取逻辑、30 分钟回复计时(上限 5)
- [x] `core/save/`:存档模型 v1、序列化/反序列化、迁移钩子
- [x] `core/achievement/`:成就定义与判定(首抽 SSR、累计 N 抽、集齐职业数等)
- 验证:单测覆盖(抽取下限约束、回复计时边界、存档往返一致)

### 4. platform 层
- [x] `IPlatform.ts` 接口(storage / login / share / rewardedAd)
- [x] `LocalPlatform`:localStorage / wx storage 自动检测;login/ad 返回"不可用"
- 验证:单测 mock 两种环境分支

### 5. game 层:UI 框架
- [x] `Bootstrap`、Screen 栈式管理器、`widgets/`(Button / ScrollList / Panel / Toast)
- 验证:编辑器预览渲染出主页静态布局

### 6. game 层:主页 + 开包流程
- [x] 主页:资源栏(卡包数/回复倒计时)、卡包入口、底部导航
- [x] 开包:卡背翻转动画、稀有度光效、翻牌结果展示
- 验证:预览可完整抽一包并看到结果

### 7. game 层:卡片详情 + 雷达图 + 头像
- [x] 六维雷达图(Graphics)、属性列表、生成文案
- [x] 程序化头像(Graphics 部件组合,seed 驱动)
- 验证:预览中卡片详情完整展示;不同 seed 头像/属性不同,同 seed 一致

### 8. game 层:图鉴 + 成就 + 概率公示
- [x] 图鉴:收藏网格、筛选(稀有度/职业/标签)、收藏/取消收藏
- [x] 成就页 + 概率公示页(读卡包配置)
- [x] 存档持久化接入(杀进程重进进度保留、回复计时离线生效)
- 验证:完整玩 10 分钟流程无报错;重启后状态正确

### 9. 微信小游戏构建(用户配合)
- [ ] 编辑器构建微信小游戏 → 微信开发者工具跑通
- [ ] 真机预览(可选)
- 验证:开发者工具内完整流程可玩

## 验证命令

```bash
npx vitest run                 # core 层单测
npx tsx scripts/simulate.ts    # 稀有度分布模拟校准
grep -r "from 'cc'" assets/scripts/core/     # 必须为空(core 不依赖引擎)
grep -rn "wx\." assets/scripts/game/ assets/scripts/core/  # 必须为空(平台调用只走 IPlatform)
```

## 风险文件 / 回滚点

- `project.json` / `settings/` / `*.scene`:手写格式若编辑器不认 → 步骤 1 回滚点(用户建空工程合入 assets/)
- 数值配置(`core/scoring/config`):验收手感不佳时只调权重/阈值,不动逻辑
- 每完成一个步骤即可在编辑器预览验证,问题定位在当前步骤内,不回溯

## task.py start 前检查

- [x] prd.md / design.md / implement.md 齐备
- [ ] implement.jsonl / check.jsonl 各至少一条真实 spec 引用
- [ ] 用户评审并明确批准最终规划摘要
