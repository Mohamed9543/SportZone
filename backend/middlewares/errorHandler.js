const errorHandler = (err, req, res, next) => {
  console.error('\n❌ ERREUR SERVEUR:');
  console.error('Timestamp:', new Date().toISOString());
  console.error('Path:', req.path);
  console.error('Method:', req.method);
  console.error('Error Name:', err.name);
  console.error('Error Message:', err.message);
  console.error('Error Stack:', err.stack);

  let error = { ...err };
  error.message = err.message;

  // MongoDB CastError (ID invalide)
  if (err.name === 'CastError') {
    const message = `Ressource non trouvée avec l'ID: ${err.value}`;
    error = { message, statusCode: 404 };
  }

  // MongoDB Duplicate Key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    const message = `${field} "${value}" existe déjà`;
    error = { message, statusCode: 400 };
  }

  // Validation Mongoose
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map(val => val.message)
      .join(', ');
    error = { message, statusCode: 400 };
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Token invalide';
    error = { message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Session expirée';
    error = { message, statusCode: 401 };
  }

  // Réponse
  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Erreur interne du serveur',
  });
};

module.exports = errorHandler;