import { loadDictionary } from '@/app/lib/dictionary'

interface AutocompleteResponse {
  results: string[];
  query: string;
  totalWords?: number;
}

export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';

  if (!q || typeof q !== 'string' || q.trim().length === 0) {
    return Response.json({ results: [], query: q }, { status: 200 });
  }

  const words = await loadDictionary();

  if (words.length === 0) {
    return Response.json({ message: 'Dictionary not available.', results: [] }, { status: 500 });
  }

  const query = q.toLowerCase().trim();
  const matches = words.filter(word => word.startsWith(query)).slice(0, 10).sort();

  const response: AutocompleteResponse = {
    results: matches,
    query,
    totalWords: words.length
  }
  return Response.json(response, { status: 200 });
}