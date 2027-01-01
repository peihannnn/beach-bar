import { asset } from '$app/paths';

/** Where a picture is, also when the game does not live at the top of its address. */
export const art = (name: string): string => asset(`island/${name}.webp` as Parameters<typeof asset>[0]);
