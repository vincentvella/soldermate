import { docsLlms } from '@/lib/source';

export const dynamic = 'force-static';
export const GET = async () => new Response(await docsLlms.index());
