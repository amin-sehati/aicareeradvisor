from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import PyPDF2
import pdfplumber
import fitz  # PyMuPDF
import io
from typing import Dict, Any
import uvicorn
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="PDF Text Extraction Service")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your Next.js domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def extract_with_pypdf2(content: bytes) -> tuple[str, int]:
    """Extract text using PyPDF2"""
    try:
        pdf_file = io.BytesIO(content)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        
        return text.strip(), len(pdf_reader.pages)
    except Exception as e:
        logger.warning(f"PyPDF2 extraction failed: {e}")
        raise

def extract_with_pdfplumber(content: bytes) -> tuple[str, int]:
    """Extract text using pdfplumber"""
    try:
        pdf_file = io.BytesIO(content)
        text = ""
        pages = 0
        
        with pdfplumber.open(pdf_file) as pdf:
            pages = len(pdf.pages)
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        
        return text.strip(), pages
    except Exception as e:
        logger.warning(f"pdfplumber extraction failed: {e}")
        raise

def extract_with_pymupdf(content: bytes) -> tuple[str, int]:
    """Extract text using PyMuPDF"""
    try:
        pdf_file = io.BytesIO(content)
        doc = fitz.open(stream=pdf_file, filetype="pdf")
        
        text = ""
        for page_num in range(doc.page_count):
            page = doc[page_num]
            text += page.get_text() + "\n"
        
        pages = doc.page_count
        doc.close()
        
        return text.strip(), pages
    except Exception as e:
        logger.warning(f"PyMuPDF extraction failed: {e}")
        raise

@app.post("/parse-pdf")
async def parse_pdf(file: UploadFile = File(...)) -> Dict[str, Any]:
    """
    Extract text from uploaded PDF file using multiple extraction methods
    """
    if not file.filename or not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="File must be a PDF")
    
    try:
        # Read the uploaded file
        content = await file.read()
        
        if len(content) == 0:
            raise HTTPException(status_code=400, detail="Empty file uploaded")
        
        # Try different extraction methods in order of preference
        extraction_methods = [
            ("pdfplumber", extract_with_pdfplumber),
            ("PyMuPDF", extract_with_pymupdf),
            ("PyPDF2", extract_with_pypdf2),
        ]
        
        last_error = None
        
        for method_name, extract_func in extraction_methods:
            try:
                logger.info(f"Trying {method_name} for {file.filename}")
                text, pages = extract_func(content)
                
                if text and len(text.strip()) > 0:
                    logger.info(f"Successfully extracted text using {method_name}")
                    return {
                        "text": text,
                        "pages": pages,
                        "filename": file.filename,
                        "extraction_method": method_name
                    }
                else:
                    logger.warning(f"{method_name} returned empty text")
                    
            except Exception as e:
                last_error = e
                logger.warning(f"{method_name} failed: {e}")
                continue
        
        # If all methods failed
        raise HTTPException(
            status_code=500, 
            detail=f"All extraction methods failed. Last error: {str(last_error)}"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error processing PDF: {e}")
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "PDF Text Extraction"}

@app.get("/")
async def root():
    """Root endpoint"""
    return {"message": "PDF Text Extraction Service", "endpoints": ["/parse-pdf", "/health"]}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)