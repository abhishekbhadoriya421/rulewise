from app.services.loader import PDFLoader
from app.db import get_collection
from app.services.retriever import Retriever
from pathlib  import Path
from langchain_text_splitters import RecursiveCharacterTextSplitter

class Ingest:
    
    def __init__(self,path):
        self.pdf_reader = PDFLoader(path)
        self.file_name  = Path(path).name
        self.collection = get_collection()
        self.retriever  = Retriever(self.collection)
        self.title      = Path(path).stem.replace("_", " ").replace("-", " ")
        self.splitter   = RecursiveCharacterTextSplitter(
            chunk_size = 500,
            chunk_overlap = 100,
            separators=[r"\n(?=\d{1,2}\. )", "\n\n", "\n", " ", ""],
            is_separator_regex=True
            )

    def run(self):
        prepared_chunk = self.prepare_chunks()
        
        ids = []
        documents = []
        metadatas =[]
        for page,page_chunk in prepared_chunk.items():
            for i,text in enumerate(page_chunk):
                ids.append(f"{self.file_name}-p{page}-c{i}")
                documents.append(f"title: {self.title} | text: {text}")
                metadatas.append({
                    'page':page,
                    'file_name':self.file_name
                })

        self.collection.upsert(
            ids=ids,
            metadatas=metadatas,
            documents=documents,
            embeddings=self.retriever._embed_many(documents)
        )

    def prepare_chunks(self):
        pages = self.pdf_reader.get_pdf_pages()

        chunks = {}
        for page in pages:
            chunks[page['page']] = self.splitter.split_text(page['text'])
        return chunks
        


if __name__ == "__main__":
    for pdf in Path("data").glob("*.pdf"):
        Ingest(pdf).run()