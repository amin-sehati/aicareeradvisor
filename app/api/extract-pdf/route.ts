import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'File must be a PDF' }, { status: 400 });
    }

    // Convert file to array buffer
    const arrayBuffer = await file.arrayBuffer();

    try {
      // Call Python PDF parsing service
      const pythonServiceUrl = process.env.PYTHON_PDF_SERVICE_URL || 'http://localhost:8000';
      
      const formDataForPython = new FormData();
      formDataForPython.append('file', new Blob([arrayBuffer], { type: 'application/pdf' }), file.name);
      
      const response = await fetch(`${pythonServiceUrl}/parse-pdf`, {
        method: 'POST',
        body: formDataForPython,
      });
      
      if (!response.ok) {
        throw new Error(`Python service error: ${response.status}`);
      }
      
      const result = await response.json();
      
      return NextResponse.json({
        text: result.text || 'No text content found in PDF',
        filename: file.name,
        pages: result.pages || 1
      });
    } catch (pdfError) {
      console.error('PDF parsing error:', pdfError);
      return NextResponse.json({ 
        error: 'Failed to extract text from PDF. Please ensure the PDF contains selectable text.' 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json({ error: 'Failed to process PDF file' }, { status: 500 });
  }
}