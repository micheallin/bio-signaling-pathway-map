from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List

REPO_ROOT = Path(__file__).resolve().parents[2]
PATHWAYS_DIR = REPO_ROOT / "data" / "pathways"


class PathwayStore:
    """Loads and serves curated OmniPath-aligned signaling pathways."""

    def __init__(self, pathways_dir: Path = PATHWAYS_DIR) -> None:
        self.pathways_dir = pathways_dir
        self._cache: Dict[str, Dict[str, Any]] = {}
        self.reload()

    def reload(self) -> None:
        self._cache.clear()
        if not self.pathways_dir.exists():
            return
        for path in sorted(self.pathways_dir.glob("*.json")):
            with path.open("r", encoding="utf-8") as f:
                data = json.load(f)
            pathway_id = data["id"]
            self._cache[pathway_id] = data

    def list_pathways(self) -> List[Dict[str, Any]]:
        return list(self._cache.values())

    def get_pathway(self, pathway_id: str) -> Dict[str, Any]:
        if pathway_id not in self._cache:
            raise KeyError(f"Pathway '{pathway_id}' not found")
        return self._cache[pathway_id]


pathway_store = PathwayStore()
