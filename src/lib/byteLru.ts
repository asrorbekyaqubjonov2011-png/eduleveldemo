/** A tiny LRU for binary responses. Both entry count and bytes are bounded. */
export class ByteLruCache {
  private readonly entries = new Map<string, Buffer>();
  private bytes = 0;

  constructor(
    private readonly maxEntries: number,
    private readonly maxBytes: number,
    private readonly maxEntryBytes: number
  ) {}

  get(key: string): Buffer | undefined {
    const value = this.entries.get(key);
    if (!value) return undefined;
    // Refresh recency without copying the audio buffer.
    this.entries.delete(key);
    this.entries.set(key, value);
    return value;
  }

  set(key: string, value: Buffer): boolean {
    if (value.byteLength > this.maxEntryBytes || value.byteLength > this.maxBytes) return false;
    const previous = this.entries.get(key);
    if (previous) {
      this.bytes -= previous.byteLength;
      this.entries.delete(key);
    }
    this.entries.set(key, value);
    this.bytes += value.byteLength;
    while (this.entries.size > this.maxEntries || this.bytes > this.maxBytes) {
      const oldest = this.entries.keys().next().value as string | undefined;
      if (oldest === undefined) break;
      const removed = this.entries.get(oldest);
      this.entries.delete(oldest);
      this.bytes -= removed?.byteLength ?? 0;
    }
    return true;
  }

  stats(): { entries: number; bytes: number } {
    return { entries: this.entries.size, bytes: this.bytes };
  }
}
