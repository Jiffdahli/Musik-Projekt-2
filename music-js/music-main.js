// main.js - app init, routing, i18n, theme, counters

import { incrementPageViews, ensureSessionStart, getSessionDurationSec, addHistoryEntry, savePreference, loadPreference, getLS, setLS } from './music-storage.js';
import { initMusic, renderSelectedMusic } from './music-player.js';
import { renderLogin, attachLoginHandlers } from './music-auth.js';
import { i18n } from './music-languages.js';

// i18n wird aus languages.js importiert

function applyI18n(lang) {
	const dict = i18n[lang] || i18n.en;
	document.querySelectorAll('[data-i18n]').forEach(el => {
		const key = el.getAttribute('data-i18n');
		if (dict[key]) el.textContent = dict[key];
	});
}

function updateTextDirection(lang) {
	// Switch to RTL for Arabic; default to LTR otherwise
	const rtlLangs = new Set(['ar']);
	document.documentElement.setAttribute('dir', rtlLangs.has(lang) ? 'rtl' : 'ltr');
}H

function renderAbout() {
	const mount = document.getElementById('content');
	if (!mount) return;
	mount.innerHTML = `
		<section class="view view-about fade-in">
			<h2 data-i18n="about.title">About Us</h2>
			<p data-i18n="about.body">This project showcases genres and filtering using only front-end tech.</p>
		</section>
	`;
	applyI18n(loadPreference('lang', 'en'));
}

async function render(route) {
	const mount = document.getElementById('content');
	if (!mount) return;

	// Clear content before rendering new view
	mount.innerHTML = '';

	switch (route) {
		case '#about':
			renderAbout();
			break;
		case '#login':
			renderLogin();
			attachLoginHandlers();
			break;
		case '#home':
		default:
			await renderSelectedMusic();
			break;
	}
	// Apply i18n after each render to translate dynamic content
	const savedLang = loadPreference('lang', 'de');
	applyI18n(savedLang);
	updateTextDirection(savedLang);
	renderFooter();
}

function updateCountersUI() {
	const viewsEl = document.getElementById('page-views');
	const timerEl = document.getElementById('session-timer');
	// One-time migration: reset global views once
	if (!getLS('migr:footerV1')) {
		setLS('pageViews', 0);
		setLS('migr:footerV1', true);
	}
	if (viewsEl) viewsEl.textContent = `${incrementPageViews()}`;
	ensureSessionStart();
	addHistoryEntry();
	function tick() {
		if (timerEl) {
			const s = getSessionDurationSec();
			const hh = String(Math.floor(s/3600)).padStart(2,'0');
			const mm = String(Math.floor((s%3600)/60)).padStart(2,'0');
			const ss = String(s%60).padStart(2,'0');
			timerEl.textContent = `${hh}:${mm}:${ss}`;
		}
		requestAnimationFrame(() => setTimeout(tick, 500));
	}
	tick();
}

function initPreferences() {
	// Theme
	const themeSelect = document.getElementById('theme-select');
	const savedTheme = loadPreference('theme', 'light');
	document.documentElement.setAttribute('data-theme', savedTheme);
	if (themeSelect) {
		themeSelect.value = savedTheme;
		themeSelect.addEventListener('change', (e) => {
			const val = e.target.value;
			document.documentElement.setAttribute('data-theme', val);
			savePreference('theme', val);
		});
	}

	// Language
	const langSelect = document.getElementById('language-select');
	const savedLang = loadPreference('lang', 'de');
	if (langSelect) {
		langSelect.value = savedLang;
		langSelect.addEventListener('change', (e) => {
			const val = e.target.value;
			savePreference('lang', val);
			applyI18n(val);
			updateTextDirection(val);
			// Re-render content to apply new language to dynamic content
			onHashChange();
		});
	}
	applyI18n(savedLang);
	updateTextDirection(savedLang);
}

function getCurrentUser() {
	try { return JSON.parse(localStorage.getItem('currentUser') || 'null'); } catch { return null; }
}
function isLoggedIn() { const u = getCurrentUser(); return !!(u && u.username); }
function isAdmin() { const u = getCurrentUser(); return !!(u && (u.role === 'admin')); }

// Footer ratings and personal/global stats
function clampHalf(v) { const x = Math.max(0, Math.min(5, Number(v) || 0)); return Math.round(x*2)/2; }
function siteRatingKeyForUser(username) { return `siteRating:user:${username}`; }
function setSiteRatingForUser(username, value) { setLS(siteRatingKeyForUser(username), clampHalf(value)); }
function getSiteRatingForUser(username) { return getLS(siteRatingKeyForUser(username), 0); }
function getAllSiteRatings() {
	// Scan localStorage for siteRating:user:* keys
	const ratings = [];
	for (let i = 0; i < localStorage.length; i++) {
		const k = localStorage.key(i);
		if (k && k.startsWith('siteRating:user:')) {
			const v = getLS(k, 0);
			if (typeof v === 'number' && v > 0) ratings.push(v);
		}
	}
	return ratings;
}
function computeAverage(arr) { if (!arr.length) return 0; const s = arr.reduce((a,b)=>a+b,0); return Math.round((s/arr.length)*2)/2; }

function applyStars(el, value) {
	const clamped = clampHalf(value);
	const fill = Math.max(0, Math.min(100, (clamped / 5) * 100));
	const fillEl = el.querySelector('.stars_fill');
	if (fillEl) fillEl.style.width = fill + '%';
	el.setAttribute('aria-valuenow', String(clamped));
}
// Preview-only fill (no ARIA change)
function updateStarFillOnly(el, value) {
	const clamped = clampHalf(value);
	const fill = Math.max(0, Math.min(100, (clamped / 5) * 100));
	const fillEl = el.querySelector('.stars_fill');
	if (fillEl) fillEl.style.width = fill + '%';
}
function quantizeToHalf(val) {
	// bias like in cards: full stars a bit earlier
	const thresholds = { half: 0.2, full: 0.7 };
	let v = Math.max(0, Math.min(5, Number(val) || 0));
	const base = Math.floor(v);
	const frac = v - base;
	let step = 0; if (frac >= thresholds.full) step = 1; else if (frac >= thresholds.half) step = 0.5;
	return Math.max(0, Math.min(5, base + step));
}
function calcFromEvent(el, evt) {
	const area = el.querySelector('.stars') || el;
	const rect = area.getBoundingClientRect();
	const x = Math.min(Math.max(evt.clientX - rect.left, 0), rect.width);
	const percent = rect.width ? (x / rect.width) : 0;
	return percent * 5;
}

function showInlineNotice(container, text) {
	let n = container.parentElement?.querySelector('.rating_notice');
	if (!n) {
		n = document.createElement('div');
		n.className = 'rating_notice';
		container.parentElement?.appendChild(n);
	}
	n.textContent = text;
}

function renderFooter() {
	const u = getCurrentUser();
	const logged = !!(u && u.username);
	const admin = !!(u && u.role === 'admin');

	// Personal stats visibility
	const personal = document.getElementById('footer-personal');
	if (personal) personal.hidden = !logged;

	// Increment per-user visits (only when logged in)
	if (logged) {
		const key = `visits:${u.username}`;
		const v = (getLS(key, 0) || 0) + 1;
		setLS(key, v);
		const myVisitsEl = document.getElementById('my-visits');
		if (myVisitsEl) myVisitsEl.textContent = String(v);
	}

	// My rating block visibility
	const myRatingBlock = document.getElementById('footer-my-rating');
	if (myRatingBlock) myRatingBlock.hidden = !logged;

	// Wire 'Meine Bewertung' rating
	const myRatingEl = document.getElementById('site-my-rating');
	if (myRatingEl) {
		if (!logged) {
			// Should be hidden already; keep non-interactive fallback
			myRatingEl.classList.add('is-disabled');
		} else {
			myRatingEl.classList.remove('is-disabled');
			let committed = clampHalf(getSiteRatingForUser(u.username));
			applyStars(myRatingEl, committed);
			const handleSet = (val) => {
				const v = quantizeToHalf(val);
				setSiteRatingForUser(u.username, v);
				committed = v;
				applyStars(myRatingEl, committed);
				// Also refresh global average display
				updateGlobalSiteRatingDisplay();
			};
			myRatingEl.addEventListener('click', (e) => handleSet(calcFromEvent(myRatingEl, e)));
			myRatingEl.addEventListener('keydown', (e) => {
				const now = Number(myRatingEl.getAttribute('aria-valuenow') || '0') || 0;
				if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); handleSet(now + 0.5); }
				else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); handleSet(now - 0.5); }
				else if (e.key === 'Home') { e.preventDefault(); handleSet(0.5); }
				else if (e.key === 'End') { e.preventDefault(); handleSet(5); }
			});
			// Hover preview like cards (slide effect)
			myRatingEl.addEventListener('mousemove', (e) => {
				const preview = quantizeToHalf(calcFromEvent(myRatingEl, e));
				updateStarFillOnly(myRatingEl, preview);
			});
			myRatingEl.addEventListener('mouseleave', () => {
				updateStarFillOnly(myRatingEl, committed);
			});
		}
	}

	// Global website rating (average, admin-only interactive)
	updateGlobalSiteRatingDisplay();
	const globalEl = document.getElementById('site-global-rating');
	if (globalEl) {
		if (!admin) {
			// Non-admin: show notice on click (login/admin only)
			globalEl.classList.add('is-disabled');
			globalEl.addEventListener('click', () => {
				const lang = loadPreference('lang', 'de');
				const dict = i18n[lang] || i18n.en;
				const msg = logged ? (dict['rating.adminOnly'] || 'Only admin can modify this') : (dict['rating.loginFirst'] || 'Please log in first');
				showInlineNotice(globalEl, msg);
			});
		} else {
			globalEl.classList.remove('is-disabled');
			const setFromEvent = (e) => {
				// Admin action: set their own rating to chosen value (affects average)
				if (!u) return;
				const v = quantizeToHalf(calcFromEvent(globalEl, e));
				setSiteRatingForUser(u.username, v);
				updateGlobalSiteRatingDisplay();
			};
			globalEl.addEventListener('click', setFromEvent);
		}
	}
}

function updateGlobalSiteRatingDisplay() {
	const avg = computeAverage(getAllSiteRatings());
	const el = document.getElementById('site-global-rating');
	if (el) applyStars(el, avg);
}
function onHashChange() {
	render(location.hash || '#home');
}

window.addEventListener('DOMContentLoaded', () => {
	initPreferences();
	updateCountersUI();
	initMusic(); // Initialize sidebar handlers and state
	onHashChange(); // Render initial view
	window.addEventListener('hashchange', onHashChange);
	renderFooter();
});
