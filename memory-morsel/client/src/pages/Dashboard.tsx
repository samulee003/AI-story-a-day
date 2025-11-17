import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, Search, Trash2, Edit2, MessageCircle, Calendar, Filter, ChevronDown } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useStoryStats } from "@/hooks/useStoryStats";
import { StatsCards } from "@/components/StatsCards";
import { AffectiveInsights } from "@/components/AffectiveInsights";
import { CoreValuesWordCloud } from "@/components/CoreValuesWordCloud";
import { StoryThemeClustering } from "@/components/StoryThemeClustering";
import { AIProactiveQuestions } from "@/components/AIProactiveQuestions";
import { AnimatedCard } from "@/components/AnimatedCard";
import { AffectiveRadarChart } from "@/components/AffectiveRadarChart";
import { RelationshipGraph } from "@/components/RelationshipGraph";
import { LifeMeaningDashboard } from "@/components/LifeMeaningDashboard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AIConversationHistory } from "@/components/AIConversationHistory";
import { EmotionalInsightsPanel } from "@/components/EmotionalInsightsPanel";
import { useSanitizedHtml } from "@/lib/sanitize";

export default function Dashboard() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [moodFilter, setMoodFilter] = useState<string>("");
  const [visibilityFilter, setVisibilityFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState("createdAt");
  const queryClient = useQueryClient();

  // Use useEffect to handle navigation, not in render phase
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Fetch stories with advanced filtering
  const { data: stories, isLoading, error } = trpc.story.list.useQuery(
    {
      limit: 50,
      offset: 0,
      search: searchQuery || undefined,
      mood: moodFilter || undefined,
      visibility: visibilityFilter || undefined,
      sortBy: sortBy as any,
    },
    { enabled: isAuthenticated && !authLoading }
  );

  // Fetch tags for filter
  const { data: tags } = trpc.tag.list.useQuery(undefined, {
    enabled: isAuthenticated && !authLoading,
  });

  // Delete story mutation
  const deleteStoryMutation = trpc.story.delete.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["story", "list"] });
    },
    onError: (error) => {
      console.error("刪除故事失敗:", error);
      alert("刪除故事失敗，請稍後再試。");
    },
  });

  const handleDeleteStory = (storyId: number) => {
    if (confirm("確定要刪除這個故事嗎？")) {
      deleteStoryMutation.mutate({ id: storyId });
    }
  };

  // Filter stories based on search query
  const filteredStories = stories?.filter((story) =>
    story.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    story.content.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect via useEffect)
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:bg-gradient-to-br dark:from-slate-900 dark:via-slate-800 dark:to-slate-700">
      {/* Header */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold text-foreground">拾光手札</h1>
              <p className="text-foreground/60 mt-2">一起來紀錄每天生活瞬間的美好</p>
            </div>
            <div className="flex gap-2 items-center">
              <ThemeToggle />
              <Button
                onClick={() => navigate("/timeline")}
                size="lg"
                className="bg-secondary text-foreground hover:shadow-md"
              >
                <Calendar className="mr-2 h-4 w-4" />
                時間軸
              </Button>
              <Button
                onClick={() => navigate("/ai-conversation")}
                size="lg"
                className="bg-accent text-foreground hover:shadow-md"
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                AI 故事助手
              </Button>
              <Button
                onClick={() => navigate("/story/new")}
                size="lg"
                className="bg-primary text-primary-foreground hover:shadow-md"
              >
                <Plus className="mr-2 h-4 w-4" />
                新增故事
              </Button>
            </div>
          </div>

          {/* Search Bar with Advanced Filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-foreground/40" />
              <Input
                placeholder="搜尋故事..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/80 border-border"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="border-border hover:bg-secondary"
              >
                <Filter className="mr-2 h-4 w-4" />
                篩選
                <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </Button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 text-sm border border-input rounded-md bg-background"
              >
                <option value="createdAt">按創建時間</option>
                <option value="updatedAt">按更新時間</option>
                <option value="aiScore">按AI評分</option>
              </select>
            </div>

            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-white/60 backdrop-blur-sm rounded-lg border border-border">
                <select
                  value={moodFilter}
                  onChange={(e) => setMoodFilter(e.target.value)}
                  className="px-3 py-2 text-sm border border-input rounded-md bg-background"
                >
                  <option value="">全部情感</option>
                  <option value="開心">開心</option>
                  <option value="快樂">快樂</option>
                  <option value="興奮">興奮</option>
                  <option value="滿足">滿足</option>
                  <option value="平靜">平靜</option>
                  <option value="難過">難過</option>
                  <option value="沮喪">沮喪</option>
                  <option value="生氣">生氣</option>
                </select>

                <select
                  value={visibilityFilter}
                  onChange={(e) => setVisibilityFilter(e.target.value)}
                  className="px-3 py-2 text-sm border border-input rounded-md bg-background"
                >
                  <option value="">全部可見性</option>
                  <option value="private">私密</option>
                  <option value="public">公開</option>
                  <option value="shared">已分享</option>
                </select>

                <select
                  value={""}
                  onChange={(e) => {
                    // Tag filter would require additional API parameter
                    console.log("Tag filter selected:", e.target.value);
                  }}
                  className="px-3 py-2 text-sm border border-input rounded-md bg-background"
                >
                  <option value="">全部標籤</option>
                  {tags?.map((tag) => (
                    <option key={tag.id} value={tag.id}>
                      {tag.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards and Insights */}
      <div className="container mx-auto px-4 py-8">
        <StatsCards stats={useStoryStats(stories)} isLoading={isLoading} />
        <div className="mt-8">
          <LifeMeaningDashboard stories={stories} isLoading={isLoading} />
        </div>
        <div className="mt-8">
          <AffectiveInsights stories={stories} isLoading={isLoading} />
        </div>
        <div className="mt-8">
          <CoreValuesWordCloud stories={stories} isLoading={isLoading} />
        </div>
        <div className="mt-8">
          <AffectiveRadarChart stories={stories} isLoading={isLoading} />
        </div>
        <div className="mt-8">
          <RelationshipGraph stories={stories} isLoading={isLoading} />
        </div>
        <div className="mt-8">
          <StoryThemeClustering stories={stories} isLoading={isLoading} />
        </div>
        <div className="mt-8">
          <AIProactiveQuestions stories={stories} />
        </div>
        <div className="mt-8">
          <AIConversationHistory
            onSelectConversation={(id) => navigate(`/ai-conversation?resume=${id}`)}
            onDeleteConversation={() => {}}
            onArchiveConversation={() => {}}
          />
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-0">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : error ? (
          <Card className="border-destructive bg-white/60">
            <CardHeader>
              <CardTitle className="text-destructive">錯誤</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/70">無法加載故事。請稍後再試。</p>
            </CardContent>
          </Card>
        ) : filteredStories.length === 0 ? (
          <Card className="border-dashed bg-white/40 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center h-64">
              <p className="text-foreground/60 text-lg mb-4">
                {stories?.length === 0 ? "還沒有故事，開始記錄你的第一個故事吧！" : "沒有找到符合條件的故事"}
              </p>
              {stories?.length === 0 && (
                <Button 
                  onClick={() => navigate("/story/new")}
                  className="bg-primary text-primary-foreground hover:shadow-md"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  新增第一個故事
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredStories.map((story, index) => (
              <AnimatedCard
                key={story.id}
                className="hover:shadow-md cursor-pointer bg-white/80 backdrop-blur-sm border-border hover:border-primary/30"
                onClick={() => navigate(`/story/${story.id}`)}
                index={index}
              >
                <Card>
                <CardHeader>
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <CardTitle className="line-clamp-2 text-foreground">{story.title}</CardTitle>
                      <CardDescription className="mt-2 text-foreground/60">
                        {new Date(story.createdAt).toLocaleDateString("zh-TW", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </CardDescription>
                    </div>
                    {story.isRecommended ? (
                      <span className="inline-flex items-center rounded-full bg-accent px-2 py-1 text-xs font-medium text-primary">
                        推薦
                      </span>
                    ) : null}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground/70 line-clamp-3" dangerouslySetInnerHTML={useSanitizedHtml(story.content)} />
                  {story.mood && (
                    <div className="mt-4">
                      <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-sm font-medium text-foreground/70">
                        {story.mood}
                      </span>
                    </div>
                  )}
                </CardContent>
                <div className="px-6 py-4 border-t border-border flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/story/${story.id}`);
                    }}
                    className="border-border hover:bg-secondary"
                    aria-label={`編輯故事：${story.title}`}
                  >
                    <Edit2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive border-border hover:bg-red-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteStory(story.id);
                    }}
                    disabled={deleteStoryMutation.isPending}
                    aria-label={`刪除故事：${story.title}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
              </AnimatedCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
