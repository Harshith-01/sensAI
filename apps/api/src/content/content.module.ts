import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule } from '../auth/auth.module.js';
import { ContentController } from './content.controller.js';
import { VOCABULARY_MODEL, VocabularySchema } from './content.schemas.js';
import { ContentService } from './content.service.js';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([{ name: VOCABULARY_MODEL, schema: VocabularySchema }]),
  ],
  controllers: [ContentController],
  providers: [ContentService],
})
export class ContentModule {}
