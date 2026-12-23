from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel
import os
from config import SCHOOL_API_URL, OLLAMA_URL, OLLAMA_MODEL

class ChatRequest(BaseModel):
    message: str

app = FastAPI()

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty or whitespace only")
    return {"input": request.message, "response": f"Echo: {request.message}"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}