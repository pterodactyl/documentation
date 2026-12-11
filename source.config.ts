import {
  defineConfig,
  defineDocs,
  frontmatterSchema,
  metaSchema,
} from 'fumadocs-mdx/config';
import lastModified from 'fumadocs-mdx/plugins/last-modified';
import { rehypeCodeDefaultOptions, remarkSteps } from 'fumadocs-core/mdx-plugins';

const codeDefaults = rehypeCodeDefaultOptions;

// You can customise Zod schemas for frontmatter and `meta.json` here
// see https://fumadocs.dev/docs/mdx/collections
export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: frontmatterSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
    files: ['**/meta.json'],
  },
});

export default defineConfig({
  plugins: [lastModified()],
  mdxOptions: {
    // A run of headings ending in `[step]` becomes numbered steps. It runs
    // before the heading ids are made, so the tag never reaches an anchor.
    remarkPlugins: (plugins) => [remarkSteps, ...plugins],
    rehypeCodeOptions: {
      ...codeDefaults,
      transformers: [
        ...(codeDefaults.transformers ?? []),
        // Code blocks re-render themselves with the reader's setup filled in,
        // so they need their own language and the code as written.
        {
          name: 'pterodactyl:language',
          pre(node) {
            node.properties['data-language'] = this.options.lang;
            node.properties['data-code'] = this.source;
          },
        },
      ],
    },
  },
});
