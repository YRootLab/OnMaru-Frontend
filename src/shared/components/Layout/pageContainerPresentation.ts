export interface PageContainerPresentation {
  isFullBleed: boolean;
  background: string;
  surface?: 'hanok';
}

export function getPageContainerPresentation(pathname: string): PageContainerPresentation {


  const isFullBleed =
    pathname === '/' ||
    pathname.startsWith('/hanok') ||
    pathname.startsWith('/seasons') ||
    pathname.startsWith('/sorimaru') ||
    pathname.startsWith('/map') ||
    pathname.startsWith('/mypage') ||
    pathname.startsWith('/stamps') ||
    pathname.startsWith('/discover') ||
    pathname.startsWith('/journey') ||
    pathname === '/planner' ||
    pathname.startsWith('/admin');

  return {
    isFullBleed,
    background: 'transparent',
    surface: pathname.startsWith('/hanok') ? 'hanok' : undefined,
  };
}
