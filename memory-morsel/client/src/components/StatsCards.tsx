import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Calendar, Smile, Heart, Brain, Shield } from "lucide-react";
import type { StoryStats } from "@/hooks/useStoryStats";

interface StatsCardsProps {
  stats: StoryStats;
  isLoading?: boolean;
}

export function StatsCards({ stats, isLoading = false }: StatsCardsProps) {
  // 获取情感维度的显示文本和颜色
  const getValenceDisplay = () => {
    switch (stats.valenceLevel) {
      case 'positive':
        return { text: '正向 😊', color: 'text-green-600' };
      case 'negative':
        return { text: '負向 😔', color: 'text-red-600' };
      default:
        return { text: '中性 😐', color: 'text-amber-600' };
    }
  };

  const getArousalDisplay = () => {
    switch (stats.arousalLevel) {
      case 'high':
        return { text: '高激發 ⚡', color: 'text-orange-600' };
      case 'low':
        return { text: '低激發 🌙', color: 'text-blue-600' };
      default:
        return { text: '中等激發 💤', color: 'text-purple-600' };
    }
  };

  const getDominanceDisplay = () => {
    switch (stats.dominanceLevel) {
      case 'high':
        return { text: '高控制 💪', color: 'text-green-600' };
      case 'low':
        return { text: '低控制 😰', color: 'text-gray-600' };
      default:
        return { text: '中等控制 🤝', color: 'text-blue-600' };
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-8">
      {/* Total Stories Card */}
      <Card className="bg-white/80 backdrop-blur-sm border-border hover:shadow-md transition-shadow md:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" />
            總故事數
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-8 bg-secondary/30 rounded animate-pulse" />
          ) : (
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-primary">
                {stats.totalStories}
              </span>
              <span className="text-sm text-foreground/60">個故事</span>
            </div>
          )}
          <p className="text-xs text-foreground/50 mt-2">
            記錄你生活的每一刻
          </p>
        </CardContent>
      </Card>

      {/* This Month Stories Card */}
      <Card className="bg-white/80 backdrop-blur-sm border-border hover:shadow-md transition-shadow md:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-accent" />
            本月故事
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-8 bg-secondary/30 rounded animate-pulse" />
          ) : (
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-accent">
                {stats.thisMonthStories}
              </span>
              <span className="text-sm text-foreground/60">個故事</span>
            </div>
          )}
          <p className="text-xs text-foreground/50 mt-2">
            {stats.thisMonthStories === 0
              ? "開始記錄今月的故事吧"
              : `平均每天 ${(stats.thisMonthStories / new Date().getDate()).toFixed(1)} 個`}
          </p>
        </CardContent>
      </Card>

      {/* Average Mood Card */}
      <Card className="bg-white/80 backdrop-blur-sm border-border hover:shadow-md transition-shadow md:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <Smile className="w-4 h-4 text-primary" />
            平均情感
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-8 bg-secondary/30 rounded animate-pulse" />
          ) : (
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-foreground">
                {stats.averageMood}
              </span>
            </div>
          )}
          <p className="text-xs text-foreground/50 mt-2">
            {Object.keys(stats.moodDistribution).length > 0
              ? `記錄了 ${Object.keys(stats.moodDistribution).length} 種情感`
              : "還沒有記錄情感"}
          </p>
        </CardContent>
      </Card>

      {/* Valence Card */}
      <Card className="bg-gradient-to-br from-red-50/80 to-pink-50/80 backdrop-blur-sm border-red-200 hover:shadow-md transition-shadow md:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <Heart className="w-4 h-4 text-red-500" />
            愉悅度 (Valence)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-8 bg-red-100/50 rounded animate-pulse" />
          ) : (
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-foreground">
                  {stats.avgValence}%
                </span>
                <span className={`text-sm font-medium ${getValenceDisplay().color}`}>
                  {getValenceDisplay().text}
                </span>
              </div>
              <div className="text-xs text-foreground/60">
                {stats.avgValence >= 70
                  ? '你的故事充滿正向能量！'
                  : stats.avgValence <= 30
                  ? '注意到一些負向情緒'
                  : '情緒相對平衡'}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Arousal Card */}
      <Card className="bg-gradient-to-br from-blue-50/80 to-indigo-50/80 backdrop-blur-sm border-blue-200 hover:shadow-md transition-shadow md:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <Brain className="w-4 h-4 text-blue-500" />
            激發度 (Arousal)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-8 bg-blue-100/50 rounded animate-pulse" />
          ) : (
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-foreground">
                  {stats.avgArousal}%
                </span>
                <span className={`text-sm font-medium ${getArousalDisplay().color}`}>
                  {getArousalDisplay().text}
                </span>
              </div>
              <div className="text-xs text-foreground/60">
                {stats.avgArousal >= 70
                  ? '高強度的情緒體驗'
                  : stats.avgArousal <= 30
                  ? '偏向平靜的情緒'
                  : '情緒強度適中'}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dominance Card */}
      <Card className="bg-gradient-to-br from-purple-50/80 to-violet-50/80 backdrop-blur-sm border-purple-200 hover:shadow-md transition-shadow md:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <Shield className="w-4 h-4 text-purple-500" />
            主導度 (Dominance)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-8 bg-purple-100/50 rounded animate-pulse" />
          ) : (
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-foreground">
                  {stats.avgDominance}%
                </span>
                <span className={`text-sm font-medium ${getDominanceDisplay().color}`}>
                  {getDominanceDisplay().text}
                </span>
              </div>
              <div className="text-xs text-foreground/60">
                {stats.avgDominance >= 70
                  ? '在情境中充滿掌控感'
                  : stats.avgDominance <= 30
                  ? '情境中較少控制感'
                  : '對情境有適度的掌控'}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
