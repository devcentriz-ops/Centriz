import { handler, ok } from '@/lib/api';
import { runAudit } from '@/lib/seo-audit';

// Runs the SEO audit and returns everything the SEO screens need.
export const GET = handler(async () => ok(await runAudit()));