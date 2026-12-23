import { describe, expect, it } from 'vitest';
import { parseMarkdown, readingTimeMinutes } from '../markdown';

describe('parseMarkdown', () => {
  it('turns markdown into article blocks with heading ids', () => {
    const blocks = parseMarkdown(`Intro paragraph.

## What the caller is promised

A queued handler says it accepted the work.

- Name the acceptance response.
- Give every job a key.

\`\`\`ts
const ready = true;
\`\`\`
`);

    expect(blocks[0]).toEqual({ type: 'p', text: 'Intro paragraph.' });
    expect(blocks[1]).toEqual({
      type: 'h2',
      id: 'what-the-caller-is-promised',
      text: 'What the caller is promised',
    });
    expect(blocks[3]).toEqual({
      type: 'ul',
      items: ['Name the acceptance response.', 'Give every job a key.'],
    });
    expect(blocks[4]).toEqual({ type: 'code', language: 'ts', code: 'const ready = true;' });
  });

  it('estimates reading time from word count', () => {
    expect(readingTimeMinutes('one two three')).toBe(1);
  });
});
