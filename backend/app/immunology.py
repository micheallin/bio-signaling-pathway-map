from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List, Optional


class ImmunologyAtlas:
    """Loads and serves the curated immune cell & cell-cell interaction atlas."""

    def __init__(self, data_path: Optional[Path] = None) -> None:
        if data_path is None:
            data_path = (
                Path(__file__).resolve().parents[2]
                / "data"
                / "immunology"
                / "immune_atlas.json"
            )
        self.data_path = data_path
        with open(self.data_path, "r", encoding="utf-8") as fh:
            self._atlas: Dict[str, Any] = json.load(fh)
        self._cells_by_id: Dict[str, Dict[str, Any]] = {
            c["id"]: c for c in self._atlas.get("cells", [])
        }

    def get_atlas(self) -> Dict[str, Any]:
        return self._atlas

    def get_cell_detail(self, cell_id: str) -> Dict[str, Any]:
        cell = self._cells_by_id.get(cell_id)
        if not cell:
            raise KeyError(f"Unknown immune cell id: {cell_id}")
        interactions: List[Dict[str, Any]] = self._atlas.get("interactions", [])
        incoming = [e for e in interactions if e["target"] == cell_id]
        outgoing = [e for e in interactions if e["source"] == cell_id]
        return {
            "cell": cell,
            "incoming": incoming,
            "outgoing": outgoing,
        }


immunology_atlas = ImmunologyAtlas()
