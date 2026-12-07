import { LoggerService, Injectable } from '@nestjs/common';
import pino from 'pino';

function resolvePrettyTransport() {
  if (process.env.NODE_ENV === 'production') {
    return undefined;
  }
  try {
    require.resolve('pino-pretty');
    return {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
      },
    };
  } catch {
    return undefined;
  }
}

@Injectable()
export class PinoLoggerService implements LoggerService {
  private logger = pino({
    level: process.env.LOG_LEVEL || 'info',
    transport: resolvePrettyTransport(),
  });

  log(message: any, ...optionalParams: any[]) {
    if (optionalParams.length > 0) {
      this.logger.info({ context: optionalParams[0] }, message);
    } else {
      this.logger.info(message);
    }
  }

  error(message: any, ...optionalParams: any[]) {
    if (optionalParams.length > 0) {
      const trace = optionalParams[0];
      const context = optionalParams[1];
      this.logger.error({ trace, context }, message);
    } else {
      this.logger.error(message);
    }
  }

  warn(message: any, ...optionalParams: any[]) {
    if (optionalParams.length > 0) {
      this.logger.warn({ context: optionalParams[0] }, message);
    } else {
      this.logger.warn(message);
    }
  }

  debug(message: any, ...optionalParams: any[]) {
    if (optionalParams.length > 0) {
      this.logger.debug({ context: optionalParams[0] }, message);
    } else {
      this.logger.debug(message);
    }
  }

  verbose(message: any, ...optionalParams: any[]) {
    if (optionalParams.length > 0) {
      this.logger.trace({ context: optionalParams[0] }, message);
    } else {
      this.logger.trace(message);
    }
  }
}
