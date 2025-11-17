import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Network, Users, Heart, TrendingUp } from "lucide-react";
import type { Story } from "@/hooks/useStoryStats";

interface RelationshipGraphProps {
  stories: Story[] | undefined;
  isLoading?: boolean;
}

interface Person {
  name: string;
  count: number;
  avgValence: number; // 平均愉悦度
  stories: number[]; // 出现的故事ID
  relationship: "family" | "friend" | "colleague" | "other";
}

// 提取故事中的人物
function extractPeopleFromStories(stories: Story[]): Person[] {
  if (!stories || stories.length === 0) return [];

  const peopleMap = new Map<string, Person>();

  // 常见人物称呼和名称
  const personKeywords = [
    // 家人
    { name: "媽媽", relationship: "family" as const },
    { name: "爸爸", relationship: "family" as const },
    { name: "父親", relationship: "family" as const },
    { name: "母親", relationship: "family" as const },
    { name: "哥哥", relationship: "family" as const },
    { name: "弟弟", relationship: "family" as const },
    { name: "姐姐", relationship: "family" as const },
    { name: "妹妹", relationship: "family" as const },
    { name: "老婆", relationship: "family" as const },
    { name: "老公", relationship: "family" as const },
    { name: "妻子", relationship: "family" as const },
    { name: "丈夫", relationship: "family" as const },
    { name: "兒子", relationship: "family" as const },
    { name: "女兒", relationship: "family" as const },
    { name: "奶奶", relationship: "family" as const },
    { name: "爺爺", relationship: "family" as const },
    { name: "外公", relationship: "family" as const },
    { name: "外婆", relationship: "family" as const },
    // 朋友
    { name: "朋友", relationship: "friend" as const },
    { name: "好友", relationship: "friend" as const },
    { name: "閨蜜", relationship: "friend" as const },
    { name: "兄弟", relationship: "friend" as const },
    { name: "姐妹", relationship: "friend" as const },
    // 同事
    { name: "同事", relationship: "colleague" as const },
    { name: "老闆", relationship: "colleague" as const },
    { name: "上司", relationship: "colleague" as const },
    { name: "主管", relationship: "colleague" as const },
    { name: "老師", relationship: "colleague" as const },
    { name: "同學", relationship: "colleague" as const },
  ];

  stories.forEach((story, storyIndex) => {
    const content = story.content + " " + (story.description || "");

    personKeywords.forEach(({ name, relationship }) => {
      const regex = new RegExp(name, "g");
      const matches = content.match(regex);

      if (matches) {
        if (!peopleMap.has(name)) {
          peopleMap.set(name, {
            name,
            count: 0,
            avgValence: 50,
            stories: [],
            relationship,
          });
        }

        const person = peopleMap.get(name)!;
        person.count += matches.length;

        if (!person.stories.includes(storyIndex)) {
          person.stories.push(storyIndex);
        }

        // 基于故事的情感评分计算对这个人的平均情感
        // 这里简化处理，使用关键词匹配
        let valence = 50;
        const positiveWords = ["开心", "快乐", "高兴", "喜欢", "感谢", "幸福", "美好", "温暖"];
        const negativeWords = ["难过", "伤心", "失望", "沮丧", "生气", "愤怒", "痛苦", "困难"];

        let positiveCount = 0;
        let negativeCount = 0;

        positiveWords.forEach(word => {
          if (content.includes(word)) positiveCount++;
        });
        negativeWords.forEach(word => {
          if (content.includes(word)) negativeCount++;
        });

        const contentValence = 50 + (positiveCount - negativeCount) * 5;
        person.avgValence = Math.round((person.avgValence + contentValence) / 2);
      }
    });
  });

  // 转换为数组并排序
  return Array.from(peopleMap.values())
    .filter(person => person.count >= 2) // 至少出现2次
    .sort((a, b) => b.count - a.count)
    .slice(0, 10); // 最多显示10个人
}

// 获取关系类型颜色
function getRelationshipColor(relationship: string): string {
  switch (relationship) {
    case "family":
      return "text-red-500 bg-red-50";
    case "friend":
      return "text-blue-500 bg-blue-50";
    case "colleague":
      return "text-green-500 bg-green-50";
    default:
      return "text-gray-500 bg-gray-50";
  }
}

export function RelationshipGraph({ stories, isLoading = false }: RelationshipGraphProps) {
  const people = extractPeopleFromStories(stories || []);

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-foreground mb-4">👥 人際關係網絡</h2>
      <Card className="bg-gradient-to-br from-white/80 to-white/60 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <Network className="w-4 h-4 text-primary" />
            從你的故事中發現的重要人物
            {people.length > 0 && (
              <span className="ml-2 text-xs text-foreground/50">
                分析 {stories?.length || 0} 個故事，找到 {people.length} 位重要人物
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-secondary/30 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : people.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-foreground/30 mx-auto mb-4" />
              <p className="text-foreground/60 mb-4">
                記錄更多故事來發現你的人際網絡
              </p>
              <p className="text-sm text-foreground/50">
                我們會自動分析你故事中提到的人物，如家人、朋友、同事等
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* 人物列表 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {people.map(person => {
                  const colorClass = getRelationshipColor(person.relationship);
                  const relationshipLabel = {
                    family: "家人",
                    friend: "朋友",
                    colleague: "同事",
                    other: "其他"
                  }[person.relationship];

                  // 计算情感倾向
                  let emotionLabel = "";
                  let emotionColor = "";
                  if (person.avgValence >= 60) {
                    emotionLabel = "積極情感";
                    emotionColor = "text-green-600";
                  } else if (person.avgValence <= 40) {
                    emotionLabel = "消極情感";
                    emotionColor = "text-red-600";
                  } else {
                    emotionLabel = "中性情感";
                    emotionColor = "text-gray-600";
                  }

                  return (
                    <div
                      key={person.name}
                      className="p-4 rounded-lg bg-background/50 border border-border hover:border-primary/30 transition-all hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-foreground text-lg">{person.name}</h3>
                          <span className={`text-xs px-2 py-1 rounded-full ${colorClass}`}>
                            {relationshipLabel}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary">
                            {person.count}
                          </div>
                          <div className="text-xs text-foreground/50">次提及</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <div className="text-foreground/60 mb-1">出現故事</div>
                          <div className="font-medium text-foreground">
                            {person.stories.length} 篇
                          </div>
                        </div>
                        <div>
                          <div className="text-foreground/60 mb-1">平均情感</div>
                          <div className={`font-medium ${emotionColor}`}>
                            {emotionLabel}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-border">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-3 h-3 text-foreground/50" />
                          <span className="text-xs text-foreground/60">
                            情感分數: {person.avgValence}/100
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 总结 */}
              {people.length > 0 && (
                <div className="mt-6 pt-4 border-t border-border">
                  <div className="flex items-center gap-2 mb-2">
                    <Heart className="w-4 h-4 text-red-500" />
                    <h4 className="font-semibold text-foreground">關係洞察</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    {['family', 'friend', 'colleague'].map(rel => {
                      const count = people.filter(p => p.relationship === rel).length;
                      const label = {
                        family: '家人',
                        friend: '朋友',
                        colleague: '同事'
                      }[rel as keyof typeof label];

                      return (
                        <div key={rel} className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-primary" />
                          <span className="text-foreground/70">
                            {label}: {count} 人
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 text-xs text-foreground/60">
                    💡 提示：你最常提到的人通常对你情绪影响最大
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
