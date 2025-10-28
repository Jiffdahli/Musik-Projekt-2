// auth.js - simple client-side auth (users.json + local accounts)
import { i18n } from './music-languages.js';
import { loadPreference } from './music-storage.js';

function t(key) {
	const lang = loadPreference('lang', 'de');
	const dict = i18n[lang] || i18n.en;
	return dict[key] || i18n.en[key] || key;
}

async function fetchServerUsers() {
	const res = await fetch('./data/users.json');
	if (!res.ok) throw new Error('Failed to load users');
	return res.json();
}

function getLocalUsers() {
	try { return JSON.parse(localStorage.getItem('localUsers') || '[]'); } catch { return []; }
}
function saveLocalUsers(arr) { localStorage.setItem('localUsers', JSON.stringify(arr || [])); }

async function loadUsers() {
	// Merge read-only server users with locally created accounts
	const server = await fetchServerUsers().catch(() => []);
	const local = getLocalUsers();
	return [...server, ...local];
}

export function renderLogin() {
	const mount = document.getElementById('content');
	if (!mount) return;
	mount.innerHTML = `
		<section class="view view-login fade-in">
			<div class="login_header">
				<button id="login-info-btn" type="button" class="login_info-btn" aria-haspopup="dialog" aria-controls="login-info-panel" data-i18n="login.infoBtn">Info</button>
				<h2 data-i18n="login.title">Log In</h2>
			</div>

			<div id="login-info-panel" class="login_info" hidden>
				<h3 data-i18n="login.infoTitle">Why create an account?</h3>
				<ul class="pros">
					<li data-i18n="login.pro1">Rate songs and save ratings permanently.</li>
					<li data-i18n="login.pro2">Save your favourites playlist and load it later.</li>
				</ul>
				<h4 data-i18n="login.infoNoAccount">Without an account</h4>
				<ul class="cons">
					<li data-i18n="login.con1">You can’t rate songs.</li>
					<li data-i18n="login.con2">Temporary favourites are cleared when you leave the page.</li>
				</ul>
			</div>

			<div class="login_grid">
				<form id="login-form" class="login_form">
					<h3 data-i18n="login.signIn">Sign in</h3>
					<label>
						<span data-i18n="login.username">Username</span>
						<input type="text" name="username" required />
					</label>
					<label>
						<span data-i18n="login.password">Password</span>
						<input type="password" name="password" required />
					</label>
					<button type="submit" data-i18n="login.submit">Login</button>
					<p id="login-error" class="error" aria-live="polite"></p>
				</form>

				<form id="signup-form" class="signup_form">
					<h3 data-i18n="login.createTitle">Create account</h3>
					<label>
						<span data-i18n="login.name">Display name</span>
						<input type="text" name="name" required />
					</label>
					<label>
						<span data-i18n="login.username">Username</span>
						<input type="text" name="username" required />
					</label>
					<label>
						<span data-i18n="login.password">Password</span>
						<input type="password" name="password" required />
					</label>
					<button type="submit" data-i18n="login.create">Create</button>
					<p id="signup-msg" class="hint" aria-live="polite"></p>
					<p class="tiny-note" data-i18n="login.localNote">Note: new accounts are stored only on this device (no server write).</p>
				</form>
			</div>
		</section>
	`;
	// Note: i18n is applied from main.js after rendering
}

export function attachLoginHandlers() {
	const form = document.getElementById('login-form');
	const errorEl = document.getElementById('login-error');
	const signup = document.getElementById('signup-form');
	const signupMsg = document.getElementById('signup-msg');
	const infoBtn = document.getElementById('login-info-btn');
	const infoPanel = document.getElementById('login-info-panel');

	if (infoBtn && infoPanel) {
		infoBtn.addEventListener('click', () => {
			const isHidden = infoPanel.hasAttribute('hidden');
			if (isHidden) infoPanel.removeAttribute('hidden'); else infoPanel.setAttribute('hidden', '');
		});
	}

	if (form) {
		form.addEventListener('submit', async (e) => {
			e.preventDefault();
			const fd = new FormData(form);
			const username = String(fd.get('username') || '').trim();
			const password = String(fd.get('password') || '').trim();
			try {
				const users = await loadUsers();
				const user = users.find(u => u.username === username && u.password === password);
				if (user) {
					localStorage.setItem('currentUser', JSON.stringify({ id: user.id || `local:${user.username}`, username: user.username, role: user.role || 'user', name: user.name || user.username }));
					if (errorEl) errorEl.textContent = '';
					location.hash = '#home';
				} else {
					if (errorEl) errorEl.textContent = t('login.errorInvalid');
				}
			} catch (err) {
				if (errorEl) errorEl.textContent = t('login.errorFailed');
			}
		});
	}

	if (signup) {
		signup.addEventListener('submit', async (e) => {
			e.preventDefault();
			const fd = new FormData(signup);
			const name = String(fd.get('name') || '').trim();
			const username = String(fd.get('username') || '').trim();
			const password = String(fd.get('password') || '').trim();
			if (!name || !username || !password) return;

			const all = await loadUsers();
			const exists = all.some(u => u.username === username);
			if (exists) {
				if (signupMsg) signupMsg.textContent = t('signup.userExists');
				return;
			}
			const local = getLocalUsers();
			const newUser = { id: `local:${username}`, username, password, role: 'user', name };
			local.push(newUser);
			saveLocalUsers(local);
			if (signupMsg) signupMsg.textContent = t('signup.created');
			// Optional: auto-login
			// localStorage.setItem('currentUser', JSON.stringify({ id: newUser.id, username: newUser.username, role: newUser.role, name: newUser.name }));
		});
	}
}

