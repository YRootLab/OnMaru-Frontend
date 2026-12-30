import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { ChatProps } from "./chatTypes";

type DraftOptions = Pick<ChatProps, "pendingQuery" | "error" | "credits" | "onSend"> & {
  waiting: boolean;
  needsLogin: boolean;
  loginUrl: (path: string) => string;
};

export function useChatDraft({
  pendingQuery, error, credits, onSend, waiting, needsLogin, loginUrl,
}: DraftOptions) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const sendingRef = useRef(false);
  const lastQuestion = useRef("");
  useEffect(() => {
    if (pendingQuery) lastQuestion.current = pendingQuery;
    else if (error && lastQuestion.current) {
      const question = lastQuestion.current;
      setDraft(current => current || question);
      lastQuestion.current = "";
    } else lastQuestion.current = "";
  }, [pendingQuery, error]);
  useEffect(() => {
    try {
      const key = "journey:login:" + window.location.pathname;
      const saved = sessionStorage.getItem(key) ?? sessionStorage.getItem("journey:home-draft");
      sessionStorage.removeItem("journey:home-draft");
      sessionStorage.removeItem(key);
      if (saved) {
        const { text, expires } = JSON.parse(saved);
        if (typeof text === "string" && expires > Date.now()) setDraft(text);
      }
    } catch { /* Private browsing may block storage. */ }
  }, []);

  const handleChipClick = useCallback((keyword: string) => {
    setDraft(keyword);
    inputRef.current?.focus();
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (needsLogin) {
      const path = window.location.pathname;
      try {
        sessionStorage.setItem("journey:login:" + path,
          JSON.stringify({ text: draft, expires: Date.now() + 600000 }));
      } catch { /* Login still works without storage. */ }
      window.location.assign(loginUrl(path));
      return;
    }
    return sendQuestion(draft.trim());
  };

  const sendQuestion = async (query: string, retry = false) => {
    if (
      !query ||
      waiting ||
      sendingRef.current ||
      credits?.remainingDailyCredits === 0 ||
      credits?.remainingMonthlyCredits === 0
    )
      return;
    sendingRef.current = true;
    if (!retry) setDraft("");
    try {
      if ((await onSend(query)) === false) setDraft(current => current || query);
    } finally {
      sendingRef.current = false;
    }
  };

  return { draft, setDraft, inputRef, handleChipClick, submit, sendQuestion };
}
