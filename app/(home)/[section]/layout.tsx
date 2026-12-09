import { source } from '@/lib/source';
import { sectionTree } from '@/lib/page-tree';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';
import { DocsFrame } from '@/components/docs-frame';

export default async function Layout({ children, params }: LayoutProps<'/[section]'>) {
  const { section } = await params;
  const base = baseOptions();
  return (
    <DocsLayout
      tree={sectionTree(source.pageTree, section)}
      {...base}
      sidebar={{ collapsible: false }}
      slots={{ ...base.slots, container: DocsFrame }}
    >
      {children}
    </DocsLayout>
  );
}

export const dynamicParams = false;

export function generateStaticParams() {
  return [...new Set(source.generateParams().map(({ slug }) => slug[0]))].map((section) => ({ section }));
}
