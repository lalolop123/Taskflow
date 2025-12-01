const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Función helper para generar token JWT
const generateToken = (user) => {
  return jwt.sign(
    { user_id: user.user_id },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Función helper para validar email
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// POST /api/auth/register - Registrar nuevo usuario
router.post('/register', async (req, res) => {
  try {
    const { email, password, first_name, last_name } = req.body;

    // Validar campos requeridos
    if (!email || !password || !first_name || !last_name) {
      return res.status(400).json({
        error: 'Todos los campos son requeridos: email, password, first_name, last_name.'
      });
    }

    // Validar formato de email
    if (!validateEmail(email)) {
      return res.status(400).json({
        error: 'Formato de email inválido.'
      });
    }

    // Validar longitud de password
    if (password.length < 6) {
      return res.status(400).json({
        error: 'La contraseña debe tener al menos 6 caracteres.'
      });
    }

    // Verificar si el email ya existe
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        error: 'El email ya está registrado.'
      });
    }

    // Hashear la contraseña con bcrypt (10 rounds)
    const password_hash = await bcrypt.hash(password, 10);

    // Crear el usuario en la base de datos
    const newUser = await User.create({
      email,
      password_hash,
      first_name,
      last_name,
      is_active: true
    });

    // Generar token JWT
    const token = generateToken(newUser);

    // Retornar respuesta sin el password_hash
    return res.status(201).json({
      token,
      user: {
        user_id: newUser.user_id,
        email: newUser.email,
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        is_active: newUser.is_active
      }
    });

  } catch (error) {
    console.error('Error en registro:', error);
    return res.status(500).json({
      error: 'Error al registrar usuario.'
    });
  }
});

// POST /api/auth/login - Iniciar sesión
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validar campos requeridos
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email y contraseña son requeridos.'
      });
    }

    // Buscar usuario por email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        error: 'Credenciales inválidas.'
      });
    }

    // Verificar que el usuario esté activo
    if (!user.is_active) {
      return res.status(401).json({
        error: 'Usuario inactivo.'
      });
    }

    // Comparar la contraseña con el hash almacenado
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Credenciales inválidas.'
      });
    }

    // Generar token JWT
    const token = generateToken(user);

    // Retornar respuesta sin el password_hash
    return res.status(200).json({
      token,
      user: {
        user_id: user.user_id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        is_active: user.is_active
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({
      error: 'Error al iniciar sesión.'
    });
  }
});

// GET /api/auth/me - Obtener datos del usuario actual (ruta protegida)
router.get('/me', authMiddleware, async (req, res) => {
  try {
    // El middleware ya validó el token y agregó req.user
    return res.status(200).json({
      user: req.user
    });
  } catch (error) {
    console.error('Error en /me:', error);
    return res.status(500).json({
      error: 'Error al obtener datos del usuario.'
    });
  }
});

module.exports = router;
