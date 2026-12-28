"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LoadAdminPlannerStatus } from "../application/loadAdminPlannerStatus";
import type { AdminPlannerStatus } from "../domain/adminPlannerStatus";
import { isOnmaruApiError } from "@/lib/api/errors";

export type AdminPlannerStatusError = {
  kind: "auth-required" | "forbidden" | "failure";
};

interface Options {
  enabled: boolean;
  load: LoadAdminPlannerStatus;
}

const POLL_INTERVAL_MS = 10_000;

export function useAdminPlannerStatus({ enabled, load }: Options) {
  const [data, setData] = useState<AdminPlannerStatus | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<AdminPlannerStatusError | null>(null);
  const [lastSuccessAt, setLastSuccessAt] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const generationRef = useRef(0);
  const inFlightRef = useRef(false);
  const enabledRef = useRef(enabled);
  const dataRef = useRef<AdminPlannerStatus | null>(null);
  const authStoppedRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const runRef = useRef<() => void>(() => undefined);
  const run = useCallback(() => {
    if (
      !enabledRef.current ||
      authStoppedRef.current ||
      document.visibilityState === "hidden" ||
      inFlightRef.current
    )
      return;
    clearTimer();
    inFlightRef.current = true;
    const generation = ++generationRef.current;
    const controller = new AbortController();
    controllerRef.current = controller;
    setError(null);
    setLoading(dataRef.current === null);
    setRefreshing(dataRef.current !== null);

    void load(controller.signal)
      .then((status) => {
        if (generation !== generationRef.current || !enabledRef.current) return;
        dataRef.current = status;
        setData(status);
        setLastSuccessAt(new Date().toISOString());
        setError(null);
      })
      .catch((reason: unknown) => {
        if (generation !== generationRef.current || !enabledRef.current) return;
        const kind: AdminPlannerStatusError["kind"] =
          isOnmaruApiError(reason) && reason.status === 401
            ? "auth-required"
            : isOnmaruApiError(reason) && reason.status === 403
              ? "forbidden"
              : "failure";
        if (kind === "auth-required" || kind === "forbidden") {
          authStoppedRef.current = true;
          dataRef.current = null;
          setData(null);
        }
        setError({ kind });
      })
      .finally(() => {
        if (generation !== generationRef.current) return;
        inFlightRef.current = false;
        controllerRef.current = null;
        setLoading(false);
        setRefreshing(false);
        if (
          enabledRef.current &&
          !authStoppedRef.current &&
          document.visibilityState === "visible"
        ) {
          timerRef.current = setTimeout(
            () => runRef.current(),
            POLL_INTERVAL_MS,
          );
        }
      });
  }, [clearTimer, load]);
  runRef.current = run;

  useEffect(() => {
    enabledRef.current = enabled;
    if (!enabled) {
      authStoppedRef.current = false;
      clearTimer();
      generationRef.current += 1;
      controllerRef.current?.abort();
      controllerRef.current = null;
      inFlightRef.current = false;
      dataRef.current = null;
      setData(null);
      setError(null);
      setLastSuccessAt(null);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    authStoppedRef.current = false;
    runRef.current();
  }, [clearTimer, enabled]);

  useEffect(() => {
    const onVisibilityChange = () => {
      clearTimer();
      if (document.visibilityState === "hidden") {
        generationRef.current += 1;
        controllerRef.current?.abort();
        controllerRef.current = null;
        inFlightRef.current = false;
        setLoading(false);
        setRefreshing(false);
        return;
      }
      if (enabledRef.current && !authStoppedRef.current) runRef.current();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [clearTimer]);

  useEffect(
    () => () => {
      enabledRef.current = false;
      clearTimer();
      generationRef.current += 1;
      controllerRef.current?.abort();
      controllerRef.current = null;
      inFlightRef.current = false;
      dataRef.current = null;
    },
    [clearTimer],
  );

  return { data, loading, refreshing, error, lastSuccessAt, retry: run };
}
