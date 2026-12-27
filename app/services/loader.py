from threading import Lock

import pypdfium2 as pdfium


pdf_lock = Lock()

class PDFLoader:

    def __init__(self,path):
        self.path = path

    def  get_pdf_pages(self):
        pages  =[]
        with pdf_lock:
            pdf = pdfium.PdfDocument(self.path)
            for i in range(len(pdf)):
                text = pdf[i].get_textpage().get_text_range()
                pages .append({"page":i+1,"text":text.replace("\r\n","\n")})

        return pages 


# path = 'data/mdu-common-ordinance.pdf'
# obj = PDFLoader(path)
# obj.get_pdf_pages()