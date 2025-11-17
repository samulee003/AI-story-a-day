import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { Story } from "@/hooks/useStoryStats";

interface AffectiveInsightsProps {
  stories: Story[] | undefined;
  isLoading?: boolean;
}

interface Insight {
  title: string;
  description: string;
  icon: React.ReactNode;
  trend: "up" | "down" | "stable";
}

export function AffectiveInsights({ stories, isLoading = false }: AffectiveInsightsProps) {
  const generateInsights = (): Insight[] => {
    if (!stories || stories.length === 0) {
      return [
        {
          title: "開始你的記錄之旅",
          description: "記錄第一個故事，發現你的情感模式",
          icon: <TrendingUp className="h-4 w-4" />,
          trend: "stable",
        },
      ];
    }

    const insights: Insight[] = [];
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    // 本月 vs 上月的情感變化
    const thisMonthStories = stories.filter((story) => {
      const storyDate = new Date(story.createdAt);
      return storyDate.getMonth() === currentMonth && storyDate.getFullYear() === currentYear;
    });

    const lastMonthStories = stories.filter((story) => {
      const storyDate = new Date(story.createdAt);
      return storyDate.getMonth() === lastMonth && storyDate.getFullYear() === lastMonthYear;
    });

    // 計算有情感的數量
    const thisMonthWithMood = thisMonthStories.filter((s) => s.mood).length;
    const lastMonthWithMood = lastMonthStories.filter((s) => s.mood).length;

    if (thisMonthWithMood > lastMonthWithMood) {
      insights.push({
        title: "情感表達更豐富",
        description: `本月你記錄了 ${thisMonthWithMood} 次情感，比上個月多 ${thisMonthWithMood - lastMonthWithMood} 次`,
        icon: <TrendingUp className="h-4 w-4 text-green-500" />,
        trend: "up",
      });
    } else if (thisMonthWithMood < lastMonthWithMood) {
      insights.push({
        title: "試著多關注內心感受",
        description: "記錄情感能幫助你更好地理解自己",
        icon: <TrendingDown className="h-4 w-4 text-amber-500" />,
        trend: "down",
      });
    }

    // 故事數量趨勢
    if (thisMonthStories.length > lastMonthStories.length) {
      insights.push({
        title: "記錄頻率提升",
        description: `本月記錄了 ${thisMonthStories.length} 個故事，持續保持！`,
        icon: <TrendingUp className="h-4 w-4 text-blue-500" />,
        trend: "up",
      });
    }

    // 如果沒有洞察，提供鼓勵
    if (insights.length === 0) {
      insights.push({
        title: "持續記錄，發現模式",
        description: "隨著記錄增多，你將看到自己的情感模式",
        icon: <Minus className="h-4 w-4 text-gray-400" />,
        trend: "stable",
      });
    }

    return insights;
  };

  const insights = generateInsights();

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-foreground mb-4">🌟 本週情感洞察</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full">
            <div className="h-20 bg-secondary/30 rounded-lg animate-pulse" />
          </div>
        ) : (
          insights.map((insight, index) => (
            <Card key={index} className="bg-gradient-to-r from-white/80 to-white/60 backdrop-blur-sm border-border hover:shadow-md transition-all">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
                  {insight.icon}
                  {insight.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/70">{insight.description}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
