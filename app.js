/*
  Student Names: [Full name 1], [Full name 2], [Full name 3]
  Student IDs:   [ID 1], [ID 2], [ID 3]
  Course:        PED 379 — Web Programming
  Section:       [Section number]
  Assignment:    Midterm 2 Project
*/

// ==========================================================
// 1. MOBILE NAVIGATION (Role 1 — design & layout)
// ==========================================================
const navToggle = document.getElementById('nav-toggle');
const mainNav = document.getElementById('main-nav');

// Open / close the menu when the hamburger button is clicked
navToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('nav--open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
});

// Close the menu after a link inside it is clicked
mainNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    mainNav.classList.remove('nav--open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }
});

// ==========================================================
// 2. FORM VALIDATION (Role 2)
// ==========================================================
// Elements: #quiz-form, #name, #email, #category, #amount,
//           input[name="difficulty"], #form-success
// Errors:   put the text into #name-error / #email-error / #amount-error
//           and add the class "field__input--invalid" to the input.
// Success:  set #form-success text and remove its "hidden" attribute.
// Category cards: .category-card[data-category] → set #category value,
//           add "category-card--active" to the chosen card.

// ==========================================================
// 3. API + QUIZ LOGIC (Role 3)
// ==========================================================
// API: https://opentdb.com/api.php?amount=10&category=18&difficulty=medium&type=multiple
// States go into #status (use the .state, .state--loading, .state--empty,
//           .state--error, .spinner, .skeleton classes from styles.css).
// Quiz:     #quiz, #quiz-meta, #quiz-counter, #progress-bar, #question-text,
//           #options (create <button class="option">), #quiz-footer, #feedback, #next-btn
// Results:  #results, #score-ring (set style --score), #score-value, #score-percent,
//           #results-title, #mistakes (create <li class="mistake">), #retry-btn
// Assistant bubble: <div class="assistant"> with .assistant__avatar and .assistant__label
