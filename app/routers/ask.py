from fastapi import APIRouter
from app.schemas.ask import AskRequest,AskResponse
from app.services.retriever import Retriever
from app.db import get_collection
from app.services.llm import LLM
from app.services.reranker import Reranker  
from app.services.cache import set_cache,get_cache

router = APIRouter()
retriever = Retriever(get_collection())
llm = LLM()
reranker = Reranker()

@router.post("/ask",response_model=AskResponse)
def ask(request: AskRequest):
    question = request.question
    
    # check if cahce exist
    data = get_cache(question)
    if data:
        return data
    
    chunks = retriever.search(question,10)
    if not chunks:
        return {"answer": "Information not found in the rulebook"}


    top_chunks = reranker.rerank(question,chunks)
    
    answer = llm.generate(question,top_chunks)
    if "i don't know" in answer.lower():
        return {"answer": answer}

    sources = []
    for chunk in top_chunks:
        item = {"file_name":chunk['file_name'],"page":chunk["page"]}
        if item not in sources:
            sources.append(item)
    # save cache
    set_cache(question,{"answer":answer,"sources": sources})
    return {"answer":answer,"sources": sources}
