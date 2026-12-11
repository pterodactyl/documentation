import { openapi, openapiPlus, openapiV2 } from '@/lib/openapi';
import { docs } from 'fumadocs-mdx:collections/server';
import { type InferPageType, loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';

const apiV2 = await openapiV2.staticSource({
  baseDir: 'v2/api',
  groupBy: 'tag',
  meta: true,
});

// content/docs/v2/api/meta.json names and orders the section.
apiV2.files = apiV2.files.filter((file) => file.path !== 'v2/api/meta.json');

// Each Pterodactyl+ API is a folder of its own under plus/api.
for (const { name, title, openapi: plus } of openapiPlus) {
  const api = await plus.staticSource({
    baseDir: `plus/api/${name}`,
    groupBy: 'tag',
    meta: true,
  });
  for (const file of api.files) {
    if (file.type === 'meta' && file.path === `plus/api/${name}/meta.json`) {
      file.data = { ...file.data, title };
    }
  }
  apiV2.files.push(...api.files);
}

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader(
  {
    docs: docs.toFumadocsSource(),
    openapi: apiV2,
  },
  {
    baseUrl: '/',
    plugins: [lucideIconsPlugin(), openapi.loaderPlugin()],
  },
);

export type SourcePage = InferPageType<typeof source>;

export const SITE_URL = 'https://docs.pterodactyl.io';

/** The versions that get their own llms-full.txt, as `/<version>/llms-full.txt`. */
export const LLM_VERSIONS = ['v2', 'v1'] as const;

export function getPageImage(page: SourcePage) {
  const segments = [...page.slugs, 'image.png'];

  return {
    segments,
    url: `/og/${segments.join('/')}`,
  };
}

export function getPageMarkdownUrl(page: SourcePage) {
  return {
    segments: [...page.slugs, 'content.md'],
    url: `/${page.slugs.join('/')}.md`,
  };
}

// Sections mounted from another repository. Their pages have no file in this one.
const MOUNTED_SECTIONS = ['plus'];

export function getPageGitHubUrl(page: SourcePage) {
  if (MOUNTED_SECTIONS.includes(page.slugs[0])) return undefined;

  return `https://github.com/pterodactyl/documentation/blob/master/content/docs/${page.path}`;
}

export async function getLLMText(page: SourcePage) {
  if (page.type === 'openapi') {
    const { bundled } = page.data.getSchema();
    const { operations = [] } = page.data.getOpenAPIPageProps();
    const sections = operations.map(({ path, method }) => {
      const operation = bundled.paths?.[path]?.[method];

      return `## ${method.toUpperCase()} ${path}

\`\`\`json
${JSON.stringify(operation, null, 2)}
\`\`\``;
    });

    return [`# ${page.data.title}`, page.data.description, ...sections].filter(Boolean).join('\n\n');
  }

  // Interactive widgets (<SetupPanel />, <ArchitectureTour />, ...) mean nothing as text;
  // the prose around them carries the same information.
  const processed = unwrapSteps(await page.data.getText('processed')).replace(
    /^<[A-Z][A-Za-z]*(?:\s[^\n]*)?\/>\n?/gm,
    '',
  );

  return `# ${page.data.title}

${processed}`;
}

/**
 * Turns the numbered steps that `[step]` headings become back into Markdown:
 * the wrapper elements go, and each step's heading carries its number.
 */
function unwrapSteps(markdown: string) {
  const out: string[] = [];
  let inSteps = false;
  let step = 0;
  let numberNext = false;

  for (const line of markdown.split('\n')) {
    if (!inSteps && line === '<div className="fd-steps">') {
      inSteps = true;
      step = 0;
    } else if (inSteps && line === '</div>') {
      inSteps = false;
    } else if (inSteps && line === '  <div className="fd-step">') {
      step += 1;
      numberNext = true;
    } else if (inSteps && line === '  </div>') {
      // the end of one step
    } else if (inSteps) {
      const text = line.startsWith('    ') ? line.slice(4) : line;
      const heading = numberNext ? /^(#+) (.*)$/.exec(text) : null;
      if (heading) numberNext = false;
      out.push(heading ? `${heading[1]} ${step}. ${heading[2]}` : text);
    } else {
      out.push(line);
    }
  }

  return out.join('\n');
}

/**
 * Every page as Markdown in one text. With a version, only that version's
 * guides: its API reference is left out, as it is most of the text.
 */
export async function getLLMFullText(version?: string) {
  const pages = source
    .getPages()
    .filter((page) => version === undefined || (page.slugs[0] === version && page.type !== 'openapi'));
  const texts = await Promise.all(pages.map(getLLMText));

  return texts.join('\n\n');
}
