import { NextResponse, type NextRequest } from 'next/server';
import {
  MARKDOWN_CONTENT_TYPE,
  homeMarkdown,
  notFoundMarkdown,
  resolveMarkdownNegotiation,
} from '@/lib/markdown';

function markdownResponse(body: string, status: number): NextResponse {
  return new NextResponse(body, {
    status,
    headers: {
      'Content-Type': MARKDOWN_CONTENT_TYPE,
      Vary: 'Accept',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}

function passThroughWithVary(): NextResponse {
  const response = NextResponse.next();
  response.headers.set('Vary', 'Accept');
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const negotiation = resolveMarkdownNegotiation(pathname, request.headers.get('accept'));

  if (negotiation === 'markdown-home') {
    return markdownResponse(homeMarkdown(), 200);
  }
  if (negotiation === 'markdown-not-found') {
    return markdownResponse(notFoundMarkdown(pathname), 404);
  }
  return passThroughWithVary();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|.*\\..*).*)'],
};
