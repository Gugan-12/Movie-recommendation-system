// Firebase configuration (same as your home.js)
const firebaseConfig = {
    apiKey: "AIzaSyCc5qSxrVoQ1uYml9tnn5vaaUQw2FGEAqI",
    authDomain: "movie-ea329.firebaseapp.com",
    projectId: "movie-ea329",
    storageBucket: "movie-ea329.appspot.com",
    messagingSenderId: "465701610247",
    appId: "1:465701610247:web:b46faeedff34a1d4701ba2",
    databaseURL: "https://movie-ea329-default-rtdb.asia-southeast1.firebasedatabase.app/"
};

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

// Check authentication state
auth.onAuthStateChanged(user => {
    if (!user) {
        window.location.href = "login.html";
    } else {
        loadWatchlist(user.uid);
    }
});

// Load watchlist from Firebase
function loadWatchlist(userId) {
    const watchlistRef = database.ref(`watchlist/${userId}`);
    const container = document.getElementById('watchlist-container');
    
    container.innerHTML = '<p class="loading">Loading your watchlist...</p>';
    
    watchlistRef.on('value', (snapshot) => {
        const movies = snapshot.val();
        container.innerHTML = '';
        
        if (!movies) {
            container.innerHTML = '<p class="empty">Your watchlist is empty. Start adding movies!</p>';
            return;
        }
        
        Object.keys(movies).forEach(key => {
            const movie = movies[key];
            const movieCard = createMovieCard(movie, key);
            container.appendChild(movieCard);
        });
    }, (error) => {
        console.error("Error loading watchlist:", error);
        container.innerHTML = '<p class="error">Failed to load watchlist. Please try again.</p>';
    });
}

// Create movie card HTML
function createMovieCard(movie, movieId) {
    const card = document.createElement('div');
    card.className = 'watchlist-card';
    card.innerHTML = `
        <div class="movie-poster">
            <img src="${movie.poster !== "N/A" ? movie.poster : 'https://via.placeholder.com/150'}" alt="${movie.title}">
        </div>
        <div class="movie-details">
            <h3>${movie.title} (${movie.year})</h3>
            <p class="saved-date">Saved on: ${new Date(movie.savedAt).toLocaleDateString()}</p>
            <button onclick="removeFromWatchlist('${movieId}')" class="remove-btn">Remove</button>
        </div>
    `;
    return card;
}

// Remove movie from watchlist
window.removeFromWatchlist = function(movieId) {
    const user = auth.currentUser;
    if (!user) return;

    if (confirm("Are you sure you want to remove this movie from your watchlist?")) {
        database.ref(`watchlist/${user.uid}/${movieId}`).remove()
            .then(() => {
                console.log("Movie removed successfully");
            })
            .catch(error => {
                console.error("Error removing movie:", error);
                alert("Failed to remove movie. Please try again.");
            });
    }
};
