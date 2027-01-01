治疗NPC阳痿早射，并且会中途射精
添加了射精文本，新版需要秋枫白桦框架的支持

---

## 秋枫白桦框架迁移版 (mb1/mb2)

原版 LongerCombat 1.3.0 依赖 Simple Frameworks；本版本改为依赖秋枫白桦框架（maplebirch >= 5.6.1）：

- 配置改用 `maplebirch.var.options.define('LongerCombat', ...)`，数据位于 `$options.maplebirch.LongerCombat`，首次读档自动迁移旧 `$iModConfigs.longerCombat`。
- 时间事件改用 `maplebirch.dynamic.regTimeEvent('onBefore', 'longerCombat', ...)`。
- 选项页与战斗输出挂载到秋枫白桦的 `Options` / `BeforeLinkZone`。
- 保留 0.5.12.13 兼容修复：`<<combatInseminate>>`、`sabotaged` 避孕套状态。
- mb2 新增：非自愿战斗压力/创伤增长开关与倍率（0–100%，仅正向增长缩放）。

适用：DoL 0.5.12.13 + 秋枫白桦框架 5.6.1。不要再同时加载简易框架。
