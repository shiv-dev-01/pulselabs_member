/**
 * Shared: replace [placeholder] tokens in prescription content.
 */
export function replacePlaceholders(
  content: string,
  replacements: Record<string, string>
): string {
  let out = content;
  for (const [key, value] of Object.entries(replacements)) {
    out = out.replace(new RegExp(`\\[${key}\\]`, "g"), value);
  }
  return out;
}
