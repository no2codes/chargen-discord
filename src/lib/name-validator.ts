/**
 * NameValidator — ensures usernames contain only valid characters.
 * Allowed: A-Z, a-z, 0-9, spaces, underscores, dots, question marks,
 * a few accented Latin letters, and limited symbols.
 * AND are between 1–25 characters long.
 */
export class NameValidator {
  /** Allowed characters pattern */
  private readonly PATTERN = /^[0-9a-z _äöåãáàâéèëêíìîóòôõöúùûüçñ\.\$?\-]+$/i;

  /** Returns true if username is valid length AND valid characters */
  isValid(username: string): boolean {
    const trimmed = username.trim();

    // Length check: 1–25 chars
    if (trimmed.length < 1 || trimmed.length > 25) {
      return false;
    }

    // Character check
    return this.PATTERN.test(trimmed);
  }
}
