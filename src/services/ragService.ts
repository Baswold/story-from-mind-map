import type { StoryChunk } from '../types';

class RAGService {
  /**
   * Chunk the story into smaller pieces for processing
   */
  chunkStory(story: string, chunkSize: number = 1000, _overlap: number = 100): StoryChunk[] {
    const paragraphs = story.split('\n\n').filter((p) => p.trim().length > 0);
    const chunks: StoryChunk[] = [];
    let currentChunk = '';
    let chunkId = 0;

    for (let i = 0; i < paragraphs.length; i++) {
      const paragraph = paragraphs[i];

      if ((currentChunk + paragraph).length > chunkSize && currentChunk.length > 0) {
        chunks.push({
          id: `chunk-${chunkId++}`,
          content: currentChunk.trim(),
          metadata: {
            paragraphNumber: i,
          },
        });

        // Add overlap by including last few sentences
        const sentences = currentChunk.split(/[.!?]+/).filter((s) => s.trim());
        const overlapText = sentences.slice(-2).join('. ') + '.';
        currentChunk = overlapText + ' ' + paragraph;
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
      }
    }

    if (currentChunk.trim()) {
      chunks.push({
        id: `chunk-${chunkId}`,
        content: currentChunk.trim(),
        metadata: {
          paragraphNumber: paragraphs.length - 1,
        },
      });
    }

    return chunks;
  }

  /**
   * Simple embedding using character frequency (for client-side)
   * In production, you'd use a real embedding model
   */
  async createSimpleEmbedding(text: string): Promise<number[]> {
    const normalized = text.toLowerCase();
    const vector = new Array(128).fill(0);

    for (let i = 0; i < normalized.length; i++) {
      const charCode = normalized.charCodeAt(i);
      const index = charCode % 128;
      vector[index] += 1;
    }

    // Normalize
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    return vector.map((val) => val / magnitude);
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let magA = 0;
    let magB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      magA += a[i] * a[i];
      magB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(magA) * Math.sqrt(magB));
  }

  /**
   * Find most relevant chunks for a query
   */
  async findRelevantChunks(
    query: string,
    chunks: StoryChunk[],
    topK: number = 5
  ): Promise<StoryChunk[]> {
    const queryEmbedding = await this.createSimpleEmbedding(query);

    // Calculate embeddings for chunks if not already done
    const chunksWithEmbeddings = await Promise.all(
      chunks.map(async (chunk) => ({
        ...chunk,
        embedding: chunk.embedding || (await this.createSimpleEmbedding(chunk.content)),
      }))
    );

    // Calculate similarities
    const similarities = chunksWithEmbeddings.map((chunk) => ({
      chunk,
      similarity: this.cosineSimilarity(queryEmbedding, chunk.embedding!),
    }));

    // Sort by similarity and return top K
    similarities.sort((a, b) => b.similarity - a.similarity);
    return similarities.slice(0, topK).map((s) => s.chunk);
  }

  /**
   * Create a context window from chunks for AI processing
   */
  createContextWindow(chunks: StoryChunk[]): string {
    return chunks.map((chunk, idx) => `[Chunk ${idx + 1}]\n${chunk.content}`).join('\n\n---\n\n');
  }

  /**
   * Extract story summary for quick reference
   */
  extractSummary(story: string, maxLength: number = 500): string {
    const sentences = story.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    let summary = '';

    for (const sentence of sentences) {
      if ((summary + sentence).length > maxLength) break;
      summary += sentence + '. ';
    }

    return summary.trim() || story.substring(0, maxLength);
  }
}

export const ragService = new RAGService();
