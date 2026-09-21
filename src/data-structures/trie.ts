/**
 * Trie (Prefix Tree) for Autocomplete
 * Each node represents a character. Terminal nodes store frequency and the full word.
 */

export class TrieNode {
  children: Map<string, TrieNode> = new Map();
  isEnd: boolean = false;
  frequency: number = 0;
  word: string = ""; // stored only on terminal nodes for convenience
}

export class Trie {
  root: TrieNode = new TrieNode();

  /**
   * Insert a word with its frequency.
   * Overwrites frequency if the word already exists.
   */
  insert(word: string, frequency: number): void {
    let node = this.root;

    for (const char of word) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNode());
      }
      node = node.children.get(char)!;
    }

    node.isEnd = true;
    node.frequency = frequency;
    node.word = word;
  }

  /**
   * Walk to the node that represents the given prefix.
   * Returns null if the prefix does not exist in the Trie.
   */
  findPrefixNode(prefix: string): TrieNode | null {
    let node = this.root;

    for (const char of prefix) {
      if (!node.children.has(char)) {
        return null;
      }
      node = node.children.get(char)!;
    }

    return node;
  }

  /**
   * Collect all complete words in the subtree rooted at `node`.
   * Uses DFS.
   */
  collectWords(node: TrieNode): Array<{ word: string; frequency: number }> {
    const results: Array<{ word: string; frequency: number }> = [];

    const dfs = (current: TrieNode) => {
      if (current.isEnd) {
        results.push({ word: current.word, frequency: current.frequency });
      }

      for (const child of current.children.values()) {
        dfs(child);
      }
    };

    dfs(node);
    return results;
  }
}