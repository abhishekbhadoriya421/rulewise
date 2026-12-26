from pypdf import PdfReader

class PDFLoader:

    def __init__(self,path):
        self.path = path

    def  get_pdf_pages(self):
        reader = PdfReader(self.path)

        chunks =[]
        for i,page in enumerate(reader.pages):
            chunks.append({
                'page': i+1,
                'text': page.extract_text()
            })

        return chunks


# path = 'data/mdu-common-ordinance.pdf'
# obj = PDFLoader(path)
# obj.get_pdf_pages()