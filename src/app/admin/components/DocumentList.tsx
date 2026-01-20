'use client';

interface Document {
    id: string;
    name: string;
    type: 'pdf' | 'txt' | 'paste';
    status: 'pending' | 'processing' | 'indexed' | 'error';
    error_message: string | null;
    chunk_count: number;
    created_at: string;
}

interface DocumentListProps {
    documents: Document[];
    onDelete: (id: string) => void;
}

const statusConfig = {
    pending: {
        color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
        label: 'Pending',
        icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
    },
    processing: {
        color: 'bg-blue-500/20 text-blue-400 border-blue-500/50',
        label: 'Processing',
        icon: (
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
        ),
    },
    indexed: {
        color: 'bg-green-500/20 text-green-400 border-green-500/50',
        label: 'Indexed',
        icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
    },
    error: {
        color: 'bg-red-500/20 text-red-400 border-red-500/50',
        label: 'Error',
        icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
    },
};

const typeIcons = {
    pdf: (
        <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
    ),
    txt: (
        <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    ),
    paste: (
        <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
    ),
};

export default function DocumentList({ documents, onDelete }: DocumentListProps) {
    if (documents.length === 0) {
        return (
            <div className="text-center py-12">
                <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-400 text-lg">No documents yet</p>
                <p className="text-gray-500 text-sm mt-1">Upload your first document to get started</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="text-left text-gray-400 text-sm border-b border-white/10">
                        <th className="pb-3 font-medium">Document</th>
                        <th className="pb-3 font-medium">Type</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium">Chunks</th>
                        <th className="pb-3 font-medium">Created</th>
                        <th className="pb-3 font-medium text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {documents.map((doc) => {
                        const status = statusConfig[doc.status];
                        return (
                            <tr key={doc.id} className="group">
                                <td className="py-4">
                                    <div className="flex items-center gap-3">
                                        {typeIcons[doc.type]}
                                        <span className="text-white font-medium">{doc.name}</span>
                                    </div>
                                </td>
                                <td className="py-4">
                                    <span className="text-gray-400 uppercase text-xs font-medium">{doc.type}</span>
                                </td>
                                <td className="py-4">
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${status.color}`}>
                                        {status.icon}
                                        {status.label}
                                    </span>
                                    {doc.error_message && (
                                        <p className="text-red-400 text-xs mt-1 max-w-xs truncate">{doc.error_message}</p>
                                    )}
                                </td>
                                <td className="py-4">
                                    <span className="text-gray-300">{doc.chunk_count || '-'}</span>
                                </td>
                                <td className="py-4">
                                    <span className="text-gray-400 text-sm">
                                        {new Date(doc.created_at).toLocaleDateString()}
                                    </span>
                                </td>
                                <td className="py-4 text-right">
                                    <button
                                        onClick={() => onDelete(doc.id)}
                                        className="text-gray-400 hover:text-red-400 p-2 rounded-lg hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                                        title="Delete document"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
