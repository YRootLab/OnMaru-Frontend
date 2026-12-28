'use client';

import styled from '@emotion/styled';
import { useEffect, useRef } from 'react';

const Dialog = styled.dialog`
  width: min(calc(100% - 40px), 420px); box-sizing: border-box;
  max-height: calc(100dvh - 40px); margin: auto;
  padding: 28px; border: none; border-radius: 20px; background: #fff;
  color: #18262e; box-shadow: 0 24px 70px rgba(0,0,0,.2);

  &::backdrop { background: rgba(24, 38, 46, 0.56); }
`;
const Title = styled.h2`margin: 0 0 10px; font-size: 24px;`;
const Copy = styled.p`margin: 0 0 24px; color: #50616a; line-height: 1.6;`;
const Actions = styled.div`display: grid; gap: 10px;`;
const Login = styled.button`
  min-height: 46px; border: 0; border-radius: 12px; background: #008747; color: #fff;
  font: inherit; font-weight: 700; cursor: pointer;
`;
const Dismiss = styled.button`
  min-height: 42px; border: 1px solid #d9d9d7; border-radius: 12px; background: #f8f8f7;
  color: #18262e; font: inherit; cursor: pointer;
`;

export function StampGuestLoginDialog({ onLogin, onDismiss }: {
  onLogin: () => void;
  onDismiss: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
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
      <Title id="stamp-login-title">로그인하고 나의 수결첩을 이어가세요</Title>
      <Copy>획득 현황과 방문 기록은 계정에 안전하게 보관돼요. 지금은 닫고 인장 12종과 획득 조건을 먼저 둘러볼 수도 있어요.</Copy>
      <Actions>
        <Login type="button" onClick={onLogin}>카카오로 로그인</Login>
        <Dismiss type="button" onClick={dismiss}>나중에 로그인하고 둘러보기</Dismiss>
      </Actions>
    </Dialog>
  );
}
