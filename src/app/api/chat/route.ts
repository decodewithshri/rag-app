import { createClient, createAdminClient } from '@/lib/supabase/server';
import { generateEmbedding, streamChatCompletion } from '@/lib/openai';
import { NextRequest } from 'next/server';

export const maxDuration = 60;

interface ChunkResult {
    id: string;
    document_id: string;
    content: string;
    page_number: number | null;
    chunk_index: number;
    metadata: Record<string, unknown>;
    similarity: number;
}

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const adminClient = createAdminClient();

        // Verify user is authenticated
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const { messages } = await request.json();
        const userMessage = messages[messages.length - 1]?.content;

        if (!userMessage) {
            return new Response(JSON.stringify({ error: 'No message provided' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Generate embedding for the query
        const queryEmbedding = await generateEmbedding(userMessage);

        // Search for similar chunks
        const { data: chunks, error: searchError } = await adminClient
            .rpc('match_documents', {
                query_embedding: `[${queryEmbedding.join(',')}]`,
                match_threshold: 0.5,
                match_count: 5,
            });

        if (searchError) {
            console.error('Search error:', searchError);
            return new Response(JSON.stringify({ error: 'Search failed' }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Get document names for citations
        const documentIds = [...new Set((chunks as ChunkResult[]).map((c) => c.document_id))];
        const { data: documents } = await adminClient
            .from('documents')
            .select('id, name')
            .in('id', documentIds);

        const documentMap = new Map(documents?.map((d) => [d.id, d.name]) || []);

        // Build context with source information
        const contextParts = (chunks as ChunkResult[]).map((chunk, index) => {
            const docName = documentMap.get(chunk.document_id) || 'Unknown Document';
            const location = chunk.page_number
                ? `Page ${chunk.page_number}`
                : `Chunk ${chunk.chunk_index}`;
            return `[Source ${index + 1}: ${docName}, ${location}]\n${chunk.content}`;
        });

        const context = contextParts.join('\n\n---\n\n');

        // Build sources list for response
        const sources = (chunks as ChunkResult[]).map((chunk) => ({
            documentName: documentMap.get(chunk.document_id) || 'Unknown Document',
            pageNumber: chunk.page_number,
            chunkIndex: chunk.chunk_index,
            similarity: chunk.similarity,
        }));

        // Create streaming response
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
            async start(controller) {
                try {
                    // Send sources first
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'sources', sources })}\n\n`));

                    // Stream the response
                    for await (const chunk of streamChatCompletion(messages, context)) {
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'content', content: chunk })}\n\n`));
                    }

                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`));
                    controller.close();
                } catch (error) {
                    console.error('Stream error:', error);
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', error: 'Stream failed' })}\n\n`));
                    controller.close();
                }
            },
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
            },
        });
    } catch (error) {
        console.error('Chat error:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
