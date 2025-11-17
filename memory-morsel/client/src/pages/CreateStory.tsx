import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RichTextEditor } from "@/components/RichTextEditor";

export default function CreateStory() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  // State for form
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [description, setDescription] = useState("");
  const [mood, setMood] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public" | "shared">("private");

  // Use useEffect to handle navigation, not in render phase
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Create story mutation
  const createStoryMutation = trpc.story.create.useMutation({
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["story", "list"] });
      navigate("/dashboard");
    },
  });

  const handleCreate = () => {
    if (!title.trim() || !content.trim()) {
      alert("請填寫標題和內容");
      return;
    }

    createStoryMutation.mutate({
      title,
      content,
      description,
      mood,
      visibility,
    });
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:bg-gradient-to-br dark:from-slate-900 dark:via-slate-800 dark:to-slate-700">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">新增故事</h1>
          <p className="text-gray-600 mt-1">記錄你今天的美好時光</p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>故事詳情</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                標題 <span className="text-red-500">*</span>
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="給你的故事起個標題"
                className="text-lg"
              />
            </div>

            {/* Content with Rich Text Editor */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                內容 <span className="text-red-500">*</span>
              </label>
              <RichTextEditor
                content={content}
                onChange={setContent}
                placeholder="詳細描述你的故事...可使用加粗、斜体、列表等格式..."
              />
              <p className="text-xs text-muted-foreground mt-2">
                提示：使用工具栏可以格式化文本，添加标题、列表等
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">描述（可選）</label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="簡短描述這個故事"
              />
            </div>

            {/* Mood */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">心情（可選）</label>
              <Input
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                placeholder="例如：開心、感動、思考"
              />
            </div>

            {/* Visibility */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">可見性</label>
              <Select value={visibility} onValueChange={(value) => setVisibility(value as "private" | "public" | "shared")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">私密（只有你能看）</SelectItem>
                  <SelectItem value="public">公開（所有人能看）</SelectItem>
                  <SelectItem value="shared">已分享（特定人能看）</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4">
              <Button
                onClick={handleCreate}
                disabled={createStoryMutation.isPending || !title.trim() || !content.trim()}
                size="lg"
              >
                <Save className="mr-2 h-4 w-4" />
                {createStoryMutation.isPending ? "保存中..." : "保存故事"}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/dashboard")}
                size="lg"
              >
                取消
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
