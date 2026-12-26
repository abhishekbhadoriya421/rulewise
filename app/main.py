from fastapi import FastAPI
from app.routers import ask
from ingest import Ingest
app = FastAPI()
file_path = 'data/mdu-common-ordinance.pdf'


app.include_router(ask.router)

@app.get("/")
def home():
    return {"message":"RuleWise is running"}

