# Node.js + Elasticsearch Search Demo

A small, production-style demo of full-text product search with **Node.js, Express and Elasticsearch 8**: indexing, fuzzy multi-field search, filters, sorting, pagination, aggregations, highlighting and autocomplete.

Built by Sagar Jagtap — Senior Software Engineer / Technical Project Lead (React, Node.js, Python/FastAPI, AWS, GenAI).

## Run it

```bash
docker compose up -d        # Elasticsearch on :9200
npm install
npm run seed                # index 5 sample products
npm start                   # API on :3000
npm test                    # unit tests for the query builder
```

## API

| Endpoint | Description |
|---|---|
| `GET /health` | API + Elasticsearch cluster health |
| `POST /products` | Index a product |
| `GET /search?q=&category=&brand=&minPrice=&maxPrice=&inStock=&sort=&page=&size=` | Full-text search with filters, aggregations and highlights |
| `GET /suggest?q=` | Autocomplete product names |
| `DELETE /products/:id` | Delete a product |

### Examples

```bash
curl "http://localhost:3000/search?q=wireless+headphones"
curl "http://localhost:3000/search?category=audio&maxPrice=10000&sort=rating"
curl "http://localhost:3000/suggest?q=wire"
```

## Design notes

- `src/search.js` is a pure query builder (no client calls), so the search logic is unit-tested without a running cluster.
- `name` is mapped as `text` with a `keyword` sub-field: full-text search plus exact sorting/aggregation.
- Fuzzy matching (`fuzziness: AUTO`) tolerates typos; field boosts rank name matches above description matches.
- Aggregations return category/brand facets and price stats in the same request as the results.

## Environment

- `ELASTICSEARCH_URL` (default `http://localhost:9200`)
- `PRODUCTS_INDEX` (default `products`)
- `PORT` (default `3000`)
