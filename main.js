/**
 * FitCRM - Main JavaScript for New Client Form
 * Handles form validation, localStorage operations, and navigation
 */

// Initialize form on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    setupFormValidation();
});

/**
 * Initialize the form with default values
 */
function initializeForm() {
    // Set today's date as default for membership start
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('membershipStart').value = today;
}

/**
 * Setup form validation and submission handler
 */
function setupFormValidation() {
    const form = document.getElementById('clientForm');
    
    // Real-time validation
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    
    nameInput.addEventListener('blur', () => validateName());
    emailInput.addEventListener('blur', () => validateEmail());
    phoneInput.addEventListener('blur', () => validatePhone());
    
    // Form submission
    form.addEventListener('submit', handleFormSubmit);
}

/**
 * Validate name field
 */
function validateName() {
    const name = document.getElementById('name').value.trim();
    const errorElement = document.getElementById('nameError');
    
    if (!name) {
        showError('nameError', 'Name is required');
        return false;
    }
    
    clearError('nameError');
    return true;
}

/**
 * Validate email field
 */
function validateEmail() {
    const email = document.getElementById('email').value.trim();
    const errorElement = document.getElementById('emailError');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
        showError('emailError', 'Email is required');
        return false;
    }
    
    if (!emailRegex.test(email)) {
        showError('emailError', 'Please enter a valid email address');
        return false;
    }
    
    clearError('emailError');
    return true;
}

/**
 * Validate phone field
 */
function validatePhone() {
    const phone = document.getElementById('phone').value.trim();
    const errorElement = document.getElementById('phoneError');
    const phoneRegex = /^[0-9]+$/;
    
    if (!phone) {
        showError('phoneError', 'Phone is required');
        return false;
    }
    
    if (!phoneRegex.test(phone)) {
        showError('phoneError', 'Phone must contain only numbers');
        return false;
    }
    
    clearError('phoneError');
    return true;
}

/**
 * Show error message
 */
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

/**
 * Clear error message
 */
function clearError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
}

/**
 * Generate unique ID for client
 */
function generateClientId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Handle form submission
 */
function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validate all fields
    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    
    // Check required fields
    const fitnessGoal = document.getElementById('fitnessGoal').value;
    const membershipStart = document.getElementById('membershipStart').value;
    
    let isValid = true;
    
    if (!fitnessGoal) {
        showError('fitnessGoalError', 'Fitness goal is required');
        isValid = false;
    } else {
        clearError('fitnessGoalError');
    }
    
    if (!membershipStart) {
        showError('membershipStartError', 'Membership start date is required');
        isValid = false;
    } else {
        clearError('membershipStartError');
    }
    
    if (!isNameValid || !isEmailValid || !isPhoneValid || !isValid) {
        return;
    }
    
    // Create client object
    const client = {
        id: generateClientId(),
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        fitnessGoal: fitnessGoal,
        membershipStart: membershipStart,
        trainingHistory: [],
        nextSessionExercises: []
    };
    
    // Save to localStorage
    saveClientToLocalStorage(client);
    
    // Redirect to client list
    window.location.href = 'client-list.html';
}

/**
 * Save client to localStorage
 */
function saveClientToLocalStorage(client) {
    let clients = getClientsFromLocalStorage();
    clients.push(client);
    localStorage.setItem('clients', JSON.stringify(clients));
}

/**
 * Get all clients from localStorage
 */
function getClientsFromLocalStorage() {
    const clientsJson = localStorage.getItem('clients');
    return clientsJson ? JSON.parse(clientsJson) : [];
}

