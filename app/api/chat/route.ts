import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

interface MessagePart {
    type: string;
    text?: string;
    url?: string;
    mediaType?: string;
}

interface Message {
    role: string;
    parts?: MessagePart[];
}

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
    const { messages, resumeContext } = await req.json();

    // Create system prompt for resume analysis
    const systemPrompt = resumeContext
        ? `You are an AI assistant specialized in analyzing resumes and CVs. You have access to the user's resume content for context, but you should only respond to direct questions from the user.

Resume Context:
${resumeContext}

Instructions:
1. Only respond when the user asks a specific question
2. Base your answers on the resume content provided above
3. Be concise and helpful in your responses
4. Focus on the specific question asked
5. Don't repeat the entire resume content in your response
6. Provide insights, analysis, and recommendations as requested

Answer the user's question based on their resume.`
        : 'You are a helpful AI assistant. Please respond to the user\'s question.';

    // Process only the user messages (don't include resume context in conversation)
    const conversationMessages = messages.map((message: Message) => ({
        role: message.role,
        content: message.parts?.find((part: MessagePart) => part.type === 'text')?.text || ''
    }));

    const result = streamText({
        model: openai('gpt-4o'),
        system: systemPrompt,
        messages: conversationMessages,
    });

    return result.toTextStreamResponse();
}