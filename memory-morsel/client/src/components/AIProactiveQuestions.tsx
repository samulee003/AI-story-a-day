import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, RefreshCw } from "lucide-react";
import { trpc } from "@/lib/trpc";
import type { Story } from "@/hooks/useStoryStats";

interface AIProactiveQuestionsProps {
  stories: Story[] | undefined;
}

interface Question {
  id: string;
  text: string;
  context: string;
  type: "follow_up" | "exploration" | "reflection" | "goal_check";
}

export function AIProactiveQuestions({ stories }: AIProactiveQuestionsProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const generateQuestionsMutation = trpc.ai.generateQuestions.useMutation();

  // 生成主動提問
  const generateQuestions = async () => {
    if (!stories || stories.length === 0) return;

    setIsLoading(true);
    try {
      const recentStories = stories.slice(0, 10); // 最近 10 個故事
      const result = await generateQuestionsMutation.mutateAsync({
        stories: recentStories.map((s) => ({
          id: s.id,
          title: s.title,
          content: s.content,
          createdAt: s.createdAt,
          mood: s.mood || undefined,
        })),
      });

      setQuestions(result.questions);
      setHasGenerated(true);
    } catch (error) {
      console.error("生成問題失敗:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 當故事加載完成後自動生成
  useEffect(() => {
    if (stories && stories.length > 0 && !hasGenerated) {
      generateQuestions();
    }
  }, [stories]);

  if (!stories || stories.length === 0) {
    return null;
  }

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-foreground">🤔 AI 深度提問</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={generateQuestions}
          disabled={isLoading}
          className="text-foreground/70"
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          重新生成
        </Button>
      </div>

      <Card className="bg-gradient-to-br from-blue-50/50 to-purple-50/50 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-foreground/70 flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-primary" />
            基於你最近的故事，想和你聊聊...
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-secondary/30 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : questions.length === 0 ? (
            <p className="text-foreground/60 text-center py-4">
              記錄更多故事來獲得個性化提問
            </p>
          ) : (
            <div className="space-y-4">
              {questions.map((question) => (
                <div
                  key={question.id}
                  className="p-4 rounded-lg bg-white/70 border border-border hover:border-primary/30 transition-all hover:shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-foreground/80 mb-2">{question.text}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-foreground/50">
                          {question.context}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-primary hover:text-primary/80"
                          onClick={() => {
                            // 導航到 AI 對話頁面並帶入問題
                            window.location.href = `/ai-conversation?prompt=${encodeURIComponent(
                              question.text
                            )}`;
                          }}
                        >
                          回答
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
