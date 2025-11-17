import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Brain, Heart, Shield } from "lucide-react";
import type { Story } from "@/hooks/useStoryStats";

interface AffectiveRadarChartProps {
  stories: Story[] | undefined;
  isLoading?: boolean;
}

interface AffectiveData {
  dimension: string;
  score: number;
  fullMark: number;
  description: string;
}

// 基于故事文本分析情感维度（简化版本）
function analyzeAffectiveDimensions(stories: Story[]): AffectiveData[] {
  if (!stories || stories.length === 0) {
    return [
      { dimension: "愉悅度", score: 0, fullMark: 100, description: "Valence - 情绪的正负向" },
      { dimension: "激發度", score: 0, fullMark: 100, description: "Arousal - 情绪的强度" },
      { dimension: "主導度", score: 0, fullMark: 100, description: "Dominance - 控制感" },
    ];
  }

  let totalValence = 0;
  let totalArousal = 0;
  let totalDominance = 0;
  let count = 0;

  stories.forEach((story) => {
    if (!story.content) return;

    const content = story.content + " " + (story.description || "") + " " + (story.mood || "");

    // 简单的情感分析（基于关键词）
    let valenceScore = 50; // 中性
    let arousalScore = 50; // 中等强度
    let dominanceScore = 50; // 中等控制感

    // 正向词汇 (+Valence)
    const positiveWords = ["开心", "快乐", "高兴", "兴奋", "满足", "成功", "完成", "喜欢", "爱", "感谢", "幸福", "美好"];
    // 负向词汇 (-Valence)
    const negativeWords = ["难过", "伤心", "失望", "沮丧", "生气", "愤怒", "失败", "痛苦", "困难", "糟糕", "难受"];
    // 高激发词汇 (+Arousal)
    const highArousalWords = ["兴奋", "激动", "紧张", "焦虑", "愤怒", "惊喜", "恐惧", "压力", "刺激"];
    // 低激发词汇 (-Arousal)
    const lowArousalWords = ["平静", "放松", "无聊", "疲惫", "困倦", "安静", "平和", "宁静"];
    // 高主导词汇 (+Dominance)
    const highDominanceWords = ["控制", "掌握", "成功", "克服", "决定", "主导", "自信", "强大", "有能力"];
    // 低主导词汇 (-Dominance)
    const lowDominanceWords = ["无助", "失控", "被支配", "被动", "无力", "脆弱", "依赖", "不确定"];

    let positiveCount = 0;
    let negativeCount = 0;
    let highArousalCount = 0;
    let lowArousalCount = 0;
    let highDominanceCount = 0;
    let lowDominanceCount = 0;

    positiveWords.forEach(word => {
      if (content.includes(word)) positiveCount++;
    });
    negativeWords.forEach(word => {
      if (content.includes(word)) negativeCount++;
    });
    highArousalWords.forEach(word => {
      if (content.includes(word)) highArousalCount++;
    });
    lowArousalWords.forEach(word => {
      if (content.includes(word)) lowArousalCount++;
    });
    highDominanceWords.forEach(word => {
      if (content.includes(word)) highDominanceCount++;
    });
    lowDominanceWords.forEach(word => {
      if (content.includes(word)) lowDominanceCount++;
    });

    // 计算分数（0-100）
    const valenceBase = 50;
    valenceScore = valenceBase + (positiveCount - negativeCount) * 10;
    valenceScore = Math.max(0, Math.min(100, valenceScore));

    const arousalBase = 50;
    arousalScore = arousalBase + (highArousalCount - lowArousalCount) * 10;
    arousalScore = Math.max(0, Math.min(100, arousalScore));

    const dominanceBase = 50;
    dominanceScore = dominanceBase + (highDominanceCount - lowDominanceCount) * 10;
    dominanceScore = Math.max(0, Math.min(100, dominanceScore));

    // AI评分也影响总分
    if (story.aiScore && story.aiScore > 70) {
      valenceScore = Math.min(100, valenceScore * 1.1);
      arousalScore = Math.min(100, arousalScore * 1.05);
      dominanceScore = Math.min(100, dominanceScore * 1.05);
    } else if (story.aiScore && story.aiScore < 30) {
      valenceScore = Math.max(0, valenceScore * 0.9);
    }

    totalValence += valenceScore;
    totalArousal += arousalScore;
    totalDominance += dominanceScore;
    count++;
  });

  const avgValence = count > 0 ? Math.round(totalValence / count) : 0;
  const avgArousal = count > 0 ? Math.round(totalArousal / count) : 0;
  const avgDominance = count > 0 ? Math.round(totalDominance / count) : 0;

  return [
    { dimension: "愉悅度 (Valence)", score: avgValence, fullMark: 100, description: "情绪的正面或负面程度" },
    { dimension: "激發度 (Arousal)", score: avgArousal, fullMark: 100, description: "情绪的激活强度" },
    { dimension: "主導度 (Dominance)", score: avgDominance, fullMark: 100, description: "对情境的控制感" },
  ];
}

export function AffectiveRadarChart({ stories, isLoading = false }: AffectiveRadarChartProps) {
  const data = analyzeAffectiveDimensions(stories);

  // 计算解读
  const getInterpretation = (data: AffectiveData[]) => {
    const valence = data.find(d => d.dimension.includes("愉悅度"))?.score || 50;
    const arousal = data.find(d => d.dimension.includes("激發度"))?.score || 50;
    const dominance = data.find(d => d.dimension.includes("主導度"))?.score || 50;

    let interpretation = "";

    if (valence > 60) {
      interpretation = "你的故事整体透露出积极的情绪倾向。";
    } else if (valence < 40) {
      interpretation = "你近期记录的故事中包含了较多的消极情绪。";
    } else {
      interpretation = "你的情绪体验相对平衡，既有积极也有消极的时刻。";
    }

    if (arousal > 60) {
      interpretation += "你的情绪体验较为强烈和活跃。";
    } else if (arousal < 40) {
      interpretation += "你倾向于记录平静、低强度的情绪体验。";
    }

    if (dominance > 60) {
      interpretation += "你在多数情境中感受到较强的控制感。";
    } else if (dominance < 40) {
      interpretation += "你可能在一些情境中感到缺乏控制感。";
    }

    return interpretation;
  };

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-foreground mb-4">🧠 情感三維度分析</h2>
      <Card className="bg-gradient-to-br from-white/80 to-white/60 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <Brain className="w-4 h-4 text-primary" />
            基于情感神经科学模型 (Valence-Arousal-Dominance)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-96 bg-secondary/30 rounded-lg animate-pulse" />
          ) : (
            <div className="space-y-6">
              {/* 雷达图 */}
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%"
                    data={data.map(d => ({
                      subject: d.dimension.split(" ")[0], // 只显示中文名称
                      A: d.score,
                      fullMark: d.fullMark
                    }))}
                  >
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis
                      dataKey="subject"
                      tick={{ fill: "#374151", fontSize: 12, fontWeight: 500 }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 100]}
                      tick={{ fill: "#9ca3af", fontSize: 10 }}
                    />
                    <Radar
                      name="你的情感模式"
                      dataKey="A"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.6}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(255,255,255,0.95)",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                      }}
                      formatter={(value: any, _name: any, props: any) => {
                        const score = value as number;
                        let level = "";
                        if (score >= 70) level = "高";
                        else if (score >= 30) level = "中等";
                        else level = "低";

                        return [`${score}/100 (${level})`, "分数"];
                      }}
                    />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* 维度解释 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border">
                {data.map((item, index) => {
                  const Icon = index === 0 ? Heart : index === 1 ? Brain : Shield;
                  const color = index === 0 ? "text-red-500" : index === 1 ? "text-blue-500" : "text-purple-500";
                  let level = "";
                  if (item.score >= 70) level = "高";
                  else if (item.score >= 30) level = "中等";
                  else level = "低";

                  return (
                    <div key={item.dimension} className="p-3 rounded-lg bg-background/50 border border-border">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className={`w-4 h-4 ${color}`} />
                        <h3 className="font-semibold text-foreground">{item.dimension}</h3>
                      </div>
                      <div className="text-2xl font-bold mb-1" style={{
                        color: item.score >= 70 ? "#10b981" : item.score >= 30 ? "#f59e0b" : "#ef4444"
                      }}>
                        {item.score}
                      </div>
                      <div className="text-xs text-foreground/60 mb-2">
                        {level} ({item.score}%)
                      </div>
                      <div className="text-xs text-foreground/70">
                        {item.description}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 解读 */}
              {stories && stories.length > 0 && (
                <div className="mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <h4 className="font-semibold text-orange-900 mb-2">💡 解读</h4>
                  <p className="text-sm text-orange-800">
                    {getInterpretation(data)}
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
