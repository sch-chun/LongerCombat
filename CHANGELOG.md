# Changelog

## mb2 (1.3.0-dol0.5.12.13-mb2)
- 新增非自愿战斗压力/创伤增长开关与倍率（0–100%，仅缩放正向增长）。
- 保留 mb1 的秋枫白桦框架迁移与 0.5.12.13 兼容修复。

## mb1 (1.3.0-dol0.5.12.13-mb1)
- 将原版 LongerCombat 1.3.0 从 Simple Frameworks 迁移到秋枫白桦框架（>=5.6.1）。
- 保留中途射精、AP 倍率、再来一发、每回合时间等原版行为。
- 修复 0.5.12.13 新怀孕宏与 `sabotaged` 避孕套状态。

## fix1 (1.3.0-dol0.5.12.13-fix1)
- Simple Frameworks 依赖放宽为 `>=1.15.4`。
- 中途射精改用 `<<combatInseminate>>`，旧版回退 `record*Sperm`。
- 处理新版避孕套 `sabotaged` 状态。
