import type * as PageTree from 'fumadocs-core/page-tree';

type Page = PageTree.Item;
type Folder = PageTree.Folder;

const isRoot = (node: PageTree.Node): node is Folder => node.type === 'folder' && Boolean(node.root);

// The page a section's tab links to, picked the way Fumadocs picks it.
const landing = (root: Folder) => root.index ?? root.children.find((node): node is Page => node.type === 'page');

export const sectionOf = (root: Folder) => landing(root)?.url.split('/')[1];

function pagesOf(folder: Folder): Page[] {
  return folder.children.flatMap((node) =>
    node.type === 'page' ? [node] : node.type === 'folder' ? [...(node.index ? [node.index] : []), ...pagesOf(node)] : [],
  );
}

// The version switcher finds the same page in another version by its file
// path inside the section.
function relative(root: Folder, page: Page) {
  const prefix = `${root.$ref?.folder}/`;
  return page.$ref?.startsWith(prefix) ? page.$ref.slice(prefix.length) : undefined;
}

// The sidebar reads names, links and icons. Descriptions only fill the
// previous and next links, which each page passes itself.
function slimPage(page: Page, root: Folder, matched: Set<string>): Page {
  const { description: _description, $id: _id, $ref, ...rest } = page;
  const path = relative(root, page);
  return path !== undefined && matched.has(path) ? { ...rest, $ref } : rest;
}

function slimNode(node: PageTree.Node, root: Folder, matched: Set<string>): PageTree.Node {
  if (node.type === 'page') return slimPage(node, root, matched);
  if (node.type !== 'folder') return node;
  const { description, $ref, index, children, ...rest } = node;
  return {
    ...rest,
    ...(node.root ? { description, $ref } : {}),
    ...(index ? { index: slimPage(index, root, matched) } : {}),
    children: children.map((child) => slimNode(child, root, matched)),
  };
}

function scope(tree: PageTree.Root, section: string): PageTree.Root {
  const roots = tree.children.filter(isRoot);
  const active = roots.find((root) => sectionOf(root) === section);
  const pathsOf = (root: Folder) => new Set(pagesOf(root).flatMap((page) => relative(root, page) ?? []));
  const here = active ? pathsOf(active) : new Set<string>();
  const elsewhere = new Set(roots.filter((root) => root !== active).flatMap((root) => [...pathsOf(root)]));

  return {
    ...tree,
    $id: `${tree.$id ?? 'root'}:${section}`,
    ...(tree.fallback ? { fallback: scope(tree.fallback, section) } : {}),
    children: tree.children.map((node): PageTree.Node => {
      if (!isRoot(node)) return active ? slimNode(node, active, elsewhere) : node;
      if (node === active) return slimNode(node, node, elsewhere);
      // Another section: its tab, and the pages the switcher can map this
      // section's pages to.
      const first = landing(node);
      const pages = pagesOf(node).filter((page) => page !== first && here.has(relative(node, page) ?? ''));
      return {
        type: 'folder',
        $id: node.$id,
        $ref: node.$ref,
        root: node.root,
        name: node.name,
        description: node.description,
        icon: node.icon,
        children: [...(first ? [first] : []), ...pages].map((page) => slimPage(page, node, here)),
      };
    }),
  };
}

const cache = new WeakMap<PageTree.Root, Map<string, PageTree.Root>>();

// Every page carries its layout's tree, so each section's pages get their own
// section in full and the others only as far as the version switcher needs.
export function sectionTree(tree: PageTree.Root, section: string): PageTree.Root {
  const trees = cache.get(tree) ?? new Map<string, PageTree.Root>();
  cache.set(tree, trees);
  let scoped = trees.get(section);
  if (!scoped) {
    scoped = scope(tree, section);
    trees.set(section, scoped);
  }
  return scoped;
}
