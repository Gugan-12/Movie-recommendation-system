const OMDB_API_KEY = 'fc6c7d4a';

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCc5qSxrVoQ1uYml9tnn5vaaUQw2FGEAqI",
  authDomain: "movie-ea329.firebaseapp.com",
  projectId: "movie-ea329",
  storageBucket: "movie-ea329.appspot.com",
  messagingSenderId: "465701610247",
  appId: "1:465701610247:web:b46faeedff34a1d4701ba2",
  databaseURL: "https://movie-ea329-default-rtdb.asia-southeast1.firebasedatabase.app/"
};

// Init Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

// DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  const loginLink = document.getElementById('login-link');
  const logoutLink = document.getElementById('logout-link');
  const profileLink = document.getElementById('profile-link');

  auth.onAuthStateChanged(user => {
    if (user) {
      loginLink && (loginLink.style.display = 'none');
      logoutLink && (logoutLink.style.display = 'inline-block');
      profileLink && (profileLink.style.display = 'inline-block');
    } else {
      loginLink && (loginLink.style.display = 'inline-block');
      logoutLink && (logoutLink.style.display = 'none');
      profileLink && (profileLink.style.display = 'none');
    }
  });

  // Logout
  if (logoutLink) {
    logoutLink.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await auth.signOut();
        alert("Logged out successfully.");
        window.location.href = "index.html";
      } catch (error) {
        console.error("Logout error:", error);
        alert("Failed to logout.");
      }
    });
  }

  // Registration
  const registerButton = document.getElementById("submit");
  if (registerButton) {
    registerButton.addEventListener("click", (e) => {
      e.preventDefault();
      const name = document.getElementById("name").value;
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;
      const confirm = document.getElementById("confirm-password").value;

      if (!name || !email || !password || !confirm) {
        alert("Please fill in all fields.");
        return;
      }

      if (password !== confirm) {
        alert("Passwords do not match!");
        return;
      }

      auth.createUserWithEmailAndPassword(email, password)
        .then(cred => {
          return database.ref(`users/${cred.user.uid}`).set({
            name,
            email,
            createdAt: new Date().toISOString()
          });
        })
        .then(() => {
          alert("Account created!");
          window.location.href = "login.html";
        })
        .catch(err => {
          console.error("Registration error:", err.message);
          alert("Registered Succesfully ");
        });
    });
  }

  // Login
  const loginButton = document.getElementById("login");
  if (loginButton) {
    loginButton.addEventListener("click", (e) => {
      e.preventDefault();
      const email = document.getElementById("lemail").value;
      const password = document.getElementById("lpassword").value;

      if (!email || !password) {
        alert("Please enter both email and password.");
        return;
      }

      auth.signInWithEmailAndPassword(email, password)
        .then(() => {
          alert("Login successful!");
          window.location.href = "index.html";
        })
        .catch(err => {
          console.error("Login error:", err.message);
          alert("Login failed: " + err.message);
        });
    });
  }
});

// Fetch Movies
async function getEntertainment(mood) {
  const container = document.getElementById('results');
  container.innerHTML = '<p>Loading...</p>';
  let allMovies = [];

  try {
    for (let page = 1; page <= 3; page++) {
      const url = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${mood}&type=movie&page=${page}`;
      const res = await fetch(url);
      console.log(res);
      
      const data = await res.json();
    //  console.log(data);
      
      if (data.Response === "True") {
        allMovies = [...allMovies, ...data.Search];
      } else {
        if (page === 1) throw new Error(data.Error || "No results");
        break;
      }
    }

    if (allMovies.length > 0) {
      displayResults(allMovies);
    } else {
      container.innerHTML = `<p>No movies found for "${mood}" mood.</p>`;
    }
  } catch (error) {
    console.error("Error fetching movies:", error);
    container.innerHTML = `<p>Error: Could not load movies. Try another mood.</p>`;
  }
}

// Display Results
function displayResults(results) {
  const container = document.getElementById('results');
  container.innerHTML = '';
  results.forEach(movie => {
    const safeTitle = movie.Title.replace(/'/g, "\\'");
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h4>${movie.Title}</h4>
      <img src="${movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/150'}" alt="${movie.Title}">
      <p>Year: ${movie.Year}</p>
      <div class="button-group">
        <button onclick="saveToWatchlist('${movie.imdbID}', '${safeTitle}', '${movie.Year}', '${movie.Poster}')">💾 Save</button>
        <button onclick="likeMovie('${movie.imdbID}', '${safeTitle}', '${movie.Year}', '${movie.Poster}')">👍 Like</button>
        <button onclick="unlikeMovie('${movie.imdbID}', '${safeTitle}', '${movie.Year}', '${movie.Poster}')">👎 Unlike</button>
      </div>
    `;
    container.appendChild(card);
  });
}

// Save to Watchlist
async function saveToWatchlist(imdbID, title, year, poster) {
  const user = auth.currentUser;
  if (!user) return alert("Login first to save movies!");
  await database.ref(`watchlist/${user.uid}`).push({ imdbID, title, year, poster, savedAt: new Date().toISOString() });
  alert("Saved to watchlist!");
}

// Like
async function likeMovie(imdbID, title, year, poster) {
  const user = auth.currentUser;
  if (!user) return alert("Login first to like!");
  await database.ref(`likes/${user.uid}/${imdbID}`).set({ title, year, poster, liked: true, timestamp: new Date().toISOString() });
  alert("Liked!");
}

// Unlike
async function unlikeMovie(imdbID, title, year, poster) {
  const user = auth.currentUser;
  if (!user) return alert("Login first to unlike!");
  await database.ref(`likes/${user.uid}/${imdbID}`).set({ title, year, poster, liked: false, timestamp: new Date().toISOString() });
  alert("Unliked!");
}

// Expose functions globally
window.getEntertainment = getEntertainment;
window.saveToWatchlist = saveToWatchlist;
window.likeMovie = likeMovie;
window.unlikeMovie = unlikeMovie;
