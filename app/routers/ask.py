from fastapi import APIRouter
from app.schemas.ask import AskRequest,AskResponse
from app.services.retriever import Retriever
from app.db import get_collection
from app.services.llm import LLM

router = APIRouter()
retriever = Retriever(get_collection())
llm = LLM()

@router.post("/ask",response_model=AskResponse)
def ask(request: AskRequest):
    question = request.question
    chunks = retriever.search(question)
    if not chunks:
        return {"answer": "Information not found in the rulebook"}
    
    answer = llm.generate(question,chunks)
    if "i don't know" in answer.lower():
        return {"answer": answer}

    sources = []
    for chunk in chunks:
        item = {"file_name":chunk['file_name'],"page":chunk["page"]}
        if item not in sources:
            sources.append(item)
    return {"answer":answer,"question":request.question, "sources": sources}
