'use client';

import styled from '@emotion/styled';
import Image from 'next/image';
import { lightTheme } from '@/design-system/tokens';
import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';

const Dialog = styled.dialog`
  width: min(calc(100% - 40px), 420px); box-sizing: border-box;
  max-height: calc(100dvh - 40px); margin: auto;
  padding: 12px 20px; min-height:412px; text-align:center; border: none; border-radius: 20px; background: var(--color-bg-card);
  color: var(--color-text-primary); box-shadow: ${lightTheme.shadow.xl};
  img { display: block; margin: 0 auto 14px; }

  &::backdrop { background: rgba(24, 38, 46, 0.56); }
`;
const Title = styled.h2`margin: 0 0 16px; font-weight:700; font-size: 21px;`;
const Copy = styled.p`margin: 0 0 24px; color: var(--color-text-secondary); line-height: 1.6;`;
const Actions = styled.div`display: grid; gap: 10px;`;
const Login = styled.button`
  min-height: 52px; border: 0; border-radius: 12px; background: var(--color-action-primary-fill); color: #ffffff;
  font: inherit; font-weight: 700; cursor: pointer;
`;
const Dismiss = styled.button`
  min-height: 42px; border: 0; border-radius: 12px; background: var(--color-bg-card);
  color: var(--color-text-primary); font: inherit; cursor: pointer;
`;

export function StampGuestLoginDialog({ onLogin, onDismiss }: {
  onLogin: () => void;
  onDismiss: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const t = useTranslations('visit');
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const dismiss = () => {
    dialogRef.current?.close();
    onDismiss();
  };

  return (
    <Dialog ref={dialogRef} aria-labelledby="stamp-login-title" onCancel={(event) => {
      event.preventDefault();
      dismiss();
    }}>
      <Image src="/images/stamps/guest-oni.png" width={120} height={120} alt="" />
      <Title id="stamp-login-title">{t('guestTitle')}</Title>
      <Copy>{t('guestCopyLine1')}<br />{t('guestCopyLine2')}</Copy>
      <Actions>
        <Login type="button" onClick={onLogin}>{t('guestLogin')}</Login>
        <Dismiss type="button" onClick={dismiss}>{t('guestLater')}</Dismiss>
      </Actions>
    </Dialog>
  );
}
