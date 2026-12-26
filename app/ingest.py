from app.services.loader import PDFLoader
from app.db import get_collection
from app.services.retriever import Retriever

class Ingest:
    
    def __init__(self,path):
        self.pdf_reader = PDFLoader(path)
        self.collection = get_collection()
        self.retriever = Retriever(self.collection)

    def run(self):
        prepared_chunk = self.prepare_chunks()
        
        ids = []
        documents = []
        metadatas =[]
        for page,page_chunk in prepared_chunk.items():
            for i,text in enumerate(page_chunk):
                ids.append(f"p{page}-c{i}")
                documents.append(text)
                metadatas.append({
                    'page':page
                })

        self.collection.upsert(
            ids=ids,
            metadatas=metadatas,
            documents=documents,
            embeddings=[self.retriever._embed(d) for d in documents]
        )
        
        print("Total chunks:", self.collection.count())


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
    Ingest("data/mdu-common-ordinance.pdf").run()