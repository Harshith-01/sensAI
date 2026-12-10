import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { VocabularyListResponse, VocabularyQuery } from '@sensai/contracts';

import { VOCABULARY_MODEL, type VocabularyModel } from './content.schemas.js';

const attribution: VocabularyListResponse['attribution'] = {
  name: 'Waller JLPT list via stephenmk/yomitan-jlpt-vocab',
  url: 'https://github.com/stephenmk/yomitan-jlpt-vocab',
  licence: 'CC BY-SA 4.0',
  labelBasis: 'waller-unofficial',
};

@Injectable()
export class ContentService {
  constructor(@InjectModel(VOCABULARY_MODEL) private readonly vocabularyModel: VocabularyModel) {}

  async listVocabulary(query: VocabularyQuery): Promise<VocabularyListResponse> {
    const [items, total] = await Promise.all([
      this.vocabularyModel
        .find({ level: query.level })
        .sort({ sourceId: 1 })
        .limit(query.limit)
        .lean(),
      this.vocabularyModel.countDocuments({ level: query.level }),
    ]);

    return {
      items: items.map((item) => ({
        id: `n5-${item.sourceId}`,
        sourceId: item.sourceId,
        level: item.level,
        kana: item.kana,
        kanji: item.kanji,
        meaning: item.meaning,
      })),
      total,
      attribution,
    };
  }
}
