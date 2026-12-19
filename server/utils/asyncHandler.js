// Express 4 does not notice errors thrown inside async functions.
// Wrapping a route handler with asyncHandler passes any error on to our
// central error handler in server.js, so a database hiccup becomes a clean
// 500 response instead of a request that hangs forever.
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
