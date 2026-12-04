// Lets async controllers throw errors without try/catch; Express receives them via next().
export default function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
