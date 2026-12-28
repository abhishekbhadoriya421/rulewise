import ollama
import re 
from rank_bm25 import BM25Okapi
class Retriever:
    def __init__(self,collection):
        self.collection = collection
    

    def _embed(self,text):
        result = ollama.embed(model='embeddinggemma',input=text)
        return result.embeddings[0]

    def _embed_many(self,text):
        result = ollama.embed(model='embeddinggemma',input=text)
        return result.embeddings

    def search(self,text, top_k = 3, threshold = 0.75):
        vector_chunks = self._vector_search(text,top_k,threshold)
        bm25_search_chunk   = self._bm25_search(text,top_k)
        return self._combine(vector_chunks, bm25_search_chunk, top_k)
    
    def _vector_search(self, text, top_k, threshold):
        question_vector = self._embed(f"task: search result | query: {text}")

        result = self.collection.query(
            query_embeddings=[question_vector],
            n_results=top_k
        )
        
        documents = result['documents'][0]
        distances = result['distances'][0]
        metadatas = result['metadatas'][0]

        chunks = []
        for document,distance,metadata in zip(documents,distances,metadatas):
            if distance <= threshold:
                chunks.append({
                    "text" : document,
                    "page" : metadata["page"],
                    "file_name": metadata["file_name"]
                })
        return chunks 

    def _combine(self, vector_chunks, bm25_chunks, top_k):
        scores = {}
        all_chunks = {}

        for rank,chunk in enumerate(vector_chunks,start=1):
            scores[chunk['text']] = 1 / (rank+60)
            all_chunks[chunk['text']] = chunk

        for rank,chunk in enumerate(bm25_chunks,start=1):
            scores[chunk['text']] = scores.get(chunk['text'], 0) + (1/(rank+60))
            all_chunks[chunk['text']] = chunk

        result = sorted(all_chunks.values(), key=lambda t: scores[t["text"]], reverse=True)
        return result[:top_k]

    def _bm25_search(self,text,top_k):
        chunks = self.collection.get()
        words = [re.findall(r"[a-z0-9]+", t.lower()) for t in chunks["documents"]]
        bm25 = BM25Okapi(words)
        question_word_re = re.findall(r"[a-z0-9]+", text.lower())

        scores = bm25.get_scores(question_word_re)
        

        result = []
        
        for score,document,metadata in zip(scores,chunks['documents'],chunks['metadatas']):
            if score > 0:
                result.append({
                    "text": document,
                    "page": metadata["page"],
                    "file_name": metadata["file_name"],
                    "score": score
                })


        result = sorted(result, key=lambda chunk: chunk["score"], reverse=True)
        return result[:top_k]

