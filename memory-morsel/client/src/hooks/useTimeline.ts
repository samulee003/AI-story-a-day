import { useState, useCallback, useRef, useEffect } from "react";

export type TimelineGranularity = "day" | "week" | "month" | "year";

interface TimelineState {
  startDate: Date;
  endDate: Date;
  granularity: TimelineGranularity;
  offsetX: number;
  scale: number;
}

export function useTimeline(initialStartDate: Date, initialEndDate: Date) {
  const [state, setState] = useState<TimelineState>({
    startDate: initialStartDate,
    endDate: initialEndDate,
    granularity: "month",
    offsetX: 0,
    scale: 1,
  });

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);

  // 計算時間軸的像素寬度
  const getTimelineWidth = useCallback((containerWidth: number) => {
    const totalDays = Math.ceil(
      (state.endDate.getTime() - state.startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const pixelsPerDay = containerWidth / totalDays;

    let pixelsPerUnit: number;
    switch (state.granularity) {
      case "day":
        pixelsPerUnit = pixelsPerDay;
        break;
      case "week":
        pixelsPerUnit = pixelsPerDay * 7;
        break;
      case "month":
        pixelsPerUnit = pixelsPerDay * 30;
        break;
      case "year":
        pixelsPerUnit = pixelsPerDay * 365;
        break;
    }

    return pixelsPerUnit * state.scale;
  }, [state.startDate, state.endDate, state.granularity, state.scale]);

  // 處理拖曳開始
  const handleDragStart = useCallback((e: React.MouseEvent) => {
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    startOffsetRef.current = state.offsetX;
  }, [state.offsetX]);

  // 處理拖曳中
  const handleDragMove = useCallback((e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;

    const deltaX = e.clientX - startXRef.current;
    const newOffsetX = startOffsetRef.current + deltaX;

    setState((prev) => ({
      ...prev,
      offsetX: newOffsetX,
    }));
  }, []);

  // 處理拖曳結束
  const handleDragEnd = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  // 處理縮放
  const handleZoom = useCallback((direction: "in" | "out", factor: number = 1.2) => {
    setState((prev) => {
      const newScale = direction === "in" ? prev.scale * factor : prev.scale / factor;
      // 限制縮放範圍
      const clampedScale = Math.max(0.5, Math.min(newScale, 5));
      return {
        ...prev,
        scale: clampedScale,
      };
    });
  }, []);

  // 改變時間粒度
  const setGranularity = useCallback((granularity: TimelineGranularity) => {
    setState((prev) => ({
      ...prev,
      granularity,
      offsetX: 0, // 重置偏移
    }));
  }, []);

  // 重置時間軸
  const reset = useCallback(() => {
    setState({
      startDate: initialStartDate,
      endDate: initialEndDate,
      granularity: "month",
      offsetX: 0,
      scale: 1,
    });
  }, [initialStartDate, initialEndDate]);

  // 計算可見的時間範圍
  const getVisibleTimeRange = useCallback((containerWidth: number) => {
    const totalDays = Math.ceil(
      (state.endDate.getTime() - state.startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const pixelsPerDay = containerWidth / totalDays;
    const visibleDays = Math.ceil(containerWidth / (pixelsPerDay * state.scale));

    const offsetDays = Math.floor(-state.offsetX / (pixelsPerDay * state.scale));
    const visibleStart = new Date(state.startDate);
    visibleStart.setDate(visibleStart.getDate() + offsetDays);

    const visibleEnd = new Date(visibleStart);
    visibleEnd.setDate(visibleEnd.getDate() + visibleDays);

    return { start: visibleStart, end: visibleEnd };
  }, [state.startDate, state.endDate, state.offsetX, state.scale]);

  // 平移時間軸
  const pan = useCallback((deltaX: number) => {
    setState((prev) => ({
      ...prev,
      offsetX: prev.offsetX - deltaX,
    }));
  }, []);

  return {
    state,
    getTimelineWidth,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    handleZoom,
    setGranularity,
    reset,
    getVisibleTimeRange,
    pan,
  };
}
