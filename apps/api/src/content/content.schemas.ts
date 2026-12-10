import type { Model, Types } from 'mongoose';
import { Schema } from 'mongoose';

export const VOCABULARY_MODEL = 'VocabularyItem';

export interface VocabularyItemDocument {
  _id: Types.ObjectId;
  sourceId: string;
  level: 'N5';
  kana: string;
  kanji: string | null;
  meaning: string;
  source: {
    name: string;
    url: string;
    commit: string;
    licence: string;
    jlptLabelBasis: string;
    retrievedAt: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export type VocabularyModel = Model<VocabularyItemDocument>;

export const VocabularySchema = new Schema<VocabularyItemDocument>(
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
);
