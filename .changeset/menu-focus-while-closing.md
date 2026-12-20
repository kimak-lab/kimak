---
"@kimak/core": patch
"@kimak/spec": patch
---

Fix focus moving back into a Dropdown Menu, Context Menu, or Select that is closing.

- `@kimak/core`: while a menu or a list is closing it stays mounted for its exit animation, and the closing content has `pointer-events: none`, so the browser moves and leaves the item under the pointer. The item handlers (`onPointerMove`, `onPointerLeave`, `onFocus`), the content's `onFocus`, and the sub trigger's pointer and focus handlers then ran on a closed menu: they pulled focus from the trigger back into the dying content, which unmounted and left focus on `body`. They now do nothing while their menu is not open (a controlled menu that was told to close, or a submenu whose parent closed, counts as not open), so focus stays on the trigger. A click, a key, and a new opening are not affected. The Context Menu shares the fix, and `Select` has the same guard on its items and content.
- `@kimak/spec`: the Dropdown Menu `textValue` text says to set it only when the item's text does not start with its label, and the `item` text says that the handler is the element's ordinary click handler for the pointer and the keyboard, and that the menu requests its close before it runs. The ARIA notes say that moving the pointer over an item moves focus to it, and the Context Menu notes say that its area is inert while a modal menu is open, so a press on it only closes the menu.
