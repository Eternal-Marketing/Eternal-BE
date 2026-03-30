import { Request, Response, NextFunction } from 'express';
import { timingSafeEqual } from 'crypto';
import ENV from '../common/constants/ENV';

const unauthorized = (res: Response): void => {
  res.setHeader('WWW-Authenticate', 'Basic realm="Eternal API Docs"');
  res.status(401).send('Unauthorized');
};

const safeEqual = (left: string, right: string): boolean => {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
};

export const protectSwaggerDocs = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return unauthorized(res);
  }

  if (!ENV.SwaggerUser || !ENV.SwaggerPassword) {
    return unauthorized(res);
  }

  const base64Credentials = authHeader.slice(6);
  let decodedCredentials = '';

  try {
    decodedCredentials = Buffer.from(base64Credentials, 'base64').toString(
      'utf8'
    );
  } catch (_error) {
    return unauthorized(res);
  }

  const separatorIndex = decodedCredentials.indexOf(':');
  if (separatorIndex < 0) {
    return unauthorized(res);
  }

  const username = decodedCredentials.slice(0, separatorIndex);
  const password = decodedCredentials.slice(separatorIndex + 1);

  if (
    !safeEqual(username, ENV.SwaggerUser) ||
    !safeEqual(password, ENV.SwaggerPassword)
  ) {
    return unauthorized(res);
  }

  next();
};
