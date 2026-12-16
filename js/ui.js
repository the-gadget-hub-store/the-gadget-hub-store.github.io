/* ================================
   THE GADGET HUB STORE
   UI Utilities & Interactions
   ================================ */

/**
 * UI Module
 * 
 * Provides shared UI functionality:
 * - Theme management
 * - Toast notifications
 * - Modal/dropdown controls
 * - Loading states
 * - Navigation interactions
 * - Scroll animations
 * - Utility functions
 */

/* ================================
   THEME MANAGEMENT
   ================================ */

const THEME_KEY = 'gadget-hub-theme';
const THEME_ATTRIBUTE = 'data-theme';

/**
 * Initialize theme system
 */
export function initializeTheme() {
  try {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem(THEME_KEY);
    
    if (savedTheme) {
      // Use saved preference
      setTheme(savedTheme);
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    }
    
    // Listen for system theme changes (only if no saved preference)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(THEME_KEY)) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    });
    
    console.log('✅ Theme system initialized');
  } catch (error) {
    console.error('Error initializing theme:', error);
    // Fallback to dark theme
    document.documentElement.setAttribute(THEME_ATTRIBUTE, 'dark');
  }
}

/**
 * Set theme
 * @param {string} theme - 'dark' or 'light'
 */
export function setTheme(theme) {
  const safeTheme = theme === 'dark' ? 'dark' : 'light';

  try {
    // Keep the theme state on both the document root and body so
    // CSS continues to apply consistently across mobile browsers.
    document.documentElement.setAttribute(THEME_ATTRIBUTE, safeTheme);
    if (document.body) {
      document.body.setAttribute(THEME_ATTRIBUTE, safeTheme);
    }

    document.documentElement.classList.toggle('dark-theme', safeTheme === 'dark');
    document.documentElement.classList.toggle('light-theme', safeTheme === 'light');

    localStorage.setItem(THEME_KEY, safeTheme);

    const toggle = document.getElementById('themeToggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(safeTheme === 'dark'));
      toggle.setAttribute('aria-label', safeTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }

    console.log('🎨 Theme set to:', safeTheme);
  } catch (error) {
    console.error('Error setting theme:', error);
  }
}

/**
 * Get current theme
 * @returns {string} Current theme ('dark' or 'light')
 */
export function getTheme() {
  return document.documentElement.getAttribute(THEME_ATTRIBUTE) || 'dark';
}

/**
 * Toggle theme
 */
export function toggleTheme() {
  const currentTheme = getTheme();
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
  showToast(`${newTheme === 'dark' ? '🌙' : '☀️'} ${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)} theme activated`, 'info');
}

/**
 * Setup theme toggle button
 */
export function setupThemeToggle() {
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;

  // Assign one handler instead of accumulating click listeners.
  themeToggle.onclick = (event) => {
    event.preventDefault();
    toggleTheme();
  };

  console.log('✅ Theme toggle button initialized (single handler)');
}

/* ================================
   TOAST NOTIFICATIONS
   ================================ */

let toastContainer;
let toastIdCounter = 0;

/**
 * Initialize toast container
 */
function initializeToastContainer() {
  if (!toastContainer) {
    toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
      console.warn('Toast container not found, creating dynamically');
      toastContainer = document.createElement('div');
      toastContainer.id = 'toastContainer';
      toastContainer.className = 'toast-container';
      toastContainer.setAttribute('aria-live', 'polite');
      toastContainer.setAttribute('aria-atomic', 'true');
      document.body.appendChild(toastContainer);
    }
  }
  return toastContainer;
}

/**
 * Show toast notification
 * @param {string} message - Toast message
 * @param {string} type - 'success', 'error', 'warning', 'info'
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
export function showToast(message, type = 'info', duration = 3000) {
  const container = initializeToastContainer();
  if (!container) return;
  
  const toastId = `toast-${++toastIdCounter}`;
  
  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.id = toastId;
  toast.setAttribute('role', 'alert');
  
  // Icon based on type
  const icons = {
    success: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>`,
    error: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="15" y1="9" x2="9" y2="15"/>
              <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>`,
    warning: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>`,
    info: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
             <circle cx="12" cy="12" r="10"/>
             <line x1="12" y1="16" x2="12" y2="12"/>
             <line x1="12" y1="8" x2="12.01" y2="8"/>
           </svg>`
  };
  
  toast.innerHTML = `
    <div class="toast-icon">${icons[type] || icons.info}</div>
    <div class="toast-message">${escapeHtml(message)}</div>
    <button class="toast-close" aria-label="Close notification">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
  `;
  
  // Close button
  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => removeToast(toastId));
  
  // Add to container
  container.appendChild(toast);
  
  // Auto remove
  if (duration > 0) {
    setTimeout(() => removeToast(toastId), duration);
  }
  
  return toastId;
}

/**
 * Remove toast
 * @param {string} toastId - Toast ID to remove
 */
export function removeToast(toastId) {
  const toast = document.getElementById(toastId);
  if (toast) {
    toast.classList.add('removing');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }
}

/* ================================
   MODAL & DROPDOWN CONTROLS
   ================================ */

/**
 * Open modal
 * @param {string} modalId - Modal element ID
 */
export function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    
    // Focus first focusable element
    const firstFocusable = modal.querySelector('button, input, textarea, select, a[href]');
    if (firstFocusable) {
      setTimeout(() => firstFocusable.focus(), 100);
    }
  }
}

/**
 * Close modal
 * @param {string} modalId - Modal element ID
 */
export function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

/**
 * Toggle dropdown
 * @param {string} dropdownId - Dropdown element ID
 */
export function toggleDropdown(dropdownId) {
  const dropdown = document.getElementById(dropdownId);
  if (dropdown) {
    const isActive = dropdown.classList.contains('active');
    
    // Close all other dropdowns first
    closeAllDropdowns();
    
    if (!isActive) {
      dropdown.classList.add('active');
      dropdown.setAttribute('aria-hidden', 'false');
    }
  }
}

/**
 * Close dropdown
 * @param {string} dropdownId - Dropdown element ID
 */
export function closeDropdown(dropdownId) {
  const dropdown = document.getElementById(dropdownId);
  if (dropdown) {
    dropdown.classList.remove('active');
    dropdown.setAttribute('aria-hidden', 'true');
  }
}

/**
 * Close all dropdowns
 */
export function closeAllDropdowns() {
  const dropdowns = document.querySelectorAll('.currency-dropdown, .dropdown');
  dropdowns.forEach(dropdown => {
    dropdown.classList.remove('active');
    dropdown.setAttribute('aria-hidden', 'true');
  });
}

/* ================================
   NAVIGATION
   ================================ */

/**
 * Setup mobile menu toggle
 */
export function setupMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isActive = mobileMenu.classList.contains('active');
      
      if (isActive) {
        mobileMenu.classList.remove('active');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      } else {
        mobileMenu.classList.add('active');
        mobileMenuBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
      }
    });
    
    // Close menu when clicking links
    const mobileLinks = mobileMenu.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
    
    console.log('✅ Mobile menu initialized');
  }
}

/**
 * Setup navigation scroll behavior
 */
export function setupNavScroll() {
  const nav = document.getElementById('mainNav');
  if (!nav) return;
  
  let lastScroll = 0;
  
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
  });
  
  console.log('✅ Navigation scroll behavior initialized');
}

/* ================================
   SEARCH MODAL
   ================================ */

/**
 * Setup search modal
 */
export function setupSearchModal() {
  const searchBtn = document.getElementById('searchBtn');
  const searchModal = document.getElementById('searchModal');
  const searchClose = document.getElementById('searchClose');
  const searchInput = document.getElementById('searchInput');
  
  if (searchBtn && searchModal) {
    searchBtn.addEventListener('click', () => {
      openModal('searchModal');
      if (searchInput) {
        setTimeout(() => searchInput.focus(), 100);
      }
    });
  }
  
  if (searchClose && searchModal) {
    searchClose.addEventListener('click', () => {
      closeModal('searchModal');
    });
  }
  
  // Close on backdrop click
  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) {
        closeModal('searchModal');
      }
    });
  }
  
  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchModal && searchModal.classList.contains('active')) {
      closeModal('searchModal');
    }
  });
  
  console.log('✅ Search modal initialized');
}

/* ================================
   LOADING STATES
   ================================ */

/**
 * Show loading state in element
 * @param {HTMLElement|string} element - Element or element ID
 * @param {string} message - Loading message
 */
export function showLoading(element, message = 'Loading...') {
  const el = typeof element === 'string' ? document.getElementById(element) : element;
  if (!el) return;

  const isProductGrid = el.classList.contains('products-grid');
  const isCategoryGrid = el.classList.contains('categories-grid');
  if (isProductGrid || isCategoryGrid) {
    const count = window.matchMedia('(max-width: 639px)').matches ? 4 : 8;
    el.classList.add('is-loading');
    el.setAttribute('aria-busy', 'true');
    el.innerHTML = Array.from({ length: count }, () => isProductGrid
      ? `<article class="product-card skeleton-card" aria-hidden="true">
          <div class="skeleton-image skeleton-shimmer"></div>
          <div class="skeleton-card-content">
            <div class="skeleton skeleton-category"></div>
            <div class="skeleton skeleton-title"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-rating"></div>
            <div class="skeleton skeleton-price"></div>
            <div class="skeleton skeleton-button"></div>
          </div>
        </article>`
      : `<div class="category-skeleton-card" aria-hidden="true">
          <div class="skeleton category-skeleton-icon"></div>
          <div class="skeleton category-skeleton-line"></div>
          <div class="skeleton category-skeleton-small"></div>
        </div>`).join('');
    return;
  }

  el.innerHTML = `
    <div class="products-loading" role="status" aria-label="${escapeHtml(message)}">
      <div class="skeleton skeleton-text" style="width: 45%; height: 14px;"></div>
    </div>
  `;
}

/**
 * Show empty state in element
 * @param {HTMLElement|string} element - Element or element ID
 * @param {string} message - Empty state message
 */
export function showEmptyState(element, message = 'No items found') {
  const el = typeof element === 'string' ? document.getElementById(element) : element;
  if (!el) return;
  
  el.innerHTML = `
    <div class="empty-state">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="color: var(--color-text-muted); margin-bottom: var(--spacing-md);">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <p style="color: var(--color-text-tertiary); font-size: 1rem;">${escapeHtml(message)}</p>
    </div>
  `;
}

/**
 * Show error state in element
 * @param {HTMLElement|string} element - Element or element ID
 * @param {string} message - Error message
 */
export function showError(element, message = 'An error occurred') {
  const el = typeof element === 'string' ? document.getElementById(element) : element;
  if (!el) return;
  
  el.innerHTML = `
    <div class="error-state">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="color: var(--color-error); margin-bottom: var(--spacing-md);">
        <circle cx="12" cy="12" r="10"/>
        <line x1="15" y1="9" x2="9" y2="15"/>
        <line x1="9" y1="9" x2="15" y2="15"/>
      </svg>
      <p style="color: var(--color-error); font-size: 1rem; margin-bottom: var(--spacing-md);">${escapeHtml(message)}</p>
      <button class="btn btn-outline" onclick="window.location.reload()">Retry</button>
    </div>
  `;
}

/**
 * Set button loading state
 * @param {HTMLElement|string} button - Button element or ID
 * @param {boolean} loading - Loading state
 */
export function setButtonLoading(button, loading) {
  const btn = typeof button === 'string' ? document.getElementById(button) : button;
  if (!btn) return;
  
  if (loading) {
    btn.classList.add('loading');
    btn.disabled = true;
  } else {
    btn.classList.remove('loading');
    btn.disabled = false;
  }
}

/* ================================
   SCROLL ANIMATIONS
   ================================ */

/**
 * Setup scroll reveal animations
 */
export function setupScrollAnimations() {
  if (window.__gadgetHubScrollRevealReady) return;
  window.__gadgetHubScrollRevealReady = true;

  const selector = [
    '.section',
    '.section-header',
    '.page-header',
    '.feature-card',
    '.deal-card',
    '.newsletter-content',
    '.social-link',
    '.footer-section',
    '.products-grid > .product-card:not(.skeleton-card)',
    '.categories-grid > .category-card'
  ].join(', ');

  if (!('IntersectionObserver' in window)) return;

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('motion-visible');
      revealObserver.unobserve(entry.target);
    });
  }, {
    root: null,
    threshold: 0.06,
    rootMargin: '0px 0px -24px 0px'
  });

  const reveal = (element) => {
    if (!(element instanceof Element) || element.classList.contains('motion-reveal')) return;
    element.classList.add('motion-reveal');
    revealObserver.observe(element);
  };

  document.querySelectorAll(selector).forEach(reveal);

  // Product/category cards are rendered asynchronously from Firebase.
  // Observe newly inserted cards as well as the initial page content.
  if ('MutationObserver' in window && document.body) {
    const contentObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(selector)) reveal(node);
          node.querySelectorAll(selector).forEach(reveal);
        });
      });
    });
    contentObserver.observe(document.body, { childList: true, subtree: true });
  }

  console.log('✅ Scroll reveal initialized for page sections and dynamic cards');
}

/**
 * Subtle pointer-driven 3D tilt for cards.
 * Desktop mouse only; touch devices keep their lightweight press feedback.
 */
export function setupProductTilt() {
  if (window.__gadgetHubProductTiltReady) return;
  window.__gadgetHubProductTiltReady = true;

  const selector = '.product-card, .category-card, .feature-card, .deal-card';

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const card = event.target.closest(selector);
    if (!card) return;

    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateY = ((x - 0.5) * 7).toFixed(2);
    const rotateX = ((0.5 - y) * 6).toFixed(2);

    card.style.setProperty('--tilt-x', rotateX + 'deg');
    card.style.setProperty('--tilt-y', rotateY + 'deg');
    card.classList.add('is-tilting');
  }, { passive: true });

  document.addEventListener('pointerout', (event) => {
    const card = event.target.closest(selector);
    if (!card || (event.relatedTarget && card.contains(event.relatedTarget))) return;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
    card.classList.remove('is-tilting');
  }, { passive: true });
}
/* ================================
   SCROLL TO TOP
   ================================ */

/**
 * Setup scroll to top button
 */
export function setupScrollToTop() {
  let scrollToTopBtn = document.getElementById('scrollToTop');
  
  // Create button if it doesn't exist
  if (!scrollToTopBtn) {
    scrollToTopBtn = document.createElement('button');
    scrollToTopBtn.id = 'scrollToTop';
    scrollToTopBtn.className = 'scroll-to-top';
    scrollToTopBtn.setAttribute('aria-label', 'Scroll to top');
    scrollToTopBtn.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="12" y1="19" x2="12" y2="5"/>
        <polyline points="5 12 12 5 19 12"/>
      </svg>
    `;
    document.body.appendChild(scrollToTopBtn);
  }
  
  // Show/hide based on scroll position
  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      scrollToTopBtn.classList.add('visible');
    } else {
      scrollToTopBtn.classList.remove('visible');
    }
  });
  
  // Scroll to top on click
  scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
  
  console.log('✅ Scroll to top button initialized');
}

/* ================================
   UTILITY FUNCTIONS
   ================================ */

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
export function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Format currency
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (default: 'USD')
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount, currency = 'USD') {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  } catch (error) {
    console.error('Error formatting currency:', error);
    return `${currency} ${amount.toFixed(2)}`;
  }
}

/**
 * Truncate text
 * @param {string} text - Text to truncate
 * @param {number} length - Maximum length
 * @returns {string} Truncated text
 */
export function truncateText(text, length = 100) {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length).trim() + '...';
}

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait = 300) {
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
 * Get element safely
 * @param {string} selector - Element selector
 * @returns {HTMLElement|null} Element or null
 */
export function getElement(selector) {
  return document.querySelector(selector);
}

/**
 * Get elements safely
 * @param {string} selector - Elements selector
 * @returns {NodeList} NodeList of elements
 */
export function getElements(selector) {
  return document.querySelectorAll(selector);
}

/**
 * Close dropdowns when clicking outside
 */
export function setupOutsideClickHandler() {
  document.addEventListener('click', (e) => {
    // Close dropdowns
    if (!e.target.closest('.currency-selector') && !e.target.closest('.currency-dropdown')) {
      closeAllDropdowns();
    }
  });
}


/* ================================
   CARD TOUCH / POINTER FEEDBACK
   ================================ */
export function setupCardMicroInteractions() {
  if (window.__gadgetCardInteractionsReady) return;
  window.__gadgetCardInteractionsReady = true;

  const selector = '.product-card, .category-card, .btn, .nav-icon-btn';
  let activeTarget = null;

  const release = () => {
    if (!activeTarget) return;
    activeTarget.classList.remove('is-pressed');
    activeTarget = null;
  };

  document.addEventListener('pointerdown', (event) => {
    const target = event.target.closest(selector);
    if (!target || event.pointerType === 'mouse') return;
    release();
    activeTarget = target;
    target.classList.add('is-pressed');
  }, { passive: true });

  ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => {
    document.addEventListener(type, release, { passive: true });
  });

  document.addEventListener('click', (event) => {
    const target = event.target.closest(selector);
    if (!target || !('vibrate' in navigator)) return;
    if (target.matches('.product-favorite, .btn, .nav-icon-btn')) {
      try { navigator.vibrate(8); } catch (error) { /* vibration is optional */ }
    }
  }, { passive: true });
}

/* ================================
   AMBIENT 3D POINTER DEPTH
   ================================ */
export function setupAmbientMotion() {
  if (window.__gadgetHubAmbientMotionReady) return;
  window.__gadgetHubAmbientMotionReady = true;
  const visual = document.querySelector('.hero .hero-visual');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && visual && finePointer) {
    let frame = 0, px = 0, py = 0;
    visual.addEventListener('pointermove', (event) => {
      const rect = visual.getBoundingClientRect();
      px = ((event.clientX - rect.left) / Math.max(rect.width, 1) - .5) * 18;
      py = ((event.clientY - rect.top) / Math.max(rect.height, 1) - .5) * 18;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        visual.style.setProperty('--ambient-x', px.toFixed(1) + 'px');
        visual.style.setProperty('--ambient-y', py.toFixed(1) + 'px');
        frame = 0;
      });
    }, { passive: true });
    visual.addEventListener('pointerleave', () => {
      visual.style.setProperty('--ambient-x', '0px');
      visual.style.setProperty('--ambient-y', '0px');
    }, { passive: true });
  }
  console.log('✨ Ambient 3D motion initialized');
}

/* ================================
   INITIALIZATION
   ================================ */

/**
 * Initialize all UI components
 */
export function initializeUI() {
  if (window.__gadgetHubUIInitialized) {
    console.log('ℹ️ UI already initialized; skipping duplicate setup');
    return;
  }
  window.__gadgetHubUIInitialized = true;

  console.log('🎨 Initializing UI components...');
  
  initializeTheme();
  setupThemeToggle();
  setupMobileMenu();
  setupNavScroll();
  setupSearchModal();
  setupScrollAnimations();
  setupProductTilt();
  setupAmbientMotion();
  setupScrollToTop();
  setupOutsideClickHandler();
  setupCardMicroInteractions();
  
  console.log('✅ UI initialization complete');
}

// UI initialization is owned by app.js to prevent duplicate event listeners.
