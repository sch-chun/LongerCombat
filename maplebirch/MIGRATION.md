# LongerCombat 迁移到秋枫白桦框架（0.5.12.13）

## 两个框架为什么不兼容

- 秋枫白桦框架（maplebirch）的 `boot.json` 声明了 `"alias": ["Simple Frameworks"]`，并在 `Integration.ts` 中执行 `addon.excludedMods.add('Simple Frameworks')`：同时安装时 ModLoader 会直接禁用简易框架本体。
- `maplebirch` 仅通过 compat 脚本提供 `simpleFrameworks.addto`、`TimeEvent` 两个接口，没有 `iMod`、`TimeHandle`、`:postApplyZone`、`#addAfterMsg`，也没有 `Array.prototype.has` 等内建扩展。

## 迁移改动（mb1）

| 原实现（简易框架） | 迁移后（秋枫白桦 5.6.1） |
| --- | --- |
| `boot.json` 依赖 `Simple Frameworks`，脚本放在 `scriptFileList` / `inject_early` | 依赖 `maplebirch >=5.6.1`；脚本放到 `additionFile` 并通过 `maplebirchAddon` 的 `params.script` 加载 |
| `iMod` 配置存 `$iModConfigs.longerCombat` | `maplebirch.var.options.define('LongerCombat', ...)` 存 `$options.maplebirch.LongerCombat`；自动迁移旧配置 |
| `TimeHandle.set('onBefore', ...)` | `maplebirch.dynamic.regTimeEvent('onBefore', 'longerCombat', ...)` |
| `simpleFrameworks.addto('iModOptions' / 'iModFooter', ...)` | `maplebirch.tool.addTo('Options', 'longerCombatConfig')`；战斗文本挂到 `maplebirch.tool.addTo('BeforeLinkZone', 'longerCombat')` |
| `:postApplyZone` + `#addAfterMsg` | `longerCombat` 宏直接返回 HTML，由 `BeforeLinkZone` 渲染 |
| `DefineMacroS('longerCombat', ...)` | `maplebirch.tool.defineS('longerCombat', ...)` |
| `Story.get(V.passage).text` | `window.SugarCube?.Story ?? window.Story` |
| `V.npc.has(...whitelistnpc)` | `whitelistnpc.some(name => V.npc.includes(name))` |
| 宏多次调用重复结算 | 增加 `:passageinit` 清空的回合渲染缓存 |

版本对应：DoL 0.5.12.13 ↔ 秋枫白桦 5.6.1（`maplebirch-0.5.12.13-v5.6.1.mod.zip`）。先加载 maplebirch，再加载本 Mod；不要再加载简易框架。

## 与 Deadwood-Reblooms 内置 LongerCombat 的区别

枯木逢春（Deadwood-Reblooms）v2.5.8 内置的是重写版 LongerCombat（改为在结算/Finish 段落用「继续」链接续摊）。本移植保留原版行为：中途高潮时插入中途射精文本、AP / arousal 上限倍率、「再来一次」概率与次数、每回合时间设置。

## 验证摘要

在 Lyra 0.5.12.13 + 秋枫白桦 5.6.1（headless Edge + CDP）中验证：框架与 LongerCombat 正常加载；配置默认值与旧配置迁移正常；`longerCombat` 宏触发中途射精与续战文本；`onBefore` 时间事件生效；Combat Demo 页面正常显示；非自愿战斗压力/创伤倍率（50% / 0% / 负值 / 自愿战斗 / 非战斗）均符合预期。
