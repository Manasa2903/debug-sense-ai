# DebugSense AI — FastAPI Server
# Exposes the ADK agent via REST API endpoints.

import os
import uuid
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

from agent import debugsense_agent

load_dotenv()

# --- Session Management ---
session_service = InMemorySessionService()

runner = Runner(
    agent=debugsense_agent,
    app_name="debugsense",
    session_service=session_service,
)

# --- Pydantic Models ---

class DebugRequest(BaseModel):
    code: str = Field(default="", max_length=50000, description="The code snippet to debug")
    error_message: str = Field(default="", max_length=10000, description="The error message or traceback")

    def model_post_init(self, __context):
        if not self.code.strip() and not self.error_message.strip():
            raise ValueError("Provide at least a code snippet or an error message")
    language: str = Field(default="auto", max_length=50, description="Programming language (auto-detect if not specified)")
    session_id: str | None = Field(default=None, description="Session ID for conversation continuity")


class DebugResponse(BaseModel):
    session_id: str
    response: str
    status: str = "success"


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str


# --- App ---

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("DebugSense AI server starting...")
    yield
    print("DebugSense AI server shutting down...")


app = FastAPI(
    title="DebugSense AI",
    description="AI-powered debugging assistant built with Google ADK and Gemini",
    version="1.0.0",
    lifespan=lifespan,
)

# Allow all localhost origins in development; lock down in production
_allowed_origins = os.environ.get(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_origin_regex=r"http://localhost:\d+",  # allow any localhost port in dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse)
async def health_check():
    return HealthResponse(
        status="healthy",
        service="debugsense-ai",
        version="1.0.0",
    )


@app.post("/api/debug", response_model=DebugResponse)
async def debug_code(request: DebugRequest):
    """Submit code and error message for AI debugging analysis."""

    session_id = request.session_id or str(uuid.uuid4())
    user_id = "debugsense-user"

    # Create or retrieve session
    session = await session_service.get_session(
        app_name="debugsense",
        user_id=user_id,
        session_id=session_id,
    )
    if session is None:
        session = await session_service.create_session(
            app_name="debugsense",
            user_id=user_id,
            session_id=session_id,
        )

    # Build the user message
    parts = []
    if request.language != "auto":
        parts.append(f"Language: {request.language}\n")
    if request.error_message:
        parts.append(f"Error:\n```\n{request.error_message}\n```")
    if request.code:
        parts.append(f"Code:\n```\n{request.code}\n```")

    user_message = "\n\n".join(parts)

    # Run the agent
    agent_response_text = ""
    try:
        async for event in runner.run_async(
            user_id=user_id,
            session_id=session_id,
            new_message=types.Content(
                role="user",
                parts=[types.Part(text=user_message)],
            ),
        ):
            if event.is_final_response():
                if event.content and event.content.parts:
                    agent_response_text = "\n".join(
                        part.text for part in event.content.parts if part.text
                    )
                break
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent error: {str(e)}")

    if not agent_response_text:
        raise HTTPException(status_code=500, detail="No response from agent")


    return DebugResponse(
        session_id=session_id,
        response=agent_response_text,
    )


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
