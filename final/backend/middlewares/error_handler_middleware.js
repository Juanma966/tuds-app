export function errorHandlerMiddleware(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  if (statusCode === 500) {
    console.error('Internal error:', err);
  } else {
    console.warn(`${err.constructor.name}: ${err.message}`);
  }

  res.status(statusCode).send({
    error: err.constructor.name,
    message: statusCode === 500 ? 'Error interno del servidor.' : err.message,
  });
}
