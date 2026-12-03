import type { IncomingMessage, ServerResponse } from 'http';
import { createApp } from '../server/app';

const app = createApp();

export default function handler(
  req: IncomingMessage & { url?: string },
  res: ServerResponse
) {
  if (req.url) {
    const parsed = new URL(req.url, 'http://localhost');
    const rewrittenPath = parsed.searchParams.get('__path');
    if (rewrittenPath !== null) {
      parsed.searchParams.delete('__path');
      const qs = parsed.searchParams.toString();
      req.url = `/api/${rewrittenPath}${qs ? `?${qs}` : ''}`;
    }
  }
  return app(req as any, res as any);
}
