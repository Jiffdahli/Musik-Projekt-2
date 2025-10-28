// storage.js - helpers for Local Storage and session stats

export function getLS(key, fallback = null) {
	try {
		const v = localStorage.getItem(key);
		return v ? JSON.parse(v) : fallback;
	} catch (_) {
		return fallback;
	}
}

export function setLS(key, value) {
	localStorage.setItem(key, JSON.stringify(value));
}

export function incrementPageViews() {
	const count = (getLS('pageViews', 0) || 0) + 1;
	setLS('pageViews', count);
	return count;
}

export function ensureSessionStart() {
	if (!getLS('sessionStart')) {
		setLS('sessionStart', Date.now());
	}
}

export function getSessionDurationSec() {
	const start = getLS('sessionStart');
	if (!start) return 0;
	return Math.floor((Date.now() - start) / 1000);
}

export function addHistoryEntry() {
	const ts = new Date();
	const pad = (n) => String(n).padStart(2, '0');
	const stamp = `${ts.getFullYear()}-${pad(ts.getMonth()+1)}-${pad(ts.getDate())} ${pad(ts.getHours())}:${pad(ts.getMinutes())}:${pad(ts.getSeconds())}`;
	// keep both styles: array and hist-n keys
	const hist = getLS('history', []);
	hist.push(stamp);
	setLS('history', hist);
	setLS(`hist-${hist.length}`, stamp);
	return stamp;
}

export function savePreference(key, value) {
	setLS(`pref:${key}`, value);
}

export function loadPreference(key, fallback = null) {
	return getLS(`pref:${key}`, fallback);
}
