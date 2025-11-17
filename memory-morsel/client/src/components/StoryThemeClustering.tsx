import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { Story } from "@/hooks/useStoryStats";

interface StoryThemeClusteringProps {
  stories: Story[] | undefined;
  isLoading?: boolean;
}

interface ThemeCluster {
  name: string;
  count: number;
  percentage: number;
  keywords: string[];
  color: string;
}

const THEME_KEYWORDS: Record<string, { keywords: string[]; color: string }> = {
  工作: {
    keywords: ["工作", "專案", "會議", "老闆", "同事", "任務", "達成", "業績", "上班", "辦公室"],
    color: "#3b82f6", // blue
  },
  家庭: {
    keywords: ["家人", "父母", "媽媽", "爸爸", "回家", "家庭", "哥哥", "姐姐", "弟弟", "妹妹"],
    color: "#10b981", // emerald
  },
  學習: {
    keywords: ["學習", "學會", "閱讀", "書本", "課程", "上課", "練習", "技能", "知識", "理解"],
    color: "#8b5cf6", // violet
  },
  健康: {
    keywords: ["運動", "健身", "跑步", "瑜伽", "身體", "健康", "睡眠", "飲食", "休息", "感覺"],
    color: "#f59e0b", // amber
  },
  社交: {
    keywords: ["朋友", "見面", "聊天", "聚會", "聚餐", "約會", "聊天", "認識", "交流", "互動"],
    color: "#ec4899", // pink
  },
  娛樂: {
    keywords: ["電影", "音樂", "遊戲", "追劇", "影片", "演出", "演唱會", "玩耍", "放鬆", "休閒"],
    color: "#06b6d4", // cyan
  },
  旅行: {
    keywords: ["旅行", "旅遊", "出差", "景點", "風景", "機場", "飯店", "民宿", "城市", "國家"],
    color: "#84cc16", // lime
  },
  成就: {
    keywords: ["完成", "成功", "達成", "實現", "目標", "夢想", "勝利", "突破", "進步", "成長"],
    color: "#f97316", // orange
  },
};

function clusterStoriesByTheme(stories: Story[]): ThemeCluster[] {
  const themeCounts: Record<string, number> = {};

  // 初始化主題計數
  Object.keys(THEME_KEYWORDS).forEach((theme) => {
    themeCounts[theme] = 0;
  });

  // 統計每個故事的主題
  stories.forEach((story) => {
    const content = `${story.title} ${story.content} ${story.description || ""}`.toLowerCase();

    Object.entries(THEME_KEYWORDS).forEach(([theme, { keywords }]) => {
      const hasTheme = keywords.some((keyword) => content.includes(keyword));
      if (hasTheme) {
        themeCounts[theme]++;
      }
    });
  });

  // 轉換為 ThemeCluster 格式
  const totalStories = stories.length || 1;
  const clusters: ThemeCluster[] = Object.entries(THEME_KEYWORDS)
    .map(([name, { keywords, color }]) => ({
      name,
      count: themeCounts[name],
      percentage: (themeCounts[name] / totalStories) * 100,
      keywords: keywords.slice(0, 5), // 顯示前5個關鍵詞
      color,
    }))
    .filter((cluster) => cluster.count > 0) // 只顯示有故事的主題
    .sort((a, b) => b.count - a.count); // 按數量排序

  return clusters;
}

export function StoryThemeClustering({ stories, isLoading = false }: StoryThemeClusteringProps) {
  const clusters = stories ? clusterStoriesByTheme(stories) : [];
  const totalStories = stories?.length || 0;

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-foreground mb-4">🎭 故事主題分佈</h2>
      <Card className="bg-gradient-to-br from-white/80 to-white/60 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <BarChart className="w-4 h-4 text-primary" />
            你的故事涵蓋了 {clusters.length} 個主題
            {totalStories > 0 && (
              <span className="ml-2 text-xs text-foreground/50">
                分析 {totalStories} 個故事
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-64 bg-secondary/30 rounded-lg animate-pulse" />
          ) : clusters.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-foreground/60 mb-4">
                記錄更多故事來發現你的生活主題
              </p>
              <p className="text-sm text-foreground/50">
                我們會自動分析你的工作、家庭、學習等各個方面
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* 統計圖表 */}
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={clusters}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tick={{ fontSize: 12 }}
                      width={80}
                    />
                    <Tooltip
                      formatter={(value: any, _name: any, props: any) => {
                        const count = props.payload.count;
                        const percentage = props.payload.percentage.toFixed(1);
                        return [`${count} 個故事 (${percentage}%)`, "數量"];
                      }}
                      contentStyle={{
                        backgroundColor: "rgba(255,255,255,0.95)",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 4, 4]}>
                      {clusters.map((cluster, index) => (
                        <Cell key={index} fill={cluster.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* 主題詳情 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-border">
                {clusters.map((cluster) => (
                  <div
                    key={cluster.name}
                    className="p-3 rounded-lg bg-background/50 border border-border hover:border-primary/30 transition-all"
                    style={{ borderLeft: `4px solid ${cluster.color}` }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-foreground">{cluster.name}</h3>
                      <span
                        className="text-sm font-medium"
                        style={{ color: cluster.color }}
                      >
                        {cluster.count}
                      </span>
                    </div>
                    <div className="text-xs text-foreground/60 mb-2">
                      {cluster.percentage.toFixed(1)}% 的故事
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {cluster.keywords.map((keyword, idx) => (
                        <span
                          key={idx}
                          className="text-xs px-2 py-1 bg-secondary rounded-full text-foreground/70"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
