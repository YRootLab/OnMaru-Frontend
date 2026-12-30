import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Inspect the browser artifacts, including lazy chunks, after Next has optimized them.
const root = '.next/static/chunks';
const files = (await readdir(root, { recursive: true })).filter(path => path.endsWith('.js'));
if (!files.length) throw new Error('검사할 운영 JS 번들이 없습니다.');
const markers = ['개발용 빠른 로그인', 'dev-quicklogin', 'mock_guest', 'mock_admin_jwt_', 'admin_usr_001'];
for (const path of files) {
  const source = await readFile(join(root, path), 'utf8');
  if (markers.some(marker => source.includes(marker))) {
    throw new Error('운영 번들에 개발용 인증 코드가 남아 있습니다. ' + path);
  }
}
console.log('운영 인증 번들 검사 통과 (' + files.length + '개 파일)');
