import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, TrendingUp, Brain, Shield, Sparkles } from "lucide-react";
import type { StoryStats } from "@/hooks/useStoryStats";

interface EmotionalInsightsPanelProps {
  stats: StoryStats;
  stories: any[];
}

export function EmotionalInsightsPanel({ stats, stories }: EmotionalInsightsPanelProps) {
  const insights = useMemo(() => {
    if (!stories || stories.length === 0) {
      return [];
    }

    const insightsList: { icon: any; title: string; description: string; color: string }[] = [];

    // Valence insight
    if (stats.avgValence >= 70) {
      insightsList.push({
        icon: Heart,
        title: "情感正能量充沛",
        description: `你的故事充满正向情感（${stats.avgValence}%），这可能意味着你正在经历一个积极的阶段，或者你倾向于从积极角度回顾经历。`,
        color: "text-green-600",
      });
    } else if (stats.avgValence <= 30) {
      insightsList.push({
        icon: Heart,
        title: "情感挑战期",
        description: `你的故事偏向负向情感（${stats.avgValence}%），这是完全正常的。记录这些时刻本身就是自我关怀的开始。`,
        color: "text-amber-600",
      });
    } else {
      insightsList.push({
        icon: Heart,
        title: "情感平衡",
        description: `你的情感维度相对平衡（${stats.avgValence}%），显示出你既能体验正向情感，也不回避困难情绪的成熟态度。`,
        color: "text-blue-600",
      });
    }

    // Arousal insight
    if (stats.avgArousal >= 70) {
      insightsList.push({
        icon: TrendingUp,
        title: "高强度体验期",
        description: `你的情绪体验强度较高（${stats.avgArousal}%），人生充满激情和戏剧性。这些强烈的体验往往是成长的最佳催化剂。`,
        color: "text-orange-600",
      });
    } else if (stats.avgArousal <= 30) {
      insightsList.push({
        icon: TrendingUp,
        title: "平和反思期",
        description: `你的情绪体验较为平静（${stats.avgArousal}%），这可能是一个内省和沉淀的阶段，适合深度思考。`,
        color: "text-purple-600",
      });
    }

    // Dominance insight
    if (stats.avgDominance >= 70) {
      insightsList.push({
        icon: Shield,
        title: "掌控感强烈",
        description: `你在故事中表现出强烈的掌控感（${stats.avgDominance}%），这表明你对自己的人生方向和选择都有清晰的认知。`,
        color: "text-green-600",
      });
    } else if (stats.avgDominance <= 30) {
      insightsList.push({
        icon: Shield,
        title: "适应性阶段",
        description: `你在故事中表现出较低的掌控感（${stats.avgDominance}%），这可能意味着你正在经历变化或适应新环境，这是成长的一部分。`,
        color: "text-gray-600",
      });
    }

    // Trend analysis
    if (stories.length >= 5) {
      const recentStories = stories.slice(0, 3);
      const olderStories = stories.slice(-3);

      const recentAvgValence = recentStories.reduce((sum: number, s: any) => sum + ((s.valence ?? 0) + 1) * 50, 0) / recentStories.length;
      const olderAvgValence = olderStories.reduce((sum: number, s: any) => sum + ((s.valence ?? 0) + 1) * 50, 0) / olderStories.length;

      if (recentAvgValence - olderAvgValence > 10) {
        insightsList.push({
          icon: TrendingUp,
          title: "情绪状态提升",
          description: "你的正向情感在最近的故事中有明显提升，这可能代表你正在经历积极的生活变化，或者你的情绪调节能力正在增强。",
          color: "text-green-600",
        });
      } else if (olderAvgValence - recentAvgValence > 10) {
        insightsList.push({
          icon: TrendingUp,
          title: "情绪状态波动",
          description: "最近你的情感状态有所挑战，请记住情绪有起伏是正常的。记录这些时刻是理解自己的第一步。",
          color: "text-amber-600",
        });
      }
    }

    // AI-generated personal insight (mock for now)
    insightsList.push({
      icon: Sparkles,
      title: "个人成长模式",
      description: "通过分析你的故事，我发现你经常在经历挑战后记录下深刻的感悟。这表明你具有从困难中提取意义的强大能力。",
      color: "text-purple-600",
    });

    return insightsList.slice(0, 3); // Show max 3 insights
  }, [stats, stories]);

  if (insights.length === 0) {
    return (
      <Card className="bg-gradient-to-br from-purple-50/80 to-pink-50/80 backdrop-blur-sm border-purple-200">
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <Brain className="h-12 w-12 text-purple-500 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              继续记录更多故事，AI 将为你生成个性化的情感洞察
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          AI 情感洞察
        </h3>
        <span className="text-xs text-muted-foreground">
          基于 {insights.length} 个维度分析
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          return (
            <Card key={index} className="bg-white/80 backdrop-blur-sm border-border hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${insight.color}`} />
                  {insight.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm text-foreground/80 leading-relaxed">
                  {insight.description}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="text-center mt-4">
        <p className="text-xs text-muted-foreground">
          💡 洞察会随着你记录的故事越来越多而变得更加精准
        </p>
      </div>
    </div>
  );
}
