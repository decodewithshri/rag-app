'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { Components } from 'react-markdown';

interface MarkdownRendererProps {
    content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
    const components: Components = {
        // Code blocks with syntax highlighting
        code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match && !className;

            if (isInline) {
                return (
                    <code
                        className="px-1.5 py-0.5 bg-purple-500/20 text-purple-300 rounded text-sm font-mono"
                        {...props}
                    >
                        {children}
                    </code>
                );
            }

            return (
                <div className="my-3 rounded-lg overflow-hidden">
                    {match && (
                        <div className="bg-slate-700 px-4 py-1.5 text-xs text-gray-400 border-b border-slate-600">
                            {match[1]}
                        </div>
                    )}
                    <SyntaxHighlighter
                        style={oneDark}
                        language={match?.[1] || 'text'}
                        PreTag="div"
                        customStyle={{
                            margin: 0,
                            borderRadius: match ? '0 0 0.5rem 0.5rem' : '0.5rem',
                            fontSize: '0.875rem',
                        }}
                    >
                        {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                </div>
            );
        },

        // Styled tables
        table({ children }) {
            return (
                <div className="my-3 overflow-x-auto rounded-lg border border-white/10">
                    <table className="w-full text-sm">{children}</table>
                </div>
            );
        },
        thead({ children }) {
            return <thead className="bg-purple-500/20">{children}</thead>;
        },
        th({ children }) {
            return (
                <th className="px-4 py-2 text-left font-semibold text-purple-200 border-b border-white/10">
                    {children}
                </th>
            );
        },
        tr({ children }) {
            return (
                <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    {children}
                </tr>
            );
        },
        td({ children }) {
            return <td className="px-4 py-2 text-gray-300">{children}</td>;
        },

        // Styled paragraphs
        p({ children }) {
            return <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>;
        },

        // Headers
        h1({ children }) {
            return <h1 className="text-xl font-bold mb-2 mt-4 first:mt-0 text-white">{children}</h1>;
        },
        h2({ children }) {
            return <h2 className="text-lg font-bold mb-2 mt-3 first:mt-0 text-white">{children}</h2>;
        },
        h3({ children }) {
            return <h3 className="text-base font-semibold mb-2 mt-3 first:mt-0 text-white">{children}</h3>;
        },

        // Lists
        ul({ children }) {
            return <ul className="list-disc list-inside mb-2 space-y-1 ml-2">{children}</ul>;
        },
        ol({ children }) {
            return <ol className="list-decimal list-inside mb-2 space-y-1 ml-2">{children}</ol>;
        },
        li({ children }) {
            return <li className="text-gray-200">{children}</li>;
        },

        // Links
        a({ href, children }) {
            return (
                <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-400 hover:text-purple-300 underline transition-colors"
                >
                    {children}
                </a>
            );
        },

        // Blockquotes
        blockquote({ children }) {
            return (
                <blockquote className="border-l-4 border-purple-500/50 pl-4 my-2 italic text-gray-400">
                    {children}
                </blockquote>
            );
        },

        // Images
        img({ src, alt }) {
            return (
                <div className="my-3">
                    <img
                        src={src}
                        alt={alt || 'Image'}
                        className="max-w-full h-auto rounded-lg border border-white/10"
                    />
                    {alt && <p className="text-xs text-gray-500 mt-1 text-center">{alt}</p>}
                </div>
            );
        },

        // Horizontal rule
        hr() {
            return <hr className="my-4 border-white/10" />;
        },

        // Strong/Bold
        strong({ children }) {
            return <strong className="font-semibold text-white">{children}</strong>;
        },

        // Emphasis/Italic
        em({ children }) {
            return <em className="italic text-gray-300">{children}</em>;
        },
    };

    // Process content to highlight citations [Source: ...]
    const processedContent = content.replace(
        /\[Source[^\]]+\]/g,
        (match) => `**\`${match}\`**`
    );

    return (
        <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
                {processedContent}
            </ReactMarkdown>
        </div>
    );
}
