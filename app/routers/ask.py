from fastapi import APIRouter
from app.schemas.ask import AskRequest,AskResponse

router = APIRouter()

@router.post("/ask",response_model=AskResponse)
def ask(request: AskRequest):
    return {"answer":"comming soon","question":request.question}
