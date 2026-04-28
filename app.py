import os
from typing import Any, Dict, Optional

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

load_dotenv()

HUGGINGFACE_API_TOKEN = os.getenv("HUGGINGFACE_API_TOKEN")
HUGGINGFACE_API_URL = "https://api-inference.huggingface.co/models"

if not HUGGINGFACE_API_TOKEN:
    raise RuntimeError(
        "HUGGINGFACE_API_TOKEN is required. Set it in .env or the environment."
    )

headers = {
    "Authorization": f"Bearer {HUGGINGFACE_API_TOKEN}",
    "Content-Type": "application/json",
}

app = FastAPI(title="Hugging Face Inference Proxy", version="1.0.0")

COMMON_MODELS = {
    "text-generation": "gpt2",
    "summarization": "facebook/bart-large-cnn",
    "question-answering": "deepset/roberta-base-squad2",
}


class HFInferenceRequest(BaseModel):
    prompt: str = Field(..., title="Prompt or text input")
    model: Optional[str] = Field(
        None,
        title="Hugging Face model",
        description="Optional model identifier. Defaults to gpt2 for text generation.",
    )
    parameters: Optional[Dict[str, Any]] = Field(
        None,
        title="Model parameters",
        description="Optional Hugging Face generation parameters such as max_new_tokens, temperature, top_p.",
    )


@app.get("/")
def root() -> Dict[str, Any]:
    return {
        "service": "Hugging Face Inference Proxy",
        "default_model": COMMON_MODELS["text-generation"],
        "routes": [
            "/api/hf/infer",
            "/api/hf/summarize",
            "/api/hf/models",
        ],
    }


@app.get("/api/hf/models")
def get_models() -> Dict[str, str]:
    return COMMON_MODELS


@app.post("/api/hf/infer")
def infer(request: HFInferenceRequest) -> Any:
    """Run a generic Hugging Face Inference API request."""
    model_id = request.model or COMMON_MODELS["text-generation"]
    payload = {"inputs": request.prompt}
    if request.parameters:
        payload["parameters"] = request.parameters

    url = f"{HUGGINGFACE_API_URL}/{model_id}"
    with httpx.Client(headers=headers, timeout=60.0) as client:
        response = client.post(url, json=payload)

    if response.status_code != 200:
        raise HTTPException(response.status_code, response.text)

    return response.json()


@app.post("/api/hf/summarize")
def summarize(request: HFInferenceRequest) -> Any:
    """Summarize text using a Hugging Face model."""
    model_id = request.model or COMMON_MODELS["summarization"]
    payload = {
        "inputs": request.prompt,
        "parameters": {
            "max_new_tokens": 120,
            "temperature": 0.5,
            **(request.parameters or {}),
        },
    }

    url = f"{HUGGINGFACE_API_URL}/{model_id}"
    with httpx.Client(headers=headers, timeout=60.0) as client:
        response = client.post(url, json=payload)

    if response.status_code != 200:
        raise HTTPException(response.status_code, response.text)

    return response.json()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app:app", host="0.0.0.0", port=8001, reload=True)
