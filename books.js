
export const API = 'https://openlibrary.org/search.json';
export const COVERS = 'https://covers.openlibrary.org/b/id/';
export const FIELDS = ['key', 'title', 'author_name', 'first_publish_year', 'cover_i'];
export const LIMIT = 24;

export function searchUrl(query) {
  const cleanQuery = query.trim();

  if (!cleanQuery) {
    throw new Error('Type a title, an author or a subject first.');
  }

  const params = new URLSearchParams({
    q: cleanQuery,
    fields: FIELDS.join(','),
    limit: String(LIMIT)
  });

  return `${API}?${params.toString()}`;
}

export function coverUrl(coverId, size = 'M') {
  if (coverId === null || coverId === undefined) {
    return null;
  }

  return `${COVERS}${coverId}-${size}.jpg`;
}

export function toBook(doc) {
  const authors = doc.author_name || [];
  let authorText = 'Unknown author';

  if (authors.length > 0) {
    authorText = authors.slice(0, 3).join(', ');

    if (authors.length > 3) {
      authorText += ` and ${authors.length - 3} more`;
    }
  }

  return {
    key: doc.key,
    title: doc.title || 'Untitled',
    authors: authorText,
    year: doc.first_publish_year ?? null,
    coverId: doc.cover_i ?? null
  };
}

export function readResults(json) {
  if (!Array.isArray(json.docs)) {
    throw new Error('The answer is not a search result.');
  }

  return {
    total: json.numFound,
    books: json.docs.map(toBook)
  };
}

export function sortBooks(books, order) {
  const result = [...books];

  if (order === 'newest') {
    return result.sort((a, b) => {
      if (a.year === null) return 1;
      if (b.year === null) return -1;
      return b.year - a.year;
    });
  }

  if (order === 'oldest') {
    return result.sort((a, b) => {
      if (a.year === null) return 1;
      if (b.year === null) return -1;
      return a.year - b.year;
    });
  }

  if (order === 'title') {
    return result.sort((a, b) =>
      a.title.localeCompare(b.title, 'en', { sensitivity: 'base' })
    );
  }

  return result;
}

export function filterByYear(books, from, to) {
  if (from === null && to === null) {
    return [...books];
  }

  return books.filter((book) =>
    book.year !== null &&
    (from === null || book.year >= from) &&
    (to === null || book.year <= to)
  );
}

export function countText(total, shown, query) {
  const cleanQuery = query.trim();
  const formattedTotal = total.toLocaleString('en-IN');

  if (total === 0) {
    return `No books found for "${cleanQuery}".`;
  }

  if (total === 1) {
    return `1 book found for "${cleanQuery}".`;
  }

  if (shown === total) {
    return `${formattedTotal} books found for "${cleanQuery}".`;
  }

  return `${formattedTotal} books found for "${cleanQuery}"; showing ${shown.toLocaleString('en-IN')}.`;
}
