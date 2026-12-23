#!/usr/bin/env python3
"""Sync semconv docs, JSON Schemas, roadmap DAG, and UI bundle from sibling PVL repos."""

from __future__ import annotations

import argparse
from pathlib import Path
import shutil
import sys

ROOT = Path(__file__).resolve().parent.parent
SPEC_DIR = ROOT.parent / "spec"
TS_DIR = ROOT.parent / "panoramic-ts"

SEMCONV_HEADER = """---
layout: default
title: Semantic Conventions & Schemas
description: Generated panoramic.* semantic conventions and Draft 2020-12 JSON Schemas from panoramicviewlabs/spec.
---

"""

SEMCONV_FOOTER = """
## JSON Schema Catalog (Draft 2020-12)

| Contract | File | Purpose |
|---|---|---|
| **Boundary & Journey Event** | [`panoramic.event.v1.schema.json`]({{ '/schemas/panoramic.event.v1.schema.json' | relative_url }}) | Runtime checkpoint, gate decision, timing, OTel link, and paired boundary marker envelope |
| **Gates & Waits Stamp** | [`panoramic.gate.v1.schema.json`]({{ '/schemas/panoramic.gate.v1.schema.json' | relative_url }}) | Tool-stamped human and agent work-item gate duration and grey-wait ledger entry |
| **Governance Catalog** | [`panoramic.catalog.v1.schema.json`]({{ '/schemas/panoramic.catalog.v1.schema.json' | relative_url }}) | Reviewed source-line anchors mapping assets and decisions back to exact files |
| **Formal Proof Certificate** | [`panoramic.proof.v1.schema.json`]({{ '/schemas/panoramic.proof.v1.schema.json' | relative_url }}) | Machine-checked Z3 SMT-LIB2 theorem verdict certificate |
| **4D Query Mapping Contract** | [`panoramic.mapping.v1.schema.json`]({{ '/schemas/panoramic.mapping.v1.schema.json' | relative_url }}) | Cross-system 4D query, feature-flag stratification, and boundary sampling policy |
| **SLO Policy Contract** | [`panoramic.slo.v1.schema.json`]({{ '/schemas/panoramic.slo.v1.schema.json' | relative_url }}) | Operational cohort targets, `minimum_samples`, sustained breach windows, and safe labels |
"""


LIVESTREAM_HEADER = """---
layout: default
title: 90-Minute Livestream & Rewatch Masterclass Script
description: Deep 10-act livestream and self-paced rewatch script demonstrating every Panoramic View concept end to end with runnable commands.
image: /assets/images/og-livestream.png
---

"""


def render_semconv() -> str:
    body = (SPEC_DIR / "generated" / "docs" / "semconv.md").read_text(encoding="utf-8")
    return SEMCONV_HEADER + body + SEMCONV_FOOTER


def render_livestream() -> str:
    body = (SPEC_DIR / "docs" / "livestream-masterclass-script.md").read_text(encoding="utf-8")
    body = body.replace(
        "](../examples/livestream-rewatch/run.sh)",
        "](https://github.com/panoramicviewlabs/spec/blob/main/examples/livestream-rewatch/run.sh)",
    )
    return LIVESTREAM_HEADER + body


def pairs() -> list[tuple[str, Path, str | Path]]:
    items: list[tuple[str, Path, str | Path]] = [
        ("text", ROOT / "semconv.md", render_semconv()),
        ("text", ROOT / "livestream.md", render_livestream()),
        ("file", ROOT / "assets" / "diagrams" / "roadmap-dag.svg", SPEC_DIR / "docs" / "diagrams" / "roadmap-dag.svg"),
        ("file", ROOT / "assets" / "js" / "panoramic-ui.js", TS_DIR / "dist" / "ui.js"),
        ("file", ROOT / "skills.json", SPEC_DIR / "skills.json"),
        ("file", ROOT / ".well-known" / "skills" / "index.json", SPEC_DIR / ".well-known" / "skills" / "index.json"),
    ]
    for src in sorted((SPEC_DIR / "schemas").glob("*.schema.json")):
        items.append(("file", ROOT / "schemas" / src.name, src))
    return items


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync portal assets from spec and panoramic-ts.")
    parser.add_argument("--check", action="store_true", help="Fail if any synced portal file differs")
    args = parser.parse_args()

    stale: list[str] = []
    for kind, dst, src in pairs():
        want = src.encode("utf-8") if kind == "text" else Path(src).read_bytes()
        current = dst.read_bytes() if dst.exists() else None
        if args.check:
            if current != want:
                stale.append(str(dst.relative_to(ROOT)))
        else:
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes(want)
            print(f"synced {dst.relative_to(ROOT)}")

    if args.check:
        if stale:
            print("Stale synced files: " + ", ".join(stale), file=sys.stderr)
            return 1
        print(f"Portal assets match sibling spec & panoramic-ts ({len(pairs())} files).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
