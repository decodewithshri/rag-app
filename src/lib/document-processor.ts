export interface TextChunk {
    content: string;
    pageNumber?: number;
    chunkIndex: number;
    metadata: Record<string, unknown>;
}

export interface ParsedDocument {
    text: string;
    pages?: { pageNumber: number; text: string }[];
}

export async function parsePDF(buffer: Buffer): Promise<ParsedDocument> {
    // Dynamic import for pdf-parse v1
    const pdfParseModule = await import('pdf-parse');
    const pdfParse = pdfParseModule.default;

    const data = await pdfParse(buffer);

    // pdf-parse doesn't provide page-level text, so we estimate
    // by splitting on form feeds or multiple newlines
    const pageTexts = data.text.split(/\f|\n{3,}/);
    const pages = pageTexts
        .filter((text: string) => text.trim().length > 0)
        .map((text: string, index: number) => ({
            pageNumber: index + 1,
            text: text.trim(),
        }));

    return {
        text: data.text,
        pages: pages.length > 0 ? pages : undefined,
    };
}

export function parseText(content: string): ParsedDocument {
    return {
        text: content,
    };
}

export function parseCSV(content: string): ParsedDocument {
    const lines = content.trim().split('\n');
    if (lines.length === 0) {
        return { text: '' };
    }

    // Parse header row
    const headers = parseCSVLine(lines[0]);

    // Parse data rows and convert to readable text
    const pages = lines.slice(1)
        .filter(line => line.trim().length > 0)
        .map((line, index) => {
            const values = parseCSVLine(line);
            const rowText = headers
                .map((header, i) => `${header}: ${values[i] || ''}`)
                .join('\n');
            return {
                pageNumber: index + 1,
                text: rowText,
            };
        });

    const fullText = pages.map(p => p.text).join('\n\n---\n\n');

    return {
        text: fullText,
        pages: pages.length > 0 ? pages : undefined,
    };
}

// Helper function to parse a single CSV line, handling quoted values
function parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++; // Skip escaped quote
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }

    result.push(current.trim());
    return result;
}

export function chunkText(
    document: ParsedDocument,
    chunkSize: number = 1000,
    overlap: number = 200
): TextChunk[] {
    const chunks: TextChunk[] = [];
    let chunkIndex = 0;

    // If we have page-level text, chunk per page
    if (document.pages && document.pages.length > 0) {
        for (const page of document.pages) {
            const pageChunks = splitTextIntoChunks(page.text, chunkSize, overlap);
            for (const content of pageChunks) {
                chunks.push({
                    content,
                    pageNumber: page.pageNumber,
                    chunkIndex: chunkIndex++,
                    metadata: { pageNumber: page.pageNumber },
                });
            }
        }
    } else {
        // Chunk the entire text
        const textChunks = splitTextIntoChunks(document.text, chunkSize, overlap);
        for (const content of textChunks) {
            chunks.push({
                content,
                chunkIndex: chunkIndex++,
                metadata: {},
            });
        }
    }

    return chunks;
}

function splitTextIntoChunks(
    text: string,
    chunkSize: number,
    overlap: number
): string[] {
    const chunks: string[] = [];
    const sentences = text.split(/(?<=[.!?])\s+/);

    let currentChunk = '';

    for (const sentence of sentences) {
        if ((currentChunk + ' ' + sentence).length > chunkSize && currentChunk.length > 0) {
            chunks.push(currentChunk.trim());
            // Start new chunk with overlap
            const words = currentChunk.split(' ');
            const overlapWords = words.slice(-Math.floor(overlap / 5)); // Approximate word count for overlap
            currentChunk = overlapWords.join(' ') + ' ' + sentence;
        } else {
            currentChunk += (currentChunk ? ' ' : '') + sentence;
        }
    }

    if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
    }

    return chunks.filter((chunk) => chunk.length > 50); // Filter out very small chunks
}
