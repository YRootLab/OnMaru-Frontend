import {createTranslator} from 'next-intl';
import {expect, test} from 'vitest';
import ko from '../../messages/ko.json';
import en from '../../messages/en.json';
import ja from '../../messages/ja.json';
import zh from '../../messages/zh.json';
import { STAMP_CODES } from '../features/stamp/presentation/stampArtwork';

for (const [locale,messages] of Object.entries({ko,en,ja,zh})) {
  test('visit labels, variable counts and stamp order in '+locale, () => {
    expect(Object.keys(messages.visit)).toEqual(Object.keys(ko.visit));
    const t=createTranslator({locale,messages,namespace:'visit',onError:error=>{throw error;}});
    expect(t('stamps',{n:13})).toContain('13');
    expect(t('regions',{n:6})).toContain('6');
    expect(t('cities').split('~')).toHaveLength(STAMP_CODES.length);
    expect(t('terms').split('~')).toHaveLength(8);
    if(locale!=='ko') {
      expect(t('pause').split('~')).toHaveLength(4);
      expect(Object.values(messages.visit).join('')).not.toMatch(/[가-힣]/);
    }
    if(locale==='en') expect(t('stamps',{n:1})).toBe('1 stamp');
  });
}
