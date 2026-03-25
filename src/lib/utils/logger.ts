/**
 * Logger centralizado para evitar logs em produção e estruturar mensagens
 */

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogData {
  [key: string]: any;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV !== 'production';

  private log(level: LogLevel, message: string, data?: LogData) {
    if (!this.isDevelopment && level === 'debug') {
      return; // Não loga debug em produção
    }

    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

    switch (level) {
      case 'error':
        console.error(logMessage, data || '');
        // TODO: Em produção, enviar para serviço de monitoramento (Sentry, etc)
        break;
      case 'warn':
        if (this.isDevelopment) {
          console.warn(logMessage, data || '');
        }
        break;
      case 'info':
        if (this.isDevelopment) {
          console.info(logMessage, data || '');
        }
        break;
      case 'debug':
        if (this.isDevelopment) {
          console.log(logMessage, data || '');
        }
        break;
    }
  }

  info(message: string, data?: LogData) {
    this.log('info', message, data);
  }

  warn(message: string, data?: LogData) {
    this.log('warn', message, data);
  }

  error(message: string, data?: LogData) {
    this.log('error', message, data);
  }

  debug(message: string, data?: LogData) {
    this.log('debug', message, data);
  }
}

export const logger = new Logger();
