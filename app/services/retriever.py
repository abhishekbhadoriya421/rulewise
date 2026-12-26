import ollama

class Retriever:
    def __init__(self,collection):
        self.collection = collection
    

    def _embed(self,text):
        result = ollama.embed(model='embeddinggemma',input=text)
        return result.embeddings[0]


