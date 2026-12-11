import { SITE_URL, source } from '@/lib/source';
import { llms } from 'fumadocs-core/source';

export const revalidate = false;

const HEADER = `# Pterodactyl Documentation

> Install, run and extend Pterodactyl: the Panel, Wings, extensions and the API, for 2.0 and 1.x.

Each link below opens that page as Markdown. To read every guide for one version at once, use [the 2.0 guides](${SITE_URL}/v2/llms-full.txt) or [the 1.x guides](${SITE_URL}/v1/llms-full.txt); these leave out the API reference. [Every page of every version](${SITE_URL}/llms-full.txt), API reference included, is one large file.
`;

export async function GET() {
  const index = await llms(source).index();

  // Link each page to its Markdown at a full address, which is what an
  // assistant reading this file can open.
  const body = index
    .replace(/^# .*\n/, '')
    .replace(/\]\((\/[^)\s]*)\)/g, (_, path: string) => `](${SITE_URL}${path}.md)`);

  return new Response(`${HEADER}${body}`);
}
