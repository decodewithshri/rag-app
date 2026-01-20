import { createAdminClient } from '@/lib/supabase/server';
import { generateEmbedding } from '@/lib/openai';
import { parsePDF, parseText, parseCSV, chunkText } from '@/lib/document-processor';
import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60; // Allow longer processing time

export async function POST(request: NextRequest) {
    try {
        const adminClient = createAdminClient();
        const { documentId, content } = await request.json();

        if (!documentId) {
            return NextResponse.json({ error: 'Document ID required' }, { status: 400 });
        }

        // Get document record
        const { data: document, error: fetchError } = await adminClient
            .from('documents')
            .select('*')
            .eq('id', documentId)
            .single();

        if (fetchError || !document) {
            return NextResponse.json({ error: 'Document not found' }, { status: 404 });
        }

        // Update status to processing
        await adminClient
            .from('documents')
            .update({ status: 'processing' })
            .eq('id', documentId);

        try {
            let parsedDocument;

            console.log(`Processing document: ${documentId}, type: ${document.type}`);

            if (document.type === 'paste' && content) {
                // Handle pasted text
                parsedDocument = parseText(content);
            } else if (document.storage_path) {
                // Download file from storage
                console.log(`Downloading from storage: ${document.storage_path}`);
                const { data: fileData, error: downloadError } = await adminClient.storage
                    .from('documents')
                    .download(document.storage_path);

                if (downloadError || !fileData) {
                    console.error('Download error:', downloadError);
                    throw new Error('Failed to download file');
                }

                const buffer = Buffer.from(await fileData.arrayBuffer());
                console.log(`Downloaded ${buffer.length} bytes`);

                if (document.type === 'pdf') {
                    parsedDocument = await parsePDF(buffer);
                } else if (document.type === 'csv') {
                    parsedDocument = parseCSV(buffer.toString('utf-8'));
                } else {
                    parsedDocument = parseText(buffer.toString('utf-8'));
                }
            } else {
                throw new Error('No content or storage path available');
            }

            console.log(`Parsed document, text length: ${parsedDocument.text.length}`);

            // Chunk the document
            const chunks = chunkText(parsedDocument);

            console.log(`Created ${chunks.length} chunks`);

            if (chunks.length === 0) {
                throw new Error('No content to process');
            }

            // Generate embeddings and store chunks
            const chunkRecords = [];
            for (const chunk of chunks) {
                const embedding = await generateEmbedding(chunk.content);
                chunkRecords.push({
                    document_id: documentId,
                    content: chunk.content,
                    page_number: chunk.pageNumber || null,
                    chunk_index: chunk.chunkIndex,
                    embedding: `[${embedding.join(',')}]`,
                    metadata: chunk.metadata,
                });
            }

            // Insert chunks in batches
            const batchSize = 10;
            for (let i = 0; i < chunkRecords.length; i += batchSize) {
                const batch = chunkRecords.slice(i, i + batchSize);
                const { error: insertError } = await adminClient
                    .from('document_chunks')
                    .insert(batch);

                if (insertError) {
                    console.error('Chunk insert error:', insertError);
                    throw new Error('Failed to store chunks');
                }
            }

            // Update document status to indexed
            await adminClient
                .from('documents')
                .update({
                    status: 'indexed',
                    chunk_count: chunks.length,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', documentId);

            return NextResponse.json({
                success: true,
                chunkCount: chunks.length
            });
        } catch (processingError) {
            console.error('Processing error:', processingError);

            // Update document status to error
            await adminClient
                .from('documents')
                .update({
                    status: 'error',
                    error_message: processingError instanceof Error ? processingError.message : 'Processing failed',
                    updated_at: new Date().toISOString(),
                })
                .eq('id', documentId);

            return NextResponse.json({
                error: 'Processing failed',
                details: processingError instanceof Error ? processingError.message : 'Unknown error'
            }, { status: 500 });
        }
    } catch (error) {
        console.error('Process route error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
