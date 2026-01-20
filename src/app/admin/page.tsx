'use client';

import { useState, useEffect, useCallback } from 'react';
import DocumentUpload from './components/DocumentUpload';
import DocumentList from './components/DocumentList';

interface Document {
    id: string;
    name: string;
    type: 'pdf' | 'txt' | 'paste';
    status: 'pending' | 'processing' | 'indexed' | 'error';
    error_message: string | null;
    chunk_count: number;
    created_at: string;
}

export default function AdminPage() {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchDocuments = useCallback(async () => {
        try {
            const res = await fetch('/api/documents/upload');
            const data = await res.json();
            if (data.documents) {
                setDocuments(data.documents);
            }
        } catch (error) {
            console.error('Failed to fetch documents:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDocuments();
        // Poll for updates every 5 seconds to catch status changes
        const interval = setInterval(fetchDocuments, 5000);
        return () => clearInterval(interval);
    }, [fetchDocuments]);

    const handleUploadComplete = () => {
        fetchDocuments();
    };

    const handleDelete = async (id: string) => {
        try {
            const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setDocuments((prev) => prev.filter((doc) => doc.id !== id));
            }
        } catch (error) {
            console.error('Failed to delete document:', error);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Document Management</h1>
                <p className="text-gray-400">Upload and manage documents for the RAG assistant</p>
            </div>

            <DocumentUpload onUploadComplete={handleUploadComplete} />

            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Documents</h2>
                {loading ? (
                    <div className="flex justify-center py-8">
                        <svg className="animate-spin h-8 w-8 text-purple-500" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                    </div>
                ) : (
                    <DocumentList documents={documents} onDelete={handleDelete} />
                )}
            </div>
        </div>
    );
}
