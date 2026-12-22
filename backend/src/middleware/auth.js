const jwt = require('jsonwebtoken');

// Allows the request only if it carries a valid login token
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).userId;
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
}

module.exports = auth;
