import uvicorn
import sys
import os

# Add root directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

if __name__ == "__main__":
    print("=" * 60)
    print("[INFO] Starting Life Admin Autopilot FastAPI Backend on http://127.0.0.1:8000")
    print("[INFO] Interactive Swagger API Docs: http://127.0.0.1:8000/docs")
    print("=" * 60)
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
