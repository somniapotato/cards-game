# 技术设计 — 《千亿挑一》微信小游戏

## 架构与边界

三层结构,依赖方向只允许 `game → core`、`game → platform`,core 不依赖任何引擎/平台:

```
assets/scripts/
├── core/        # 纯 TypeScript 游戏逻辑:零 cc / wx import,Node 下可单测
│   ├── data/        # 内容池:姓氏、名字、职业、性格标签、爱好、文案模板(全部为原创数据)
│   ├── generator/   # 人物生成器(seed 驱动的确定性随机,属性相关性采样)
│   ├── scoring/     # 六维评分、综合分、稀有度映射、概率表
│   ├── gacha/       # 卡包类型、抽取逻辑、卡包回复计时
│   ├── save/        # 存档模型、版本迁移
│   └── achievement/ # 成就判定
├── platform/    # 平台适配层
│   ├── IPlatform.ts     # storage / login / share / rewardedAd 接口
│   ├── LocalPlatform.ts # 本期实现:编辑器预览用 localStorage,检测到 wx 全局则用 wx.setStorage
│   └── WechatPlatform.ts# 后续上架时实现:登录、云存档、激励视频广告(本期只有空壳/接口)
└── game/        # Cocos 组件层
    ├── Bootstrap.ts     # 引导场景唯一挂载组件,代码构建全部 UI
    ├── screens/         # 主页、开包、卡片详情、图鉴、成就/概率公示
    ├── widgets/         # 自绘轻量 UI:Button、ScrollList、Panel 栈式导航、Toast
    └── render/          # 六维雷达图(Graphics)、程序化头像(Graphics 部件组合)
```

**数据流**:Screen → GameState(内存单例)→ core 纯函数计算 → SaveData 经 IPlatform 持久化。

## 数值设计

### 人物生成(seed 确定性)

1. 基础:性别、年龄(22–45)、姓名(姓库 × 名库)
2. 背景链:学历 → 职业池(不同学历对应不同职业分布)→ 基础收入区间
3. 经济:职业收入 × 城市系数 × 随机波动 → 房车/存款派生
4. 外在:独立采样(颜值 0–100、身高按性别分布)
5. 性格/生活/情感:标签池抽样(标签带维度加减分,如"会做饭"→生活+15,"妈宝"→性格-10)
6. 六维分:外在/经济/背景/性格/生活/情感,各 0–100

### 稀有度

综合分 = Σ(权重 × 维度分),默认权重:外在 0.20 / 经济 0.20 / 背景 0.15 / 性格 0.15 / 生活 0.15 / 情感 0.15(配置化可调)。

阈值用模拟脚本校准到目标分布:R ≈ 70%、SR ≈ 22%、SSR ≈ 6%、UR ≈ 1%(金字塔)。校准后阈值写死在配置里,概率公示页直接读同一份配置(单一事实源,上架合规即用)。

### 卡包经济(本期无变现)

| 卡包 | 稀有度下限 | 获取 |
|------|-----------|------|
| 基础包 | R | 每 30 分钟回复 1 个,上限 5 |
| 心动包 | SR 起步 | 成就奖励(预留:激励视频广告) |
| 命中注定包 | SSR 起步 | 高难成就奖励(预留:付费/广告) |

## 存档模型

```json
{
  "version": 1,
  "packs": { "basic": 3, "heart": 0, "fate": 0, "lastRegenAt": 1733... },
  "collection": [{ "id": "uuid", "seed": 123456789, "genVersion": 1, "favorite": false, "obtainedAt": ... }],
  "stats": { "totalPulls": 42, "byRarity": {...}, "byOccupation": {...} },
  "achievements": ["first_ssr", ...]
}
```

卡片只存 `seed + genVersion`,展示时用生成器确定性重放 → 存档极小。生成器逻辑变更时 `genVersion` 递增并保留旧版本重放路径(或迁移)。

## UI 与渲染

- 竖屏 750×1334 设计分辨率,适配安全区
- **代码驱动 UI**:编辑器里只有一个引导场景(Canvas + Bootstrap 组件),所有界面由代码构建。编辑器仅用于打开工程、预览、构建微信小游戏
- 雷达图:Cocos `Graphics` 绘制六边形网格 + 数据多边形
- 头像:`Graphics` 程序化扁平风头像(脸型/发型/肤色/眼镜/胡须等部件,seed 驱动组合),零贴图资源、零版权风险
- 开包动画:卡背翻转 + 稀有度光效(SSR/UR 特殊演出),Cocos Tween 实现

## 上架兼容预留

- 所有平台能力调用只经过 `IPlatform`,game 层禁止直接出现 `wx.`(检查项)
- 概率公示页数据与卡包逻辑共用配置
- 文案集中在 i18n 字典(本期仅 zh-CN)
- 广告位在界面上预留挂载点,由 `IPlatform.rewardedAd` 是否可用决定显示

## 关键权衡

- **代码驱动 UI vs 编辑器拖拽**:选代码驱动(agent 可全流程开发、diff 可读);代价是布局手写,复杂动效不如编辑器直观
- **种子存档 vs 全量存档**:种子方案存档极小且天然支持"分享 seed";代价是生成器必须版本化
- **手写工程骨架 vs 编辑器新建**:先尝试生成完整工程骨架;若编辑器不认,回退为用户在 Dashboard 建空项目后合入 `assets/`(记录在 implement.md 回滚点)

## 风险与回滚

- 全新工程,无存量代码风险
- 主要风险:Cocos Creator 3.8 工程文件格式细节(project.json / .scene UUID)手写可能不被编辑器接受 → 回滚点:用户在 Dashboard 创建空白 2D 工程,我方只交付 `assets/scripts` + 场景文件
- 数值手感风险:分布阈值先模拟校准,实机手感在验收时调整权重配置
