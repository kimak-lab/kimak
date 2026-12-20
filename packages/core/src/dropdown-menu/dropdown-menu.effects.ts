import { createEntryScroll } from "../entry-scroll.js";
import { trackDismissableLayer } from "../platform/dismiss.js";
import { getOwnerDocument } from "../platform/dom.js";
import { trackFocusScope } from "../platform/focus.js";
import { markOthersInert } from "../platform/inert.js";
import type { Point } from "../platform/pointer-drag.js";
import { trackPosition, type VirtualElement } from "../platform/position.js";
import { lockScroll } from "../platform/scroll-lock.js";
import {
  getDropdownMenuController,
  type DropdownMenuController,
} from "./dropdown-menu.controller.js";
import { focusMenuEntry, scrollMenuEntryIntoView } from "./dropdown-menu.dom.js";
import { getDropdownMenuIds } from "./dropdown-menu.ids.js";
import type { DropdownMenuService } from "./dropdown-menu.machine.js";
import {
  getDropdownMenuBehavior,
  getDropdownMenuParent,
  getDropdownMenuPlacement,
} from "./dropdown-menu.tree.js";
import { dropdownMenuVariant, type DropdownMenuVariant } from "./dropdown-menu.variant.js";

/** Room between an arrow and the corners of the content, so the arrow never sits on a rounded corner, in px. */
const ARROW_CORNER_GAP = 4;

/** A zero-size anchor at `point`, read on every measurement so a moved point needs no new anchor. */
function createPointAnchor(getPoint: () => Point | null): VirtualElement {
  return {
    getBoundingClientRect: () => {
      const point = getPoint() ?? { x: 0, y: 0 };
      return { left: point.x, top: point.y, width: 0, height: 0 };
    },
  };
}

/**
 * Behavior for an open menu or submenu. Framework-agnostic.
 *
 * Call it once the positioner and content are mounted (a layout effect while open), on the
 * service of the menu that opened: the root's, or the submenu's own. It starts, in this order:
 *
 * 0. A focus scope on the content that does not trap and moves no focus. It only pauses the trap
 *    of a layer around the menu (a modal dialog the menu was opened from), which would otherwise
 *    pull focus out of the portalled menu. It is released last.
 * 1. For a submenu, its registration as the open submenu of the menu around it, which closes the
 *    one that was open before (a menu has one open submenu at a time).
 * 2. A dismissable layer: Escape (only the innermost open menu closes), and a press or focus move
 *    outside. A press inside any menu of the tree is outside none of its ancestors, because the
 *    layers stack and a press stops at the first layer it is inside. A press outside everything
 *    closes the submenu and then the menus around it. The behavior props (`closeOnEscape`,
 *    `closeOnInteractOutside`, `modal`) are the root's.
 *    A variant may add elements to the root menu's layer (`getLayerElements`) and start effects of
 *    its own right after it (`track`).
 * 3. Positioning against the trigger, or against a virtual anchor at `anchorPoint` when the menu
 *    was opened at a point. A second `OPEN` at another point moves the menu.
 * 4. Focus, as the opening event asked (`entry`): the content, the first or last enabled item, or
 *    nowhere. It runs after the layer exists, so focus moving into a submenu is not a focus
 *    outside the menu around it. The first position of the opening is not on the positioner yet,
 *    so the menu has no height limit and nothing to scroll: once that position has been written,
 *    the highlighted item is scrolled into view again, once. Focus is not moved again.
 * 5. For the root menu and only while `modal`: the page scroll is locked and everything outside
 *    the menu is made inert. Submenu content portalled to `body` after this point is not inert.
 *
 * There is no focus trap: Tab is handled by the content's keyboard handler. The cleanup stops
 * everything in the opposite order, closes the open submenu, and returns focus to the trigger (a
 * submenu's sub trigger, or the element that had focus when a trigger-less menu opened) when
 * focus is inside the menu or has fallen to `body`. After a press outside a non-modal menu focus
 * stays where the user put it. It runs when `open` turns false, so the page is usable again while
 * an exit animation plays.
 *
 * `modal` is read once, when the menu opens.
 *
 * @param variant - What a component built on the dropdown menu changes. Defaults to the plain menu.
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * const stop = trackDropdownMenu(service);
 * // when the menu closes
 * stop();
 * ```
 */
export function trackDropdownMenu(
  service: DropdownMenuService,
  variant: DropdownMenuVariant = dropdownMenuVariant,
): () => void {
  const props = () => service.getSnapshot().props;
  const doc = getOwnerDocument(props().getRootNode);
  const controller = getDropdownMenuController(service, variant);
  const parent = getDropdownMenuParent(service);
  const trigger = service.refs.trigger ?? null;
  const content = service.refs.content ?? null;
  const positioner = service.refs.positioner ?? null;
  const { modal } = getDropdownMenuBehavior(service, variant);
  // A menu opened without its trigger (a context menu, or controlled) still gives focus back to
  // whatever had it.
  const opener = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
  let interactedOutside = false;
  let pressedOutside = false;
  let returnTarget: HTMLElement | null = null;
  let stopPosition = (): void => {};

  const stops: Array<() => void> = [];

  // A menu is portalled out of the layer it was opened from. A trapping scope around it (a modal
  // dialog) would pull focus back out of the menu, so the menu takes the top of the scope stack
  // without trapping or moving focus. It is the first entry, so it is released last: the dialog's
  // trap resumes only after focus has returned to the trigger inside it.
  if (content) stops.push(trackFocusScope(content, { initialFocus: false, returnFocus: false }));

  /** Whether `node` is in this menu's content or in the content of a submenu open under it. */
  const isInsideOpenTree = (node: Element): boolean => {
    let current: DropdownMenuController | null = controller;
    while (current) {
      const element: HTMLElement | null | undefined =
        current === controller ? (service.refs.content ?? content) : current.service.refs.content;
      if (element?.contains(node)) return true;
      const submenu: DropdownMenuController["openSubmenu"] = current.openSubmenu;
      current = submenu ? getDropdownMenuController(submenu.service, variant) : null;
    }
    return false;
  };

  if (parent) {
    stops.push(
      getDropdownMenuController(parent, variant).claimSubmenu({
        triggerId: getDropdownMenuIds(props(), variant)["sub-trigger"],
        service,
      }),
    );
  }

  stops.push(
    trackDismissableLayer(doc, {
      getElements: () => [
        service.refs.content ?? content,
        service.refs.trigger ?? trigger,
        ...(parent ? [] : (variant.getLayerElements?.(service) ?? [])),
      ],
      onDismiss: (reason) => {
        if (reason !== "escape") interactedOutside = true;
        if (reason === "pointer-outside") pressedOutside = true;
        service.send({ type: "CLOSE" });
      },
      closeOnEscape: () => getDropdownMenuBehavior(service, variant).closeOnEscape,
      closeOnInteractOutside: () =>
        getDropdownMenuBehavior(service, variant).closeOnInteractOutside,
      // A press outside a modal menu must not also dismiss the layers below it; a submenu's
      // layer lets it through, to reach the menu it belongs to.
      modal: !parent && modal,
    }),
  );

  if (variant.track) stops.push(variant.track(service));

  const entryScroll = createEntryScroll({
    positioner,
    getPosition: () => service.getSnapshot().context.position,
    scroll: () => {
      scrollMenuEntryIntoView(service, variant);
    },
  });
  stops.push(entryScroll.stop);

  const pointAnchor = createPointAnchor(() => service.getSnapshot().context.anchorPoint);
  const startPosition = (): void => {
    stopPosition();
    stopPosition = () => {};
    const anchor = service.getSnapshot().context.anchorPoint
      ? pointAnchor
      : (service.refs.trigger ?? trigger);
    const floating = service.refs.positioner ?? positioner;
    if (!anchor || !floating) return;
    stopPosition = trackPosition({
      anchor,
      floating,
      getOptions: () => {
        const current = props();
        const arrow = service.refs.arrow;
        // `offsetWidth` ignores the rotation a recipe gives the arrow.
        const arrowSize = arrow ? Math.max(arrow.offsetWidth, arrow.offsetHeight) : 0;
        return {
          ...getDropdownMenuPlacement(current, variant),
          arrowPadding: arrowSize > 0 ? Math.ceil(arrowSize / 2) + ARROW_CORNER_GAP : 0,
          dir: current.dir,
        };
      },
      onPosition: (position) => {
        entryScroll.report(() => {
          service.send({ type: "POSITION", position });
        });
      },
    });
  };
  startPosition();
  let lastPoint = service.getSnapshot().context.anchorPoint;
  const stopWatchingPoint = service.subscribe(() => {
    const point = service.getSnapshot().context.anchorPoint;
    if (point === lastPoint) return;
    const switchedAnchor = (point === null) !== (lastPoint === null);
    lastPoint = point;
    // The anchor is read live, but the position is only measured on scroll and resize: a menu
    // moved to another point (or from the trigger to a point) is measured again at once.
    if (point !== null || switchedAnchor) startPosition();
  });
  stops.push(() => {
    stopWatchingPoint();
    stopPosition();
  });

  focusMenuEntry(service, variant, service.getSnapshot().context.entry);

  stops.push(() => {
    // After a press elsewhere on a non-modal menu focus belongs to what the user pressed. A modal
    // menu has nothing else to focus, so focus returns.
    if (interactedOutside && !modal) return;
    returnTarget = service.refs.trigger ?? trigger ?? opener;
    const target = returnTarget;
    if (!target || !target.isConnected) return;
    const active = doc.activeElement;
    // Focus the user moved on purpose stays (a parent menu's item the pointer highlighted when
    // this submenu closed, for one); focus inside this menu or the submenus still open under it,
    // or lost to `body`, returns.
    if (active && active !== doc.body && !isInsideOpenTree(active)) return;
    target.focus({ preventScroll: true });
  });

  if (!parent && modal) {
    stops.push(lockScroll(doc));
    if (content) stops.push(markOthersInert(content));
  }

  // The first to stop, so the open submenu and the timers are gone before focus returns.
  stops.push(() => {
    controller.dispose();
  });

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    for (const stop of stops.reverse()) stop();
    const target = returnTarget;

    // The close runs on the pointer down, so the focus return above happens before the browser
    // handles the press itself: pressing on something that cannot take focus blurs it again.
    // Look once more after that, and only move focus when it was lost.
    if (!parent && modal && pressedOutside && target) {
      setTimeout(() => {
        const active = doc.activeElement;
        if ((!active || active === doc.body) && target.isConnected) {
          target.focus({ preventScroll: true });
        }
      }, 0);
    }
  };
}
