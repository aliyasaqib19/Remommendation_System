// Check if user is logged in
if (!localStorage.getItem('user') || localStorage.getItem('userType') !== 'user') {
    window.location.href = 'login.html';
}

const user = JSON.parse(localStorage.getItem('user'));
document.getElementById('userName').textContent = user.name || user.email;

let currentMovieId = null;

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.clear();
    window.location.href = 'login.html';
});

// Navigation - Home Link
document.getElementById('homeLink').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('heroSection').style.display = 'flex';
    document.getElementById('allMoviesSection').style.display = 'block';
    document.getElementById('myListSection').style.display = 'none';
    loadMovies();
});

// Navigation - My List Link
document.getElementById('myListLink').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('heroSection').style.display = 'none';
    document.getElementById('allMoviesSection').style.display = 'none';
    document.getElementById('myListSection').style.display = 'block';
    loadMyList();
});

// Load movies
async function loadMovies() {
    try {
        const response = await fetch('http://localhost:3000/movies');
        const movies = await response.json();
        
        if (movies.length > 0) {
            // Set first movie as hero
            setHeroMovie(movies[0]);
            displayMovies(movies);
        }
    } catch (error) {
        console.error('Error loading movies:', error);
    }
}

// Load My List
async function loadMyList() {
    try {
        const userId = user._id || user.email;
        const response = await fetch(`http://localhost:3000/mylist/${userId}`);
        const myListMovies = await response.json();
        
        const myListGrid = document.getElementById('myListGrid');
        
        if (myListMovies.length === 0) {
            myListGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #999;"><h3>Your list is empty</h3><p>Add movies to your list to see them here!</p></div>';
            return;
        }
        
        myListGrid.innerHTML = '';
        myListMovies.forEach(movie => {
            const movieCard = document.createElement('div');
            movieCard.className = 'movie-card';
            movieCard.onclick = () => openMovieModal(movie);
            
            const posterUrl = movie.poster && movie.poster.startsWith('http') 
                ? movie.poster 
                : 'https://via.placeholder.com/300x450?text=No+Poster';
            
            movieCard.innerHTML = `
                <img src="${posterUrl}" alt="${movie.title}">
                <div class="movie-info">
                    <h3>${movie.title}</h3>
                    <p>${movie.genre} • ${movie.year}</p>
                    <button class="btn-remove-list" onclick="removeFromMyList(event, '${movie._id}')">✕ Remove</button>
                </div>
            `;
            myListGrid.appendChild(movieCard);
        });
    } catch (error) {
        console.error('Error loading my list:', error);
        document.getElementById('myListGrid').innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #999;">Error loading your list</div>';
    }
}

// Set hero movie
function setHeroMovie(movie) {
    document.getElementById('heroTitle').textContent = movie.title;
    document.getElementById('heroDescription').textContent = movie.description || `${movie.genre} • ${movie.year}`;
    if (movie.poster && movie.poster.startsWith('http')) {
        document.getElementById('heroSection').style.backgroundImage = `linear-gradient(to right, rgba(0,0,0,0.8), rgba(0,0,0,0.4)), url(${movie.poster})`;
    } else {
        document.getElementById('heroSection').style.backgroundImage = 'linear-gradient(to right, #e50914, #b20710)';
    }
}

// Display movies in grid
function displayMovies(movies) {
    const moviesGrid = document.getElementById('moviesGrid');
    moviesGrid.innerHTML = '';
    
    movies.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.className = 'movie-card';
        movieCard.innerHTML = `
            <img src="${movie.poster || 'https://via.placeholder.com/300x450?text=' + encodeURIComponent(movie.title)}" alt="${movie.title}">
            <div class="movie-info">
                <h3>${movie.title}</h3>
                <p>${movie.genre} • ${movie.year}</p>
                <button class="btn-add-list" onclick="addToMyList(event, '${movie._id}')">+ My List</button>
            </div>
        `;
        movieCard.addEventListener('click', (e) => {
            if (!e.target.classList.contains('btn-add-list')) {
                openMovieModal(movie);
            }
        });
        moviesGrid.appendChild(movieCard);
    });
}

// Open movie modal
function openMovieModal(movie) {
    currentMovieId = movie._id;
    const modal = document.getElementById('movieModal');
    
    document.getElementById('modalPoster').src = movie.poster || 'https://via.placeholder.com/300x450?text=' + encodeURIComponent(movie.title);
    document.getElementById('modalTitle').textContent = movie.title;
    document.getElementById('modalGenre').textContent = `Genre: ${movie.genre}`;
    document.getElementById('modalYear').textContent = `Year: ${movie.year}`;
    document.getElementById('modalDescription').textContent = movie.description || 'No description available.';
    
    // Load user's rating if exists
    loadUserRating(movie._id);
    
    modal.style.display = 'flex';
}

// Close modal
document.querySelector('.close').addEventListener('click', () => {
    document.getElementById('movieModal').style.display = 'none';
});

window.addEventListener('click', (e) => {
    const modal = document.getElementById('movieModal');
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Star rating functionality
const stars = document.querySelectorAll('.star');
stars.forEach(star => {
    star.addEventListener('click', async () => {
        const rating = parseInt(star.getAttribute('data-rating'));
        await submitRating(currentMovieId, rating);
        updateStarDisplay(rating);
    });
    
    star.addEventListener('mouseenter', () => {
        const rating = parseInt(star.getAttribute('data-rating'));
        updateStarDisplay(rating);
    });
});

document.getElementById('starRating').addEventListener('mouseleave', () => {
    const currentRating = document.getElementById('starRating').getAttribute('data-current-rating') || 0;
    updateStarDisplay(parseInt(currentRating));
});

function updateStarDisplay(rating) {
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

// Submit rating
async function submitRating(movieId, rating) {
    try {
        const response = await fetch('http://localhost:3000/ratings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: user._id || user.email,
                movieId: movieId,
                rating: rating
            })
        });
        
        if (response.ok) {
            document.getElementById('ratingMessage').textContent = `You rated this movie ${rating} stars!`;
            document.getElementById('ratingMessage').style.color = '#46d369';
            document.getElementById('starRating').setAttribute('data-current-rating', rating);
        }
    } catch (error) {
        console.error('Error submitting rating:', error);
        document.getElementById('ratingMessage').textContent = 'Error submitting rating';
        document.getElementById('ratingMessage').style.color = '#e50914';
    }
}

// Load user's existing rating
async function loadUserRating(movieId) {
    try {
        const response = await fetch(`http://localhost:3000/ratings/user/${user._id || user.email}/movie/${movieId}`);
        if (response.ok) {
            const data = await response.json();
            if (data.rating) {
                updateStarDisplay(data.rating);
                document.getElementById('starRating').setAttribute('data-current-rating', data.rating);
                document.getElementById('ratingMessage').textContent = `Your rating: ${data.rating} stars`;
            }
        }
    } catch (error) {
        console.error('Error loading rating:', error);
    }
}

// Add to My List
async function addToMyList(event, movieId) {
    event.stopPropagation();
    
    try {
        const response = await fetch('http://localhost:3000/mylist', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: user._id || user.email,
                movieId: movieId
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✓ Added to My List!');
            event.target.textContent = '✓ In My List';
            event.target.disabled = true;
        } else {
            alert(data.message || 'Already in your list');
        }
    } catch (error) {
        console.error('Error adding to list:', error);
        alert('Error adding to My List');
    }
}

// Remove from My List
async function removeFromMyList(event, movieId) {
    event.stopPropagation();
    
    if (!confirm('Remove this movie from your list?')) {
        return;
    }
    
    try {
        const response = await fetch('http://localhost:3000/mylist', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: user._id || user.email,
                movieId: movieId
            })
        });
        
        if (response.ok) {
            alert('✓ Removed from My List');
            loadMyList(); // Reload the list
        } else {
            alert('Error removing from list');
        }
    } catch (error) {
        console.error('Error removing from list:', error);
        alert('Error removing from My List');
    }
}

// Initialize
loadMovies();
