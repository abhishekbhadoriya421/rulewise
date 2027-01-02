from fastapi import APIRouter,UploadFile,HTTPException
from app.services.cache import clear_cache
import shutil
from pathlib import Path
from app.ingest import Ingest
router = APIRouter()

DATA_DIR = Path('data')

@router.post('/upload')
def upload(file:UploadFile):
    file_name = Path(file.filename).name

    if not file_name.lower().endswith('.pdf'):
        raise  HTTPException(status_code=400,detail="Only PDF files are allowed")

    with open(DATA_DIR/file_name,"wb") as saved_file:
        shutil.copyfileobj(file.file,saved_file)

    Ingest("data/"+file_name).run()
    clear_cache()
    return {"file_name":file.filename,"status":"File Saved Successfully"}


@router.get("/documents")
def list_documents():
    return [{"file_name": pdf.name} for pdf in DATA_DIR.glob("*.pdf")]