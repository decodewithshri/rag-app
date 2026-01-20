import { createClient, createAdminClient } from '@/lib/supabase/server';
import { processDocument } from '@/lib/process-document';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const adminClient = createAdminClient();

        // Verify user is authenticated and is admin
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        if (!profile || profile.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const formData = await request.formData();
        const file = formData.get('file') as File | null;
        const pastedText = formData.get('pastedText') as string | null;
        const name = formData.get('name') as string;

        if (!file && !pastedText) {
            return NextResponse.json({ error: 'No file or text provided' }, { status: 400 });
        }

        let documentType: 'pdf' | 'txt' | 'paste' | 'csv';
        let storagePath: string | null = null;
        let content: string | null = null;

        if (file) {
            // Validate file type
            const fileName = file.name.toLowerCase();
            if (fileName.endsWith('.pdf')) {
                documentType = 'pdf';
            } else if (fileName.endsWith('.txt')) {
                documentType = 'txt';
            } else if (fileName.endsWith('.csv')) {
                documentType = 'csv';
            } else {
                return NextResponse.json({ error: 'Invalid file type. Only PDF, TXT, and CSV are supported.' }, { status: 400 });
            }

            // Validate file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                return NextResponse.json({ error: 'File too large. Maximum size is 10MB.' }, { status: 400 });
            }

            // Upload to Supabase Storage
            const fileBuffer = await file.arrayBuffer();
            const fileExt = fileName.split('.').pop();
            storagePath = `${user.id}/${Date.now()}.${fileExt}`;

            const { error: uploadError } = await adminClient.storage
                .from('documents')
                .upload(storagePath, fileBuffer, {
                    contentType: file.type,
                    upsert: false,
                });

            if (uploadError) {
                console.error('Upload error:', uploadError);
                return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
            }
        } else if (pastedText) {
            documentType = 'paste';
            content = pastedText;
        } else {
            return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
        }

        // Create document record
        const { data: document, error: dbError } = await adminClient
            .from('documents')
            .insert({
                name: name || file?.name || 'Pasted Text',
                type: documentType,
                status: 'pending',
                storage_path: storagePath,
                created_by: user.id,
            })
            .select()
            .single();

        if (dbError) {
            console.error('Database error:', dbError);
            return NextResponse.json({ error: 'Failed to create document record' }, { status: 500 });
        }

        // Trigger processing directly (not via HTTP to avoid auth issues)
        processDocument(document.id, content).then(result => {
            if (result.success) {
                console.log(`✅ Document ${document.id} processed with ${result.chunkCount} chunks`);
            } else {
                console.error(`❌ Document ${document.id} processing failed:`, result.error);
            }
        }).catch(err => {
            console.error('Processing error:', err);
        });

        return NextResponse.json({
            success: true,
            document: {
                id: document.id,
                name: document.name,
                type: document.type,
                status: document.status,
            }
        });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function GET() {
    try {
        const supabase = await createClient();

        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data: documents, error } = await supabase
            .from('documents')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Fetch error:', error);
            return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 });
        }

        return NextResponse.json({ documents });
    } catch (error) {
        console.error('Fetch error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
