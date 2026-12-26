import chromadb

client = chromadb.PersistentClient(path='chroma_db')

def get_collection():
    return client.get_or_create_collection(
        name='rulebook',
        configuration={"hnsw": {"space": "cosine"}}
    )