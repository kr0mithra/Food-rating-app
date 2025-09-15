/* App Data and Logic */
const foods = [
  { name: "Samosa" },
  { name: "Pav Bhaji" },
  { name: "Sandwich" },
  { name: "Dosa" }
];

// Storage keys
const STORAGE_KEY = "canteenFoodRatings";

// Current user
let currentUser = null;

// Cached ratings: { userName: { foodName: rating, ... }, ... }
let allRatings = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};

// Elements
const loginPage = document.getElementById('login-page');
const ratingPage = document.getElementById('rating-page');
const userGreeting = document.getElementById('user-greeting');
const usernameInput = document.getElementById('username-input');
const loginButton = document.getElementById('login-button');
const logoutButton = document.getElementById('logout-button');
const foodListDiv = document.getElementById('food-list');
const ratingsList = document.getElementById('ratings-list');

// Login function
function login(user) {
  if (!user || !user.trim()) {
    alert('Please enter a valid name');
    return;
  }
  currentUser = user.trim();
  userGreeting.textContent = `Welcome, ${currentUser}!`;
  loginPage.style.display = 'none';
  ratingPage.style.display = 'flex';
  renderFoodList();
  renderAllRatings();
}

// Logout function
function logout() {
  currentUser = null;
  usernameInput.value = '';
  loginPage.style.display = 'flex';
  ratingPage.style.display = 'none';
}

// Save to localStorage
function saveRatings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(allRatings));
}

// Set rating for current user and food, re-render
function setRating(foodName, rating) {
  if (!allRatings[currentUser]) allRatings[currentUser] = {};
  allRatings[currentUser][foodName] = rating;
  saveRatings();
  renderFoodList();
  renderAllRatings();
}

// Get current user's rating for food
function getUserRating(foodName) {
  if (allRatings[currentUser]) {
    return allRatings[currentUser][foodName] || 0;
  }
  return 0;
}

// Render star rating for a food element and attach hover/click handlers
function createStarRating(foodName, currentRating) {
  const container = document.createElement('div');
  container.className = 'stars';

  for (let i = 1; i <= 5; i++) {
    const star = document.createElement('span');
    star.innerHTML = '★';
    star.classList.toggle('selected', i <= currentRating);

    star.addEventListener('mouseenter', () => {
      for (let j = 1; j <= 5; j++) {
        container.children[j - 1].classList.toggle('hovered', j <= i);
      }
    });
    star.addEventListener('mouseleave', () => {
      for (let j = 1; j <= 5; j++) {
        container.children[j - 1].classList.remove('hovered');
      }
    });

    star.addEventListener('click', () => {
      setRating(foodName, i);
    });

    container.appendChild(star);
  }
  return container;
}

// Render food items with current user's rating
function renderFoodList() {
  foodListDiv.innerHTML = '';
  foods.forEach(food => {
    const div = document.createElement('div');
    div.className = 'food-item';

    const name = document.createElement('div');
    name.className = 'food-name';
    name.textContent = food.name;
    div.appendChild(name);

    const stars = createStarRating(food.name, getUserRating(food.name));
    div.appendChild(stars);

    foodListDiv.appendChild(div);
  });
}

// Aggregate all ratings and calculate average per food name
function calculateAverageRatings() {
  const totals = {};
  const counts = {};
  foods.forEach(food => {
    totals[food.name] = 0;
    counts[food.name] = 0;
  });
  for (const user in allRatings) {
    for (const foodName in allRatings[user]) {
      totals[foodName] += allRatings[user][foodName];
      counts[foodName]++;
    }
  }
  const averages = {};
  foods.forEach(food => {
    averages[food.name] = counts[food.name] ? (totals[food.name]/counts[food.name]).toFixed(2) : "No ratings";
  });
  return averages;
}

// Render all users' average ratings list
function renderAllRatings() {
  ratingsList.innerHTML = '';
  const averages = calculateAverageRatings();
  foods.forEach(food => {
    const li = document.createElement('li');
    li.textContent = `${food.name}: ${averages[food.name]} ${averages[food.name] !== "No ratings" ? "★" : ""}`;
    ratingsList.appendChild(li);
  });
}

// Event Listeners
loginButton.addEventListener('click', () => login(usernameInput.value));
usernameInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') login(usernameInput.value);
});
logoutButton.addEventListener('click', logout);
