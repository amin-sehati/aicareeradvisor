import { openai } from '@ai-sdk/openai';
import { generateText } from 'ai';
import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  let resumeText = '';
  
  try {
    const body = await req.json();
    resumeText = body.resumeText;

    if (!resumeText) {
      return NextResponse.json({ error: 'Resume text is required' }, { status: 400 });
    }

    const result = await generateText({
      model: openai('gpt-4o'),
      system: `You are a resume formatting expert. Your task is to take raw resume text and format it into a clean, well-structured format without changing any of the actual information.

Rules:
1. DO NOT change, add, or remove any factual information
2. DO NOT make up or infer information that isn't explicitly stated
3. Organize the content into clear sections with proper headers
4. Use consistent formatting and bullet points
5. Preserve all dates, company names, job titles, skills, and achievements exactly as provided
6. If information is unclear or poorly formatted, organize it better but keep the original content
7. Use standard resume section headers like: CONTACT INFORMATION, PROFESSIONAL SUMMARY, WORK EXPERIENCE, EDUCATION, SKILLS, CERTIFICATIONS, etc.
8. Format dates consistently
9. Use bullet points for achievements and responsibilities
10. Return the formatted resume in plain text with clear section breaks

The goal is to make the resume more readable and professional-looking while preserving all original information exactly as provided.`,
      prompt: `Please format this resume text into a clean, well-structured format:\n\n${resumeText}`,
    });

    return NextResponse.json({
      formattedText: result.text,
      originalText: resumeText
    });

  } catch (error) {
    console.error('Error formatting resume:', error);
    return NextResponse.json({ 
      error: 'Failed to format resume',
      formattedText: resumeText || 'Error processing resume text'
    }, { status: 500 });
  }
}