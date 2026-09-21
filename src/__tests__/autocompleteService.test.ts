import { AutocompleteService } from "../services/autocompleteService";

describe("AutocompleteService", () => {
  let service: AutocompleteService;

  beforeEach(() => {
    service = new AutocompleteService();
  });

  test("exact sequence from Step 2", () => {
    service.addQuery("react", 100);
    service.addQuery("redis", 50);
    service.addQuery("react native", 80);
    service.addQuery("reality", 30);
    service.addQuery("readme", 20);

    expect(service.getSuggestions("rea", 2)).toEqual([
      "react",
      "react native",
    ]);
  });

  test("tie-breaking by lexicographical order", () => {
    service.addQuery("apple", 10);
    service.addQuery("apply", 10);

    // Same frequency → "apple" comes before "apply"
    expect(service.getSuggestions("app", 2)).toEqual(["apple", "apply"]);
  });

  test("prefix that does not exist returns empty array", () => {
    service.addQuery("react", 100);
    expect(service.getSuggestions("xyz", 5)).toEqual([]);
  });

  test("K larger than available matches returns all matches", () => {
    service.addQuery("react", 100);
    service.addQuery("redis", 50);

    expect(service.getSuggestions("re", 10)).toEqual(["react", "redis"]);
  });

  test("K = 1 returns only the best match", () => {
    service.addQuery("react", 100);
    service.addQuery("react native", 80);
    service.addQuery("redis", 50);

    expect(service.getSuggestions("re", 1)).toEqual(["react"]);
  });

  test("empty prefix returns top K overall", () => {
    service.addQuery("zebra", 5);
    service.addQuery("apple", 20);
    service.addQuery("banana", 15);

    expect(service.getSuggestions("", 2)).toEqual(["apple", "banana"]);
  });
});