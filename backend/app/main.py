from fastapi import FastAPI

app = FastAPI(title="Legal FAQ RAG API")


@app.get("/api/v1/health")
def health_check():
    return {"status": "ok"}