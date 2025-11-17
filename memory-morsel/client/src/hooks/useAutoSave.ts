import { useEffect, useRef, useState } from "react";

export interface UseAutoSaveOptions<T> {
  data: T;
  enabled: boolean;
  interval?: number; // 自動保存間隔（毫秒），默認 3000
  onSave: (data: T) => Promise<void> | void;
  onError?: (error: Error) => void;
}

export interface AutoSaveState {
  isSaving: boolean;
  lastSaved: number | null;
  error: Error | null;
  hasUnsavedChanges: boolean;
}

/**
 * 自動保存 Hook
 * 當數據變化時自動觸發保存，並提供保存狀態管理
 */
export function useAutoSave<T>({
  data,
  enabled,
  interval = 3000,
  onSave,
  onError,
}: UseAutoSaveOptions<T>): AutoSaveState {
  const [state, setState] = useState<AutoSaveState>({
    isSaving: false,
    lastSaved: null as number | null,
    error: null,
    hasUnsavedChanges: false,
  });

  const lastDataRef = useRef<string>("");
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      return;
    }

    // 比較數據是否變化
    const currentData = JSON.stringify(data);
    const hasChanged = currentData !== lastDataRef.current;

    if (hasChanged) {
      setState((prev) => ({ ...prev, hasUnsavedChanges: true }));
      lastDataRef.current = currentData;

      // 清除之前的定時器
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }

      // 設置新的自動保存定時器
      saveTimerRef.current = setTimeout(async () => {
        try {
          setState((prev) => ({ ...prev, isSaving: true, error: null }));

          await onSave(data);

          const now = Date.now();
          setState({
            isSaving: false,
            lastSaved: now,
            error: null,
            hasUnsavedChanges: false,
          });
        } catch (error) {
          const saveError = error as Error;
          setState((prev) => ({
            ...prev,
            isSaving: false,
            error: saveError,
          }));

          if (onError) {
            onError(saveError);
          }
        }
      }, interval);
    }

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [data, enabled, interval, onSave, onError]);

  useEffect(() => {
    if (state.lastSaved && !lastSavedTimerRef.current) {
      // 清除超過 5 分鐘的 lastSaved 時間戳（避免顯示太久以前的保存時間）
      lastSavedTimerRef.current = setTimeout(() => {
        setState((prev) => ({ ...prev, lastSaved: null }));
        lastSavedTimerRef.current = null;
      }, 5 * 60 * 1000);
    }

    return () => {
      if (lastSavedTimerRef.current) {
        clearTimeout(lastSavedTimerRef.current);
        lastSavedTimerRef.current = null;
      }
    };
  }, [state.lastSaved]);

  return state;
}
