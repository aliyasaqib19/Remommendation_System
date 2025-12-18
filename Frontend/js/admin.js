// Check if user is logged in as admin
if (!localStorage.getItem('user') || localStorage.getItem('userType') !== 'admin') {
    window.location.href = 'login.html';
}

const admin = JSON.parse(localStorage.getItem('user'));
document.getElementById('adminName').textContent = admin.name || admin.email;

let editingMovieId = null;

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.clear();
    window.location.href = 'login.html';
});

// Load all movies
async function loadMovies() {
    try {
        const response = await fetch('http://localhost:3000/movies');
        const movies = await response.json();
        displayMoviesTable(movies);
    } catch (error) {
        console.error('Error loading movies:', error);
    }
}

// Display movies in table
function displayMoviesTable(movies) {
    const tbody = document.getElementById('moviesTableBody');
    tbody.innerHTML = '';
    
    movies.forEach(movie => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><img src="${movie.poster || 'https://via.placeholder.com/60x90?text=No+Image'}" alt="${movie.title}" class="table-poster"></td>
            <td>${movie.title}</td>
            <td>${movie.genre}</td>
            <td>${movie.year}</td>
            <td class="action-buttons">
                <button class="btn-edit" onclick="editMovie('${movie._id}')">Edit</button>
                <button class="btn-delete" onclick="deleteMovie('${movie._id}')">Delete</button>
                <button class="btn-reviews" onclick="viewReviews('${movie._id}', '${movie.title}')">Reviews</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Add Movie Button
document.getElementById('addMovieBtn').addEventListener('click', () => {
    editingMovieId = null;
    document.getElementById('formTitle').textContent = 'Add New Movie';
    document.getElementById('submitBtn').textContent = 'Add Movie';
    document.getElementById('movieForm').reset();
    document.getElementById('movieFormModal').style.display = 'flex';
});

// Edit Movie
async function editMovie(movieId) {
    editingMovieId = movieId;
    document.getElementById('formTitle').textContent = 'Edit Movie';
    document.getElementById('submitBtn').textContent = 'Update Movie';
    
    try {
        const response = await fetch(`http://localhost:3000/movies/${movieId}`);
        const movie = await response.json();
        
        document.getElementById('title').value = movie.title;
        document.getElementById('genre').value = movie.genre;
        document.getElementById('year').value = movie.year;
        document.getElementById('description').value = movie.description || '';
        document.getElementById('poster').value = movie.poster || '';
        
        document.getElementById('movieFormModal').style.display = 'flex';
    } catch (error) {
        console.error('Error loading movie:', error);
    }
}

// Delete Movie
let movieToDelete = null;
function deleteMovie(movieId) {
    movieToDelete = movieId;
    document.getElementById('deleteModal').style.display = 'flex';
}

// Confirm Delete
document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
    if (!movieToDelete) return;
    
    try {
        const response = await fetch(`http://localhost:3000/movies/${movieToDelete}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Movie deleted successfully!');
            document.getElementById('deleteModal').style.display = 'none';
            movieToDelete = null;
            loadMovies();
        }
    } catch (error) {
        console.error('Error deleting movie:', error);
        alert('Error deleting movie');
    }
});

// Cancel Delete
document.getElementById('cancelDeleteBtn').addEventListener('click', () => {
    document.getElementById('deleteModal').style.display = 'none';
    movieToDelete = null;
});

// Submit Movie Form (Add or Update)
document.getElementById('movieForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('title', document.getElementById('title').value);
    formData.append('genre', document.getElementById('genre').value);
    formData.append('year', document.getElementById('year').value);
    formData.append('description', document.getElementById('description').value);
    formData.append('poster', document.getElementById('poster').value);
    
    const posterFile = document.getElementById('posterFile').files[0];
    if (posterFile) {
        formData.append('posterFile', posterFile);
    }
    
    try {
        let response;
        if (editingMovieId) {
            // Update existing movie
            response = await fetch(`http://localhost:3000/movies/${editingMovieId}`, {
                method: 'PUT',
                body: formData
            });
        } else {
            // Add new movie
            response = await fetch('http://localhost:3000/movies', {
                method: 'POST',
                body: formData
            });
        }
        
        if (response.ok) {
            alert(editingMovieId ? 'Movie updated successfully!' : 'Movie added successfully!');
            document.getElementById('movieFormModal').style.display = 'none';
            document.getElementById('movieForm').reset();
            document.getElementById('imagePreview').innerHTML = '';
            loadMovies();
        }
    } catch (error) {
        console.error('Error saving movie:', error);
        alert('Error saving movie');
    }
});

// View movie reviews
async function viewReviews(movieId, movieTitle) {
    try {
        const response = await fetch(`http://localhost:3000/movies/${movieId}/reviews`);
        const reviews = await response.json();
        
        let reviewsHTML = `<h3>Reviews for "${movieTitle}"</h3>`;
        if (reviews.length === 0) {
            reviewsHTML += '<p>No reviews yet.</p>';
        } else {
            reviewsHTML += '<div class="reviews-list">';
            reviews.forEach(review => {
                reviewsHTML += `
                    <div class="review-item">
                        <div class="review-header">
                            <strong>${review.userName}</strong>
                            <span class="review-rating">${'⭐'.repeat(review.rating)}</span>
                        </div>
                        <p class="review-email">${review.userEmail}</p>
                        <p class="review-date">${new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                `;
            });
            reviewsHTML += '</div>';
        }
        
        // Show in a modal or alert
        const reviewModal = document.createElement('div');
        reviewModal.className = 'modal';
        reviewModal.style.display = 'flex';
        reviewModal.innerHTML = `
            <div class="modal-content modal-small" style="max-width: 600px;">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                ${reviewsHTML}
                <button class="btn-secondary" onclick="this.parentElement.parentElement.remove()">Close</button>
            </div>
        `;
        document.body.appendChild(reviewModal);
    } catch (error) {
        console.error('Error loading reviews:', error);
        alert('Error loading reviews');
    }
}

// Convert image to base64
function convertToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

// Image preview on file select
document.getElementById('posterFile').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('imagePreview').innerHTML = 
                `<img src="${e.target.result}" style="max-width: 200px; max-height: 300px; margin-top: 10px; border-radius: 4px;">`;
        };
        reader.readAsDataURL(file);
    }
});

// Cancel Form
document.getElementById('cancelBtn').addEventListener('click', () => {
    document.getElementById('movieFormModal').style.display = 'none';
    document.getElementById('movieForm').reset();
});

// Close modals
document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.addEventListener('click', () => {
        document.getElementById('movieFormModal').style.display = 'none';
        document.getElementById('movieForm').reset();
    });
});

window.addEventListener('click', (e) => {
    const formModal = document.getElementById('movieFormModal');
    const deleteModal = document.getElementById('deleteModal');
    
    if (e.target === formModal) {
        formModal.style.display = 'none';
    }
    if (e.target === deleteModal) {
        deleteModal.style.display = 'none';
    }
});

// Initialize
loadMovies();