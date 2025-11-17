import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save, Trash2, CheckCircle, Brain, Heart, Shield } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAutoSave } from "@/hooks/useAutoSave";
import { toast } from "sonner";
import { RichTextEditor } from "@/components/RichTextEditor";
import { useSanitizedHtml } from "@/lib/sanitize";

interface StoryDetailProps {
  params: { id: string };
}

export default function StoryDetail({ params }: StoryDetailProps) {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [location, navigate] = useLocation();
  const storyId = parseInt(params.id, 10);
  const queryClient = useQueryClient();

  // State for form
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [description, setDescription] = useState("");
  const [mood, setMood] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public" | "shared">("private");
  const [isEditing, setIsEditing] = useState(false);

  // Use useEffect to handle navigation, not in render phase
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Fetch story
  const { data: story, isLoading, error } = trpc.story.get.useQuery(
    { id: storyId },
    { enabled: !authLoading && isAuthenticated }
  );

  // Update story mutation
  const updateStoryMutation = trpc.story.update.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["story", "get"] });
      queryClient.invalidateQueries({ queryKey: ["story", "list"] });
      setIsEditing(false);
    },
  });

  // Delete story mutation
  const deleteStoryMutation = trpc.story.delete.useMutation({
    onSuccess: () => {
      navigate("/dashboard");
    },
  });

  // Populate form when story loads
  useEffect(() => {
    if (story) {
      setTitle(story.title);
      setContent(story.content);
      setDescription(story.description || "");
      setMood(story.mood || "");
      setVisibility(story.visibility as "private" | "public" | "shared");
    }
  }, [story]);

  // Auto save functionality
  const autoSave = useAutoSave({
    data: { title, content, description, mood, visibility },
    enabled: isEditing && !!story,
    interval: 3000, // 3 seconds
    onSave: async (data) => {
      if (!story) return;
      updateStoryMutation.mutate({
        id: storyId,
        ...data,
      });
      toast.success("已自動保存");
    },
    onError: (error) => {
      toast.error(`自動保存失敗: ${error.message}`);
    },
  });

  const handleSave = () => {
    updateStoryMutation.mutate({
      id: storyId,
      title,
      content,
      description,
      mood,
      visibility,
    });
  };

  const handleDelete = () => {
    if (confirm("確定要刪除這個故事嗎？")) {
      deleteStoryMutation.mutate({ id: storyId });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect via useEffect)
  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !story) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="mb-6" aria-label="返回儀表板">
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            返回
          </Button>
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-900">錯誤</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-red-800">無法加載故事。請稍後再試。</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:bg-gradient-to-br dark:from-slate-900 dark:via-slate-800 dark:to-slate-700">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回
          </Button>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">編輯故事</h1>
              <p className="text-gray-600 mt-1">
                創建於 {new Date(story.createdAt).toLocaleDateString("zh-TW")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Auto-save Status */}
              {isEditing && (
                <div className="flex items-center gap-2">
                  {autoSave.isSaving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-gray-300 border-t-primary rounded-full animate-spin" />
                      <span className="text-sm text-gray-500">保存中...</span>
                    </>
                  ) : autoSave.hasUnsavedChanges ? (
                    <span className="text-sm text-amber-600">有未保存的更改</span>
                  ) : autoSave.lastSaved ? (
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-green-600">
                        已自動保存
                      </span>
                    </div>
                  ) : null}
                </div>
              )}
              <div className="flex gap-2">
              {isEditing && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false);
                    setTitle(story.title);
                    setContent(story.content);
                    setDescription(story.description || "");
                    setMood(story.mood || "");
                    setVisibility(story.visibility as "private" | "public" | "shared");
                  }}
                  aria-label="取消編輯"
                >
                  取消
                </Button>
              )}
              <Button
                onClick={() => setIsEditing(!isEditing)}
                variant={isEditing ? "default" : "outline"}
                aria-label={isEditing ? "編輯模式中" : "開始編輯故事"}
              >
                {isEditing ? "編輯中" : "編輯"}
              </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>故事詳情</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">標題</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={!isEditing}
                className="text-lg"
              />
            </div>

            {/* Content with Rich Text Editor */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">內容</label>
              {isEditing ? (
                <RichTextEditor
                  content={content}
                  onChange={setContent}
                  placeholder="詳細描述你的故事...可使用加粗、斜体、列表等格式..."
                  disabled={!isEditing}
                />
              ) : (
                <div
                  className="prose prose-sm sm:prose-base max-w-none p-4 border border-input rounded-md bg-muted/30 min-h-[200px]"
                  dangerouslySetInnerHTML={useSanitizedHtml(content)}
                />
              )}
              {!isEditing && (
                <p className="text-xs text-muted-foreground mt-2">
                  點擊「編輯」按鈕來修改內容
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">描述（可選）</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={!isEditing}
                placeholder="簡短描述這個故事"
              />
            </div>

            {/* Mood */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">心情（可選）</label>
              <Input
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                disabled={!isEditing}
                placeholder="例如：開心、感動、思考"
              />
            </div>

            {/* Visibility */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">可見性</label>
              <Select value={visibility} onValueChange={(value) => setVisibility(value as "private" | "public" | "shared")} disabled={!isEditing}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">私密</SelectItem>
                  <SelectItem value="public">公開</SelectItem>
                  <SelectItem value="shared">已分享</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* AI Score */}
            {story.aiScore != null && story.aiScore > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">AI 評分</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${story.aiScore}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-700">{story.aiScore}/100</span>
                </div>
              </div>
            )}

            {/* Affective Dimensions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Heart className="w-4 h-4 text-red-500" />
                  愉悅度 (Valence)
                </label>
                <div className="flex items-baseline gap-2">
                  {story.valence != null && story.valence !== 0 ? (
                    <>
                      <span className="text-2xl font-bold">
                        {Math.round(((story.valence as number) + 1) * 50)}%
                      </span>
                      <span className={`text-sm font-medium ${
                        story.valence > 0.2 ? 'text-green-600' :
                        story.valence < -0.2 ? 'text-red-600' : 'text-amber-600'
                      }`}>
                        {story.valence > 0.2 ? '正向' :
                         story.valence < -0.2 ? '負向' : '中性'}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-gray-500">尚未分析</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Brain className="w-4 h-4 text-blue-500" />
                  激發度 (Arousal)
                </label>
                <div className="flex items-baseline gap-2">
                  {story.arousal != null && story.arousal !== 0 ? (
                    <>
                      <span className="text-2xl font-bold">
                        {Math.round(((story.arousal as number) + 1) * 50)}%
                      </span>
                      <span className={`text-sm font-medium ${
                        story.arousal > 0.3 ? 'text-orange-600' :
                        story.arousal < -0.3 ? 'text-blue-600' : 'text-purple-600'
                      }`}>
                        {story.arousal > 0.3 ? '高激發' :
                         story.arousal < -0.3 ? '低激發' : '中等'}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-gray-500">尚未分析</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-purple-500" />
                  主導度 (Dominance)
                </label>
                <div className="flex items-baseline gap-2">
                  {story.dominance != null && story.dominance !== 0 ? (
                    <>
                      <span className="text-2xl font-bold">
                        {Math.round(((story.dominance as number) + 1) * 50)}%
                      </span>
                      <span className={`text-sm font-medium ${
                        story.dominance > 0.3 ? 'text-green-600' :
                        story.dominance < -0.3 ? 'text-gray-600' : 'text-blue-600'
                      }`}>
                        {story.dominance > 0.3 ? '高控制' :
                         story.dominance < -0.3 ? '低控制' : '中等'}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-gray-500">尚未分析</span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} disabled={updateStoryMutation.isPending} aria-label={updateStoryMutation.isPending ? "保存中" : "保存故事"}>
                  <Save className="mr-2 h-4 w-4" aria-hidden="true" />
                  {updateStoryMutation.isPending ? "保存中..." : "保存"}
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteStoryMutation.isPending}
                  aria-label={deleteStoryMutation.isPending ? "刪除中" : "刪除故事"}
                >
                  <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                  {deleteStoryMutation.isPending ? "刪除中..." : "刪除"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
