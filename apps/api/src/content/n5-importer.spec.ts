import { loadN5Seed, importN5Seed } from './n5-importer.js';

describe('N5 importer', () => {
  it('validates the licensed seed with 75 unique source records', async () => {
    const seed = await loadN5Seed();
    expect(seed.items).toHaveLength(75);
    expect(new Set(seed.items.map((item) => item.sourceId)).size).toBe(75);
    expect(seed.source).toMatchObject({
      commit: 'b062d4e38c4bdd0950ae1d4ec55f04b176182e03',
      licence: 'CC BY-SA 4.0',
      jlptLabelBasis: 'waller-unofficial',
    });
  });

  it('upserts every seed record deterministically', async () => {
    const seed = await loadN5Seed();
    const upserted: string[] = [];

    await importN5Seed(seed, {
      upsert: async (item, source) => {
        expect(source.commit).toBe(seed.source.commit);
        upserted.push(item.sourceId);
      },
    });

    expect(upserted).toEqual(seed.items.map((item) => item.sourceId));
  });
});
