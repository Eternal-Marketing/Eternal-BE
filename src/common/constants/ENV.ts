import dotenv from 'dotenv';

dotenv.config();

const ENV = {
  // Server
  Port: Number(process.env.PORT) || 3000,
  NodeEnv: process.env.NODE_ENV || 'development',
  BaseUrl: process.env.BASE_URL || 'http://localhost:3000',
  EnableSwagger: process.env.ENABLE_SWAGGER === 'true',
  SwaggerUser: process.env.SWAGGER_USER || '',
  SwaggerPassword: process.env.SWAGGER_PASSWORD || '',
  AuthLoginRateLimitWindowMs: Number(
    process.env.AUTH_LOGIN_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000
  ),
  AuthLoginRateLimitMax: Number(process.env.AUTH_LOGIN_RATE_LIMIT_MAX || 10),
  AuthRefreshRateLimitWindowMs: Number(
    process.env.AUTH_REFRESH_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000
  ),
  AuthRefreshRateLimitMax: Number(
    process.env.AUTH_REFRESH_RATE_LIMIT_MAX || 30
  ),

  // Database
  DbName: process.env.DB_NAME || process.env.DATABASE_NAME || '',
  DbUser: process.env.DB_USER || process.env.DATABASE_USER || '',
  DbPassword: process.env.DB_PASSWORD || process.env.DATABASE_PASSWORD || '',
  DbHost: process.env.DB_HOST || process.env.DATABASE_HOST || 'localhost',
  DbPort: Number(process.env.DB_PORT || process.env.DATABASE_PORT || 3306),

  // JWT
  JwtSecret: process.env.JWT_SECRET || '',
  JwtRefreshSecret: process.env.JWT_REFRESH_SECRET || '',

  // Upload
  UploadDir: process.env.UPLOAD_DIR || 'uploads',

  // Subscription
  InitialSubscriberCount: Number(process.env.INITIAL_SUBSCRIBER_COUNT || '0'),

  // Solapi (SMS / Kakao 알림)
  SolapiApiKey: process.env.SOLAPI_API_KEY || '',
  SolapiApiSecret: process.env.SOLAPI_API_SECRET || '',
  SolapiSenderNumber: process.env.SOLAPI_SENDER_NUMBER || '',
  SolapiConsultationReceiverNumber:
    process.env.SOLAPI_CONSULTATION_RECEIVER_NUMBER || '',

  // Debug
  Debug: process.env.DEBUG === 'true',
};

export default ENV;
