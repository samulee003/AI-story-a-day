import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { BookOpen, Sparkles, Heart } from "lucide-react";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate("/dashboard");
    }
  }, [loading, isAuthenticated, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      {/* Navigation */}
      <nav className="border-b border-border bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <img src={APP_LOGO} alt={APP_TITLE} className="w-8 h-8" />
            <span className="text-xl font-semibold text-foreground">{APP_TITLE}</span>
          </div>
          <Button
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-primary text-primary-foreground hover:shadow-md"
          >
            登入
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
            拾光手札
          </h1>
          <p className="text-xl text-foreground/70 mb-8">
            用自然的對話方式，記錄生活中最美好的時刻
          </p>
          <p className="text-lg text-foreground/60 mb-12 leading-relaxed">
            與 AI 進行溫暖的對話，它會幫助你發現生活中值得記錄的故事，
            自動提取精華內容，讓你的回憶永遠閃閃發光。
          </p>

          <Button
            onClick={() => window.location.href = getLoginUrl()}
            size="lg"
            className="bg-primary text-primary-foreground hover:shadow-lg text-lg px-8 py-6"
          >
            開始記錄故事
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white/40 backdrop-blur-sm border-t border-b border-border">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <h2 className="text-3xl font-bold text-center text-foreground mb-16">
            為什麼選擇拾光手札
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center">
                  <Heart className="w-8 h-8 text-primary" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                自然對話記錄
              </h3>
              <p className="text-foreground/60">
                不需要刻意組織語言，就像和朋友聊天一樣，自然地分享你的故事
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                AI 智能提取
              </h3>
              <p className="text-foreground/60">
                AI 會自動理解你的故事，提取精華內容，生成優美的記錄
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-primary" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                永久保存回憶
              </h3>
              <p className="text-foreground/60">
                所有故事都安全地保存在你的私人空間，隨時可以回顧和分享
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-6">
            準備好開始了嗎？
          </h2>
          <p className="text-lg text-foreground/60 mb-8">
            加入我們，用最自然的方式記錄生活的美好
          </p>
          <Button
            onClick={() => window.location.href = getLoginUrl()}
            size="lg"
            className="bg-primary text-primary-foreground hover:shadow-lg text-lg px-8 py-6"
          >
            立即開始
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white/30 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8 text-center text-foreground/60">
          <p>© 2025 拾光手札. 所有權利保留。</p>
        </div>
      </footer>
    </div>
  );
}
