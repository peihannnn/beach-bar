// Keeps the whole game on the device, so it opens without internet. Each version is stored
// complete, and a new one takes over only once the game has been closed.
import { version } from '$app/env';
import { assets, immutable, prerendered } from '$app/manifest';
import { self } from '$app/service-worker';

const PREFIX = 'beach-bar-';
const CACHE = PREFIX + version;
const home = self.registration.scope;
const all = new Set([home, ...[...immutable, ...assets, ...prerendered].map(({ path }) => new URL(path.replace(/^\//, ''), home).href)]);

self.addEventListener('install', (event) => {
	event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([...all].map((url) => new Request(url, { cache: 'no-cache' })))));
});

// Other games share this web address, so only this game's own older versions are removed.
self.addEventListener('activate', (event) => {
	event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)))));
});

self.addEventListener('fetch', (event) => {
	if (event.request.method !== 'GET') return;
	const url = event.request.url.split(/[?#]/)[0];
	if (!all.has(url)) return;
	event.respondWith(caches.open(CACHE).then(async (cache) => (await cache.match(url)) ?? fetch(event.request)));
});
