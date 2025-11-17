/**
 * Structured logging system for the application
 * Provides consistent logging across the backend
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, any>;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === "development";

  private formatEntry(entry: LogEntry): string {
    const { timestamp, level, message, context, error } = entry;
    const contextStr = context ? ` | ${JSON.stringify(context)}` : "";
    const errorStr = error ? ` | Error: ${error.name}: ${error.message}` : "";
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${contextStr}${errorStr}`;
  }

  private log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : undefined,
    };

    const formatted = this.formatEntry(entry);

    // Output to console in development
    if (this.isDevelopment) {
      const consoleMethod = level === "error" ? console.error : 
                           level === "warn" ? console.warn : 
                           console.log;
      consoleMethod(formatted);
    }

    // In production, you might want to send logs to a service
    // For now, we'll just log to console
    if (level === "error") {
      console.error(formatted);
    }
  }

  debug(message: string, context?: Record<string, any>) {
    this.log("debug", message, context);
  }

  info(message: string, context?: Record<string, any>) {
    this.log("info", message, context);
  }

  warn(message: string, context?: Record<string, any>) {
    this.log("warn", message, context);
  }

  error(message: string, error?: Error, context?: Record<string, any>) {
    this.log("error", message, context, error);
  }
}

export const logger = new Logger();
