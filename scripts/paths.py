"""Repository paths shared by the maintenance commands."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "scripts/config"
DIAGNOSTICS = ROOT / "scripts/diagnostics"
