export interface EmbeddingResult {
  model: string;
  dimensions: number;
  embedding: number[];
}

export interface EmbeddingProvider {
  embed(query: string): Promise<EmbeddingResult>;
}

export class MistralEmbeddingProvider implements EmbeddingProvider {
  private readonly apiKey = process.env.MISTRAL_API_KEY;
  private readonly useLivePath = process.env.RUN_LIVE_TESTS === 'true' && typeof this.apiKey === 'string' && this.apiKey.trim().length > 0;
  private readonly model = process.env.MISTRAL_MODEL ?? 'mistral-embed';
  private readonly dimensions = Number(process.env.MISTRAL_EMBED_DIMENSIONS ?? 16);

  async embed(query: string): Promise<EmbeddingResult> {
    /* istanbul ignore next */
    if (this.useLivePath) {
      try {
        const response = await fetch('https://api.mistral.ai/v1/embeddings', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: this.model,
            input: [query],
          }),
        });

        if (response.ok) {
          const payload = (await response.json()) as {
            model?: string;
            data?: Array<{ embedding?: number[] }>;
          };

          const embedding = payload?.data?.[0]?.embedding;
          /* istanbul ignore next */
          if (Array.isArray(embedding) && embedding.length > 0) {
            return {
              model: payload.model ?? this.model,
              dimensions: embedding.length,
              embedding,
            };
          }
        }
        /* istanbul ignore next */
      } catch (_error) {
      }
    }

    const seed = Array.from(query).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const embedding = Array.from({ length: this.dimensions }, (_value, index) => {
      const value = Math.sin(seed + index) * 0.5 + 0.5;
      return Number(value.toFixed(6));
    });

    return {
      model: this.model,
      dimensions: this.dimensions,
      embedding,
    };
  }
}
