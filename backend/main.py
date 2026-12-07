import os
import sys
from pathlib import Path
import sqlite3
from typing import Optional

# Ensure repository root is on sys.path even if started from inside backend/
ROOT_DIR = str(Path(__file__).resolve().parent.parent)
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from fastapi import FastAPI, UploadFile, Body, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from langchain_core.messages import HumanMessage, SystemMessage

try:
    from backend import database_loader as db
    from backend.agent.graph import app_agent
    from backend.agent.tools import predict_query_time, predict_index_benefit, detect_anomaly
except ImportError:
    import database_loader as db
    from agent.graph import app_agent
    from agent.tools import predict_query_time, predict_index_benefit, detect_anomaly

app = FastAPI(title="Database Optimizer Agent API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

db.load_models()
db.conn = None

router = APIRouter()


class ChatRequest(BaseModel):
    message: Optional[str] = None


class SqlExecuteRequest(BaseModel):
    sql: str


@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "models_loaded": all(m is not None for m in (db.time_model, db.index_model, db.anomaly_model)),
        "groq_configured": bool(os.getenv("GROQ_API_KEY", "").strip()),
        "db_connected": db.conn is not None
    }


@router.post("/reset-db")
def reset_db():
    if db.conn:
        try:
            db.conn.close()
        except Exception:
            pass
        db.conn = None
    import gc
    gc.collect()
    db_path = "uploaded.db"
    if os.path.exists(db_path):
        try:
            os.remove(db_path)
        except Exception:
            pass
    return {"status": "cleared", "connected": False, "tables": []}


@router.post("/upload-db")
async def upload_db(file: UploadFile):
    try:
        content = await file.read()
        if not content:
            return JSONResponse(status_code=400, content={"detail": "Uploaded file is empty."})

        db_path = "uploaded.db"

        # Close existing connection if any so the file is not locked
        if db.conn:
            try:
                db.conn.close()
            except Exception:
                pass
            db.conn = None

        import gc
        gc.collect()

        if file.filename and file.filename.lower().endswith(".sql"):
            conn = sqlite3.connect(db_path, check_same_thread=False)
            try:
                cursor = conn.cursor()
                cursor.execute("PRAGMA foreign_keys = OFF;")
                existing = cursor.execute(
                    "SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';"
                ).fetchall()
                for name, item_type in existing:
                    cursor.execute(f'DROP {item_type.upper()} IF EXISTS "{name}";')
                conn.commit()
                conn.executescript(content.decode("utf-8", errors="ignore"))
                conn.commit()
            finally:
                conn.close()
        else:
            if os.path.exists(db_path):
                try:
                    os.remove(db_path)
                except Exception:
                    pass
            with open(db_path, "wb") as f:
                f.write(content)

        info = db.load_database(db_path)
        return {
            "status": "uploaded",
            "tables": info.get("tables", []),
            "suggested_questions": info.get("suggested_questions", [])
        }
    except Exception as e:
        return JSONResponse(status_code=400, content={"detail": f"Failed to load database file: {str(e)}"})


@router.post("/chat")
def chat(req: Optional[ChatRequest] = Body(None), message: Optional[str] = None):
    user_msg = (req.message if req and req.message else message) or ""
    if not user_msg.strip():
        return JSONResponse(status_code=400, content={"error": "Please provide a valid message."})
    try:
        msgs = []
        if db.conn is not None:
            snapshot = db.get_schema_snapshot()
            msgs.append(SystemMessage(content=snapshot))
        msgs.append(HumanMessage(content=user_msg))
        res = app_agent.invoke({"messages": msgs})
        reply = res["messages"][-1].content
        if not reply:
            reply = "Analysis completed, but no text summary was generated."
        return {"reply": reply}
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Optimizer agent error: {str(e)}", "reply": f"Optimizer agent error: {str(e)}"}
        )


@router.get("/tables-info")
def get_tables_info():
    if not db.conn:
        return {"connected": False, "tables": []}
    try:
        cursor = db.conn.cursor()
        tables = [
            row[0]
            for row in cursor.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"
            ).fetchall()
        ]
        table_details = []
        for t in tables:
            try:
                count = cursor.execute(f'SELECT COUNT(*) FROM "{t}"').fetchone()[0]
            except Exception:
                count = 0
            cols = cursor.execute(f'PRAGMA table_info("{t}")').fetchall()
            columns = [{"cid": c[0], "name": c[1], "type": c[2], "notnull": c[3], "pk": c[5]} for c in cols]
            idx = cursor.execute(f'PRAGMA index_list("{t}")').fetchall()
            indexes = [{"name": i[1], "unique": bool(i[2])} for i in idx]
            table_details.append({
                "name": t,
                "row_count": count,
                "columns": columns,
                "indexes": indexes
            })
        return {"connected": True, "tables": table_details}
    except Exception as e:
        return JSONResponse(status_code=500, content={"connected": False, "tables": [], "detail": str(e)})


@router.get("/table-preview/{table_name}")
def get_table_preview(table_name: str):
    if not db.conn:
        return JSONResponse(status_code=400, content={"error": "No database connected"})
    cursor = db.conn.cursor()
    try:
        cols = [c[1] for c in cursor.execute(f'PRAGMA table_info("{table_name}")').fetchall()]
        rows = cursor.execute(f'SELECT * FROM "{table_name}" LIMIT 100').fetchall()
        return {"table": table_name, "columns": cols, "rows": [list(r) for r in rows]}
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})


@router.post("/apply-sql")
def apply_sql(req: SqlExecuteRequest):
    if not db.conn:
        return JSONResponse(status_code=400, content={"success": False, "error": "No database connected"})
    try:
        db.conn.executescript(req.sql)
        db.conn.commit()
        return {"success": True, "message": "SQL applied successfully to the database."}
    except Exception as e:
        return JSONResponse(status_code=400, content={"success": False, "error": str(e)})


@router.get("/download-db")
def download_db():
    db_path = "uploaded.db"
    if not os.path.exists(db_path):
        return JSONResponse(status_code=404, content={"error": "No database file available to download."})
    return FileResponse(db_path, media_type="application/x-sqlite3", filename="optimized_database.db")


@router.get("/download-sql")
def download_sql():
    if not db.conn:
        return JSONResponse(status_code=400, content={"error": "No database connected"})
    try:
        sql_dump = "\n".join(db.conn.iterdump())
        return Response(
            content=sql_dump,
            media_type="text/plain",
            headers={"Content-Disposition": "attachment; filename=optimized_database.sql"}
        )
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@router.post("/predict-time")
def time_api(data: dict):
    try:
        res = predict_query_time.invoke({"data": data})
        try:
            return {"result": float(res)}
        except (ValueError, TypeError):
            return JSONResponse(status_code=400, content={"detail": str(res)})
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail": str(e)})


@router.post("/predict-index")
def index_api(data: dict):
    try:
        res = predict_index_benefit.invoke({"data": data})
        try:
            return {"result": float(res)}
        except (ValueError, TypeError):
            return JSONResponse(status_code=400, content={"detail": str(res)})
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail": str(e)})


@router.post("/detect-anomaly")
def anomaly_api(data: dict):
    try:
        res = detect_anomaly.invoke({"data": data})
        try:
            return {"result": int(res)}
        except (ValueError, TypeError):
            return JSONResponse(status_code=400, content={"detail": str(res)})
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail": str(e)})


# Mount routes to both root and /api for full compatibility with Vite and Direct access
app.include_router(router)
app.include_router(router, prefix="/api")

# Serve React static frontend if built, otherwise provide API root health endpoint for Render
dist_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.exists(dist_dir):
    app.mount("/", StaticFiles(directory=dist_dir, html=True), name="static")
elif os.path.exists("frontend/dist"):
    app.mount("/", StaticFiles(directory="frontend/dist", html=True), name="static")
else:
    @app.api_route("/", methods=["GET", "HEAD"])
    def root_status():
        return {
            "status": "ok",
            "service": "Database Optimizer Agent API",
            "docs": "/docs",
            "health": "/health"
        }
