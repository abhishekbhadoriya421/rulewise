import ollama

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
        
    
