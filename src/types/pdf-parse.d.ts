declare module 'pdf-parse' {
    interface PDFInfo {
        PDFFormatVersion?: string;
        IsAcroFormPresent?: boolean;
        IsXFAPresent?: boolean;
        Title?: string;
        Author?: string;
        Subject?: string;
        Creator?: string;
        Producer?: string;
        CreationDate?: string;
        ModDate?: string;
    }

    interface PDFMetadata {
        _metadata?: Record<string, unknown>;
    }

    interface PDFData {
        numpages: number;
        numrender: number;
        info: PDFInfo;
        metadata: PDFMetadata | null;
        text: string;
        version: string;
    }

    function pdfParse(dataBuffer: Buffer, options?: Record<string, unknown>): Promise<PDFData>;
    export default pdfParse;
}
