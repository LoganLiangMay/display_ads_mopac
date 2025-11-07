const assets = require('./src/data/assets.json');

console.log('Total assets:', assets.length);

const textIdMap = new Map();
assets.forEach(a => {
  if (!textIdMap.has(a.assetTextId)) {
    textIdMap.set(a.assetTextId, { text: a.assetText, adIds: new Set() });
  }
  textIdMap.get(a.assetTextId).adIds.add(a.adId);
});

console.log('\n1 Headline : Many Ads Verification:\n');
const examples = Array.from(textIdMap.entries()).slice(0, 10);
examples.forEach(([id, data]) => {
  console.log(`Headline ID ${id}: "${data.text}"`);
  console.log(`  Appears in ${data.adIds.size} different ads`);
  console.log(`  Ad IDs: [${Array.from(data.adIds).slice(0, 5).join(', ')}${data.adIds.size > 5 ? '...' : ''}]\n`);
});

const distribution = {};
textIdMap.forEach(data => {
  const count = data.adIds.size;
  distribution[count] = (distribution[count] || 0) + 1;
});

console.log('\nDistribution:');
Object.entries(distribution).forEach(([ads, count]) =>
  console.log(`  Headlines in ${ads} ad(s): ${count}`)
);
