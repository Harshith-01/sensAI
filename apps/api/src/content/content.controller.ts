import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { type VocabularyListResponse, vocabularyQuerySchema } from '@sensai/contracts';

import { SessionAuthGuard } from '../auth/session.guard.js';
import { parseBody } from '../common/parse-body.js';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { ContentService } from './content.service.js';

@Controller('learning')
@UseGuards(SessionAuthGuard)
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Get('vocabulary')
  listVocabulary(@Query() query: unknown): Promise<VocabularyListResponse> {
    return this.contentService.listVocabulary(parseBody(vocabularyQuerySchema, query));
  }
}
