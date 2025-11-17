import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Calendar, MessageCircle, Trash2, Archive, ArchiveRestore, Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface AIConversationHistoryProps {
  onSelectConversation?: (conversationId: number) => void;
  onDeleteConversation?: (conversationId: number) => void;
  onArchiveConversation?: (conversationId: number) => void;
}

export function AIConversationHistory({
  onSelectConversation,
  onDeleteConversation,
  onArchiveConversation,
}: AIConversationHistoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed" | "archived">("all");

  // Fetch conversations
  const { data: conversations, isLoading, refetch } = trpc.ai.listConversations.useQuery(
    {
      limit: 50,
      offset: 0,
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  const deleteConversationMutation = trpc.ai.deleteConversation.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const updateConversationMutation = trpc.ai.updateConversation.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const filteredConversations = conversations?.filter((conv) => {
    const matchesSearch =
      !searchQuery ||
      conv.id.toString().includes(searchQuery) ||
      (conv.extractedContent &&
        JSON.parse(conv.extractedContent).title.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === "all" || conv.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDelete = (conversationId: number) => {
    if (confirm("確定要刪除這個對話嗎？")) {
      deleteConversationMutation.mutate({ conversationId });
      onDeleteConversation?.(conversationId);
    }
  };

  const handleArchive = (conversationId: number) => {
    updateConversationMutation.mutate(
      {
        conversationId,
        updates: { status: "archived" },
      },
      {
        onSuccess: () => {
          onArchiveConversation?.(conversationId);
        },
      }
    );
  };

  const handleRestore = (conversationId: number) => {
    updateConversationMutation.mutate({
      conversationId,
      updates: { status: "active" },
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">進行中</Badge>;
      case "completed":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">已完成</Badge>;
      case "archived":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">已歸檔</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString("zh-TW", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-secondary rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-3 bg-secondary rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-secondary rounded w-full"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜索對話..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3 py-2 border border-input rounded-md bg-background"
        >
          <option value="all">全部狀態</option>
          <option value="active">進行中</option>
          <option value="completed">已完成</option>
          <option value="archived">已歸檔</option>
        </select>
      </div>

      {/* Conversations List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredConversations && filteredConversations.length > 0 ? (
          filteredConversations.map((conversation) => {
            const extracted = conversation.extractedContent
              ? JSON.parse(conversation.extractedContent)
              : null;
            const history = JSON.parse(conversation.conversationHistory);
            const lastMessage = history[history.length - 1];

            return (
              <Card
                key={conversation.id}
                className={cn(
                  "cursor-pointer transition-all hover:shadow-md",
                  conversation.status === "archived" && "opacity-75"
                )}
                onClick={() => onSelectConversation?.(conversation.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {extracted?.title || `對話 #${conversation.id}`}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-4 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(conversation.createdAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-3 w-3" />
                          {history.length} 條消息
                        </span>
                        {getStatusBadge(conversation.status)}
                      </CardDescription>
                    </div>
                    <div className="flex gap-1">
                      {conversation.status !== "archived" ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleArchive(conversation.id);
                          }}
                          title="歸檔"
                        >
                          <Archive className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRestore(conversation.id);
                          }}
                          title="恢復"
                        >
                          <ArchiveRestore className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(conversation.id);
                        }}
                        title="刪除"
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {extracted?.summary && (
                    <p className="text-sm text-muted-foreground mb-3">{extracted.summary}</p>
                  )}
                  {lastMessage && (
                    <p className="text-xs text-muted-foreground truncate">
                      最後: {lastMessage.content.substring(0, 100)}
                      {lastMessage.content.length > 100 ? "..." : ""}
                    </p>
                  )}
                  {extracted?.tags && extracted.tags.length > 0 && (
                    <div className="flex gap-1 flex-wrap mt-3">
                      {extracted.tags.slice(0, 3).map((tag: string, i: number) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-8">
              <MessageCircle className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">{searchQuery ? "沒有找到匹配的對話" : "還沒有對話記錄"}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
