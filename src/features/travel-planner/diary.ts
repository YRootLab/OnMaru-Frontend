import { diaryService } from './application/diary';
import { browserDiaries } from './infrastructure/diary';

export const diaries = diaryService(browserDiaries, () => new Date());
