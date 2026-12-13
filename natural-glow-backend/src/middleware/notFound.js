import { ApiError } from '../utils/ApiError.js';

export const notFound = (_req, _res, next) =>
  next(ApiError.notFound('Route not found', { code: 'ROUTE_NOT_FOUND' }));