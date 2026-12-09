function isPlainObject(obj) {
  return obj && typeof obj === 'object' && !Array.isArray(obj) && !(obj instanceof Date);
}

function containsMongoOperators(obj) {
  if (!isPlainObject(obj)) return false;
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.startsWith('_')) return true;
    if (isPlainObject(obj[key]) && containsMongoOperators(obj[key])) return true;
    if (Array.isArray(obj[key])) {
      for (const item of obj[key]) {
        if (isPlainObject(item) && containsMongoOperators(item)) return true;
      }
    }
  }
  return false;
}

function sanitizeObject(obj) {
  if (!isPlainObject(obj)) return obj;
  const clean = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith('$') || key.startsWith('_')) continue;
    if (isPlainObject(value)) {
      clean[key] = sanitizeObject(value);
    } else if (Array.isArray(value)) {
      clean[key] = value.map(item => isPlainObject(item) ? sanitizeObject(item) : item);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

export function sanitizeBody(req, res, next) {
  if (req.body && isPlainObject(req.body)) {
    req.body = sanitizeObject(req.body);
  }
  next();
}

export function sanitizeQuery(req, res, next) {
  if (req.query && isPlainObject(req.query)) {
    if (containsMongoOperators(req.query)) {
      const sanitized = {};
      for (const [key, value] of Object.entries(req.query)) {
        if (!key.startsWith('$') && !key.startsWith('_')) {
          sanitized[key] = value;
        }
      }
      req.query = sanitized;
    }
  }
  next();
}
