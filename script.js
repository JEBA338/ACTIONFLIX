//Alternar entre registro e inicio de sesión
const registerForm = document.getElementById('register');
const loginForm = document.getElementById('login');
const recommendationsDiv = document.getElementById('recommendations');

document.getElementById('toLogin').addEventListener('click', () => {
  registerForm.style.display = "none";
  loginForm.style.display = "block";
});

document.getElementById('toRegister').addEventListener('click', () => {
  loginForm.style.display = "none";
  registerForm.style.display = "block";
});

// Registro de usuario (localStorage) 
document.getElementById('registerBtn').addEventListener('click', () => {
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;

  if(!name || !email || !password){
    alert('Por favor, completa todos los campos.');
    return;
  }

  const user = {name, email, password};
  localStorage.setItem('user', JSON.stringify(user));
  alert('¡Registro exitoso! Ahora puedes iniciar sesión.');
  registerForm.style.display = "none";
  loginForm.style.display = "block";
});

// Inicio de sesión 
document.getElementById('loginBtn').addEventListener('click', () => {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  const storedUser = JSON.parse(localStorage.getItem('user'));

  if(storedUser && storedUser.email === email && storedUser.password === password) {
    alert('¡Inicio de sesión exitoso! Bienvenido ' + storedUser.name);
    loginForm.style.display = "none";
    recommendationsDiv.style.display = "block";
    document.getElementById('logoutBtn').style.display = "block"; 
    showMovies();
  } else {
    alert('Correo o contraseña incorrectos.');
  }
});

// Botón de Cerrar Sesión 
document.getElementById('logoutBtn').addEventListener('click', () => {
  recommendationsDiv.style.display = "none"; 
  loginForm.style.display = "block"; 
  document.getElementById('loginEmail').value = "";
  document.getElementById('loginPassword').value = "";
  document.getElementById('logoutBtn').style.display = "none"; 
  alert('Has cerrado sesión.');
});

//  API de OMDb 
const API_KEY = "314f3fc3"; // Tu API Key gratuita
const SEARCH_QUERY = "action"; // palabra clave para películas de acción

//  Mostrar películas 
async function showMovies() {
  const moviesDiv = document.getElementById('movies');
  moviesDiv.innerHTML = "Cargando películas...";

  try {
    // Buscar películas
    const res = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=${SEARCH_QUERY}&type=movie`);
    const data = await res.json();

    if(data.Response === "False"){
      moviesDiv.innerHTML = "❌ No se encontraron películas.";
      return;
    }

    let storedData = JSON.parse(localStorage.getItem('moviesStatus')) || {};
    moviesDiv.innerHTML = "";

    // Mostrar cada película
    data.Search.forEach((movie, index) => {
      const card = document.createElement('div');
      card.classList.add('movie-card');

      const viewed = storedData[movie.Title]?.viewed || false;
      const favorite = storedData[movie.Title]?.favorite || false;

      card.innerHTML = `
        <img src="${movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Image'}" alt="${movie.Title}">
        <h3>${movie.Title}</h3>
        <p>${movie.Year}</p>
        <a href="https://www.google.com/search?q=${movie.Title}+Netflix" target="_blank">Buscar en Netflix</a>
        <button class="action-btn" data-action="viewed" data-index="${index}">${viewed ? "Visto ✅" : "Marcar como visto"}</button>
        <button class="action-btn" data-action="favorite" data-index="${index}">${favorite ? "Favorita 💚" : "Marcar como favorita"}</button>
      `;

      moviesDiv.appendChild(card);
    });

    
    document.querySelectorAll('.action-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-index');
        const action = btn.getAttribute('data-action');
        const movieTitle = data.Search[idx].Title;

        storedData[movieTitle] = storedData[movieTitle] || {viewed:false, favorite:false};
        if(action === "viewed") storedData[movieTitle].viewed = !storedData[movieTitle].viewed;
        if(action === "favorite") storedData[movieTitle].favorite = !storedData[movieTitle].favorite;

        localStorage.setItem('moviesStatus', JSON.stringify(storedData));
        showMovies(); 
      });
    });

  } catch (error) {
    moviesDiv.innerHTML = "❌ Error al cargar películas.";
    console.error(error);
  }
}
