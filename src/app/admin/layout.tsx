'use client';





import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAdminAuth } from '@/features/admin/hooks/useAdminAuth';
import { AdminSidebar } from '@/features/admin/components/AdminSidebar';
import { AdminHeader } from '@/features/admin/components/AdminHeader';
import { meok, palette } from '@/design-system/tokens';
import { HugeiconsIcon } from '@hugeicons/react'
import { ShieldAlertIcon, LockIcon } from '@hugeicons/core-free-icons'
import styles from './AdminLayout.module.css';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, isAdmin, isEditor, isLoading, logout } = useAdminAuth();

  const isLoginPage = pathname === '/admin/login';


  useEffect(() => {
    if (!isLoading && !user && !isLoginPage) {
      router.replace('/admin/login');
    }
  }, [isLoading, user, isLoginPage, router]);


  if (isLoginPage) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#FAFAFA',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>
    );
  }


  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#FAFAFA',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: meok[500],
          fontSize: '14px',
          fontWeight: 500,
        }}
      >
        <span>관리자 세션 확인 중...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#FAFAFA',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: meok[500],
          fontSize: '14px',
          fontWeight: 500,
        }}
      >
        <span>로그인 화면으로 이동 중...</span>
      </div>
    );
  }


  if (role === 'USER') {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#FAFAFA',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '32px',
            backgroundColor: palette.danpung[50],
            color: palette.danpung[500],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            marginBottom: '20px',
          }}
        >
          <HugeiconsIcon icon={ShieldAlertIcon} size={32} strokeWidth={1.8} />
        </div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: meok[900], marginBottom: '8px' }}>
          접근 권한이 없습니다
        </h2>
        <p style={{ fontSize: '14px', color: meok[500], maxWidth: '380px', lineHeight: 1.6, marginBottom: '24px' }}>
          이 페이지는 관리자(ADMIN) 또는 에디터(EDITOR) 권한을 가진 계정만 접근할 수 있습니다.
        </p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={logout}
            style={{
              height: '38px',
              padding: '0 16px',
              borderRadius: '8px',
              border: '1px solid rgba(78, 89, 104, 0.15)',
              backgroundColor: '#FFFFFF',
              color: meok[700],
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            다른 계정으로 로그인
          </button>
          <button
            type="button"
            onClick={() => router.push('/')}
            style={{
              height: '38px',
              padding: '0 18px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: palette.juhong[500],
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            서비스 메인으로
          </button>
        </div>
      </div>
    );
  }


  const isPlannerPage = pathname.startsWith('/admin/planner');
  const isAdminOnlyRoute = pathname.startsWith('/admin/users') || pathname.startsWith('/admin/data') || isPlannerPage;
  if (isEditor && !isAdmin && isAdminOnlyRoute) {
    return (
      <div className={isPlannerPage ? styles.planner : undefined} style={{ minHeight: '100vh', backgroundColor: '#FAFAFA' }}>
        <div className={styles.sidebar}><AdminSidebar /></div>
        <div className={styles.body} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <AdminHeader />
          <main style={{ padding: '60px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '28px',
                backgroundColor: meok[200],
                color: meok[500],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '28px',
                marginBottom: '16px',
              }}
            >
              <HugeiconsIcon icon={LockIcon} size={28} strokeWidth={1.8} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: meok[900], marginBottom: '6px' }}>
              최고 관리자(ADMIN) 전용 메뉴입니다
            </h3>
            <p style={{ fontSize: '13px', color: meok[500], marginBottom: '20px' }}>
              사용자, 데이터 파이프라인 및 여행 플래너 운영 상태는 최고 관리자만 접근할 수 있습니다.
            </p>
            <button
              type="button"
              onClick={() => router.push('/admin')}
              style={{
                height: '36px',
                padding: '0 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: palette.juhong[500],
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              대시보드로 돌아가기
            </button>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={isPlannerPage ? styles.planner : undefined} style={{ minHeight: '100vh', backgroundColor: '#FAFAFA' }}>
      <div className={styles.sidebar}><AdminSidebar /></div>
      <div
        className={styles.body}
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <AdminHeader />
        <main
          className={styles.content}
          style={{
            maxWidth: '1800px',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {children}
          {isPlannerPage && (
            <nav className={styles.mobileActions} aria-label="관리자 메뉴">
              <Link href="/admin">운영 대시보드</Link>
              <button type="button" onClick={logout}>로그아웃</button>
            </nav>
          )}
        </main>
      </div>
    </div>
  );
}
