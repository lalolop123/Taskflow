/**
 * auth.js - Utilidades de autenticación para el frontend
 * Funciones para manejar tokens JWT y autenticación del usuario
 */

const API_URL = 'http://localhost:3003/api';

/**
 * Obtiene el token JWT del localStorage
 * @returns {string|null} El token JWT o null si no existe
 */
function getToken() {
  return localStorage.getItem('token');
}

/**
 * Obtiene los datos del usuario del localStorage
 * @returns {Object|null} El objeto usuario o null si no existe
 */
function getUser() {
  const userJson = localStorage.getItem('user');
  return userJson ? JSON.parse(userJson) : null;
}

/**
 * Verifica si el usuario está autenticado
 * @returns {boolean} true si hay un token, false si no
 */
function isAuthenticated() {
  return getToken() !== null;
}

/**
 * Verifica la autenticación del usuario
 * Si no hay token, redirige a la página de login
 * Si hay token, opcionalmente verifica con el servidor
 * @param {boolean} verifyWithServer - Si true, verifica el token con el servidor
 * @returns {Promise<Object|null>} Los datos del usuario o null
 */
async function checkAuth(verifyWithServer = false) {
  const token = getToken();

  if (!token) {
    // No hay token, redirigir a login
    window.location.href = 'login.html';
    return null;
  }

  if (verifyWithServer) {
    try {
      // Verificar el token con el servidor
      const response = await fetch(`${API_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        // Token inválido o expirado
        logout();
        return null;
      }

      const data = await response.json();
      // Actualizar datos del usuario en localStorage
      localStorage.setItem('user', JSON.stringify(data.user));
      return data.user;

    } catch (error) {
      console.error('Error al verificar autenticación:', error);
      logout();
      return null;
    }
  }

  return getUser();
}

/**
 * Cierra la sesión del usuario
 * Elimina el token y los datos del usuario del localStorage
 * Redirige a la página de login
 */
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

/**
 * Genera el header de autorización con el token
 * @returns {string} El header "Bearer <token>"
 */
function getAuthHeader() {
  const token = getToken();
  return token ? `Bearer ${token}` : '';
}

/**
 * Realiza una petición fetch con el header de autorización
 * @param {string} url - La URL a la que hacer la petición
 * @param {Object} options - Opciones de fetch (method, body, etc.)
 * @returns {Promise<Response>} La respuesta del fetch
 */
async function fetchWithAuth(url, options = {}) {
  const token = getToken();

  if (!token) {
    throw new Error('No hay token de autenticación');
  }

  // Agregar el header de autorización
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...options.headers
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  // Si el token expiró o es inválido, cerrar sesión
  if (response.status === 401) {
    logout();
    throw new Error('Sesión expirada');
  }

  return response;
}

/**
 * Muestra información del usuario en la interfaz
 * @param {string} elementId - ID del elemento donde mostrar la info
 */
function displayUserInfo(elementId) {
  const user = getUser();
  const element = document.getElementById(elementId);

  if (user && element) {
    element.textContent = `${user.first_name} ${user.last_name} (${user.email})`;
  }
}

/**
 * Inicializa el botón de logout
 * @param {string} buttonId - ID del botón de logout
 */
function initLogoutButton(buttonId) {
  const button = document.getElementById(buttonId);
  if (button) {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }
}

// Exportar funciones para uso global
if (typeof window !== 'undefined') {
  window.authUtils = {
    getToken,
    getUser,
    isAuthenticated,
    checkAuth,
    logout,
    getAuthHeader,
    fetchWithAuth,
    displayUserInfo,
    initLogoutButton
  };
}
