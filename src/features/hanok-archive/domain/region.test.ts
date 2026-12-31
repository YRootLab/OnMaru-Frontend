import { expect, it } from 'vitest';
import { resolveRegion } from './region';

it.each([
  ['충청북도 충주시 살미면 중원대로 2220', '충북'],
  ['경기도 광주시 남한산성면', '경기'],
  ['경기 가평군 상면 연하리', '경기'],
  ['서울특별시 중구 세종대로 99', '서울'],
  ['전남광주통합특별시 남구 양촌길 21', '광주'],
  ['전남광주통합특별시 장흥군 부산면', '전남'],
  ['전북 전주시', '전북'],
  ['99, Sejong-daero, Jung-gu, Seoul', '서울'],
  ['Gwangju-si, Gyeonggi-do', '경기'],
  ['198, Sejong-daero, Jongno-gu, Seoul (Sejongno)', '서울'],
  ['101-2, Baekseo-ro, Nam-gu, Gwangju-Jeonnam Unified City', '광주'],
  ['21 Yangchon-gil, Nam-gu, Jeonnam-Gwangju Integrated City', '광주'],
  ['135 Nogudang-gil, Haenam-gun, Jeonnam-Gwangju Integrated City', '전남'],
  ['忠清北道忠州市乷美面中原大路2220', '충북'],
  ['首尔特别市钟路区北村路', '서울'],
  ['충북', '충북'],
  ['', '기타'],
  [null, '기타'],
])('%s → %s', (address, region) => {
  expect(resolveRegion(address)).toBe(region);
});
