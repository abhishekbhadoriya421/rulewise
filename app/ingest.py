from app.services.loader import PDFLoader
from app.db import get_collection
from app.services.retriever import Retriever
from pathlib  import Path

class Ingest:
    
    def __init__(self,path):
        self.pdf_reader = PDFLoader(path)
        self.file_name  = Path(path).name
        self.collection = get_collection()
        self.retriever  = Retriever(self.collection)
        self.title      = Path(path).stem.replace("_", " ").replace("-", " ")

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
            # embeddings=[self.retriever._embed(d) for d in documents]
            embeddings=self.retriever._embed_many(documents)
        )

    def prepare_chunks(self):
        pages = self.pdf_reader.get_pdf_pages()

        chunks = {}
        for page in pages:
            chunks[page['page']] = self.chunk_text(page['text'])
        return chunks
        

    
    def chunk_text(self,text, size=500, overlap=100):
        chunks = []
        start = 0
        while start < len(text):
            chunks.append(text[start:start+size])
            start = start + size - overlap
            
        return chunks


if __name__ == "__main__":
    for pdf in Path("data").glob("*.pdf"):
        Ingest(pdf).run()