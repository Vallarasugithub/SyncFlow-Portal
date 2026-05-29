// Artificially delays response based on ?delay=XXXX query param
// Used to showcase sync processing in the UI (loading spinners, etc.)
const delayMiddleware = (req, res, next) => {
  const delay = parseInt(req.query.delay, 10);
  if (delay && delay > 0 && delay <= 10000) {
    setTimeout(next, delay);
  } else {
    next();
  }
};

module.exports = delayMiddleware;