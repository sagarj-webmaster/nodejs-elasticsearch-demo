// Builds an Elasticsearch query from API parameters.
// Kept pure (no client calls) so it is easy to unit test.
function buildSearchQuery({ q, category, brand, minPrice, maxPrice, inStock, sort, page = 1, size = 10 } = {}) {
  const must = [];
  const filter = [];

  if (q) {
    must.push({
      multi_match: {
        query: q,
        fields: ['name^3', 'description', 'tags^2'],
        fuzziness: 'AUTO',
      },
    });
  } else {
    must.push({ match_all: {} });
  }

  if (category) filter.push({ term: { category } });
  if (brand) filter.push({ term: { brand } });
  if (inStock !== undefined) filter.push({ term: { inStock: inStock === true || inStock === 'true' } });
  if (minPrice !== undefined || maxPrice !== undefined) {
    const range = {};
    if (minPrice !== undefined) range.gte = Number(minPrice);
    if (maxPrice !== undefined) range.lte = Number(maxPrice);
    filter.push({ range: { price: range } });
  }

  const sortOptions = {
    relevance: [{ _score: 'desc' }],
    price_asc: [{ price: 'asc' }],
    price_desc: [{ price: 'desc' }],
    rating: [{ rating: 'desc' }],
    newest: [{ createdAt: 'desc' }],
  };

  return {
    from: (Number(page) - 1) * Number(size),
    size: Number(size),
    query: { bool: { must, filter } },
    sort: sortOptions[sort] || sortOptions.relevance,
    aggs: {
      categories: { terms: { field: 'category' } },
      brands: { terms: { field: 'brand' } },
      price_stats: { stats: { field: 'price' } },
    },
    highlight: { fields: { name: {}, description: {} } },
  };
}

module.exports = { buildSearchQuery };
