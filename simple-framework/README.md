# LongerCombat 0.5.12.13 简易框架兼容修复 (fix1)

上游：[emicoto/DOLMods](https://github.com/emicoto/DOLMods)（LongerCombat 1.3.0 / build 11，已停止维护）。

## 报错原因（DoL 0.5.12.13 + ModLoader 2.101.1 实测）

1. `boot.json` 写死 `Simple Frameworks ^1.15.4`，而 Simple Framework 最新版是 2.0.5，ModLoader 依赖检查拒绝加载。
2. 0.5.12 重写怀孕系统，删除 `recordVaginalSperm` / `recordAnusSperm` / `recordSperm`，改为 `combatInseminate` / `sceneInseminate` / `npcPregnancyRoll`；旧脚本中途射精时仍调用旧宏报错。
3. 新版避孕套状态新增 `sabotaged`；原代码把 `defective` 判断写了两遍。

## 修复内容

- 依赖改为 `Simple Frameworks >=1.15.4`（兼容 1.15.x 与 2.0.x）。
- 中途射精改为：新版存在 `window.combatInseminate` 时调用 `<<combatInseminate i>>`，旧版回退原 `record*Sperm`。
- 避孕套 `sabotaged` 状态不再视为 `contained`。

## 安装

1. 先安装 Simple Framework 2.0.5：`Simple.Framework.ver2.0.5.build_2.zip`。
2. 安装 `LongerCombat-1.3.0-dol0.5.12.13-fix1.zip`（替换旧版 LongerCombat）。
3. TweeReplacer / ReplacePatcher 为必需依赖，Lyra 0.5.12.13 整合包已内置。

> 旧版不要与秋枫白桦版同时加载；秋枫白桦会禁用简易框架。新环境建议使用 [maplebirch 版](../maplebirch/)。
