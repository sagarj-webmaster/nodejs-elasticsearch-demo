const express = require('express');
const { client, INDEX, ensureIndex } = require('./esClient');
const { buildSearchQuery } = require('./search');

const app = express();
app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    const health = await client.cluster.health();
    res.json({ status: 'ok', elasticsearch: health.status });
  } catch (err) {
    res.status(503).json({ status: 'error', message: err.message });
  }
});

// Create / index a product
app.post('/products', async (req, res, next) => {
  try {
    const product = { createdAt: new Date().toISOString(), ...req.body };
    const result = await client.index({ index: INDEX, document: product, refresh: true });
    res.status(201).json({ id: result._id, ...product });
  } catch (err) { next(err); }
});

// Full-text search with filters, sorting, pagination, aggregations
// GET /search?q=wireless+headphones&category=audio&maxPrice=10000&sort=rating&page=1&size=10
app.get('/search', async (req, res, next) => {
  try {
    const body = buildSearchQuery(req.query);
    const result = await client.search({ index: INDEX, ...body });
    res.json({
      total: result.hits.total.value,
      page: Number(req.query.page || 1),
      results: result.hits.hits.map((h) => ({ id: h._id, score: h._score, ...h._source, highlight: h.highlight })),
      aggregations: result.aggregations,
    });
  } catch (err) { next(err); }
});

// Autocomplete suggestions on product name
app.get('/suggest', async (req, res, next) => {
  try {
    const result = await client.search({
      index: INDEX,
      size: 5,
      query: { match_phrase_prefix: { name: req.query.q || '' } },
      _source: ['name'],
    });
    res.json(result.hits.hits.map((h) => h._source.name));
  } catch (err) { next(err); }
});

app.delete('/products/:id', async (req, res, next) => {
  try {
    await client.delete({ index: INDEX, id: req.params.id, refresh: true });
    res.status(204).send();
  } catch (err) { next(err); }
});

app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  ensureIndex()
    .then(() => app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}`)))
    .catch((err) => { console.error('Failed to connect to Elasticsearch:', err.message); process.exit(1); });
}

module.exports = app;
