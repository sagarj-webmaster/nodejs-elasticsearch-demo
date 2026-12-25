const { Client } = require('@elastic/elasticsearch');

const client = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
});

const INDEX = process.env.PRODUCTS_INDEX || 'products';

async function ensureIndex() {
  const exists = await client.indices.exists({ index: INDEX });
  if (exists) return;
  await client.indices.create({
    index: INDEX,
    mappings: {
      properties: {
        name: { type: 'text', fields: { keyword: { type: 'keyword' } } },
        description: { type: 'text' },
        category: { type: 'keyword' },
        brand: { type: 'keyword' },
        price: { type: 'float' },
        rating: { type: 'float' },
        inStock: { type: 'boolean' },
        tags: { type: 'keyword' },
        createdAt: { type: 'date' },
      },
    },
  });
}

module.exports = { client, INDEX, ensureIndex };
