from flashrank import Ranker , RerankRequest

class Reranker:

    def __init__(self):
        self.ranker = Ranker()

    def rerank(self,question,chunks,top_n=3):

        request = RerankRequest(query=question,passages=chunks)
        result = self.ranker.rerank(request)
        return result[:top_n]