import leoProfanity from "leo-profanity";

/**
 * Initialize and configure profanity filter once.
 * List can be seen here https://www.npmjs.com/package/leo-profanity?activeTab=code
 */
export class ProfanityFilter {
  constructor() {
    // Load English dictionary
    leoProfanity.loadDictionary("en");

    // Add custom banned words if you want
    // leoProfanity.add(["word1", "word2"]);

    // Remove false positives
    // leoProfanity.remove(["class", "assessment"]);
  }

  hasProfanity(text: string): boolean {
    return leoProfanity.check(text);
  }

  clean(text: string): string {
    return leoProfanity.clean(text);
  }

  list(): string[] {
    return leoProfanity.list();
  }
}
