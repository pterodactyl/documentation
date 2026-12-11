import { type NextRequest, NextResponse } from 'next/server';
import { isMarkdownPreferred, rewritePath } from 'fumadocs-core/negotiation';

const { rewrite } = rewritePath('/*path', '/llms.mdx/*path/content.md');

// Agents that ask for Markdown get the page's Markdown at its normal URL.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // A version's llms-full.txt is already text, at its own address.
  if (pathname.endsWith('/llms-full.txt')) return NextResponse.next();

  const markdown = isMarkdownPreferred(request) && rewrite(pathname);
  return markdown ? NextResponse.rewrite(new URL(markdown, request.nextUrl)) : NextResponse.next();
}

export const config = {
  matcher: ['/v1/:path*', '/v2/:path*', '/plus/:path*'],
};
