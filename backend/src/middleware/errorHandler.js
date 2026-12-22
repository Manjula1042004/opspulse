// One place for unexpected errors, so users never see internal details
function errorHandler(error, req, res, next) {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'Some fields are invalid or too long' });
  }
  if (error.name === 'CastError') {
    return res.status(404).json({ message: 'Not found' });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: 'That record already exists' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON' });
  }
  console.error(error);
  res.status(error.status || 500).json({ message: 'Something went wrong' });
}

module.exports = errorHandler;
