import { cn } from "@/lib/utils";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import { Component, ReactNode, ErrorInfo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error Boundary component that catches JavaScript errors anywhere in the component tree
 * and displays a fallback UI instead of crashing the app
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log the error to an error reporting service in production
    console.error("[ErrorBoundary] Component error:", error, errorInfo);

    this.setState({
      errorInfo,
    });

    // Log to server in production (optional)
    if (process.env.NODE_ENV === "production") {
      // Could send to error tracking service like Sentry
      // fetch('/api/errors', {
      //   method: 'POST',
      //   body: JSON.stringify({
      //     error: error.toString(),
      //     componentStack: errorInfo.componentStack,
      //     url: window.location.href,
      //   }),
      // });
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:bg-gradient-to-br dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 flex items-center justify-center p-4">
          <Card className="max-w-2xl w-full bg-white/80 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="text-3xl text-foreground flex items-center gap-3">
                <AlertTriangle className="text-destructive" size={40} />
                出错了
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-foreground/70 text-lg">
                很抱歉，出现了一个错误。页面可能无法正常工作。
              </p>

              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm text-foreground/60 mb-2">错误信息：</p>
                <p className="text-destructive font-mono text-sm">
                  {this.state.error?.message || "未知错误"}
                </p>
              </div>

              {process.env.NODE_ENV === "development" && this.state.errorInfo && (
                <div className="bg-muted p-4 rounded-lg overflow-x-auto">
                  <p className="text-sm text-foreground/60 mb-2">组件堆栈：</p>
                  <pre className="text-xs text-muted-foreground whitespace-pre-wrap">
                    {this.state.errorInfo.componentStack}
                  </pre>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={this.handleReload}
                  className="bg-primary text-primary-foreground hover:shadow-md flex-1 sm:flex-none"
                  aria-label="刷新页面"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  刷新页面
                </Button>
                <Button
                  variant="outline"
                  onClick={this.handleGoHome}
                  className="border-border hover:bg-secondary flex-1 sm:flex-none"
                  aria-label="返回首页"
                >
                  <Home className="mr-2 h-4 w-4" />
                  返回首页
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                💡 如果问题持续存在，请尝试清除浏览器缓存或联系技术支持
              </p>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
