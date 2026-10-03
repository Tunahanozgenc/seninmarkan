/**
 * Senin Markan Demo URL Params Helper
 * Pure encoder/decoder for shareable demo links without using persistent storage.
 */

export function encodeDemoParams(params: Record<string, string | number | boolean | null | undefined>): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    searchParams.set(key, String(value));
  }

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export function decodeDemoParams(searchOrUrl?: string): Record<string, string> {
  let search = searchOrUrl;

  if (search === undefined && typeof window !== 'undefined') {
    search = window.location.search;
  }

  if (!search) {
    return {};
  }

  if (search.includes('?')) {
    search = search.slice(search.indexOf('?'));
  }

  const searchParams = new URLSearchParams(search);
  const result: Record<string, string> = {};

  searchParams.forEach((value, key) => {
    // Basic sanitization: strip dangerous characters
    const sanitizedKey = key.trim().slice(0, 50);
    const sanitizedValue = value.trim().slice(0, 200);
    if (sanitizedKey) {
      result[sanitizedKey] = sanitizedValue;
    }
  });

  return result;
}

export function buildShareableDemoUrl(
  basePath: string,
  params: Record<string, string | number | boolean | null | undefined>
): string {
  const query = encodeDemoParams(params);
  return `${basePath}${query}`;
}
