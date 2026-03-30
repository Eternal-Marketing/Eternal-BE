import { Request, Response, NextFunction } from 'express';
import Logger from '../utils/logger';
import ENV from '../common/constants/ENV';
import { redactSensitiveData } from '../utils/redact';

export interface AppError extends Error {
  statusCode?: number;
  status?: string;
  details?: unknown;
}

/**
 * 전역 에러 핸들러 미들웨어
 * 모든 에러를 일관된 형식으로 처리하고 로깅
 */
export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction // Express 에러 핸들러 시그니처에 필요하지만 사용하지 않음
): void => {
  const statusCode = err.statusCode || 500;
  const status = err.status || 'error';

  // 에러 로깅
  Logger.error(
    `[${req.method} ${req.originalUrl}] Error ${statusCode}`,
    err,
    ENV.NodeEnv === 'development' || process.env.DEBUG === 'true'
  );

  // 디버그 모드일 때 요청 정보도 함께 로깅
  if (process.env.DEBUG === 'true') {
    Logger.debug('Error Request Details', {
      method: req.method,
      path: req.originalUrl,
      query: redactSensitiveData(req.query),
      body: redactSensitiveData(req.body),
      headers: redactSensitiveData(req.headers),
    });
  }

  res.status(statusCode).json({
    status,
    message: err.message || 'Internal server error',
    ...(err.details !== undefined && { details: err.details }),
    ...(ENV.NodeEnv === 'development' && { stack: err.stack }),
    ...(process.env.DEBUG === 'true' && {
      path: req.originalUrl,
      method: req.method,
    }),
  });
};
