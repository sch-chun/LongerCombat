# LongerCombat（DoL 0.5.12.13）

原版 LongerCombat 1.3.0 来自 [emicoto/DOLMods](https://github.com/emicoto/DOLMods)（已停止维护）。本仓库维护两个互不兼容的版本：

| 版本 | 目录 | 依赖 | 说明 |
| --- | --- | --- | --- |
| 秋枫白桦迁移版 `1.3.0-dol0.5.12.13-mb2` | [maplebirch/](maplebirch/) | 秋枫白桦 `>=5.6.1`（0.5.12.13 对应 5.6.1） | 当前维护版：完整迁移到秋枫白桦框架；保留中途射精 / AP 倍率 / 再来一发 / 每回合时间，新增非自愿战斗压力/创伤增长倍率 |
| 简易框架修复版 `1.3.0-dol0.5.12.13-fix1` | [simple-framework/](simple-framework/) | Simple Frameworks 2.0.5 + TweeReplacer / ReplacePatcher | 旧版保留：修复 0.5.12.13 新怀孕宏（`combatInseminate`）与 `sabotaged` 避孕套状态 |

## 安装

- **秋枫白桦版（推荐）**：先加载 `maplebirch-0.5.12.13-v5.6.1.mod.zip`，再加载 `LongerCombat-1.3.0-dol0.5.12.13-mb2.zip`。**不要再安装简易框架**（会被秋枫白桦禁用）。
- **简易框架修复版**：先安装 Simple Frameworks 2.0.5，再加载 `LongerCombat-1.3.0-dol0.5.12.13-fix1.zip`；不要与秋枫白桦同时使用。

## 下载与构建

- Release 附件见 [Releases · latest](https://github.com/sch-chun/LongerCombat/releases/tag/latest)（推送 `v*` 标签会发布正式 Release）。
- 本地构建：`python scripts/build_mods.py`，在 `dist/` 生成两个版本的 zip。

## 说明

- 详细迁移原理、验证记录见 [maplebirch/MIGRATION.md](maplebirch/MIGRATION.md)。
- 0.5.12.13 兼容性问题分析见 [simple-framework/README.md](simple-framework/README.md)。
