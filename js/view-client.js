/**
 * FitCRM - Client View JavaScript
 * Displays client details and fetches exercises from WGER API
 */

let currentClient = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadClientDetails();
});

/**
 * Get client ID from URL parameters
 */
function getClientIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

/**
 * Load client details from localStorage
 */
function loadClientDetails() {
    const clientId = getClientIdFromUrl();
    
    if (!clientId) {
        showError('Client ID not found in URL');
        return;
    }
    
    const clientsJson = localStorage.getItem('clients');
    const clients = clientsJson ? JSON.parse(clientsJson) : [];
    currentClient = clients.find(c => c.id === clientId);
    
    if (!currentClient) {
        showError('Client not found');
        return;
    }
    
    // Display client details first
    displayClientDetails();
    
    // Fetch and save exercises if not already loaded, otherwise display existing ones
    // Use setTimeout to ensure DOM is ready
    setTimeout(() => {
        if (!currentClient.nextSessionExercises || currentClient.nextSessionExercises.length === 0) {
            fetchAndSaveExercises();
        } else {
            displayExercises(currentClient.nextSessionExercises);
        }
    }, 0);
}

/**
 * Display client details
 */
function displayClientDetails() {
    if (!currentClient) return;
    
    const detailsContainer = document.getElementById('clientDetails');
    
    detailsContainer.innerHTML = `
        <h2>${escapeHtml(currentClient.name)}</h2>
        
        <div class="detail-section">
            <h3>Personal Information</h3>
            <div class="detail-item">
                <label>Name:</label>
                <span>${escapeHtml(currentClient.name)}</span>
            </div>
            <div class="detail-item">
                <label>Email:</label>
                <span>${escapeHtml(currentClient.email)}</span>
            </div>
            <div class="detail-item">
                <label>Phone:</label>
                <span>${escapeHtml(currentClient.phone)}</span>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Fitness Information</h3>
            <div class="detail-item">
                <label>Fitness Goal:</label>
                <span><span class="badge ${getBadgeColor(currentClient.fitnessGoal)}">${escapeHtml(currentClient.fitnessGoal)}</span></span>
            </div>
            <div class="detail-item">
                <label>Membership Start Date:</label>
                <span>${formatDate(currentClient.membershipStart)}</span>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Training History</h3>
            <div id="trainingHistory">
                ${currentClient.trainingHistory && currentClient.trainingHistory.length > 0 
                    ? currentClient.trainingHistory.map(session => `
                        <div class="detail-item">
                            <span>${formatDate(session.date)} - ${escapeHtml(session.notes || 'No notes')}</span>
                        </div>
                    `).join('')
                    : '<div class="empty-state">No training history recorded yet.</div>'
                }
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Exercises for Next Session</h3>
            <div id="exercisesContainer">
                <div class="loading">Loading exercises...</div>
            </div>
        </div>
    `;
}

/**
 * Fetch exercises from WGER API and save to client
 */
async function fetchAndSaveExercises() {
    try {
        const exercisesContainer = document.getElementById('exercisesContainer');
        exercisesContainer.innerHTML = '<div class="loading">Fetching exercises from API...</div>';
        
        // Fetch exercises from WGER API
        // Using language=2 (English) and limit=200 to get a good pool
        const response = await fetch('https://wger.de/api/v2/exercise/?language=2&limit=200');
        
        if (!response.ok) {
            throw new Error('Failed to fetch exercises from API');
        }
        
        const data = await response.json();
        
        if (!data.results || data.results.length === 0) {
            throw new Error('No exercises found in API response');
        }
        
        // Get 5 random exercises
        const allExercises = data.results;
        const randomExercises = getRandomExercises(allExercises, 5);
        
        // Save exercises to client object
        currentClient.nextSessionExercises = randomExercises;
        
        // Update localStorage
        updateClientInLocalStorage();
        
        // Display exercises
        displayExercises(randomExercises);
        
    } catch (error) {
        console.error('Error fetching exercises:', error);
        const exercisesContainer = document.getElementById('exercisesContainer');
        exercisesContainer.innerHTML = `
            <div class="empty-state">
                <p>Error loading exercises: ${error.message}</p>
                <p>Please try refreshing the page.</p>
            </div>
        `;
    }
}

/**
 * Get random exercises from array
 */
function getRandomExercises(exercises, count) {
    const shuffled = [...exercises].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count).map(ex => ({
        id: ex.id,
        name: ex.name || 'Unnamed Exercise',
        description: ex.description || 'No description available'
    }));
}

/**
 * Display exercises
 */
function displayExercises(exercises) {
    const exercisesContainer = document.getElementById('exercisesContainer');
    
    if (!exercises || exercises.length === 0) {
        exercisesContainer.innerHTML = '<div class="empty-state">No exercises available.</div>';
        return;
    }
    
    exercisesContainer.innerHTML = `
        <div class="exercise-list">
            ${exercises.map(exercise => `
                <div class="exercise-card">
                    <h4>${escapeHtml(exercise.name)}</h4>
                    <p>${escapeHtml(truncateDescription(exercise.description))}</p>
                </div>
            `).join('')}
        </div>
    `;
}

/**
 * Truncate exercise description
 */
function truncateDescription(description) {
    if (!description) return 'No description available';
    
    // Remove HTML tags
    const text = description.replace(/<[^>]*>/g, '');
    
    // Truncate to 150 characters
    if (text.length > 150) {
        return text.substring(0, 150) + '...';
    }
    
    return text;
}

/**
 * Update client in localStorage
 */
function updateClientInLocalStorage() {
    if (!currentClient) return;
    
    const clientsJson = localStorage.getItem('clients');
    const clients = clientsJson ? JSON.parse(clientsJson) : [];
    
    const clientIndex = clients.findIndex(c => c.id === currentClient.id);
    if (clientIndex !== -1) {
        clients[clientIndex] = currentClient;
        localStorage.setItem('clients', JSON.stringify(clients));
    }
}

/**
 * Show error message
 */
function showError(message) {
    const detailsContainer = document.getElementById('clientDetails');
    detailsContainer.innerHTML = `
        <div class="empty-state">
            <h2>Error</h2>
            <p>${escapeHtml(message)}</p>
            <p><a href="client-list.html">← Back to Client List</a></p>
        </div>
    `;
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
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

