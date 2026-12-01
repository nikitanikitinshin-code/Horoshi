import { categories, cards } from './src/data/collections/lordik-base.src.mjs';
import { writeFileSync } from 'node:fs';
const prefix = { family: 'fam', feelings: 'fee', dreams: 'dre', confidence: 'con', fun: 'fun', bedtime: 'bed' };
const out = {
  schema: 1,
  id: 'lordik-base',
  title: 'Лордик. Давай поговорим',
  version: '1.0.0',
  categories,
  cards: categories.flatMap((c) =>
    cards[c.id].map(([q, deeper], i) => ({
      id: `${prefix[c.id]}-${String(i + 1).padStart(2, '0')}`,
      category: c.id,
      q,
      deeper,
    })),
  ),
};
writeFileSync('./src/data/collections/lordik-base.json', JSON.stringify(out, null, 2) + '\n');
const counts = Object.fromEntries(categories.map((c) => [c.id, cards[c.id].length]));
console.log(counts, out.cards.length);
