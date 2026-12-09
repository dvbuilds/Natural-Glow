import { ApiError } from '../utils/ApiError.js';

// Only the methods this API actually uses (PUT is used by /admin/settings).
const ALLOWED = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);
const ALLOW_HEADER = [...ALLOWED].join(', ');

export const allowMethods = (req, res, next) => {
  if (ALLOWED.has(req.method)) return next();
  res.set('Allow', ALLOW_HEADER);
  return next(new ApiError(405, 'Method not allowed', { code: 'METHOD_NOT_ALLOWED' }));
};