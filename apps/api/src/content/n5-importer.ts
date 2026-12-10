import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import process from 'node:process';
import { loadEnvFile } from 'node:process';
import mongoose, { Schema } from 'mongoose';
import { z } from 'zod';

const sourceFilePath = fileURLToPath(
  new URL('../../data/n5-vocabulary.seed.json', import.meta.url),
);

const seedItemSchema = z.object({
  sourceId: z.string().min(1),
  kana: z.string().min(1),
  kanji: z.string().min(1).nullable(),
  meaning: z.string().min(1),
  level: z.literal('N5'),
});

const seedFileSchema = z.object({
  source: z.object({
    name: z.string().min(1),
    url: z.url(),
    commit: z.string().min(1),
    licence: z.literal('CC BY-SA 4.0'),
    jlptLabelBasis: z.literal('waller-unofficial'),
    selectedItems: z.literal(75),
    selection: z.literal('evenly-spaced-unique-jmdict-sequence'),
    retrievedAt: z.iso.date(),
  }),
  items: z.array(seedItemSchema).length(75),
});

export type N5SeedFile = z.infer<typeof seedFileSchema>;
export type N5SeedItem = z.infer<typeof seedItemSchema>;

export interface N5ImportWriter {
  upsert(item: N5SeedItem, source: N5SeedFile['source']): Promise<void>;
}

export async function loadN5Seed(): Promise<N5SeedFile> {
  const contents = (await readFile(sourceFilePath, 'utf8')).replace(/^\uFEFF/, '');
  return seedFileSchema.parse(JSON.parse(contents));
}

export async function importN5Seed(
  seed: N5SeedFile,
  writer: N5ImportWriter,
): Promise<{ imported: number; dryRun: boolean }> {
  const uniqueIds = new Set(seed.items.map((item) => item.sourceId));
  if (uniqueIds.size !== seed.items.length) {
    throw new Error('The N5 seed contains duplicate source IDs.');
  }

  for (const item of seed.items) {
    await writer.upsert(item, seed.source);
  }

  return { imported: seed.items.length, dryRun: false };
}

export async function validateN5Seed(): Promise<{ imported: number; dryRun: boolean }> {
  const seed = await loadN5Seed();
  return importN5Seed(seed, { upsert: async () => undefined }).then((result) => ({
    ...result,
    dryRun: true,
  }));
}

async function run(): Promise<void> {
  const envPath = fileURLToPath(new URL('../../.env', import.meta.url));
  try {
    loadEnvFile(envPath);
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) {
      throw error;
    }
  }

  const dryRun = process.argv.includes('--dry-run');
  if (dryRun) {
    const result = await validateN5Seed();
    process.stdout.write(`Validated ${result.imported} N5 vocabulary items (dry run).\n`);
    return;
  }

  const uri = process.env.MONGODB_URI;
  const database = process.env.MONGODB_DATABASE;
  if (!uri || !database) {
    throw new Error('MONGODB_URI and MONGODB_DATABASE are required for N5 import.');
  }

  const connection = await mongoose
    .createConnection(uri, { dbName: database })
    .asPromise()
    .catch((error: unknown) => {
      throw new Error('Unable to connect to MongoDB for N5 import.', { cause: error });
    });

  try {
    const model = connection.model(
      'VocabularyItem',
      new Schema(
        {
          sourceId: { type: String, required: true, unique: true, index: true },
          level: { type: String, enum: ['N5'], required: true, index: true },
          kana: { type: String, required: true },
          kanji: { type: String, default: null },
          meaning: { type: String, required: true },
          source: {
            name: { type: String, required: true },
            url: { type: String, required: true },
            commit: { type: String, required: true },
            licence: { type: String, required: true },
            jlptLabelBasis: { type: String, required: true },
            retrievedAt: { type: String, required: true },
          },
        },
        { timestamps: true, versionKey: false },
      ),
    );

    await model.init();
    const result = await importN5Seed(await loadN5Seed(), {
      upsert: async (item, source) => {
        await model.updateOne(
          { sourceId: item.sourceId },
          { $set: { ...item, source } },
          { upsert: true, runValidators: true },
        );
      },
    });
    process.stdout.write(`Imported or updated ${result.imported} N5 vocabulary items.\n`);
  } finally {
    await connection.close();
  }
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  run().catch((error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}
