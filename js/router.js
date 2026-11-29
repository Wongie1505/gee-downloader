// Hash routing: #home, #about, #app, #downloads. The page never reloads, so the map
// and (from Phase 2) the sign-in token survive every screen change.

import { emit, getState } from './state.js';

const SCREENS = ['home', 'about', 'app', 'downloads'];

// How many screens were shown in this visit. Zero or one means there is nothing to go back to.
let shown = 0;

export function showScreen(name) {
  document.querySelectorAll('[data-screen]').forEach((screen) => {
    screen.hidden = screen.dataset.screen !== name;
  });

  // Lets CSS react to the current screen
  document.body.dataset.view = name;

  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === name) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  document.querySelector('main').scrollTop = 0;
  shown += 1;
  emit('screen:shown', name);
}

// Read the hash, fall back to home
function fromHash() {
  const name = window.location.hash.slice(1);

  return SCREENS.includes(name) ? name : 'home';
}

// The app and My downloads need a login. Anyone else lands on home and gets the login dialog.
function resolveScreen() {
  const wanted = fromHash();

  if ((wanted === 'app' || wanted === 'downloads') && !getState().user) {
    // Fix the address bar without firing another hashchange
    window.history.replaceState(null, '', '#home');
    emit('auth:required');

    return 'home';
  }

  return wanted;
}

// The back arrow at the top left: the screen before this one, or home when
// the page was opened straight on this screen
export function goBack() {
  if (shown > 1) {
    window.history.back();
  } else {
    window.location.hash = '#home';
  }
}

export function initRouter() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-back]');

    if (link) {
      event.preventDefault();
      goBack();
    }
  });

  window.addEventListener('hashchange', () => showScreen(resolveScreen()));
  showScreen(resolveScreen());
}