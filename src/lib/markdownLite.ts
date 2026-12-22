/**
 * The privacy-policy content grammar, shared with the admin console
 * (dristi-fashions-admin-web/src/lib/markdownLite.ts) and the Flutter app
 * (policy_markdown.dart) — all three parsers must stay in step so the admin
 * edits one plain-text field and every client renders the same structure.
 *
 *   ## Heading        starts a section
 *   - bullet          a bullet in the current section
 *   (blank line)      only separates paragraphs visually
 *   anything else     joined into the current paragraph
 */

export interface PolicySection {
  heading: string;
  paragraph?: string;
  bullets: string[];
}

export function parsePolicyContent(content: string): PolicySection[] {
  const sections: PolicySection[] = [];

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line) continue;
    if (line.startsWith('## ')) {
      sections.push({ heading: line.slice(3).trim(), bullets: [] });
      continue;
    }
    if (sections.length === 0) continue; // Text before a heading has nowhere to belong.

    const current = sections[sections.length - 1];
    if (line.startsWith('- ')) {
      current.bullets.push(line.slice(2).trim());
    } else {
      // Wrapped lines keep joining into one paragraph until a heading,
      // bullet or EOF breaks them.
      current.paragraph = current.paragraph ? `${current.paragraph} ${line}` : line;
    }
  }

  return sections;
}
