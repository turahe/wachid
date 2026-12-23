export type LegalKind = 'privacy' | 'policy';

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
}

export interface LegalDocument {
  kind: LegalKind;
  path: '/privacy' | '/policy';
  title: string;
  seoTitle: string;
  description: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export const LEGAL_UPDATED = '23 December 2026';

export const PRIVACY_DOCUMENT: LegalDocument = {
  kind: 'privacy',
  path: '/privacy',
  title: 'Privacy',
  seoTitle: 'Privacy · Nur Wachid',
  description: 'What this site stores, what it requests, and how to ask about that data.',
  updated: LEGAL_UPDATED,
  intro:
    'This page describes the data this site actually handles. It is a personal portfolio and notes site, not an account product.',
  sections: [
    {
      id: 'who',
      title: 'Who is responsible',
      paragraphs: [
        'This site is published by Nur Wachid. Questions about privacy can be sent to wachid@outlook.com.',
      ],
    },
    {
      id: 'no-accounts',
      title: 'No accounts',
      paragraphs: [
        'There is no login, no user profile, and no comment form on the public pages. You can read the world and the blog without creating an account.',
      ],
    },
    {
      id: 'local-storage',
      title: 'Theme stored on your device',
      paragraphs: [
        'If a theme is chosen or inferred, the site stores light or dark in localStorage under the key theme. That value stays in your browser. It is not sent to a server by this app.',
        'You can clear it by clearing site data for this origin.',
      ],
    },
    {
      id: 'blog-requests',
      title: 'Blog requests',
      paragraphs: [
        'Blog pages request published posts, categories, author details, and SEO metadata from /api/v1. In development that traffic is proxied to the blog API. The host and the API can see ordinary request data such as IP address, user agent, and the path requested.',
        'Search and category filters on the blog run in the browser against those API responses. The listing may also read a q value from the URL when the page first loads.',
      ],
    },
    {
      id: 'fonts',
      title: 'Fonts',
      paragraphs: [
        'The pages load Fredoka, Titan One, and JetBrains Mono from Google Fonts. Google may receive the request for those font files, including IP address and browser details, under Google’s own terms.',
      ],
    },
    {
      id: 'email',
      title: 'Email',
      paragraphs: [
        'Contact links open your mail client with wachid@outlook.com. If you send a message, that email is handled by your mail provider and by the inbox that receives it. This site does not store a copy of the message.',
      ],
    },
    {
      id: 'no-analytics',
      title: 'No analytics script on these pages',
      paragraphs: [
        'The public app does not load an analytics or advertising script. Hosting, DNS, or the blog API may still keep their own access logs.',
      ],
    },
    {
      id: 'choices',
      title: 'Your choices',
      paragraphs: [
        'You can browse without sending email. You can clear local theme storage. You can write to wachid@outlook.com to ask what this site holds about a message you already sent.',
      ],
    },
  ],
};

export const POLICY_DOCUMENT: LegalDocument = {
  kind: 'policy',
  path: '/policy',
  title: 'Policy',
  seoTitle: 'Policy · Nur Wachid',
  description: 'How this portfolio and notes site may be used, and what it does not promise.',
  updated: LEGAL_UPDATED,
  intro:
    'This page is the site policy for the portfolio world and the notes published here. It is written for readers, not as a contract for hired work.',
  sections: [
    {
      id: 'about',
      title: 'About this site',
      paragraphs: [
        'The site presents Nur Wachid’s systems, infrastructure, and AI engineering work, plus published notes. Pages may change as the work and the writing change.',
      ],
    },
    {
      id: 'use',
      title: 'Use of the site',
      paragraphs: [
        'You may read, link to, and share public pages. Do not attempt to disrupt the site, scrape it in a way that degrades it, or use it to send spam or malware.',
      ],
    },
    {
      id: 'content',
      title: 'Content',
      paragraphs: [
        'Text, layout, and original media on this site belong to Nur Wachid unless a page says otherwise. Quote with attribution. Do not republish full articles as your own.',
      ],
    },
    {
      id: 'no-engagement',
      title: 'Browsing is not an engagement',
      paragraphs: [
        'Reading the site or sending an introductory email does not create a client, employment, or advisory relationship. Any paid work needs a separate agreement.',
      ],
    },
    {
      id: 'external',
      title: 'External links',
      paragraphs: [
        'Some links leave this site, including mail links and share links. Those destinations have their own terms. This site is not responsible for their content or availability.',
      ],
    },
    {
      id: 'availability',
      title: 'Availability',
      paragraphs: [
        'The site and the blog API may be unavailable, incomplete, or out of date. Notes are published as they stand. They are not a warranty, a runbook for your systems, or professional advice for a specific incident.',
      ],
    },
    {
      id: 'changes',
      title: 'Changes',
      paragraphs: [
        'This policy may be updated. The date at the top of the page is the current version.',
      ],
    },
    {
      id: 'contact',
      title: 'Contact',
      paragraphs: [
        'Questions about this policy can be sent to wachid@outlook.com.',
      ],
    },
  ],
};

export function legalDocument(kind: LegalKind): LegalDocument {
  return kind === 'privacy' ? PRIVACY_DOCUMENT : POLICY_DOCUMENT;
}
