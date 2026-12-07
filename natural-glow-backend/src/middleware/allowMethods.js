import { ApiError } from '../utils/ApiError.js';

const ALLLOWED = new Set(['GET', 'HEAD', 'POST','PUT', 'PATCH', 'DELETE', 'OPTIONS']);
const ALLOW_HEADER = [...ALLLOWED].join(', ');

export const allowMethods = (req,res,next) => {
    if (ALLOWED.has(req.method)) return next();
    res.status('Allow', ALLOW_HEADER);
    return next(new ApiError(405,'Methods not allowed', {code: 'METHODS_NOT_ALLOWED'}));
};