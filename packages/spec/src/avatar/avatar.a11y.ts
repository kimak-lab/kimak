import type { KeyBinding } from "../types.js";
import type { AvatarPart } from "./avatar.anatomy.js";

/** The avatar is not focusable and handles no keys. */
export const avatarKeyboard = [] as const satisfies readonly KeyBinding<AvatarPart>[];

/** The ARIA rules of the avatar. */
export const avatarAria = [
  'The image\'s `alt` is the accessible name of the avatar. Pass the name of the person or thing, for example `alt="Jane Doe"`. A screen reader reads it only once the image has loaded: until then, and after a failure, the image is hidden.',
  'For a decorative avatar, pass `alt=""`. The image is then ignored by assistive technology, so the name must be written as text next to the avatar.',
  'While the image is loading, and when it has failed, a screen reader reads the fallback. Initials are read letter by letter (JD), which is rarely what you want: give the root `role="img"` and an `aria-label` with the full name, or write the full name as visually hidden text in the fallback and mark the initials `aria-hidden`. An `aria-label` on a root without a role is not reliably announced.',
  'The fallback has no role and nothing hides it from assistive technology. When it is decoration next to a visible name, pass `aria-hidden="true"` to it.',
  "Nothing announces the status change. A change from the fallback to the picture is not an event a screen reader user needs to hear about.",
  "The avatar is static. If it is interactive (a menu trigger), put it inside a button or a link that has its own accessible name.",
] as const;
