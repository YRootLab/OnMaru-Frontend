import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { CHARACTER_IDS, resolveCharacterPath } from './assets';

it('캐릭터 그림은 모두 있고 한 장에 50KB를 넘지 않는다', () => {
  for (const id of [undefined, ...CHARACTER_IDS]) {
    const file = join(process.cwd(), 'public', resolveCharacterPath(id));
    expect(existsSync(file), file).toBe(true);
    expect(statSync(file).size, file).toBeLessThan(50_000);
  }
});
