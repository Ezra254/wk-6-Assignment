// Interactive Web Pages with JavaScript - script.js
// Each section below demonstrates event handling, DOM manipulation, and custom form validation.

// =============================
// Utilities
// =============================
/**
 * Select helper with explicit typing intention.
 * @param {string} selector - CSS selector
 * @param {ParentNode} scope - optional scope
 * @returns {HTMLElement}
 */
function $(selector, scope = document) { return /** @type {HTMLElement} */(scope.querySelector(selector)); }

/**
 * Persist a boolean preference in localStorage and apply attribute on html element.
 * @param {boolean} isLight
 */
function applyTheme(isLight) {
    const root = document.documentElement;
    root.classList.toggle('light', isLight);
    localStorage.setItem('prefersLight', String(isLight));
}

// Restore theme on load
document.addEventListener('DOMContentLoaded', () => {
    const stored = localStorage.getItem('prefersLight');
    if (stored !== null) applyTheme(stored === 'true');
});

// =============================
// Part 1: Event Handling Demos
// =============================
document.addEventListener('DOMContentLoaded', () => {
    // Click demo
    const clickBtn = $('#clickMe');
    const clickResult = $('#clickResult');
    clickBtn.addEventListener('click', () => {
        const now = new Date().toLocaleTimeString();
        clickResult.textContent = `Button clicked at ${now}`;
    });

    // Mouseover/focus demo
    const hoverBox = $('#hoverBox');
    const hoverResult = $('#hoverResult');
    function setHover(message) { hoverResult.textContent = message; }
    hoverBox.addEventListener('mouseenter', () => setHover('Mouse entered box'));
    hoverBox.addEventListener('mouseleave', () => setHover('Mouse left box'));
    hoverBox.addEventListener('focus', () => setHover('Box focused'));
    hoverBox.addEventListener('blur', () => setHover('Box blurred'));

    // Input demo
    const liveInput = $('#liveInput');
    const inputMirror = $('#inputMirror');
    liveInput.addEventListener('input', (e) => {
        const value = /** @type {HTMLInputElement} */(e.target).value;
        inputMirror.textContent = value ? `You typed: ${value}` : '';
    });

    // Keyboard demo
    const keyWatcher = $('#keyWatcher');
    const keyResult = $('#keyResult');
    keyWatcher.addEventListener('keydown', (e) => {
        keyResult.textContent = `Key: ${e.key} Code: ${e.code}`;
    });
});

// ==================================
// Part 2: Interactive Elements
// ==================================
document.addEventListener('DOMContentLoaded', () => {
    // Dark mode toggle
    const themeToggle = $('#themeToggle');
    themeToggle.addEventListener('click', () => {
        const isLight = !document.documentElement.classList.contains('light');
        applyTheme(isLight);
        themeToggle.setAttribute('aria-pressed', String(isLight));
    });

    // Counter
    const countEl = $('#count');
    const incBtn = $('#increment');
    const decBtn = $('#decrement');
    const resetBtn = $('#reset');
    let count = 0;
    function renderCount() { countEl.textContent = String(count); }
    incBtn.addEventListener('click', () => { count += 1; renderCount(); });
    decBtn.addEventListener('click', () => { count -= 1; renderCount(); });
    resetBtn.addEventListener('click', () => { count = 0; renderCount(); });
    renderCount();

    // FAQ Accordion (event delegation)
    const faq = $('#faq');
    faq.addEventListener('click', (e) => {
        const header = /** @type {HTMLElement} */(e.target);
        if (!header.classList.contains('accordion-header')) return;
        const expanded = header.getAttribute('aria-expanded') === 'true';
        header.setAttribute('aria-expanded', String(!expanded));
        const panel = header.nextElementSibling;
        if (panel) {
            panel.hidden = expanded;
        }
    });

    // Dropdown menu
    const dropdown = $('#profileDropdown');
    const toggle = dropdown.querySelector('.dropdown-toggle');
    const menu = dropdown.querySelector('.dropdown-menu');
    function closeMenu() { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); }
    function openMenu() { menu.hidden = false; toggle.setAttribute('aria-expanded', 'true'); }
    toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        expanded ? closeMenu() : openMenu();
    });
    document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target)) closeMenu();
    });
    toggle.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { openMenu(); /** @type {HTMLElement} */(menu.querySelector('.dropdown-item')).focus?.(); }
        if (e.key === 'Escape') { closeMenu(); toggle.focus(); }
    });

    // Tabs
    const tabs = $('#demoTabs');
    const tabButtons = tabs.querySelectorAll('[role="tab"]');
    const panels = tabs.querySelectorAll('[role="tabpanel"]');
    function activateTab(nextId) {
        tabButtons.forEach(btn => {
            const selected = btn.id === nextId;
            btn.setAttribute('aria-selected', String(selected));
            btn.tabIndex = selected ? 0 : -1;
        });
        panels.forEach(panel => {
            panel.hidden = panel.getAttribute('aria-labelledby') !== nextId;
        });
        /** @type {HTMLElement} */(document.getElementById(nextId)).focus();
    }
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => activateTab(btn.id));
        btn.addEventListener('keydown', (e) => {
            const currentIndex = Array.from(tabButtons).indexOf(btn);
            if (e.key === 'ArrowRight') {
                const next = Array.from(tabButtons)[(currentIndex + 1) % tabButtons.length];
                activateTab(next.id);
            } else if (e.key === 'ArrowLeft') {
                const prev = Array.from(tabButtons)[(currentIndex - 1 + tabButtons.length) % tabButtons.length];
                activateTab(prev.id);
            }
        });
    });
});

// ==================================
// Part 3: Custom Form Validation
// ==================================
document.addEventListener('DOMContentLoaded', () => {
    const form = /** @type {HTMLFormElement} */($('#signupForm'));
    const nameInput = /** @type {HTMLInputElement} */($('#name'));
    const emailInput = /** @type {HTMLInputElement} */($('#email'));
    const passwordInput = /** @type {HTMLInputElement} */($('#password'));
    const confirmInput = /** @type {HTMLInputElement} */($('#confirm'));
    const termsInput = /** @type {HTMLInputElement} */($('#terms'));
    const nameError = $('#nameError');
    const emailError = $('#emailError');
    const passwordError = $('#passwordError');
    const confirmError = $('#confirmError');
    const termsError = $('#termsError');
    const formSuccess = $('#formSuccess');

    /**
     * Validate all fields and show messages.
     * @param {boolean} showSuccess
     * @returns {boolean} valid
     */
    function validateForm(showSuccess = false) {
        let isValid = true;
        formSuccess.textContent = '';

        // Name: required, 2+ words or 3+ letters
        const nameVal = nameInput.value.trim();
        if (!nameVal) {
            nameError.textContent = 'Please enter your name.';
            isValid = false;
        } else if (!/(\w+\s+\w+|.{3,})/.test(nameVal)) {
            nameError.textContent = 'Use at least 3 characters or first + last.';
            isValid = false;
        } else {
            nameError.textContent = '';
        }

        // Email: basic pattern
        const emailVal = emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
        if (!emailVal) {
            emailError.textContent = 'Email is required.';
            isValid = false;
        } else if (!emailRegex.test(emailVal)) {
            emailError.textContent = 'Enter a valid email like name@example.com.';
            isValid = false;
        } else {
            emailError.textContent = '';
        }

        // Password: 8+ chars, 1 number, 1 letter
        const passwordVal = passwordInput.value;
        const passRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
        if (!passwordVal) {
            passwordError.textContent = 'Password is required.';
            isValid = false;
        } else if (!passRegex.test(passwordVal)) {
            passwordError.textContent = 'Min 8 chars with at least 1 letter and 1 number.';
            isValid = false;
        } else {
            passwordError.textContent = '';
        }

        // Confirm: matches password
        if (!confirmInput.value) {
            confirmError.textContent = 'Please confirm your password.';
            isValid = false;
        } else if (confirmInput.value !== passwordVal) {
            confirmError.textContent = 'Passwords do not match.';
            isValid = false;
        } else {
            confirmError.textContent = '';
        }

        // Terms: must be checked
        if (!termsInput.checked) {
            termsError.textContent = 'You must accept the terms.';
            isValid = false;
        } else {
            termsError.textContent = '';
        }

        if (isValid && showSuccess) {
            formSuccess.textContent = 'Success! Your account has been created.';
        }
        return isValid;
    }

    // Live validation handlers (input/change events)
    nameInput.addEventListener('input', () => validateForm(false));
    emailInput.addEventListener('input', () => validateForm(false));
    passwordInput.addEventListener('input', () => validateForm(false));
    confirmInput.addEventListener('input', () => validateForm(false));
    termsInput.addEventListener('change', () => validateForm(false));

    // Submit handler: prevent default if invalid
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = validateForm(true);
        if (ok) {
            // Simulate successful submission then reset
            form.reset();
            // Keep success message visible for feedback
        }
    });
});

