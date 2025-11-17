import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { BookOpen, MessageCircle, Heart, Users, TrendingUp, Sparkles, ChevronRight, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";

interface WelcomeOnboardingProps {
  isOpen: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  action?: string;
}

const steps: OnboardingStep[] = [
  {
    id: "welcome",
    title: "歡迎來到拾光手帖",
    description: "這是你的個人敘事教練，幫助你從日常碎片中發現生命意義。讓我們用3分鐘了解如何開始。",
    icon: <Sparkles className="w-6 h-6" />,
  },
  {
    id: "record",
    title: "自然地記錄故事",
    description: "不需要刻意組織語言。就像和朋友聊天一樣，語音或文字分享你的經歷，AI會幫你提取精華。",
    icon: <MessageCircle className="w-6 h-6" />,
    action: "嘗試 AI 對話",
  },
  {
    id: "insights",
    title: "獲得智能洞察",
    description: "我們會分析你的情感模式、核心價值和人生主題，幫你看見自己未曾發現的模式。",
    icon: <TrendingUp className="w-6 h-6" />,
    action: "查看示例",
  },
  {
    id: "moments",
    title: "珍藏每個時刻",
    description: "無論大小，每個故事都值得記錄。時間軸視圖讓你回望生命旅程，發現成長軌跡。",
    icon: <BookOpen className="w-6 h-6" />,
    action: "開始記錄",
  },
  {
    id: "complete",
    title: "準備好了嗎？",
    description: "你已經了解所有功能。現在，讓我們記錄第一個故事，開始這場自我發現的旅程。",
    icon: <Heart className="w-6 h-6" />,
    action: "開始使用",
  },
];

export function WelcomeOnboarding({ isOpen, onComplete, onSkip }: WelcomeOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [, navigate] = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => setIsVisible(true), 100);
    } else {
      setIsVisible(false);
      setCurrentStep(0);
    }
  }, [isOpen]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    onComplete();
    // 引导用户到 AI 对话页面
    setTimeout(() => {
      navigate("/ai-conversation");
    }, 300);
  };

  const handleAction = () => {
    const step = steps[currentStep];
    switch (step.id) {
      case "record":
        handleComplete();
        break;
      case "moments":
        navigate("/timeline");
        onComplete();
        break;
      case "complete":
        handleComplete();
        break;
      default:
        handleNext();
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="w-full max-w-lg mx-4"
          >
            <Card className="bg-gradient-to-br from-white/95 to-white/90 backdrop-blur-xl border-border shadow-2xl">
              {/* Header */}
              <CardHeader className="relative pb-4">
                <div className="absolute top-4 right-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onSkip}
                    className="text-foreground/50 hover:text-foreground"
                    aria-label="跳過引導"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary"
                  >
                    {steps[currentStep].icon}
                  </motion.div>
                  <div className="flex-1">
                    <CardTitle className="text-xl font-bold">
                      {steps[currentStep].title}
                    </CardTitle>
                    <div className="mt-2">
                      <Progress value={progress} className="h-1" />
                    </div>
                  </div>
                </div>
              </CardHeader>

              {/* Content */}
              <CardContent>
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="mb-6"
                >
                  <p className="text-foreground/80 text-lg leading-relaxed">
                    {steps[currentStep].description}
                  </p>
                </motion.div>

                {/* Dots indicator */}
                <div className="flex justify-center gap-2 mb-6">
                  {steps.map((_, index) => (
                    <motion.div
                      key={index}
                      initial={{ scale: 1 }}
                      animate={{
                        scale: index === currentStep ? 1.5 : 1,
                        backgroundColor: index === currentStep ? "rgb(var(--primary))" : "rgb(229, 231, 235)",
                      }}
                      transition={{ duration: 0.2 }}
                      className={`w-2 h-2 rounded-full ${
                        index === currentStep ? "bg-primary" : "bg-border"
                      }`}
                    />
                  ))}
                </div>
              </CardContent>

              {/* Footer */}
              <div className="px-6 pb-6">
                <div className="flex justify-between items-center">
                  <Button
                    variant="ghost"
                    onClick={handlePrevious}
                    disabled={currentStep === 0}
                    className="text-foreground/70"
                  >
                    上一步
                  </Button>

                  <div className="flex gap-2">
                    {steps[currentStep].action && (
                      <Button
                        onClick={handleAction}
                        className="bg-accent text-foreground hover:shadow-md"
                      >
                        {steps[currentStep].action}
                      </Button>
                    )}
                    <Button
                      onClick={handleNext}
                      className="bg-primary text-primary-foreground hover:shadow-lg"
                    >
                      {currentStep === steps.length - 1 ? "完成" : "下一步"}
                      <ChevronRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// 检查是否为新用户
export function useIsNewUser() {
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    const hasCompletedOnboarding = localStorage.getItem("hasCompletedOnboarding");
    const hasStories = localStorage.getItem("hasStories");

    // 如果没有完成引导且没有故事，认为是新用户
    if (!hasCompletedOnboarding && !hasStories) {
      setIsNewUser(true);
    }
  }, []);

  const markAsOldUser = () => {
    setIsNewUser(false);
    localStorage.setItem("hasCompletedOnboarding", "true");
  };

  return { isNewUser, markAsOldUser };
}

// 空状态提示组件
export function EmptyStateWelcome({ title, description, actionText, onAction }: {
  title: string;
  description: string;
  actionText: string;
  onAction: () => void;
}) {
  return (
    <Card className="border-dashed bg-white/40 backdrop-blur-sm">
      <CardContent className="flex flex-col items-center justify-center h-64">
        <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mb-4">
          <BookOpen className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-foreground font-semibold mb-2">{title}</h3>
        <p className="text-foreground/60 text-center mb-4 max-w-sm">{description}</p>
        <Button onClick={onAction} className="bg-primary text-primary-foreground hover:shadow-md">
          {actionText}
        </Button>
      </CardContent>
    </Card>
  );
}
