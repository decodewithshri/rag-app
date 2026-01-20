'use client';

import { useState } from 'react';

interface Source {
    documentName: string;
    pageNumber: number | null;
    chunkIndex: number;
    similarity: number;
}

interface CitationsProps {
    sources: Source[];
}

export default function Citations({ sources }: CitationsProps) {
    const [expanded, setExpanded] = useState(false);

    if (sources.length === 0) return null;

    return (
        <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 overflow-hidden">
            <button
                onClick={() => setExpanded(!expanded)}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/5 transition"
            >
                <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-sm font-medium text-gray-300">
                        {sources.length} source{sources.length !== 1 ? 's' : ''} found
                    </span>
                </div>
                <svg
                    className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {expanded && (
                <div className="px-4 pb-4 space-y-2">
                    {sources.map((source, index) => (
                        <div
                            key={index}
                            className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                        >
                            <div className="flex items-center gap-3">
                                <span className="flex items-center justify-center w-6 h-6 bg-purple-500/30 text-purple-300 text-xs font-medium rounded">
                                    {index + 1}
                                </span>
                                <div>
                                    <p className="text-sm font-medium text-white">{source.documentName}</p>
                                    <p className="text-xs text-gray-400">
                                        {source.pageNumber ? `Page ${source.pageNumber}` : `Chunk ${source.chunkIndex}`}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs text-gray-400">Relevance</div>
                                <div className="text-sm font-medium text-purple-400">
                                    {Math.round(source.similarity * 100)}%
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
