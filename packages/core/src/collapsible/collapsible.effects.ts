import { collapsibleContentVars } from "./collapsible.types.js";

/** Options of {@link trackCollapsibleContent}. */
export interface CollapsibleContentOptions {
  /**
   * The custom property the natural height is written to.
   *
   * @default "--kimak-collapsible-content-height"
   */
  heightVar?: string;
  /**
   * The custom property the natural width is written to.
   *
   * @default "--kimak-collapsible-content-width"
   */
  widthVar?: string;
  /**
   * The content is open when it mounts and must not play its opening animation. Pass `true` for
   * the first run of content that renders open on the first render of its component, and `false`
   * for content that mounts because the state just turned open (it should animate in).
   *
   * @default false
   */
  suppressInitialAnimation?: boolean;
}

/**
 * Keeps the natural size of a collapsible content element in two CSS custom properties, so CSS
 * can animate the content's height (or width) from `0` to its natural size and back
 * (`height: var(--kimak-collapsible-content-height)`). Framework-agnostic, and it takes the
 * element rather than the service, so Accordion reuses it for each panel with its own variable
 * names.
 *
 * How it measures:
 *
 * - The size is the element's `scrollHeight` and `scrollWidth`, written in px as inline custom
 *   properties. They report the size of the content whatever height the element currently has,
 *   so a close animation that is shrinking the element does not report a shrinking size, and
 *   reading them never touches the element's animation. (Switching `animation-name` off to read
 *   `getBoundingClientRect()` would restart the CSS animation every time the size is read.)
 * - It measures once on start, again whenever the element's box changes (`ResizeObserver`), and
 *   again when `data-state` or `hidden` changes (`MutationObserver`), because closing or revealing
 *   content changes the size before the observer of the box can see it.
 * - A measurement of `0` by `0` is ignored: content that is `hidden` or detached has no layout,
 *   and the last natural size is the right value for the animation that reveals it.
 * - A value is written only when it differs from the last one written.
 *
 * Opening without an animation: with `suppressInitialAnimation` the element's inline
 * `animation-name` is set to `none` (and `transition-duration` to `0s`) when the effect starts,
 * so content that renders open does not animate in on its first paint. The inline styles are put
 * back, to what the element had, on the first `data-state` change or on cleanup, whichever comes
 * first, so the next open or close animates. Putting them back after one frame would not work:
 * clearing `animation-name: none` starts the animation, which would then play from the start.
 *
 * Call it while the content element is mounted, not only while it is open, so the close animation
 * still has the variables, and call the returned cleanup when the element unmounts. It never
 * throws without `ResizeObserver`, `MutationObserver`, or layout (jsdom): it then writes nothing
 * or measures once.
 *
 * @returns A cleanup function that disconnects the observers, puts back any suppressed inline
 * styles, and removes both variables.
 *
 * @example
 * ```ts
 * const stop = trackCollapsibleContent(content, { heightVar: "--my-height" });
 * // later, when the content unmounts
 * stop();
 * ```
 */
export function trackCollapsibleContent(
  content: HTMLElement,
  options: CollapsibleContentOptions = {},
): () => void {
  const heightVar = options.heightVar ?? collapsibleContentVars.height;
  const widthVar = options.widthVar ?? collapsibleContentVars.width;
  const written = new Map<string, number>();
  let savedStyles: { animationName: string; transitionDuration: string } | null = null;

  const write = (name: string, size: number) => {
    if (written.get(name) === size) return;
    written.set(name, size);
    content.style.setProperty(name, `${size}px`);
  };

  const measure = () => {
    const height = content.scrollHeight;
    const width = content.scrollWidth;
    if (height === 0 && width === 0) return;
    write(heightVar, height);
    write(widthVar, width);
  };

  const suppress = () => {
    savedStyles = {
      animationName: content.style.getPropertyValue("animation-name"),
      transitionDuration: content.style.getPropertyValue("transition-duration"),
    };
    content.style.setProperty("animation-name", "none");
    content.style.setProperty("transition-duration", "0s");
  };

  const release = () => {
    if (!savedStyles) return;
    const { animationName, transitionDuration } = savedStyles;
    savedStyles = null;
    restoreProperty(content, "animation-name", animationName);
    restoreProperty(content, "transition-duration", transitionDuration);
  };

  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
  const mutationObserver =
    typeof MutationObserver === "function"
      ? new MutationObserver((records) => {
          // The first state change is the first thing that may animate: let it.
          if (records.some((record) => record.attributeName === "data-state")) release();
          measure();
        })
      : null;

  // Without a way to notice the first state change the suppression would never end.
  if (options.suppressInitialAnimation && mutationObserver) suppress();
  measure();
  resizeObserver?.observe(content);
  mutationObserver?.observe(content, {
    attributes: true,
    attributeFilter: ["data-state", "hidden"],
  });

  return () => {
    resizeObserver?.disconnect();
    mutationObserver?.disconnect();
    release();
    content.style.removeProperty(heightVar);
    content.style.removeProperty(widthVar);
  };
}

function restoreProperty(element: HTMLElement, name: string, value: string): void {
  if (value === "") element.style.removeProperty(name);
  else element.style.setProperty(name, value);
}
