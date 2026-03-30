"use server";

import { draftCoverLetterStructured, matchResumeStructured, parseJdStructured, rewriteBulletsStructured } from "@/lib/ai/service";
import type {
  AiResult,
  BulletRewriteInput,
  BulletRewriteOutput,
  CoverLetterInput,
  CoverLetterOutput,
  JdParseInput,
  JdParseOutput,
  ResumeMatchInput,
  ResumeMatchOutput,
} from "@/lib/ai/types";

export async function actionParseJd(input: JdParseInput): Promise<AiResult<JdParseOutput>> {
  return parseJdStructured(input);
}

export async function actionMatchResume(input: ResumeMatchInput): Promise<AiResult<ResumeMatchOutput>> {
  return matchResumeStructured(input);
}

export async function actionRewriteBullets(input: BulletRewriteInput): Promise<AiResult<BulletRewriteOutput>> {
  return rewriteBulletsStructured(input);
}

export async function actionCoverLetter(input: CoverLetterInput): Promise<AiResult<CoverLetterOutput>> {
  return draftCoverLetterStructured(input);
}
