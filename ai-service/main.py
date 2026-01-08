from fastapi import FastAPI
from pydantic import BaseModel

from moderation import analyze

app = FastAPI()


class Comment(BaseModel):
    text: str


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/moderate")
def moderate(comment: Comment):
    return analyze(comment.text)
