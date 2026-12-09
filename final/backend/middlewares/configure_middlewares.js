import express from 'express';
import { controllers } from '../controllers/controllers.js';
import { errorHandlerMiddleware } from './error_handler_middleware.js';
import { logMiddleware } from './log_middleware.js';
import { authorizationMiddleware } from './authorization_middleware.js';
import { corsMiddleware } from './cors_middleware.js';
import { sanitizeBody, sanitizeQuery } from './sanitize_middleware.js';
import { apiLimiter } from './rate_limit_middleware.js';
import config from '../config.js';

export default function configureMiddlewares(router) {
  router.use(express.json());
  router.use(logMiddleware);
  router.use(sanitizeBody);
  router.use(sanitizeQuery);
  router.use(apiLimiter);
  if (config.cors) {
    router.use(corsMiddleware);
  }
  router.use(authorizationMiddleware);

  controllers(router);

  router.use(errorHandlerMiddleware);
}
