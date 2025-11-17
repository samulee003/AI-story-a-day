import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cloud } from "lucide-react";
import type { Story } from "@/hooks/useStoryStats";

interface CoreValuesWordCloudProps {
  stories: Story[] | undefined;
  isLoading?: boolean;
}

interface WordCloudItem {
  text: string;
  weight: number; // 0-1
  category: "value" | "theme" | "emotion" | "person";
}

const VALUE_KEYWORDS: Record<string, string[]> = {
  成長: ["學會", "學習", "進步", "成長", "提升", "突破", "改變", "變得更好"],
  家庭: ["家人", "父母", "媽媽", "爸爸", "孩子", "回家", "家庭"],
  友誼: ["朋友", "同事", "聊天", "見面", "幫助", "支持"],
  工作: ["工作", "專案", "會議", "老闆", "同事", "任務", "達成"],
  健康: ["運動", "健身", "跑步", "瑜伽", "身體", "感覺更好", "休息"],
  創造: ["創作", "寫作", "畫畫", "設計", "製作", "完成"],
  冒險: ["旅行", "嘗試", "第一次", "新", "探索", "體驗"],
  感恩: ["感謝", "幸運", "珍惜", "美好", "幸福", "溫暖"],
  挑戰: ["困難", "問題", "解決", "克服", "挑戰", "壓力"],
  愛: ["愛", "喜歡", "關心", "在乎", "重要", "特別"],
};

const EMOTION_KEYWORDS: Record<string, string[]> = {
  開心: ["開心", "快樂", "高興", "愉快", "興奮", "期待"],
  平靜: ["平靜", "安靜", "放鬆", "舒服", "自在", "踏實"],
  難過: ["難過", "傷心", "失落", "沮喪", "失望", "空虛"],
  生氣: ["生氣", "憤怒", "煩躁", "不爽", "生氣", "火大"],
  焦慮: ["焦慮", "緊張", "擔心", "害怕", "不安", "壓力"],
  感動: ["感動", "溫暖", "窩心", "感激", "感觸", "淚流"],
};

function extractCoreValues(stories: Story[]): WordCloudItem[] {
  const wordFrequency: Record<string, { count: number; category: string }> = {};
  let totalWords = 0;

  // 統計所有文本
  stories.forEach((story) => {
    const content = `${story.title} ${story.content} ${story.description || ""} ${story.mood || ""}`;
    const words = content.match(/[\u4e00-\u9fa5]{2,}/g) || []; // 提取中文詞（2字以上）

    // 檢查是否匹配預定義關鍵詞
    Object.entries(VALUE_KEYWORDS).forEach(([category, keywords]) => {
      keywords.forEach((keyword) => {
        if (content.includes(keyword)) {
          if (!wordFrequency[category]) {
            wordFrequency[category] = { count: 0, category: "value" };
          }
          wordFrequency[category].count++;
          totalWords++;
        }
      });
    });

    Object.entries(EMOTION_KEYWORDS).forEach(([category, keywords]) => {
      keywords.forEach((keyword) => {
        if (content.includes(keyword)) {
          if (!wordFrequency[category]) {
            wordFrequency[category] = { count: 0, category: "emotion" };
          }
          wordFrequency[category].count++;
          totalWords++;
        }
      });
    });

    // 檢查是否提到人名（簡單模式：常見稱呼）
    const personKeywords = ["我媽", "我爸", "我哥", "我姐", "我弟", "我妹", "朋友", "同事", "老闆", "老師"];
    personKeywords.forEach((person) => {
      if (content.includes(person)) {
        if (!wordFrequency[person]) {
          wordFrequency[person] = { count: 0, category: "person" };
        }
        wordFrequency[person].count++;
        totalWords++;
      }
    });

    // 提取具體名詞（可能的主題）
    words.forEach((word) => {
      if (word.length >= 2 && word.length <= 4) {
        // 排除常用詞
        const stopWords = ["今天", "昨天", "明天", "現在", "這個", "那個", "這些", "那些", "我們", "你們"];
        if (!stopWords.includes(word)) {
          if (!wordFrequency[word]) {
            wordFrequency[word] = { count: 0, category: "theme" };
          }
          wordFrequency[word].count++;
          totalWords++;
        }
      }
    });
  });

  // 轉換為詞雲格式，只顯示重要的詞（出現次數 > 1）
  const wordCloud: WordCloudItem[] = Object.entries(wordFrequency)
    .filter(([_, data]) => data.count >= 2) // 至少出現2次
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 20) // 最多20個詞
    .map(([word, data], index) => ({
      text: word,
      weight: Math.min(1, (data.count / (totalWords || 1)) * 10 + 0.3), // 權重0.3-1
      category: data.category as any,
    }));

  return wordCloud;
}

function getColorByCategory(category: string): string {
  switch (category) {
    case "value":
      return "text-emerald-600";
    case "emotion":
      return "text-blue-600";
    case "person":
      return "text-purple-600";
    case "theme":
      return "text-amber-600";
    default:
      return "text-foreground";
  }
}

export function CoreValuesWordCloud({ stories, isLoading = false }: CoreValuesWordCloudProps) {
  const wordCloud = stories ? extractCoreValues(stories) : [];

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-foreground mb-4">💭 你的核心價值與主題</h2>
      <Card className="bg-gradient-to-br from-white/80 to-white/60 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <Cloud className="w-4 h-4 text-primary" />
            最常出現在你故事中的主題
            <span className="ml-2 text-xs text-foreground/50">
              字越大代表出現越頻繁
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-wrap gap-2">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="h-6 bg-secondary/30 rounded animate-pulse" style={{ width: `${Math.random() * 80 + 40}px` }} />
              ))}
            </div>
          ) : wordCloud.length === 0 ? (
            <p className="text-sm text-foreground/60">記錄更多故事來發現你的核心價值</p>
          ) : (
            <div className="flex flex-wrap gap-3 items-center min-h-32">
              {wordCloud.map((item, index) => {
                const fontSize = item.weight * 1.5 + 0.875; // 1rem - 2.375rem
                return (
                  <div
                    key={index}
                    className={`inline-block ${getColorByCategory(item.category)} transition-all hover:scale-110`}
                    style={{
                      fontSize: `${fontSize}rem`,
                      fontWeight: item.weight > 0.7 ? "bold" : "normal",
                      textShadow: item.weight > 0.7 ? "0 1px 2px rgba(0,0,0,0.1)" : "none",
                    }}
                    title={`出現頻率: ${Math.round(item.weight * 100)}%`}
                  >
                    {item.text}
                  </div>
                );
              })}
            </div>
          )}

          {/* 圖例 */}
          {wordCloud.length > 0 && (
            <div className="mt-6 pt-4 border-t border-border flex flex-wrap gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-100 rounded-full" />
                <span className="text-emerald-700">核心價值</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-100 rounded-full" />
                <span className="text-blue-700">情感</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-100 rounded-full" />
                <span className="text-purple-700">關係</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-amber-100 rounded-full" />
                <span className="text-amber-700">主題</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
