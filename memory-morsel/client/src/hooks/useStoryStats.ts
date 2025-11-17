import { useMemo } from "react";

export interface Story {
  id: number;
  title: string;
  content: string;
  createdAt: Date | string;
  mood?: string | null;
  aiScore?: number | null;
}

export interface StoryStats {
  totalStories: number;
  thisMonthStories: number;
  averageMood: string;
  moodDistribution: Record<string, number>;
  // Affective Neuroscience dimensions
  avgValence: number;
  avgArousal: number;
  avgDominance: number;
  valenceLevel: 'positive' | 'neutral' | 'negative';
  arousalLevel: 'high' | 'medium' | 'low';
  dominanceLevel: 'high' | 'medium' | 'low';
}

const MOOD_SCORES: Record<string, number> = {
  "開心": 5,
  "快樂": 5,
  "興奮": 4,
  "滿足": 4,
  "平靜": 3,
  "中立": 3,
  "無聊": 2,
  "疲憊": 2,
  "難過": 1,
  "沮喪": 1,
  "生氣": 0,
};

export function useStoryStats(stories: Story[] | undefined): StoryStats {
  return useMemo(() => {
    if (!stories || stories.length === 0) {
      return {
        totalStories: 0,
        thisMonthStories: 0,
        averageMood: "無",
        moodDistribution: {},
        avgValence: 0,
        avgArousal: 0,
        avgDominance: 0,
        valenceLevel: 'neutral',
        arousalLevel: 'medium',
        dominanceLevel: 'medium',
      };
    }

    // 計算總故事數
    const totalStories = stories.length;

    // 計算本月故事數
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const thisMonthStories = stories.filter((story) => {
      const storyDate = new Date(story.createdAt);
      return (
        storyDate.getMonth() === currentMonth &&
        storyDate.getFullYear() === currentYear
      );
    }).length;

    // 計算情感分佈和平均情感
    const moodDistribution: Record<string, number> = {};
    let totalScore = 0;
    let moodCount = 0;

    stories.forEach((story) => {
      if (story.mood) {
        moodDistribution[story.mood] = (moodDistribution[story.mood] || 0) + 1;
        const score = MOOD_SCORES[story.mood] ?? 3;
        totalScore += score;
        moodCount++;
      }
    });

    // 計算平均情感
    let averageMood = "無";
    if (moodCount > 0) {
      const averageScore = totalScore / moodCount;
      if (averageScore >= 4.5) {
        averageMood = "非常開心 😊";
      } else if (averageScore >= 3.5) {
        averageMood = "開心 🙂";
      } else if (averageScore >= 2.5) {
        averageMood = "平靜 😌";
      } else if (averageScore >= 1.5) {
        averageMood = "有點難過 😔";
      } else {
        averageMood = "難過 😢";
      }
    }

    // 計算情感三維度統計
    const { avgValence, avgArousal, avgDominance, valenceLevel, arousalLevel, dominanceLevel } =
      calculateAffectiveDimensions(stories);

    return {
      totalStories,
      thisMonthStories,
      averageMood,
      moodDistribution,
      avgValence,
      avgArousal,
      avgDominance,
      valenceLevel,
      arousalLevel,
      dominanceLevel,
    };
  }, [stories]);
}

// 计算情感三维度的辅助函数
function calculateAffectiveDimensions(stories: Story[]) {
  let totalValence = 0;
  let totalArousal = 0;
  let totalDominance = 0;
  let count = 0;

  stories.forEach((story) => {
    const valence = (story as any).valence ?? 0;
    const arousal = (story as any).arousal ?? 0;
    const dominance = (story as any).dominance ?? 0;

    if (valence !== 0 || arousal !== 0 || dominance !== 0) {
      totalValence += valence;
      totalArousal += arousal;
      totalDominance += dominance;
      count++;
    }
  });

  const avgValence = count > 0 ? totalValence / count : 0;
  const avgArousal = count > 0 ? totalArousal / count : 0;
  const avgDominance = count > 0 ? totalDominance / count : 0;

  // 转换为 0-100 的分数用于显示
  const normalizedValence = Math.round((avgValence + 1) * 50); // -1 to +1 => 0 to 100
  const normalizedArousal = Math.round((avgArousal + 1) * 50); // -1 to +1 => 0 to 100
  const normalizedDominance = Math.round((avgDominance + 1) * 50); // -1 to +1 => 0 to 100

  // 判断级别
  let valenceLevel: 'positive' | 'neutral' | 'negative' = 'neutral';
  if (avgValence > 0.2) valenceLevel = 'positive';
  else if (avgValence < -0.2) valenceLevel = 'negative';

  let arousalLevel: 'high' | 'medium' | 'low' = 'medium';
  if (avgArousal > 0.3) arousalLevel = 'high';
  else if (avgArousal < -0.3) arousalLevel = 'low';

  let dominanceLevel: 'high' | 'medium' | 'low' = 'medium';
  if (avgDominance > 0.3) dominanceLevel = 'high';
  else if (avgDominance < -0.3) dominanceLevel = 'low';

  return {
    avgValence: normalizedValence,
    avgArousal: normalizedArousal,
    avgDominance: normalizedDominance,
    valenceLevel,
    arousalLevel,
    dominanceLevel,
  };
}
