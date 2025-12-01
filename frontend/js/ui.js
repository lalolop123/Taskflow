/**
 * ui.js - Utilidades de interfaz de usuario para TaskFlow
 */

/**
 * Toast Notifications
 * Muestra notificaciones temporales en la esquina superior derecha
 */
function showToast(message, type = 'success') {
  // Remover toast anterior si existe
  const existingToast = document.querySelector('.toast');
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const icons = {
    success: '✓',
    error: '✗',
    info: 'ℹ',
    warning: '⚠'
  };

  const icon = icons[type] || icons.info;

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-message">${escapeHtml(message)}</span>
    <button class="toast-close" onclick="this.parentElement.remove()" aria-label="Cerrar">×</button>
  `;

  document.body.appendChild(toast);

  // Trigger animation
  setTimeout(() => toast.classList.add('show'), 10);

  // Auto-dismiss after 3 seconds
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/**
 * Loading Overlay
 * Muestra un overlay de carga en toda la pantalla
 */
function showLoading(message = 'Cargando...') {
  // Remover overlay anterior si existe
  hideLoading();

  const overlay = document.createElement('div');
  overlay.id = 'loading-overlay';
  overlay.className = 'loading-overlay';
  overlay.innerHTML = `
    <div class="loading-content">
      <div class="spinner"></div>
      <p>${escapeHtml(message)}</p>
    </div>
  `;

  document.body.appendChild(overlay);

  // Prevenir scroll
  document.body.style.overflow = 'hidden';
}

/**
 * Ocultar Loading Overlay
 */
function hideLoading() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) {
    overlay.remove();
    document.body.style.overflow = '';
  }
}

/**
 * Confirm Dialog mejorado
 * Muestra un diálogo de confirmación personalizado
 */
function confirmDialog(message, onConfirm, options = {}) {
  const {
    title = 'Confirmar acción',
    confirmText = 'Confirmar',
    cancelText = 'Cancelar',
    type = 'warning' // warning, danger, info
  } = options;

  const dialog = document.createElement('div');
  dialog.className = 'confirm-dialog-overlay';
  dialog.innerHTML = `
    <div class="confirm-dialog ${type}">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(message)}</p>
      <div class="dialog-buttons">
        <button class="btn-cancel">${escapeHtml(cancelText)}</button>
        <button class="btn-confirm">${escapeHtml(confirmText)}</button>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);

  const btnCancel = dialog.querySelector('.btn-cancel');
  const btnConfirm = dialog.querySelector('.btn-confirm');

  btnCancel.onclick = () => {
    dialog.classList.add('fade-out');
    setTimeout(() => dialog.remove(), 300);
  };

  btnConfirm.onclick = () => {
    onConfirm();
    dialog.classList.add('fade-out');
    setTimeout(() => dialog.remove(), 300);
  };

  // Cerrar al hacer click fuera del diálogo
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      dialog.classList.add('fade-out');
      setTimeout(() => dialog.remove(), 300);
    }
  };

  // Focus en botón de confirmar
  setTimeout(() => btnConfirm.focus(), 100);
}

/**
 * Skeleton Loader
 * Genera HTML de skeleton loading
 */
function createSkeleton(count = 3, type = 'card') {
  let html = '';

  if (type === 'card') {
    for (let i = 0; i < count; i++) {
      html += `
        <div class="skeleton-card">
          <div class="skeleton-line skeleton-title"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line"></div>
        </div>
      `;
    }
  } else if (type === 'list') {
    for (let i = 0; i < count; i++) {
      html += `
        <div class="skeleton-list-item">
          <div class="skeleton-line" style="width: 70%;"></div>
        </div>
      `;
    }
  } else if (type === 'table') {
    html = `
      <div class="skeleton-table">
        ${Array(count).fill('<div class="skeleton-line"></div>').join('')}
      </div>
    `;
  }

  return html;
}

/**
 * Empty State
 * Muestra un mensaje cuando no hay datos
 */
function createEmptyState(message, actionText = null, actionHref = null) {
  let html = `
    <div class="empty-state">
      <div class="empty-icon">📭</div>
      <p class="empty-message">${escapeHtml(message)}</p>
  `;

  if (actionText && actionHref) {
    html += `
      <a href="${escapeHtml(actionHref)}" class="btn-primary">
        ${escapeHtml(actionText)}
      </a>
    `;
  }

  html += `</div>`;
  return html;
}

/**
 * Button Loading State
 * Agrega estado de carga a un botón
 */
function setButtonLoading(button, loading = true) {
  if (loading) {
    button.disabled = true;
    button.classList.add('btn-loading');
    button.dataset.originalText = button.textContent;
  } else {
    button.disabled = false;
    button.classList.remove('btn-loading');
    if (button.dataset.originalText) {
      button.textContent = button.dataset.originalText;
    }
  }
}

/**
 * Form Validation Visual Feedback
 * Muestra feedback visual en formularios
 */
function setFieldError(fieldId, errorMessage) {
  const field = document.getElementById(fieldId);
  if (!field) return;

  // Remover error anterior
  clearFieldError(fieldId);

  field.classList.add('field-error');

  const errorDiv = document.createElement('div');
  errorDiv.className = 'field-error-message';
  errorDiv.textContent = errorMessage;
  errorDiv.id = `${fieldId}-error`;

  field.parentElement.appendChild(errorDiv);

  // Agregar animación de shake
  field.classList.add('shake');
  setTimeout(() => field.classList.remove('shake'), 500);
}

function clearFieldError(fieldId) {
  const field = document.getElementById(fieldId);
  if (!field) return;

  field.classList.remove('field-error');

  const errorMsg = document.getElementById(`${fieldId}-error`);
  if (errorMsg) {
    errorMsg.remove();
  }
}

function setFieldSuccess(fieldId) {
  const field = document.getElementById(fieldId);
  if (!field) return;

  clearFieldError(fieldId);
  field.classList.add('field-success');

  setTimeout(() => {
    field.classList.remove('field-success');
  }, 2000);
}

/**
 * Progress Bar
 * Muestra una barra de progreso
 */
function createProgressBar(progress = 0, label = '') {
  return `
    <div class="progress-container">
      ${label ? `<div class="progress-label">${escapeHtml(label)}</div>` : ''}
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${progress}%"></div>
      </div>
      <div class="progress-text">${progress}%</div>
    </div>
  `;
}

/**
 * Modal Helper
 * Facilita la creación de modales
 */
function createModal(title, content, options = {}) {
  const {
    closable = true,
    footer = '',
    size = 'medium' // small, medium, large
  } = options;

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal modal-${size}">
      <div class="modal-header">
        <h3>${escapeHtml(title)}</h3>
        ${closable ? '<button class="modal-close" aria-label="Cerrar">×</button>' : ''}
      </div>
      <div class="modal-body">
        ${content}
      </div>
      ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
    </div>
  `;

  document.body.appendChild(modal);

  if (closable) {
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.onclick = () => closeModal(modal);

    modal.onclick = (e) => {
      if (e.target === modal) closeModal(modal);
    };
  }

  return modal;
}

function closeModal(modal) {
  modal.classList.add('fade-out');
  setTimeout(() => modal.remove(), 300);
}

/**
 * Debounce Function
 * Limita la frecuencia de ejecución de una función
 */
function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle Function
 * Limita la ejecución de una función a una vez cada período
 */
function throttle(func, limit = 300) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Format Date
 * Formatea fechas de manera consistente
 */
function formatDate(dateString, options = {}) {
  if (!dateString) return 'Sin fecha';

  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  };

  const finalOptions = { ...defaultOptions, ...options };
  const date = new Date(dateString + 'T00:00:00');

  return date.toLocaleDateString('es-ES', finalOptions);
}

/**
 * Escape HTML
 * Previene XSS escapando HTML
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Copy to Clipboard
 * Copia texto al portapapeles
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copiado al portapapeles', 'success');
  } catch (err) {
    showToast('Error al copiar', 'error');
  }
}

/**
 * Smooth Scroll to Element
 * Scroll suave a un elemento
 */
function scrollToElement(elementId, offset = 0) {
  const element = document.getElementById(elementId);
  if (!element) return;

  const elementPosition = element.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - offset;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth'
  });
}

/**
 * Check if Element is in Viewport
 * Verifica si un elemento está visible en el viewport
 */
function isInViewport(element) {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

/**
 * Animate on Scroll
 * Agrega animación cuando el elemento entra en viewport
 */
function animateOnScroll() {
  const elements = document.querySelectorAll('[data-animate]');

  elements.forEach(element => {
    if (isInViewport(element) && !element.classList.contains('animated')) {
      const animation = element.dataset.animate || 'fade-in';
      element.classList.add(animation, 'animated');
    }
  });
}

// Inicializar animaciones on scroll
if (typeof window !== 'undefined') {
  window.addEventListener('scroll', throttle(animateOnScroll, 100));
  window.addEventListener('load', animateOnScroll);
}

/**
 * Local Storage Helper
 * Facilita el manejo de localStorage
 */
const storage = {
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Error saving to localStorage', e);
      return false;
    }
  },

  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error('Error reading from localStorage', e);
      return defaultValue;
    }
  },

  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error('Error removing from localStorage', e);
      return false;
    }
  },

  clear: () => {
    try {
      localStorage.clear();
      return true;
    } catch (e) {
      console.error('Error clearing localStorage', e);
      return false;
    }
  }
};

/**
 * Generate Random ID
 * Genera un ID aleatorio
 */
function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
