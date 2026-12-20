import { useEffect, useEffectEvent, useMemo, useState } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Dialog,
  DialogContent,
  DialogTitle,
  Kbd,
} from "@kimak/ui-react";
import { loadSearchIndex, searchDocs, type SearchEntry } from "../lib/search";

/**
 * Opens the search from anywhere: every `[data-open-search]` button, `/`, and ⌘K / Ctrl K, which
 * also closes it.
 */
function useSearchShortcuts(open: () => void, toggle: () => void) {
  const onOpen = useEffectEvent(open);
  const onToggle = useEffectEvent(toggle);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("[data-open-search]")) {
        onOpen();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onToggle();
        return;
      }
      if (event.key !== "/" || event.metaKey || event.ctrlKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.closest("input, textarea, select"))
      ) {
        return;
      }
      event.preventDefault();
      onOpen();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);
}

/** The combobox never shows a selection: choosing a result navigates away. */
const noValue: string[] = [];

/**
 * The docs search: a Kimak Dialog that holds a Kimak Combobox over `/search.json`. The combobox
 * is open for as long as the dialog is, and closing it (Escape, a press outside, Tab, a choice)
 * closes the dialog. Choosing a result navigates to it.
 */
export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  // Every open starts from an empty query, and retries an index that failed to load.
  const show = (next: boolean) => {
    setOpen(next);
    if (!next) return;
    setQuery("");
    setFailed(false);
  };

  useSearchShortcuts(
    () => {
      if (!open) show(true);
    },
    () => show(!open),
  );

  // The index loads on the first open.
  useEffect(() => {
    if (!open || entries) return;
    let live = true;
    loadSearchIndex().then(
      (loaded) => {
        if (live) setEntries(loaded);
      },
      () => {
        if (live) setFailed(true);
      },
    );
    return () => {
      live = false;
    };
  }, [open, entries]);

  const hits = useMemo(() => (entries ? searchDocs(entries, query) : []), [entries, query]);

  const emptyMessage = failed
    ? "Search is unavailable right now."
    : entries === null
      ? "Loading…"
      : `No results for “${query.trim()}”`;

  return (
    <Dialog open={open} onOpenChange={show}>
      <DialogContent showCloseButton={false} className="mt-[12vh] mb-auto max-w-xl gap-0 p-2">
        <DialogTitle className="sr-only">Search docs</DialogTitle>
        <Combobox
          open={open}
          onOpenChange={(next) => {
            if (!next) show(false);
          }}
          inputValue={query}
          onInputValueChange={setQuery}
          value={noValue}
          onValueChange={([href]) => {
            if (!href) return;
            show(false);
            window.location.assign(href);
          }}
          openOnClick={false}
        >
          <ComboboxInput
            aria-label="Search docs"
            placeholder="Search docs…"
            showTrigger={false}
            enterKeyHint="go"
            spellCheck={false}
          />
          <ComboboxContent className="max-h-[min(26rem,60vh)]">
            <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
            <ComboboxList aria-label="Results">
              {hits.map((hit) => (
                <ComboboxItem key={hit.href} value={hit.href} textValue={hit.title}>
                  <span className="flex flex-col gap-0.5">
                    <span>{hit.title}</span>
                    <span className="text-xs text-muted-foreground">{hit.context}</span>
                  </span>
                </ComboboxItem>
              ))}
            </ComboboxList>
            <p
              className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border px-2 pt-2 pb-1 text-xs text-muted-foreground"
              aria-hidden="true"
            >
              <span className="inline-flex items-center gap-1">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> to move
              </span>
              <span className="inline-flex items-center gap-1">
                <Kbd>Enter</Kbd> to open
              </span>
              <span className="inline-flex items-center gap-1">
                <Kbd>Esc</Kbd> to close
              </span>
            </p>
          </ComboboxContent>
        </Combobox>
      </DialogContent>
    </Dialog>
  );
}
