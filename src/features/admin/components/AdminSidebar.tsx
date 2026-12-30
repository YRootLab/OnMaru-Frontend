'use client';





import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { palette, meok } from '@/design-system/tokens';
import { useAdminAuth } from '@/features/admin/hooks/useAdminAuth';
import styles from './AdminSidebar.module.css';
import { useAdminNavigationCounts } from '@/features/admin/hooks/useAdminNavigationCounts';
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, ArrowLeftRightIcon, DashboardCircleIcon, Database01Icon, FlameIcon, Logout01Icon, MagicWand01Icon, UsersIcon } from '@hugeicons/core-free-icons'

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: {
    count: number;
    urgent?: boolean;
    label?: string;
  };
  adminOnly?: boolean;
}

export const AdminSidebar: React.FC = () => {
  const pathname = usePathname();
  const { user, role, isAdmin, logout } = useAdminAuth();
  const { newReviews, pendingReports } = useAdminNavigationCounts();

  const navItems: NavItem[] = [
    {
      label: '개발자 도구',
      href: '/dalbit-7c42ab19',
      icon: <HugeiconsIcon icon={DashboardCircleIcon} size={18} strokeWidth={1.75} />,
    },
    {
      label: '대시보드',
      href: '/dalbit-7c42ab19/manage',
      icon: <HugeiconsIcon icon={DashboardCircleIcon} size={18} strokeWidth={1.75} />,
    },
    {
      label: '온기 관리',
      href: '/dalbit-7c42ab19/manage/reviews',
      icon: <HugeiconsIcon icon={FlameIcon} size={18} strokeWidth={1.75} />,
      badge: { count: newReviews, label: '신규' },
    },
    {
      label: '신고 처리',
      href: '/dalbit-7c42ab19/manage/reports',
      icon: <HugeiconsIcon icon={AlertCircleIcon} size={18} strokeWidth={1.75} />,
      badge: { count: pendingReports, urgent: true, label: '대기' },
    },
    {
      label: '큐레이션',
      href: '/dalbit-7c42ab19/manage/curation',
      icon: <HugeiconsIcon icon={MagicWand01Icon} size={18} strokeWidth={1.75} />,
    },
    {
      label: '사용자',
      href: '/dalbit-7c42ab19/manage/users',
      icon: <HugeiconsIcon icon={UsersIcon} size={18} strokeWidth={1.75} />,
      adminOnly: true,
    },
    {
      label: '데이터',
      href: '/dalbit-7c42ab19/manage/data',
      icon: <HugeiconsIcon icon={Database01Icon} size={18} strokeWidth={1.75} />,
      adminOnly: true,
    },
  ];

  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <aside
      className={styles.sidebar}
      style={{
        left: 0,
        top: 0,
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid rgba(78, 89, 104, 0.10)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000,
        boxSizing: 'border-box',
      }}
    >
      {}
      <div
        style={{
          padding: '24px 20px 20px',
          borderBottom: '1px solid rgba(78, 89, 104, 0.08)',
        }}
      >
        <Link
          href="/dalbit-7c42ab19/manage"
          style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
        >
          <div
            style={{
              fontSize: '17px',
              fontWeight: 700,
              color: meok[900],
              letterSpacing: '-0.02em',
            }}
          >
            온마루
          </div>
          <div
            style={{
              fontSize: '11px',
              letterSpacing: '0.1em',
              fontWeight: 600,
              color: palette.juhong[500],
              marginTop: '2px',
            }}
          >
            관리자
          </div>
        </Link>
      </div>

      {}
      <nav
        style={{
          flex: 1,
          padding: '16px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          overflowY: 'auto',
        }}
      >
        {visibleItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/dalbit-7c42ab19/manage' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                height: '42px',
                padding: '0 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '14px',
                color: isActive ? palette.juhong[700] : meok[700],
                fontWeight: isActive ? 600 : 400,
                backgroundColor: isActive
                  ? palette.juhong[50]
                  : 'transparent',
                textDecoration: 'none',
                position: 'relative',
                transition: 'background-color 0.12s ease, color 0.12s ease',
              }}
            >
              {}
              {isActive && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: '3px',
                    backgroundColor: palette.juhong[500],
                  }}
                />
              )}

              {}
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: isActive ? palette.juhong[500] : meok[500],
                }}
              >
                {item.icon}
              </span>

              {}
              <span style={{ flex: 1 }}>{item.label}</span>

              {}
              {item.badge && item.badge.count > 0 && (
                <span
                  style={{
                    minWidth: '20px',
                    height: '18px',
                    padding: '0 6px',
                    borderRadius: '9999px',
                    fontSize: '11px',
                    fontWeight: 600,
                    backgroundColor: item.badge.urgent
                      ? palette.danpung[500]
                      : meok[200],
                    color: item.badge.urgent ? '#FFFFFF' : meok[700],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {item.badge.label ? `${item.badge.label} ${item.badge.count}` : item.badge.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {}
      <div
        style={{
          padding: '16px 20px',
          borderTop: '1px solid rgba(78, 89, 104, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: meok[900],
              }}
            >
              {user?.nickname ?? '관리자'}
            </span>
            <span
              style={{
                fontSize: '11px',
                color: meok[500],
                marginTop: '1px',
              }}
            >
              {role}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            title="로그아웃"
            style={{
              background: 'none',
              border: 'none',
              color: meok[500],
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <HugeiconsIcon icon={Logout01Icon} size={18} strokeWidth={1.75} />
          </button>
        </div>

        {}
        <div
          style={{
            padding: '8px 10px',
            borderRadius: '8px',
            backgroundColor: meok[100],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: meok[700],
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <HugeiconsIcon icon={ArrowLeftRightIcon} size={13} color={meok[500]} strokeWidth={1.75} />
            <span>Role:</span>
          </span>
          <select
            value={role}
            onChange={() => {}}
            style={{
              border: 'none',
              backgroundColor: 'transparent',
              fontSize: '11px',
              fontWeight: 600,
              color: palette.juhong[700],
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="ADMIN">ADMIN</option>
            <option value="EDITOR">EDITOR</option>
            <option value="USER">USER</option>
          </select>
        </div>
      </div>
    </aside>
  );
};
