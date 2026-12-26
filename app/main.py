from fastapi import FastAPI
from app.routers import ask
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI()

# add cors
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["POST","GET"],
    allow_headers=["Content-Type"]
)

app.include_router(ask.router)

@app.get("/")
def home():
    return {"message":"RuleWise is running"}

