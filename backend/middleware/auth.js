const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    // Extraer el token del header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Acceso denegado. No se proporcionó token de autenticación.'
      });
    }

    // Obtener el token sin el prefijo "Bearer "
    const token = authHeader.substring(7);

    // Verificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Buscar el usuario en la base de datos
    const user = await User.findByPk(decoded.user_id);

    if (!user) {
      return res.status(401).json({
        error: 'Usuario no encontrado.'
      });
    }

    if (!user.is_active) {
      return res.status(401).json({
        error: 'Usuario inactivo.'
      });
    }

    // Agregar el usuario al objeto request para que esté disponible en las rutas
    req.user = {
      user_id: user.user_id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      is_active: user.is_active
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Token inválido.'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expirado. Por favor inicia sesión nuevamente.'
      });
    }

    return res.status(500).json({
      error: 'Error al verificar autenticación.'
    });
  }
};

module.exports = authMiddleware;
