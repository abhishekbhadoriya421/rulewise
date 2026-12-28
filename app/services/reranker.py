from flashrank import Ranker , RerankRequest

class Reranker:

    def __init__(self):
        self.ranker = Ranker()

    def rerank(self,question,chunks,top_n=3):

        score = {}
        for rank,chunk in enumerate(chunks,start=1):
            score[chunk['text']] = 1 / (rank + 60)
        
        request = RerankRequest(query=question,passages=chunks)
        result = self.ranker.rerank(request)

        for rank,chunk in enumerate(result,start=1):
            score[chunk['text']] = score[chunk['text']] + (1 / (rank + 60))

        final_result = sorted(result,key=lambda chunk: score[chunk["text"]],reverse=True)
        return final_result[:top_n]