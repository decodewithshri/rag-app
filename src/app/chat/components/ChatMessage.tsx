'use client';

import MarkdownRenderer from './MarkdownRenderer';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface ChatMessageProps {
    message: Message;
    isLoading?: boolean;
}

export default function ChatMessage({ message, isLoading }: ChatMessageProps) {
    const isUser = message.role === 'user';

    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${isUser
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : 'bg-white/10 text-gray-100 border border-white/10'
                    }`}
            >
                {message.content ? (
                    isUser ? (
                        // User messages: plain text
                        <p className="whitespace-pre-wrap">{message.content}</p>
                    ) : (
                        // Assistant messages: rich markdown rendering
                        <MarkdownRenderer content={message.content} />
                    )
                ) : isLoading ? (
                    <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                            <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                        <span className="text-gray-400 text-sm">Thinking...</span>
                    </div>
                ) : null}
            </div>
        </div>
    );
}

