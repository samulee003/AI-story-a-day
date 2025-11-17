import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card";
import { Trophy, Target, Heart, Zap, BookOpen, TrendingUp, Award, Users } from "lucide-react";
import type { Story } from "@/hooks/useStoryStats";

interface LifeMeaningDashboardProps {
  stories: Story[] | undefined;
  isLoading?: boolean;
}

interface AnnualInsight {
  category: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  metrics?: {
    label: string;
    value: string | number;
  }[];
}

// 生成年度生命意义报告
function generateAnnualInsights(stories: Story[]): AnnualInsight[] {
  if (!stories || stories.length === 0) return [];

  const insights: AnnualInsight[] = [];

  // 1. 核心主题分析
  const analyzeThemes = () => {
    const themes: Record<string, string[]> = {
      成長: ["學習", "進步", "突破", "挑戰", "克服", "成長", "技能", "知識"],
      關係: ["家人", "朋友", "同事", "聚會", "聊天", "見面", "陪伴"],
      工作: ["工作", "專案", "會議", "任務", "業績", "達成", "目標"],
      健康: ["運動", "健身", "睡眠", "飲食", "休息", "身體", "感覺"],
    };

    const themeCounts: Record<string, number> = {};
    let maxCount = 0;
    let topTheme = "";

    Object.entries(themes).forEach(([theme, keywords]) => {
      let count = 0;
      stories.forEach(story => {
        const content = story.content + " " + (story.description || "");
        keywords.forEach(keyword => {
          if (content.includes(keyword)) count++;
        });
      });
      themeCounts[theme] = count;
      if (count > maxCount) {
        maxCount = count;
        topTheme = theme;
      }
    });

    if (topTheme) {
      insights.push({
        category: "核心主題",
        title: `今年圍繞「${topTheme}」展開`,
        description: `你記錄的 ${stories.length} 個故事中，大多圍繞${topTheme}展開，這反映了你生活中的重心所在。`,
        icon: <Target className="w-5 h-5" />,
        color: "text-blue-600",
        metrics: [
          { label: "相關故事", value: `${maxCount} 篇` },
          { label: "佔比", value: `${Math.round((maxCount / stories.length) * 100)}%` },
        ],
      });
    }
  };
  analyzeThemes();

  // 2. 情感成长分析
  const analyzeEmotionalGrowth = () => {
    let growthStories = 0;
    let challengeStories = 0;

    stories.forEach(story => {
      const content = story.content + " " + (story.description || "");
      if (content.includes("成長") || content.includes("學會") || content.includes("明白")) {
        growthStories++;
      }
      if (content.includes("困難") || content.includes("挑戰") || content.includes("克服")) {
        challengeStories++;
      }
    });

    if (growthStories > stories.length * 0.3) {
      insights.push({
        category: "成長軌跡",
        title: "持續成長的一年",
        description: `你在${growthStories}個故事中提到了成長與領悟，顯示你善於從經歷中學習，不斷進步。`,
        icon: <TrendingUp className="w-5 h-5" />,
        color: "text-green-600",
        metrics: [
          { label: "成長故事", value: growthStories },
          { label: "挑戰次數", value: challengeStories },
        ],
      });
    }
  };
  analyzeEmotionalGrowth();

  // 3. 人际关系影响
  const analyzeRelationships = () => {
    const personKeywords = ["家人", "朋友", "同事", "老闆", "同學", "媽媽", "爸爸"];
    let relationshipStories = 0;

    stories.forEach(story => {
      const content = story.content + " " + (story.description || "");
      if (personKeywords.some(person => content.includes(person))) {
        relationshipStories++;
      }
    });

    if (relationshipStories > stories.length * 0.5) {
      insights.push({
        category: "人際連結",
        title: "重視人際關係",
        description: `超過一半的故事 (${relationshipStories}篇) 涉及他人，顯示人際關係在你的生活中扮演重要角色。`,
        icon: <Users className="w-5 h-5" />,
        color: "text-purple-600",
        metrics: [
          { label: "相關故事", value: `${relationshipStories} 篇` },
          { label: "比例", value: `${Math.round((relationshipStories / stories.length) * 100)}%` },
        ],
      });
    }
  };
  analyzeRelationships();

  // 4. 成就与里程碑
  const analyzeAchievements = () => {
    const achievementWords = ["完成", "成功", "達成", "實現", "獲得", "贏得", "克服"];
    let achievementStories = 0;

    stories.forEach(story => {
      const content = story.content + " " + (story.description || "");
      if (achievementWords.some(word => content.includes(word))) {
        achievementStories++;
      }
    });

    if (achievementStories > 0) {
      insights.push({
        category: "個人成就",
        title: "達成多重目標",
        description: `今年你達成了 ${achievementStories} 個重要目標，每個都值得慶祝與珍藏。`,
        icon: <Trophy className="w-5 h-5" />,
        color: "text-yellow-600",
        metrics: [
          { label: "成就次數", value: achievementStories },
          { label: "達成率", value: `${Math.round((achievementStories / stories.length) * 100)}%` },
        ],
      });
    }
  };
  analyzeAchievements();

  // 5. 情感富足度
  const analyzeEmotionalRichness = () => {
    const emotions: (string | undefined)[] = [];
    stories.forEach(story => {
      if (story.mood) emotions.push(story.mood);
    });

    const uniqueEmotions = new Set(emotions).size;

    if (uniqueEmotions >= 5) {
      insights.push({
        category: "情感體驗",
        title: "豐富的情感世界",
        description: `你經歷了 ${uniqueEmotions} 種不同的情感，顯示你活得真實且深刻。`,
        icon: <Heart className="w-5 h-5" />,
        color: "text-red-600",
        metrics: [
          { label: "情感類型", value: uniqueEmotions },
          { label: "豐富度", value: "豐富" },
        ],
      });
    }
  };
  analyzeEmotionalRichness();

  // 6. 记录坚持度
  const analyzeConsistency = () => {
    const hasMultipleMonths = checkMultipleMonths(stories);
    if (hasMultipleMonths) {
      insights.push({
        category: "堅持記錄",
        title: "持續記錄的習慣",
        description: "你在不同月份都有記錄，顯示你建立了持續反思的習慣，這本身就值得肯定。",
        icon: <Zap className="w-5 h-5" />,
        color: "text-orange-600",
        metrics: [
          { label: "記錄月份", value: "多個月份" },
          { label: "總數", value: stories.length },
        ],
      });
    }
  };
  analyzeConsistency();

  return insights;
}

// 检查是否跨越多个月份
function checkMultipleMonths(stories: Story[]): boolean {
  if (stories.length <= 2) return false;

  const months = stories.map(story => {
    const date = new Date(story.createdAt);
    return `${date.getFullYear()}-${date.getMonth()}`;
  });

  const uniqueMonths = new Set(months).size;
  return uniqueMonths >= 2;
}

export function LifeMeaningDashboard({ stories, isLoading = false }: LifeMeaningDashboardProps) {
  const insights = stories ? generateAnnualInsights(stories) : [];

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-foreground mb-4">🌟 年度生命意義報告</h2>
      <Card className="bg-gradient-to-br from-white/80 to-white/60 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <Award className="w-4 h-4 text-primary" />
            基於你今年記錄的故事生成的深度洞察
            {stories && stories.length > 0 && (
              <span className="ml-2 text-xs text-foreground/50">
                分析 {stories.length} 個故事
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-secondary/30 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : insights.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-foreground/30 mx-auto mb-4" />
              <p className="text-foreground/60 mb-4">
                記錄更多故事來生成年度意義報告
              </p>
              <p className="text-sm text-foreground/50">
                當你記錄足夠多的故事後，我們會為你生成專屬的生命意義分析
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {insights.map((insight, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg bg-background/50 border border-border hover:border-primary/30 transition-all hover:shadow-sm"
                  style={{
                    borderLeft: `4px solid ${
                      insight.color.includes("blue") ? "#3b82f6" :
                      insight.color.includes("green") ? "#10b981" :
                      insight.color.includes("purple") ? "#8b5cf6" :
                      insight.color.includes("red") ? "#ef4444" :
                      insight.color.includes("yellow") ? "#f59e0b" :
                      insight.color.includes("orange") ? "#f97316" : "#6b7280"
                    }`
                  }}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className={`${insight.color}`}>
                      {insight.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-foreground">
                          {insight.title}
                        </h3>
                        <span className="text-xs px-2 py-1 bg-secondary rounded-full text-foreground/70">
                          {insight.category}
                        </span>
                      </div>
                      <CardDescription className="text-foreground/70 mb-3">
                        {insight.description}
                      </CardDescription>
                      {insight.metrics && (
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          {insight.metrics.map((metric, idx) => (
                            <div key={idx} className="p-2 bg-secondary rounded-lg">
                              <div className="text-2xl font-bold text-foreground">
                                {metric.value}
                              </div>
                              <div className="text-xs text-foreground/60">{metric.label}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* 总结 */}
              <div className="mt-6 p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg border border-orange-200">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="w-5 h-5 text-orange-600" />
                  <h4 className="font-semibold text-orange-900">🎉 年度總結</h4>
                </div>
                <p className="text-sm text-orange-800">
                  這一年，你通過 {stories?.length || 0} 個故事記錄了生命的點滴。
                  {insights.length >= 3 && " 更重要的是，你發現了自己的模式、價值和成長軌跡。"}
                  這些記錄不僅是回憶，更是自我認識的鏡子。
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
