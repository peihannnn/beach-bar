<script lang="ts" module>
	const PATHS = {
		fresh: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9.5 14.500a2.500 2.500 0 0 0 2.500 2.500',
		sweet: 'M12 20C6 15.500 3.500 12.500 3.500 9A4.300 4.300 0 0 1 12 7.500 4.300 4.300 0 0 1 20.500 9c0 3.500-2.500 6.500-8.500 11z',
		sour: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17M12 3.500v17M4.600 7.700l14.800 8.600M19.400 7.700L4.600 16.300',
		warm: 'M12 3c1 4 5.500 6 5.500 11a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2.500-4.500 0 2 1 2.500 1.500 2.500C11 9 10.500 6 12 3z',
		bitter: 'M5 19C4 10 9 4.500 19.500 4.500 20 15 14 20 5 19zM5 19l8-8',
		shop: 'M3 15h18l-2.500 5h-13zM7 15V9h7l3 6M10 9V5',
		improve: 'M13 4l7 7-3 3-7-7zM12 9l-8 8 3 3 8-8',
		guests: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.500 20a7.500 7.500 0 0 1 15 0',
		team: 'M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M2.500 20a6.500 6.500 0 0 1 13 0M15.500 5.500a3.200 3.200 0 0 1 0 6.200M17.500 14.500a6 6 0 0 1 4 5.500',
		open: 'M4 18h16M7 18a5 5 0 0 1 10 0M12 4v4M4.500 9.500l2 2M19.500 9.500l-2 2',
		settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
		close: 'M6 6l12 12M18 6L6 18',
		closer: 'M12 5v14M5 12h14',
		farther: 'M5 12h14',
		coin: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8l3 4-3 4-3-4z',
		log: 'M5 6h14M5 12h14M5 18h9',
		fits: 'M5 12.500l4.500 4.500L19 7.500',
		closeTo: 'M4 14c2.500-4 5-4 8 0s5.500 4 8 0',
		surprise: 'M12 3.500l2.300 5.700 6.200.400-4.800 3.900 1.600 6L12 16.200l-5.300 3.300 1.600-6-4.800-3.900 6.200-.400z'
	};
	export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
	let { name, size = 24 }: { name: IconName; size?: number } = $props();
</script>

<svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path d={PATHS[name]} /></svg>

<style>
	svg {
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.1;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
