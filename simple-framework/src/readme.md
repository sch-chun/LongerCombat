治疗NPC阳痿早射，并且会中途射精
添加了射精文本，新版需要简易框架的支持

---

## 0.5.12.13 兼容修复 (fix1)

- 依赖 Simple Frameworks 放宽为 `>=1.15.4`（兼容 2.0.x）。
- 中途射精改为调用 0.5.12+ 的 `<<combatInseminate>>`（旧 `recordVaginalSperm`/`recordAnusSperm`/`recordSperm` 已在新版移除），旧版本走原逻辑。
- 处理新版避孕套 `sabotaged` 状态。
