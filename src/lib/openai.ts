import OpenAI from 'openai';

// Lazy initialization to avoid requiring API key at build time
let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI {
    if (!openaiClient) {
        openaiClient = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }
    return openaiClient;
}

export async function generateEmbedding(text: string): Promise<number[]> {
    const openai = getOpenAI();
    const response = await openai.embeddings.create({
        model: 'text-embedding-ada-002',
        input: text.replace(/\n/g, ' '),
    });

    return response.data[0].embedding;
}

export async function* streamChatCompletion(
    messages: OpenAI.Chat.ChatCompletionMessageParam[],
    context: string
): AsyncGenerator<string> {
    const openai = getOpenAI();
    const systemPrompt = `You are a helpful assistant that answers questions based on the provided context. 
Always cite your sources using the format [Source: document_name, Page X] or [Source: document_name, Chunk X] when referencing information.
If the context doesn't contain relevant information to answer the question, say so honestly.

Context:
${context}`;

    const stream = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
            { role: 'system', content: systemPrompt },
            ...messages,
        ],
        stream: true,
        temperature: 0.7,
        max_tokens: 1000,
    });

    for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
            yield content;
        }
    }
}

export { getOpenAI as openai };
