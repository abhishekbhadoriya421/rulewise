import ollama 

class LLM:
    def generate(self,question,chunks):
        context = "\n\n".join(chunk['text'] for chunk in chunks)

        prompt = f""" 
                    Answer the question using only the context below. 
                    If the answer is not in the context, say "I don't know".
                    Keep the answer short, but include every condition and number.
                    Context: {context}
                    Question: {question}
                """

        response = ollama.chat(
            model='qwen3:4b-instruct',
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
        )

        return response.message.content