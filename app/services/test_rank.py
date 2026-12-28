vector_list = ["clause-12", "x", "y", "p4-c6", "p3-c4"]
rerank_list = ["p3-c4", "p4-c6", "x", "y","clause-12"]

scores = {}

for rank, name in enumerate(vector_list, start=1):
    scores[name] = 1 / (60 + rank)

for rank, name in enumerate(rerank_list, start=1):
    scores[name] = scores[name] + (1 / (60 + rank))

final = sorted(scores, key=scores.get, reverse=True)
print(final[:3])