# LongerCombat 秋枫白桦框架版 (mb1/mb2)

治疗NPC阳痿早射，并且会中途射精；添加了射精文本。本版本依赖秋枫白桦框架（maplebirch >= 5.6.1），保留了 0.5.12.13 的修复：`<<combatInseminate>>` 新怀孕系统、`sabotaged` 避孕套状态。

## mb1 迁移改动

- `boot.json`：依赖改为 `maplebirch >= 5.6.1`，脚本通过 `maplebirchAddon` 的 `params.script` 加载。
- 配置改用 `maplebirch.var.options.define('LongerCombat', ...)`，数据位于 `$options.maplebirch.LongerCombat`；首次读档会自动迁移旧 `$iModConfigs.longerCombat`。
- 每回合时间流逝改用 `maplebirch.dynamic.regTimeEvent('onBefore', 'longerCombat', ...)`。
- 选项页与战斗输出分别挂载到秋枫白桦的 `Options` 和 `BeforeLinkZone` 区域，`longerCombat` 宏直接返回射精/续战文本。

## mb2 新增：非自愿战斗压力/创伤倍率

- 选项页新增「减轻非自愿战斗中的压力/创伤增长」开关（默认关闭），以及「压力/创伤增长倍率(%)」滑条（默认 50%，范围 0–100）。
- 开启后仅在 `$combat == 1` 且 `$consensual != 1` 的非自愿战斗中，正向 `$stress` / `$trauma` 增长按倍率缩放；负向（降低/治疗）不变。
- 包装 `stress` / `trauma` / `combattrauma` / `straighttrauma` 宏，并额外处理 `violence` widget 里直接 `<<set $stress += ...>>` 的正向增量。

适用：DoL 0.5.12.13 + 秋枫白桦 5.6.1（`maplebirch-0.5.12.13-v5.6.1.mod.zip`）。不要再同时加载简易框架。

更完整的迁移说明与验证记录见 [MIGRATION.md](MIGRATION.md)。
