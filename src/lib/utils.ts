/**
 * Builds a display name from the email address
 */
export function getDisplayName(email: string): string {
  const localPart = email.split('@')[0] ?? email

  return localPart.replace(/[._-]+/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase())
}
