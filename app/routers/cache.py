from fastapi import APIRouter
from app.services.cache import clear_cache
router = APIRouter()

@router.delete('/cache')
def cache():
    clear_cache()
    return {"message": "Cache cleared"}