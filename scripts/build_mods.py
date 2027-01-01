#!/usr/bin/env python3
"""Build DoL mod packages from each variant's src/ directory."""

from __future__ import annotations

import json
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"


def find_mod_dirs() -> list[Path]:
    return [boot.parent.parent for boot in sorted(ROOT.glob("*/src/boot.json"))]


def build_one(mod_dir: Path) -> Path:
    src = mod_dir / "src"
    boot = json.loads((src / "boot.json").read_text(encoding="utf-8"))
    out = DIST / f"{boot['name']}-{boot['version']}.zip"
    files = sorted(p for p in src.rglob("*") if p.is_file())
    files.sort(key=lambda p: (p.relative_to(src).as_posix() != "boot.json", p.as_posix()))
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
        for path in files:
            zf.write(path, path.relative_to(src).as_posix())
    print(f"built {out.relative_to(ROOT)} ({out.stat().st_size} bytes, {len(files)} files)")
    return out


def main() -> None:
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True, exist_ok=True)
    mods = find_mod_dirs()
    if not mods:
        raise SystemExit("no mods found (expected */src/boot.json)")
    for mod_dir in mods:
        build_one(mod_dir)


if __name__ == "__main__":
    main()
