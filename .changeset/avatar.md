---
"@kimak/spec": minor
"@kimak/core": minor
"@kimak/headless-react": minor
"@kimak/headless-vue": minor
"@kimak/headless-svelte": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
"@kimak/ui-vue": minor
"@kimak/ui-svelte": minor
---

Add Avatar (React, Vue, and Svelte).

- `@kimak/spec`: `avatarSpec` and `avatarAnatomy` (root, image, fallback), `avatarStatuses` (`idle`, `loading`, `loaded`, `error`, also the values of `data-state` on every part), `avatarSizes` (`sm`, `md`, `lg`), and `avatarAttrs()` for the root.
- `@kimak/core`: `createAvatarMachine`, `connectAvatar` (`status`, `isFallbackVisible`, `getRootProps`, `getImageProps({ src })`, `getFallbackProps`), `getAvatarIds`, and the effects `trackAvatarImage(service, src)` and `trackAvatarFallback(service, delayMs)`. The image is hidden until it has loaded and keeps `hidden` after an error; an image that finished before the listeners existed (server rendering then hydration, a cached image) ends up `loaded` or `error`. `onStatusChange` fires once per change.
- `@kimak/headless-react`: compound `Avatar` parts (`AvatarRoot`, `AvatarImage`, `AvatarFallback` with `delayMs`) and `useAvatar`. `AvatarImage` renders nothing without a `src`; `AvatarFallback` unmounts when the image has loaded.
- `@kimak/tailwind`: avatar recipe. A clipped muted circle in three sizes, an image that covers it, and a centered fallback in the muted foreground color.
- `@kimak/ui-react`: `Avatar` (with `size`), `AvatarImage`, `AvatarFallback`, and `useAvatar`, with the parts as static members of `Avatar`.
- `@kimak/headless-vue`: compound `Avatar` parts and `useAvatar()`.
- `@kimak/ui-vue`: `Avatar`, `AvatarImage`, and `AvatarFallback`.
- `@kimak/headless-svelte`: compound `Avatar` parts and `useAvatar()`.
- `@kimak/ui-svelte`: `Avatar`, `AvatarImage`, and `AvatarFallback`.
