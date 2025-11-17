import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Send, Check, X, Mic, MicOff, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { Streamdown } from "streamdown";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { ThemeToggle } from "@/components/ThemeToggle";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

interface ExtractedContent {
  title: string;
  content: string;
  mood: string;
  tags: string[];
  highlights: string[];
  summary: string;
}

export default function AIConversation() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();

  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [extractedContent, setExtractedContent] = useState<ExtractedContent | null>(null);
  const [showExtractedPreview, setShowExtractedPreview] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Voice input hook
  const { isListening, transcript, startListening, stopListening, resetTranscript, error: voiceError } = useVoiceInput();

  const startConversationMutation = trpc.ai.startConversation.useMutation();
  const sendMessageMutation = trpc.ai.sendMessage.useMutation();
  const extractContentMutation = trpc.ai.extractContent.useMutation();
  const saveAsStoryMutation = trpc.ai.saveAsStory.useMutation();

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  // Start conversation on mount
  useEffect(() => {
    if (user && !conversationId) {
      startConversationMutation.mutate(undefined, {
        onSuccess: (data) => {
          setConversationId(data.conversationId as number);
          setMessages([
            {
              role: "assistant",
              content: data.initialMessage,
              timestamp: new Date().toISOString(),
            },
          ]);
        },
        onError: (error) => {
          toast.error("無法開始對話");
          console.error(error);
        },
      });
    }
  }, [user, conversationId]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Update input when transcript changes
  useEffect(() => {
    if (transcript) {
      setInputMessage(transcript);
    }
  }, [transcript]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !conversationId || isLoading) return;

    const userMessage = inputMessage;
    setInputMessage("");
    resetTranscript();
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
        timestamp: new Date().toISOString(),
      },
    ]);

    setIsLoading(true);
    sendMessageMutation.mutate(
      { conversationId, message: userMessage },
      {
        onSuccess: (data) => {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: data.message,
              timestamp: new Date().toISOString(),
            },
          ]);
          setIsLoading(false);

          // Auto-suggest extraction after 3-5 messages
          if (data.messageCount >= 6 && data.messageCount % 2 === 0) {
            toast.success("對話已足夠，可以提取故事了！");
          }
        },
        onError: (error) => {
          toast.error("發送消息失敗");
          console.error(error);
          setIsLoading(false);
        },
      }
    );
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleExtractContent = async () => {
    if (!conversationId) return;

    setIsLoading(true);
    extractContentMutation.mutate(
      { conversationId },
      {
        onSuccess: (data) => {
          setExtractedContent(data);
          setShowExtractedPreview(true);
          setIsLoading(false);
          toast.success("故事精華已提取！");
        },
        onError: (error) => {
          toast.error("提取內容失敗");
          console.error(error);
          setIsLoading(false);
        },
      }
    );
  };

  const handleSaveAsStory = async () => {
    if (!conversationId || !extractedContent) return;

    setIsLoading(true);
    saveAsStoryMutation.mutate(
      {
        conversationId,
        extractedContent,
        visibility: "private",
      },
      {
        onSuccess: () => {
          toast.success("故事已保存！");
          setIsLoading(false);
          setTimeout(() => navigate("/dashboard"), 1000);
        },
        onError: (error) => {
          toast.error("保存故事失敗");
          console.error(error);
          setIsLoading(false);
        },
      }
    );
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:bg-gradient-to-br dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 py-6 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">AI 故事助手</h1>
            <p className="text-foreground/60 mt-2">用自然的對話方式記錄生活中的美好時刻</p>
          </div>
          <ThemeToggle />
        </div>

        {/* Messages Container */}
        <Card className="mb-6 h-96 overflow-y-auto bg-white/80 backdrop-blur-sm border-border">
          <div className="p-6 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-none"
                      : "bg-secondary text-foreground rounded-bl-none"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <Streamdown>{msg.content}</Streamdown>
                  ) : (
                    <p className="text-sm">{msg.content}</p>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-secondary text-foreground px-4 py-3 rounded-lg rounded-bl-none">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </Card>

        {/* Voice Status Indicator */}
        {isListening && (
          <div className="mb-4 p-3 bg-accent text-primary rounded-lg flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
            <span className="text-sm">正在聆聽...</span>
          </div>
        )}

        {voiceError && (
          <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
            {voiceError}
          </div>
        )}

        {/* Input Form */}
        {!showExtractedPreview ? (
          <form onSubmit={handleSendMessage} className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="告訴我今天發生的事..."
                disabled={isLoading}
                className="flex-1 bg-white/80 border-border"
              />
              <Button
                type="button"
                onClick={handleVoiceToggle}
                disabled={isLoading}
                className={isListening ? "bg-destructive text-white hover:shadow-md" : "bg-muted text-foreground hover:shadow-md"}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !inputMessage.trim()}
                className="bg-primary text-primary-foreground hover:shadow-md"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>

            {messages.length >= 6 && (
              <Button
                type="button"
                onClick={handleExtractContent}
                disabled={isLoading}
                className="w-full bg-accent text-primary hover:shadow-md"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    提取中...
                  </>
                ) : (
                  "提取故事精華"
                )}
              </Button>
            )}
          </form>
        ) : (
          // Extracted Content Preview
          <Card className="p-6 bg-white/80 backdrop-blur-sm border-border space-y-4">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-2">
                {extractedContent?.title}
              </h2>
              <p className="text-sm text-foreground/60 mb-4">{extractedContent?.summary}</p>
            </div>

            <div>
              <h3 className="font-semibold text-foreground mb-2">故事內容</h3>
              <p className="text-foreground/70 text-sm whitespace-pre-wrap">
                {extractedContent?.content}
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-foreground mb-2">情感</h3>
              <p className="text-foreground/70 text-sm">{extractedContent?.mood}</p>
            </div>

            <div>
              <h3 className="font-semibold text-foreground mb-2">標籤</h3>
              <div className="flex flex-wrap gap-2">
                {extractedContent?.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-accent text-primary rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleSaveAsStory}
                disabled={isLoading}
                className="flex-1 bg-accent text-primary hover:shadow-md"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    保存中...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    保存故事
                  </>
                )}
              </Button>
              <Button
                onClick={() => setShowExtractedPreview(false)}
                disabled={isLoading}
                variant="outline"
                className="border-border hover:bg-secondary"
              >
                <X className="w-4 h-4 mr-2" />
                返回對話
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
