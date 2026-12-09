import type { OpenAPIPageProps_Spec } from 'fumadocs-openapi/ui';

type Document = OpenAPIPageProps_Spec['payload']['bundled'];
type Entries = Record<string, Record<string, unknown>>;

const METHODS = new Set(['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace', 'query']);

function decode(part: string): string {
  try {
    return decodeURIComponent(part).replaceAll('~1', '/').replaceAll('~0', '~');
  } catch {
    return part.replaceAll('~1', '/').replaceAll('~0', '~');
  }
}

function pick(from: unknown, items: [string, string][]): Entries {
  const all = (from ?? {}) as Entries;
  const out: Entries = {};
  for (const [key, method] of items) {
    const item = all[key];
    if (!item) continue;
    // A path item that is itself a reference goes in whole.
    if (item[method] === undefined) {
      out[key] = item;
      continue;
    }
    out[key] ??= Object.fromEntries(Object.entries(item).filter(([field]) => !METHODS.has(field)));
    out[key][method] = item[method];
  }
  return out;
}

// An API page renders on the client from the document it is handed, and that
// document is written into every copy of the page. Hand it only the page's own
// operations and the components they reference instead of the whole spec.
export function trimDocument(
  doc: Document,
  operations: { path: string; method: string }[] = [],
  webhooks: { name: string; method: string }[] = [],
): Document {
  const raw = doc as unknown as Record<string, unknown>;
  const paths = pick(raw.paths, operations.map(({ path, method }) => [path, method]));
  const hooks = pick(raw.webhooks, webhooks.map(({ name, method }) => [name, method]));

  const source = (raw.components ?? {}) as Entries;
  const components: Entries = source.securitySchemes ? { securitySchemes: source.securitySchemes } : {};
  const seen = new Set<string>();
  const follow = (ref: string): void => {
    if (!ref.startsWith('#/components/') || seen.has(ref)) return;
    seen.add(ref);
    const [section, name] = ref
      .slice('#/components/'.length)
      .split('/')
      .map(decode);
    const target = source[section]?.[name];
    if (target === undefined) return;
    (components[section] ??= {})[name] = target;
    visit(target);
  };
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(visit);
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (key === '$ref' && typeof child === 'string') follow(child);
      // A discriminator names schemas by reference without a $ref.
      else if (key === 'mapping' && child && typeof child === 'object')
        Object.values(child).forEach((ref) => (typeof ref === 'string' ? follow(ref) : visit(ref)));
      else visit(child);
    }
  };
  visit(paths);
  visit(hooks);

  const tags = new Set(
    [...Object.values(paths), ...Object.values(hooks)].flatMap((item) =>
      Object.entries(item).flatMap(([field, op]) => (METHODS.has(field) ? ((op as { tags?: string[] } | undefined)?.tags ?? []) : [])),
    ),
  );

  return {
    ...raw,
    paths,
    ...(raw.webhooks ? { webhooks: hooks } : {}),
    components,
    ...(Array.isArray(raw.tags) ? { tags: (raw.tags as { name: string }[]).filter((tag) => tags.has(tag.name)) } : {}),
  } as unknown as Document;
}
