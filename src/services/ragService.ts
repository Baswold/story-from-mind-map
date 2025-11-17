import type { StoryChunk } from '../types';

class RAGService {
  private stopWords = new Set([
    'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
    'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
    'to', 'was', 'will', 'with', 'the', 'this', 'but', 'they', 'have',
    'had', 'what', 'when', 'where', 'who', 'which', 'why', 'how',
  ]);

  /**
   * Chunk the story using intelligent boundary detection
   * Improved version with better overlap and metadata
   */
  chunkStory(story: string, chunkSize: number = 1000, overlap: number = 200): StoryChunk[] {
    const paragraphs = story.split(/\n\n+/).filter((p) => p.trim().length > 0);
    const chunks: StoryChunk[] = [];
    let currentChunk = '';
    let chunkId = 0;
    let characterCount = 0;

    for (let i = 0; i < paragraphs.length; i++) {
      const paragraph = paragraphs[i].trim();
      const potentialLength = currentChunk.length + paragraph.length + 2; // +2 for \n\n

      if (potentialLength > chunkSize && currentChunk.length > 0) {
        // Extract characters mentioned in this chunk
        const characters = this.extractCharacterNames(currentChunk);

        chunks.push({
          id: `chunk-${chunkId++}`,
          content: currentChunk.trim(),
          metadata: {
            paragraphNumber: i,
            characters,
            chunkIndex: chunks.length,
            startChar: characterCount,
            endChar: characterCount + currentChunk.length,
          },
        });

        characterCount += currentChunk.length;

        // Create overlap by taking last N characters
        const sentences = currentChunk.split(/[.!?]+/).filter((s) => s.trim());
        const overlapSentences = sentences.slice(-Math.ceil(overlap / 100));
        currentChunk = overlapSentences.join('. ') + (overlapSentences.length > 0 ? '. ' : '') + paragraph;
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
      }
    }

    // Add final chunk
    if (currentChunk.trim()) {
      const characters = this.extractCharacterNames(currentChunk);
      chunks.push({
        id: `chunk-${chunkId}`,
        content: currentChunk.trim(),
        metadata: {
          paragraphNumber: paragraphs.length - 1,
          characters,
          chunkIndex: chunks.length,
          startChar: characterCount,
          endChar: characterCount + currentChunk.length,
        },
      });
    }

    return chunks;
  }

  /**
   * Extract potential character names from text
   * Simple heuristic: capitalized words that appear multiple times
   */
  private extractCharacterNames(text: string): string[] {
    const words = text.match(/\b[A-Z][a-z]+\b/g) || [];
    const wordCount = new Map<string, number>();

    words.forEach((word) => {
      if (!this.stopWords.has(word.toLowerCase())) {
        wordCount.set(word, (wordCount.get(word) || 0) + 1);
      }
    });

    // Return names that appear at least twice
    return Array.from(wordCount.entries())
      .filter(([_, count]) => count >= 2)
      .map(([name]) => name)
      .slice(0, 10); // Limit to top 10
  }

  /**
   * Create TF-IDF based embedding for better semantic matching
   * This is more sophisticated than simple character frequency
   */
  async createSimpleEmbedding(text: string): Promise<number[]> {
    const words = this.tokenize(text);
    const wordFreq = new Map<string, number>();

    // Count word frequencies
    words.forEach((word) => {
      wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
    });

    // Create a vocabulary-based vector (using top 256 most common English words + document words)
    const vector = new Array(256).fill(0);

    // Hash words to vector indices
    words.forEach((word) => {
      const hash = this.hashString(word) % 256;
      const tf = (wordFreq.get(word) || 0) / words.length;
      vector[hash] += tf;
    });

    // Add n-gram features for better context
    const bigrams = this.getNGrams(words, 2);
    bigrams.forEach((bigram) => {
      const hash = this.hashString(bigram) % 256;
      vector[hash] += 0.5; // Weight bigrams less than individual words
    });

    // Normalize vector
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    return magnitude > 0 ? vector.map((val) => val / magnitude) : vector;
  }

  /**
   * Tokenize text into words, removing stop words
   */
  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2 && !this.stopWords.has(word));
  }

  /**
   * Generate n-grams from token list
   */
  private getNGrams(tokens: string[], n: number): string[] {
    const ngrams: string[] = [];
    for (let i = 0; i <= tokens.length - n; i++) {
      ngrams.push(tokens.slice(i, i + n).join(' '));
    }
    return ngrams;
  }

  /**
   * Simple string hashing function
   */
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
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
   * Extract story summary using extractive summarization
   * Selects most important sentences based on word frequency
   */
  extractSummary(story: string, maxLength: number = 500): string {
    const sentences = story.split(/[.!?]+/).filter((s) => s.trim().length > 0);

    if (sentences.length === 0) {
      return story.substring(0, maxLength);
    }

    // Calculate sentence scores based on word importance
    const wordFreq = new Map<string, number>();
    const words = this.tokenize(story);

    words.forEach((word) => {
      wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
    });

    const sentenceScores = sentences.map((sentence) => {
      const sentenceWords = this.tokenize(sentence);
      const score =
        sentenceWords.reduce((sum, word) => sum + (wordFreq.get(word) || 0), 0) /
        Math.max(sentenceWords.length, 1);
      return { sentence, score };
    });

    // Sort by score and take top sentences
    sentenceScores.sort((a, b) => b.score - a.score);

    let summary = '';
    for (const { sentence } of sentenceScores) {
      const potentialSummary = summary + sentence + '. ';
      if (potentialSummary.length > maxLength) break;
      summary = potentialSummary;
    }

    return summary.trim() || sentences.slice(0, 3).join('. ') + '.';
  }

  /**
   * Calculate BM25 score for ranking (alternative to embeddings)
   */
  calculateBM25Score(
    query: string,
    document: string,
    avgDocLength: number,
    k1: number = 1.5,
    b: number = 0.75
  ): number {
    const queryTokens = this.tokenize(query);
    const docTokens = this.tokenize(document);
    const docLength = docTokens.length;

    let score = 0;
    queryTokens.forEach((term) => {
      const termFreq = docTokens.filter((t) => t === term).length;
      if (termFreq > 0) {
        const idf = Math.log((1 + avgDocLength) / (1 + termFreq));
        score +=
          idf *
          ((termFreq * (k1 + 1)) / (termFreq + k1 * (1 - b + (b * docLength) / avgDocLength)));
      }
    });

    return score;
  }

  /**
   * Hybrid search combining embeddings and BM25
   */
  async hybridSearch(
    query: string,
    chunks: StoryChunk[],
    topK: number = 5,
    embeddingWeight: number = 0.7
  ): Promise<StoryChunk[]> {
    const avgDocLength =
      chunks.reduce((sum, chunk) => sum + this.tokenize(chunk.content).length, 0) / chunks.length;

    const queryEmbedding = await this.createSimpleEmbedding(query);

    // Calculate embeddings for chunks
    const chunksWithEmbeddings = await Promise.all(
      chunks.map(async (chunk) => ({
        ...chunk,
        embedding: chunk.embedding || (await this.createSimpleEmbedding(chunk.content)),
      }))
    );

    // Calculate hybrid scores
    const scoredChunks = chunksWithEmbeddings.map((chunk) => {
      const embeddingScore = this.cosineSimilarity(queryEmbedding, chunk.embedding!);
      const bm25Score = this.calculateBM25Score(query, chunk.content, avgDocLength);

      // Normalize and combine scores
      const normalizedBM25 = Math.min(bm25Score / 10, 1); // Rough normalization
      const hybridScore = embeddingWeight * embeddingScore + (1 - embeddingWeight) * normalizedBM25;

      return { chunk, score: hybridScore };
    });

    // Sort by score and return top K
    scoredChunks.sort((a, b) => b.score - a.score);
    return scoredChunks.slice(0, topK).map((s) => s.chunk);
  }
}

export const ragService = new RAGService();
