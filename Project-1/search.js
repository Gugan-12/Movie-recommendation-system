const OMDB_API_KEY = 'fc6c7d4a';
let currentPage = 1;
let totalResults = 0;
let currentSearchTerm = '';

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const yearSelect = document.getElementById('year-filter');
    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= currentYear - 30; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    }

    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchMovies();
        }
    });
});

// Main search function
async function searchMovies() {
    const searchInput = document.getElementById('search-input').value.trim();
    const yearFilter = document.getElementById('year-filter').value;
    const typeFilter = document.getElementById('type-filter').value;

    if (!searchInput) {
        alert('Please enter a search term');
        return;
    }

    currentSearchTerm = searchInput;
    currentPage = 1;

    try {
        const results = await fetchMovies(searchInput, currentPage, yearFilter, typeFilter);
        displayResults(results);
        updatePagination();
    } catch (error) {
        console.error('Search error:', error);
        document.getElementById('search-results').innerHTML =
            '<p class="error">Failed to load results. Please try again.</p>';
    }
}

// Fetch movies from OMDB API
async function fetchMovies(searchTerm, page = 1, year = '', type = '') {
    const resultsContainer = document.getElementById('search-results');
    resultsContainer.innerHTML = '<p class="loading">Searching movies...</p>';

    let url = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(searchTerm)}&page=${page}`;
    if (year) url += `&y=${year}`;
    if (type) url += `&type=${type}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.Response === 'False') {
        throw new Error(data.Error || 'Unknown error');
    }

    totalResults = parseInt(data.totalResults);
    return data.Search || [];
}

// Display results
function displayResults(movies) {
    const resultsContainer = document.getElementById('search-results');

    if (!movies || movies.length === 0) {
        resultsContainer.innerHTML = '<p class="empty">No movies found. Try a different search.</p>';
        return;
    }

    resultsContainer.innerHTML = '';

    movies.forEach(movie => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="poster-container">
                <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/150x225?text=No+Poster'}" 
                     alt="${movie.Title}">
            </div>
            <div class="movie-info">
                <h3>${movie.Title} (${movie.Year})</h3>
                <p>Type: ${movie.Type.charAt(0).toUpperCase() + movie.Type.slice(1)}</p>
                <button onclick="saveToWatchlist('${movie.imdbID}', '${movie.Title.replace(/'/g, "\\'")}', '${movie.Year}', '${movie.Poster}', '${movie.Type}')">
                    Save to Watchlist
                </button>
            </div>
        `;
        resultsContainer.appendChild(card);
    });
}

// Pagination controls
function updatePagination() {
    const paginationContainer = document.getElementById('pagination');
    paginationContainer.innerHTML = '';

    if (totalResults <= 10) return;

    const totalPages = Math.ceil(totalResults / 10);
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    if (currentPage > 1) {
        const prevButton = document.createElement('button');
        prevButton.textContent = '← Previous';
        prevButton.onclick = () => changePage(currentPage - 1);
        paginationContainer.appendChild(prevButton);
    }

    for (let i = startPage; i <= endPage; i++) {
        const pageButton = document.createElement('button');
        pageButton.textContent = i;
        if (i === currentPage) {
            pageButton.className = 'active';
        }
        pageButton.onclick = () => changePage(i);
        paginationContainer.appendChild(pageButton);
    }

    if (currentPage < totalPages) {
        const nextButton = document.createElement('button');
        nextButton.textContent = 'Next →';
        nextButton.onclick = () => changePage(currentPage + 1);
        paginationContainer.appendChild(nextButton);
    }
}

// Change page
async function changePage(newPage) {
    currentPage = newPage;
    const yearFilter = document.getElementById('year-filter').value;
    const typeFilter = document.getElementById('type-filter').value;

    try {
        const results = await fetchMovies(currentSearchTerm, currentPage, yearFilter, typeFilter);
        displayResults(results);
        updatePagination();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        console.error('Page change error:', error);
    }
}

// Save to watchlist (placeholder or Firebase function can be added)
async function saveToWatchlist(imdbID, title, year, poster, type) {
    alert(`"${title}" would be saved to your watchlist (implementation needed)`);
    console.log({ imdbID, title, year, poster, type });
}

// Expose functions to global scope
window.searchMovies = searchMovies;
window.changePage = changePage;
window.saveToWatchlist = saveToWatchlist;
