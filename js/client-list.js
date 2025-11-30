/**
 * FitCRM - Client List JavaScript
 * Handles client list display, search, edit, delete, and navigation
 */

let clients = [];
let editingClientId = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadClients();
    setupEditForm();
});

/**
 * Load clients from localStorage and render
 */
function loadClients() {
    const clientsJson = localStorage.getItem('clients');
    clients = clientsJson ? JSON.parse(clientsJson) : [];
    renderClients(clients);
}

/**
 * Render clients in the table
 */
function renderClients(clientsToRender) {
    const tbody = document.getElementById('clientTableBody');
    const emptyState = document.getElementById('emptyState');
    
    if (clientsToRender.length === 0) {
        tbody.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    tbody.innerHTML = '';
    
    clientsToRender.forEach(client => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(client.name)}</td>
            <td>${escapeHtml(client.email)}</td>
            <td>${escapeHtml(client.phone)}</td>
            <td><span class="badge ${getBadgeColor(client.fitnessGoal)}">${escapeHtml(client.fitnessGoal)}</span></td>
            <td>${formatDate(client.membershipStart)}</td>
            <td>
                <button class="btn-action btn-view" onclick="viewClient('${client.id}')">View</button>
                <button class="btn-action btn-edit" onclick="editClient('${client.id}')">Edit</button>
                <button class="btn-action btn-delete" onclick="deleteClient('${client.id}')">Delete</button>
            </td>
        `;
        
        // Make row clickable to view client
        row.addEventListener('click', function(e) {
            // Don't trigger if clicking on action buttons
            if (!e.target.classList.contains('btn-action')) {
                viewClient(client.id);
            }
        });
        
        tbody.appendChild(row);
    });
}

/**
 * Search clients by name
 */
function searchClients() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    
    if (!searchTerm) {
        renderClients(clients);
        return;
    }
    
    const filtered = clients.filter(client => 
        client.name.toLowerCase().includes(searchTerm)
    );
    
    renderClients(filtered);
}

/**
 * View client details
 */
function viewClient(id) {
    window.location.href = `client-view.html?id=${id}`;
}

/**
 * Edit client - open modal with pre-filled data
 */
function editClient(id) {
    editingClientId = id;
    const client = clients.find(c => c.id === id);
    
    if (!client) {
        alert('Client not found');
        return;
    }
    
    // Pre-fill form
    document.getElementById('editName').value = client.name;
    document.getElementById('editEmail').value = client.email;
    document.getElementById('editPhone').value = client.phone;
    document.getElementById('editFitnessGoal').value = client.fitnessGoal;
    document.getElementById('editMembershipStart').value = client.membershipStart;
    
    // Clear errors
    clearAllErrors();
    
    // Show modal
    document.getElementById('editModal').classList.add('active');
}

/**
 * Setup edit form validation and submission
 */
function setupEditForm() {
    const form = document.getElementById('editForm');
    
    // Real-time validation
    document.getElementById('editName').addEventListener('blur', () => validateEditField('editName', 'editNameError', 'Name is required'));
    document.getElementById('editEmail').addEventListener('blur', () => validateEditEmail());
    document.getElementById('editPhone').addEventListener('blur', () => validateEditPhone());
    
    // Form submission
    form.addEventListener('submit', handleEditSubmit);
    
    // Close modal when clicking outside
    document.getElementById('editModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeEditModal();
        }
    });
}

/**
 * Validate edit field
 */
function validateEditField(fieldId, errorId, errorMessage) {
    const value = document.getElementById(fieldId).value.trim();
    if (!value) {
        showError(errorId, errorMessage);
        return false;
    }
    clearError(errorId);
    return true;
}

/**
 * Validate edit email
 */
function validateEditEmail() {
    const email = document.getElementById('editEmail').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
        showError('editEmailError', 'Email is required');
        return false;
    }
    
    if (!emailRegex.test(email)) {
        showError('editEmailError', 'Please enter a valid email address');
        return false;
    }
    
    clearError('editEmailError');
    return true;
}

/**
 * Validate edit phone
 */
function validateEditPhone() {
    const phone = document.getElementById('editPhone').value.trim();
    const phoneRegex = /^[0-9]+$/;
    
    if (!phone) {
        showError('editPhoneError', 'Phone is required');
        return false;
    }
    
    if (!phoneRegex.test(phone)) {
        showError('editPhoneError', 'Phone must contain only numbers');
        return false;
    }
    
    clearError('editPhoneError');
    return true;
}

/**
 * Handle edit form submission
 */
function handleEditSubmit(e) {
    e.preventDefault();
    
    // Validate all fields
    const isNameValid = validateEditField('editName', 'editNameError', 'Name is required');
    const isEmailValid = validateEditEmail();
    const isPhoneValid = validateEditPhone();
    
    const fitnessGoal = document.getElementById('editFitnessGoal').value;
    const membershipStart = document.getElementById('editMembershipStart').value;
    
    let isValid = true;
    
    if (!fitnessGoal) {
        showError('editFitnessGoalError', 'Fitness goal is required');
        isValid = false;
    } else {
        clearError('editFitnessGoalError');
    }
    
    if (!membershipStart) {
        showError('editMembershipStartError', 'Membership start date is required');
        isValid = false;
    } else {
        clearError('editMembershipStartError');
    }
    
    if (!isNameValid || !isEmailValid || !isPhoneValid || !isValid) {
        return;
    }
    
    // Update client
    const clientIndex = clients.findIndex(c => c.id === editingClientId);
    if (clientIndex === -1) {
        alert('Client not found');
        return;
    }
    
    // Update client data (preserve id, trainingHistory, nextSessionExercises)
    clients[clientIndex] = {
        ...clients[clientIndex],
        name: document.getElementById('editName').value.trim(),
        email: document.getElementById('editEmail').value.trim(),
        phone: document.getElementById('editPhone').value.trim(),
        fitnessGoal: fitnessGoal,
        membershipStart: membershipStart
    };
    
    // Save to localStorage
    localStorage.setItem('clients', JSON.stringify(clients));
    
    // Refresh display
    renderClients(clients);
    closeEditModal();
    
    alert('Client updated successfully!');
}

/**
 * Delete client with confirmation
 */
function deleteClient(id) {
    const client = clients.find(c => c.id === id);
    if (!client) {
        alert('Client not found');
        return;
    }
    
    // Show confirmation alert
    if (confirm('Are you sure you want to delete this client?')) {
        // Remove from array
        clients = clients.filter(c => c.id !== id);
        
        // Save to localStorage
        localStorage.setItem('clients', JSON.stringify(clients));
        
        // Refresh display
        renderClients(clients);
        
        alert('Client deleted successfully!');
    }
}

/**
 * Close edit modal
 */
function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
    document.getElementById('editForm').reset();
    editingClientId = null;
    clearAllErrors();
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
 * Clear all error messages
 */
function clearAllErrors() {
    clearError('editNameError');
    clearError('editEmailError');
    clearError('editPhoneError');
    clearError('editFitnessGoalError');
    clearError('editMembershipStartError');
}

/**
 * Get badge color based on goal
 */
function getBadgeColor(goal) {
    const colors = {
        'Weight Loss': 'badge-blue',
        'Muscle Gain': 'badge-green',
        'General Fitness': 'badge-purple',
        'Endurance': 'badge-orange'
    };
    return colors[goal] || 'badge-blue';
}

/**
 * Format date
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

