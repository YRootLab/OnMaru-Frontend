import type { Metadata } from 'next';
import NotFoundView from './_components/NotFoundView';

export const metadata: Metadata = {
  title: '페이지를 찾을 수 없어요 — 온마루',
  description: '요청하신 페이지가 존재하지 않거나 이동되었습니다.',
  robots: { index: false },
};

export default function NotFound() {
  return <NotFoundView />;
}
