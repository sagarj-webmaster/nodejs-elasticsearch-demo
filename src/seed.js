const { client, INDEX, ensureIndex } = require('./esClient');

const products = [
  { name: 'Wireless Noise-Cancelling Headphones', description: 'Bluetooth over-ear headphones with active noise cancellation and 40h battery', category: 'audio', brand: 'Sony', price: 24990, rating: 4.7, inStock: true, tags: ['wireless', 'bluetooth', 'headphones'] },
  { name: 'Mechanical Gaming Keyboard', description: 'RGB backlit mechanical keyboard with hot-swappable switches', category: 'accessories', brand: 'Logitech', price: 8995, rating: 4.5, inStock: true, tags: ['keyboard', 'gaming', 'rgb'] },
  { name: '4K Ultra HD Monitor 27 inch', description: 'IPS monitor with HDR10, USB-C docking and height adjustment', category: 'monitors', brand: 'Dell', price: 38999, rating: 4.6, inStock: true, tags: ['monitor', '4k', 'usb-c'] },
  { name: 'Ergonomic Wireless Mouse', description: 'Vertical ergonomic mouse, silent clicks, multi-device pairing', category: 'accessories', brand: 'Logitech', price: 3495, rating: 4.4, inStock: false, tags: ['mouse', 'wireless', 'ergonomic'] },
  { name: 'Portable Bluetooth Speaker', description: 'Waterproof speaker with deep bass and 24h playtime', category: 'audio', brand: 'JBL', price: 7999, rating: 4.3, inStock: true, tags: ['speaker', 'bluetooth', 'waterproof'] },
];

async function seed() {
  await ensureIndex();
  const operations = products.flatMap((doc) => [
    { index: { _index: INDEX } },
    { createdAt: new Date().toISOString(), ...doc },
  ]);
  const result = await client.bulk({ operations, refresh: true });
  if (result.errors) throw new Error('Bulk indexing had errors');
  console.log(`Indexed ${products.length} products into "${INDEX}"`);
}

seed().catch((err) => { console.error(err); process.exit(1); });
