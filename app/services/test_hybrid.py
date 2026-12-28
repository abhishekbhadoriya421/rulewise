products = [
    "Samsung smartphone model A15",
    "Samsung smartphone model A35",
    "Redmi smartphone model C12",
    "Running shoes size 9",
]

vectors = [
    [0.9, 0.1],
    [0.9, 0.1],
    [0.9, 0.1],
    [0.1, 0.9],
]

def search(question, q_vector):
    print("Question:", question)
    for product, vector in zip(products, vectors):
        meaning = q_vector[0] * vector[0] + q_vector[1] * vector[1]
        words = 0
        for word in question.split():
            if word in product.split():
                words = words + 1
        print(round(meaning, 2), words, product)

search("mobile", [0.9, 0.1])
search("A35", [0.8, 0.2])