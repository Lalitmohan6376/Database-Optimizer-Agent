import sqlite3
import joblib
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
# If located inside backend/, models is at BASE_DIR / "models". If at root, BASE_DIR / "backend" / "models".
if (BASE_DIR / "models").exists():
    MODELS_DIR = BASE_DIR / "models"
else:
    MODELS_DIR = BASE_DIR / "backend" / "models"


def _load_model(filename):
    model_path = MODELS_DIR / filename
    if model_path.exists():
        return joblib.load(str(model_path))
    return joblib.load(f"backend/models/{filename}")


anomaly_model = _load_model("anomaly_detection_model.pkl")
time_model = _load_model("database_time_model.pkl")
index_model = _load_model("index_benefit_model.pkl")
benefit_model = index_model

conn = None


def load_models():
    global anomaly_model, time_model, index_model, benefit_model
    try:
        anomaly_model = _load_model("anomaly_detection_model.pkl")
        time_model = _load_model("database_time_model.pkl")
        index_model = _load_model("index_benefit_model.pkl")
        benefit_model = index_model
    except Exception:
        pass
    return True


def load_database(file_path):
    global conn
    if conn:
        try:
            conn.close()
        except Exception:
            pass
        conn = None
    conn = sqlite3.connect(file_path, check_same_thread=False)
    tables = [
        row[0]
        for row in conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"
        ).fetchall()
    ]
    questions = [f"How can I optimize the '{t}' table?" for t in tables]
    return {"tables": tables, "suggested_questions": questions}


def get_schema_snapshot():
    """Build a compact live snapshot of connected tables, columns, row counts, and indexes."""
    if not conn:
        return "No database is currently uploaded or connected."
    try:
        cur = conn.cursor()
        tables = [
            row[0]
            for row in cur.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"
            ).fetchall()
        ]
        if not tables:
            return "Database is connected, but contains 0 user tables."

        lines = ["LIVE DATABASE SNAPSHOT:"]
        for t in tables:
            try:
                cnt = cur.execute(f'SELECT COUNT(*) FROM "{t}"').fetchone()[0]
            except Exception:
                cnt = 0
            cols = cur.execute(f'PRAGMA table_info("{t}")').fetchall()
            col_desc = ", ".join(
                [f"{c[1]}({c[2] or 'ANY'}{' PK' if c[5] else ''})" for c in cols]
            )
            idxs = cur.execute(f'PRAGMA index_list("{t}")').fetchall()
            idx_desc = []
            for idx in idxs:
                idx_name = idx[1]
                idx_cols = [ic[2] for ic in cur.execute(f'PRAGMA index_info("{idx_name}")').fetchall()]
                idx_desc.append(f"{idx_name}({','.join(idx_cols)})")
            lines.append(
                f"- {t} ({cnt} rows): cols=[{col_desc}], indexes={idx_desc if idx_desc else 'none'}"
            )
        return "\n".join(lines)
    except Exception as e:
        return f"Schema snapshot unavailable: {e}"


connect_db = load_database
