import { getPageGitHubUrl, getPageImage, getPageMarkdownUrl, source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  EditOnGitHub,
  MarkdownCopyButton,
  PageLastUpdate,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/mdx-components';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { OpenAPIPage } from '@/components/openapi-page';
import { trimDocument } from '@/lib/openapi-trim';
import { findNeighbour } from 'fumadocs-core/page-tree';

export default async function Page(props: PageProps<'/[section]/[[...slug]]'>) {
  const { section, slug = [] } = await props.params;
  const page = source.getPage([section, ...slug]);
  if (!page) notFound();

  const markdownUrl = getPageMarkdownUrl(page).url;
  // The sidebar's tree leaves out page descriptions, which these links show.
  const footer = { items: findNeighbour(source.pageTree, page.url) };

  if (page.type === 'openapi') {
    const { payload, ...props } = page.data.getOpenAPIPageProps();
    return (
      <DocsPage full footer={footer}>
        <DocsTitle>{page.data.title}</DocsTitle>
        <div className="flex flex-row items-center gap-2 border-b pb-6">
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <ViewOptionsPopover markdownUrl={markdownUrl} />
        </div>
        <DocsBody>
          <OpenAPIPage {...props} payload={{ ...payload, bundled: trimDocument(payload.bundled, props.operations, props.webhooks) }} />
        </DocsBody>
      </DocsPage>
    );
  }

  const MDX = page.data.body;
  const githubUrl = getPageGitHubUrl(page);

  return (
    <DocsPage toc={page.data.toc} full={page.data.full} footer={footer}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row items-center gap-2 border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} />
      </div>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
      <div className="flex flex-wrap items-center justify-between gap-4">
        {githubUrl && <EditOnGitHub href={githubUrl} />}
        {page.data.lastModified && <PageLastUpdate date={page.data.lastModified} />}
      </div>
    </DocsPage>
  );
}

// Every page is built ahead of time, so a path that is not one of them is a
// 404 straight away. Left on, Next.js renders each unknown path on demand
// and keeps the result on disk for good, about 0.8 MB per URL, which a
// crawler following broken links turns into gigabytes.
export const dynamicParams = false;

export async function generateStaticParams({ params }: { params: { section: string } }) {
  return source
    .generateParams()
    .filter(({ slug }) => slug[0] === params.section)
    .map(({ slug }) => ({ slug: slug.slice(1) }));
}

export async function generateMetadata(
  props: PageProps<'/[section]/[[...slug]]'>,
): Promise<Metadata> {
  const { section, slug = [] } = await props.params;
  const page = source.getPage([section, ...slug]);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: {
      images: getPageImage(page).url,
    },
  };
}
