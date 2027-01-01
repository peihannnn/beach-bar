import { defineConfig } from '@playwright/test';

// The tests have their own port, so a review server on 4173 can stay up.
const url = 'http://localhost:4185';

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	workers: 5,
	projects: [
		{ name: 'chromium', use: { browserName: 'chromium' } },
		{ name: 'webkit', use: { browserName: 'webkit' } }
	],
	// Offline storage has a test of its own; elsewhere it would only slow the pages down.
	use: { baseURL: url, serviceWorkers: 'block' },
	webServer: {
		command: 'npm run build && npx vite preview --port 4185 --strictPort --bypass-lock',
		url,
		reuseExistingServer: false
	}
});
