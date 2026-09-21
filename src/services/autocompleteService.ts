import { Trie } from "../data-structures/trie";

/**
 * AutocompleteService
 *
 * Uses a Trie for O(L) prefix lookup and a simple sorted array
 * of size ≤ K to maintain the Top-K results.
 *
 * Why a sorted array instead of a binary heap?
 * K is typically very small (5–10). For such tiny sizes the constant
 * factors of a binary heap often make it slower in V8 than a plain
 * array that we keep sorted. Insertion is O(K) which is effectively
 * constant for practical values of K.
 */

type Candidate = { word: string; frequency: number };

export class AutocompleteService {
  private trie = new Trie();

  addQuery(query: string, frequency: number): void {
    this.trie.insert(query, frequency);
  }

  /**
   * Returns the top K suggestions that start with `prefix`,
   * ordered by:
   *   1. Higher frequency first
   *   2. On equal frequency → lexicographically smaller word first
   */
  getSuggestions(prefix: string, k: number): string[] {
    if (k <= 0) return [];

    const prefixNode = this.trie.findPrefixNode(prefix);
    if (!prefixNode) return [];

    const candidates = this.trie.collectWords(prefixNode);
    const topK: Candidate[] = [];

    for (const candidate of candidates) {
      this.insertIntoTopK(topK, candidate, k);
    }

    // Return best → worst
    return topK
      .sort((a, b) => this.betterFirst(a, b))
      .map((c) => c.word);
  }

  /**
   * Returns true if `a` is worse than `b`.
   * Worse = lower frequency, or same frequency but lexicographically larger.
   */
  private isWorse(a: Candidate, b: Candidate): boolean {
    if (a.frequency !== b.frequency) {
      return a.frequency < b.frequency;
    }
    return a.word > b.word;
  }

  /**
   * Sort comparator for final output (best first).
   * Higher frequency first; on tie → lexicographically smaller first.
   */
  private betterFirst(a: Candidate, b: Candidate): number {
    if (a.frequency !== b.frequency) {
      return b.frequency - a.frequency; // higher freq first
    }
    return a.word < b.word ? -1 : a.word > b.word ? 1 : 0; // smaller word first
  }

  /**
   * Sort comparator used while building the top-K (worst first).
   */
  private worseFirst(a: Candidate, b: Candidate): number {
    if (a.frequency !== b.frequency) {
      return a.frequency - b.frequency; // lower freq first
    }
    return a.word > b.word ? -1 : a.word < b.word ? 1 : 0; // larger word first
  }

  /**
   * Insert a candidate into the topK array while keeping size ≤ k.
   * The array is kept sorted from worst to best so that topK[0]
   * is always the current worst of the top-K.
   */
  private insertIntoTopK(
    topK: Candidate[],
    candidate: Candidate,
    k: number
  ): void {
    if (topK.length < k) {
      topK.push(candidate);
      topK.sort((a, b) => this.worseFirst(a, b));
      return;
    }

    // Already have K items. Only insert if candidate is better than the worst.
    if (this.isWorse(candidate, topK[0])) {
      return;
    }

    // Replace the worst and re-sort
    topK[0] = candidate;
    topK.sort((a, b) => this.worseFirst(a, b));
  }
}