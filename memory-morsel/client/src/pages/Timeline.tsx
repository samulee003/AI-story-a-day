import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight, X, BookOpen } from "lucide-react";
import { useTimeline, type TimelineGranularity } from "@/hooks/useTimeline";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { type CardContent, CardHeader, CardDescription } from "@/components/ui/card";
import { type CardTitle } from "@/components/ui/card";

interface StoryWithDate {
  id: number;
  title: string;
  content: string;
  createdAt: Date | string;
  mood?: string | null;
  isRecommended?: boolean;
  description?: string | null;
  aiScore?: number | null;
}

// 動畫變體定義
const storyDotVariants: Variants = {
  hidden: { opacity: 0, scale: 0, y: 20 },
  visible: (index: number) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      delay: index * 0.05,
      duration: 0.3,
      type: "spring",
      stiffness: 300,
      damping: 20,
    },
  }),
  hover: {
    scale: 1.5,
    y: -5,
    transition: {
      duration: 0.2,
      type: "spring",
      stiffness: 400,
    },
  },
  selected: {
    scale: 1.8,
    y: -10,
    boxShadow: "0 10px 30px rgba(59, 130, 246, 0.4)",
    transition: {
      duration: 0.2,
      type: "spring",
      stiffness: 500,
    },
  },
};

const timelineVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

export default function Timeline() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [selectedStory, setSelectedStory] = useState<StoryWithDate | null>(null);
  const [hoveredStory, setHoveredStory] = useState<number | null>(null);

  // Fetch stories
  const { data: stories, isLoading } = trpc.story.list.useQuery(
    { limit: 100, offset: 0 },
    { enabled: isAuthenticated && !authLoading }
  );

  // Initialize timeline
  const getDateRange = () => {
    if (!stories || stories.length === 0) {
      const today = new Date();
      const oneYearAgo = new Date(today);
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      return { start: oneYearAgo, end: today };
    }

    const dates = stories.map((s) => new Date(s.createdAt));
    const start = new Date(Math.min(...dates.map((d) => d.getTime())));
    const end = new Date(Math.max(...dates.map((d) => d.getTime())));
    return { start, end };
  };

  const dateRange = getDateRange();
  const timeline = useTimeline(dateRange.start, dateRange.end);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Update container width
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Get visible stories
  const visibleRange = timeline.getVisibleTimeRange(containerWidth);
  const visibleStories = stories?.filter((story) => {
    const storyDate = new Date(story.createdAt);
    return storyDate >= visibleRange.start && storyDate <= visibleRange.end;
  }) || [];

  // Calculate story positions
  const getStoryPosition = (story: StoryWithDate) => {
    const storyDate = new Date(story.createdAt);
    const totalMs = timeline.state.endDate.getTime() - timeline.state.startDate.getTime();
    const storyMs = storyDate.getTime() - timeline.state.startDate.getTime();
    const percentage = (storyMs / totalMs) * 100;
    return percentage;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      {/* Header */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-border sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">故事時間軸</h1>
              <p className="text-foreground/60 mt-1">拖曳和縮放查看不同時間段的故事</p>
            </div>
            <Button
              onClick={() => navigate("/dashboard")}
              variant="outline"
              className="border-border hover:bg-secondary"
            >
              返回儀表板
            </Button>
          </div>

          {/* Controls */}
          <div className="flex gap-2 flex-wrap items-center">
            {/* Granularity Controls */}
            <div className="flex gap-1 bg-secondary rounded-lg p-1">
              {(["day", "week", "month", "year"] as TimelineGranularity[]).map((g) => (
                <Button
                  key={g}
                  size="sm"
                  onClick={() => timeline.setGranularity(g)}
                  className={
                    timeline.state.granularity === g
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent text-foreground hover:bg-white/50"
                  }
                >
                  {g === "day" && "日"}
                  {g === "week" && "週"}
                  {g === "month" && "月"}
                  {g === "year" && "年"}
                </Button>
              ))}
            </div>

            {/* Zoom Controls */}
            <div className="flex gap-1 bg-secondary rounded-lg p-1">
              <Button
                size="sm"
                onClick={() => timeline.handleZoom("out")}
                className="bg-transparent text-foreground hover:bg-white/50"
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="px-2 py-1 text-sm text-foreground/70">
                {Math.round(timeline.state.scale * 100)}%
              </span>
              <Button
                size="sm"
                onClick={() => timeline.handleZoom("in")}
                className="bg-transparent text-foreground hover:bg-white/50"
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
            </div>

            {/* Reset Button */}
            <Button
              size="sm"
              onClick={() => timeline.reset()}
              className="bg-accent text-primary hover:shadow-md"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              重置
            </Button>

            {/* Navigation */}
            <div className="flex gap-1 bg-secondary rounded-lg p-1">
              <Button
                size="sm"
                onClick={() => timeline.pan(-50)}
                className="bg-transparent text-foreground hover:bg-white/50"
                aria-label="向左移動"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                onClick={() => timeline.pan(50)}
                className="bg-transparent text-foreground hover:bg-white/50"
                aria-label="向右移動"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Container */}
      <div className="container mx-auto px-4 py-8">
        <Card className="bg-white/80 backdrop-blur-sm border-border overflow-hidden">
          {/* Timeline Track */}
          <div
            ref={containerRef}
            className="relative h-96 bg-gradient-to-b from-white/50 to-secondary/20 overflow-x-auto overflow-y-hidden cursor-grab active:cursor-grabbing"
            onMouseDown={timeline.handleDragStart}
            onMouseMove={timeline.handleDragMove}
            onMouseUp={timeline.handleDragEnd}
            onMouseLeave={timeline.handleDragEnd}
          >
            {/* Timeline Axis */}
            <div className="absolute top-12 left-0 right-0 h-1 bg-border/30" />

            {/* Time Labels */}
            <div className="absolute top-2 left-0 right-0 flex justify-between px-4 text-xs text-foreground/50">
              <span>{timeline.state.startDate.toLocaleDateString("zh-TW")}</span>
              <span>{timeline.state.endDate.toLocaleDateString("zh-TW")}</span>
            </div>

            {/* Stories */}
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="rounded-full h-8 w-8 border-b-2 border-primary"
                  style={{ borderTopColor: "transparent", borderLeftColor: "transparent", borderRightColor: "transparent" }}
                />
              </div>
            ) : stories && stories.length > 0 ? (
              <motion.div
                className="relative h-full"
                style={{
                  transform: `translateX(${timeline.state.offsetX}px)`,
                  transition: "transform 0.1s ease-out",
                }}
              >
                <AnimatePresence>
                  {stories.map((story, idx) => {
                    const position = getStoryPosition(story);
                    const yOffset = (idx % 3) * 100 + 50;

                    const isSelected = selectedStory?.id === story.id;
                    const isHovered = hoveredStory === story.id;

                    return (
                      <motion.div
                        key={story.id}
                        className="absolute"
                        style={{
                          left: `${position}%`,
                          top: `${yOffset}px`,
                          transform: "translateX(-50%)",
                        }}
                        variants={storyDotVariants}
                        initial="hidden"
                        animate="visible"
                        custom={idx}
                        whileHover="hover"
                        animate={isSelected ? "selected" : isHovered ? "hover" : "visible"}
                        onHoverStart={() => setHoveredStory(story.id)}
                        onHoverEnd={() => setHoveredStory(null)}
                        onClick={() => {
                          setSelectedStory(story);
                        }}
                      >
                        {/* Timeline Dot */}
                        <div className="flex flex-col items-center cursor-pointer">
                          <motion.div
                            className={`w-4 h-4 rounded-full border-2 border-white shadow-md ${
                              isSelected ? "bg-accent" : story.isRecommended ? "bg-yellow-400" : "bg-primary"
                            }`}
                            whileTap={{ scale: 0.9 }}
                            layoutId={`dot-${story.id}`}
                          />

                          {/* Story Mini Card (Compact Tooltip) */}
                          <AnimatePresence>
                            {(isSelected || isHovered) && (
                              <motion.div
                                className="absolute bottom-full mb-2 z-50"
                                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                              >
                                <Card className="bg-white/95 backdrop-blur-sm border-border shadow-xl p-3 w-56 cursor-pointer hover:shadow-2xl transition-shadow">
                                  <h3 className="font-semibold text-foreground text-sm line-clamp-2">
                                    {story.title}
                                  </h3>
                                  <p className="text-foreground/60 text-xs mt-1">
                                    {new Date(story.createdAt).toLocaleDateString("zh-TW", {
                                      year: "numeric",
                                      month: "long",
                                      day: "numeric",
                                    })}
                                  </p>
                                  <p className="text-foreground/70 text-xs mt-2 line-clamp-3">
                                    {story.content}
                                  </p>
                                  {story.mood && (
                                    <span className="inline-block mt-2 px-2 py-1 bg-accent text-primary text-xs rounded-full font-medium">
                                      {story.mood}
                                    </span>
                                  )}
                                  {story.isRecommended && (
                                    <span className="inline-block ml-1 mt-2 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium">
                                      推薦
                                    </span>
                                  )}
                                  <div className="mt-3 pt-2 border-t border-border">
                                    <p className="text-xs text-foreground/50 text-center">點擊查看詳情</p>
                                  </div>
                                </Card>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                className="flex flex-col items-center justify-center h-full text-foreground/60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <BookOpen className="w-12 h-12 mb-4 text-foreground/30" />
                <p>還沒有故事，開始記錄你的第一個故事吧！</p>
                <Button
                  onClick={() => navigate("/story/new")}
                  className="mt-4 bg-primary text-primary-foreground hover:shadow-md"
                >
                  新增故事
                </Button>
              </motion.div>
            )}
          </div>

          {/* Timeline Info */}
          <div className="bg-secondary/50 px-4 py-3 border-t border-border">
            <div className="text-sm text-foreground/70">
              <span>可見範圍：</span>
              <span className="font-semibold text-foreground">
                {visibleRange.start.toLocaleDateString("zh-TW")} 至{" "}
                {visibleRange.end.toLocaleDateString("zh-TW")}
              </span>
              <span className="ml-4">共 {visibleStories.length} 個故事</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Instructions */}
      <div className="container mx-auto px-4 py-8">
        <Card className="bg-white/60 backdrop-blur-sm border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-3">使用說明</h2>
          <ul className="space-y-2 text-foreground/70 text-sm">
            <li>• <strong>拖曳時間軸</strong>：在時間軸上按住並拖動滑鼠，查看不同時間段的故事</li>
            <li>• <strong>縮放</strong>：使用 + 和 - 按鈕放大或縮小時間軸</li>
            <li>• <strong>改變粒度</strong>：點擊日/週/月/年按鈕切換時間粒度</li>
            <li>• <strong>懸停查看</strong>：將滑鼠懸停在時間軸上的圓點上，查看故事詳情</li>
            <li>• <strong>點擊故事</strong>：點擊故事圓點可查看完整故事</li>
          </ul>
        </Card>
      </div>

      {/* Story Detail Sidebar */}
      <AnimatePresence>
        {selectedStory && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedStory(null)}
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

            <motion.div
              className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-border p-6 rounded-t-2xl">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-foreground pr-8">
                      {selectedStory.title}
                    </h2>
                    <p className="text-foreground/60 mt-2">
                      {new Date(selectedStory.createdAt).toLocaleDateString("zh-TW", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedStory(null)}
                    className="text-foreground/50 hover:text-foreground"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="space-y-6">
                  {/* Story Content */}
                  <div>
                    <h3 className="text-sm font-semibold text-foreground/70 mb-2">故事內容</h3>
                    <div className="p-4 bg-secondary/30 rounded-lg">
                      <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                        {selectedStory.content}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  {selectedStory.description && (
                    <div>
                      <h3 className="text-sm font-semibold text-foreground/70 mb-2">補充說明</h3>
                      <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                        <p className="text-foreground/80 leading-relaxed">
                          {selectedStory.description}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Tags */}
                  <div className="flex flex-wrap gap-3">
                    {selectedStory.mood && (
                      <span className="px-3 py-2 bg-accent text-primary rounded-full text-sm font-medium">
                        {selectedStory.mood}
                      </span>
                    )}
                    {selectedStory.isRecommended && (
                      <span className="px-3 py-2 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                        推薦
                      </span>
                    )}
                    {selectedStory.aiScore && (
                      <span className="px-3 py-2 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                        AI 評分: {Math.round(selectedStory.aiScore)}/100
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t border-border">
                    <Button
                      onClick={() => navigate(`/story/${selectedStory.id}`)}
                      className="flex-1 bg-primary text-primary-foreground hover:shadow-md"
                    >
                      編輯故事
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setSelectedStory(null)}
                      className="flex-1 border-border hover:bg-secondary"
                    >
                      關閉
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
