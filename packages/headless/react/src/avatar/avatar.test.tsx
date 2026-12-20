import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "@kimak/test-utils";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  useAvatar,
  type AvatarFallbackProps,
  type AvatarRootProps,
} from "./index.js";

const SRC = "https://example.test/jane.png";
const OTHER = "https://example.test/other.png";

type ImageResult = "loaded" | "error" | "pending";

/**
 * Makes jsdom report what a browser would for each `src`: `complete` and `naturalWidth` of an
 * image that finished loading, failed, or is still on its way. jsdom loads no images itself.
 */
function stubImages(results: Record<string, ImageResult>) {
  const result = (image: HTMLImageElement): ImageResult =>
    results[image.getAttribute("src") ?? ""] ?? "pending";
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockImplementation(function (
    this: HTMLImageElement,
  ) {
    return result(this) !== "pending";
  });
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockImplementation(function (
    this: HTMLImageElement,
  ) {
    return result(this) === "loaded" ? 96 : 0;
  });
}

interface ExampleProps extends Omit<AvatarRootProps, "children"> {
  /** The `src` of the image; `null` renders an image part without one. */
  src?: string | null;
  delayMs?: AvatarFallbackProps["delayMs"];
}

function Example({ src = SRC, delayMs, ...props }: ExampleProps) {
  return (
    <AvatarRoot data-testid="root" {...props}>
      <AvatarImage src={src ?? undefined} alt="Jane Doe" data-testid="image" />
      <AvatarFallback delayMs={delayMs} data-testid="fallback">
        JD
      </AvatarFallback>
    </AvatarRoot>
  );
}

const root = () => screen.getByTestId("root");
const image = () => screen.getByTestId("image") as HTMLImageElement;
const fallback = () => screen.queryByTestId("fallback");

beforeEach(() => {
  stubImages({});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Avatar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Avatar).toEqual({ Root: AvatarRoot, Image: AvatarImage, Fallback: AvatarFallback });
  });

  it("throws when a part or useAvatar is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    function Orphan() {
      useAvatar();
      return null;
    }
    const message = "[kimak] Avatar parts must be wrapped in AvatarRoot";
    expect(() => render(<Orphan />)).toThrow(message);
    expect(() => render(<AvatarImage src={SRC} alt="" />)).toThrow(message);
    expect(() => render(<AvatarFallback>JD</AvatarFallback>)).toThrow(message);
  });

  it("renders the avatar anatomy", () => {
    render(<Example id="jane" />);
    expect(root().tagName).toBe("SPAN");
    expect(root()).toHaveAttribute("data-scope", "avatar");
    expect(root()).toHaveAttribute("data-slot", "root");
    expect(root()).toHaveAttribute("id", "jane");
    expect(image().tagName).toBe("IMG");
    expect(image()).toHaveAttribute("data-slot", "image");
    expect(image()).toHaveAttribute("id", "jane:image");
    expect(image()).toHaveAttribute("src", SRC);
    expect(image()).toHaveAttribute("alt", "Jane Doe");
    expect(fallback()?.tagName).toBe("SPAN");
    expect(fallback()).toHaveAttribute("data-slot", "fallback");
    expect(fallback()).toHaveAttribute("id", "jane:fallback");
  });

  it("generates a default id and applies ids overrides", () => {
    render(<Example ids={{ image: "photo" }} />);
    expect(root().id).not.toBe("");
    expect(image()).toHaveAttribute("id", "photo");
    expect(fallback()?.id).toBe(`${root().id}:fallback`);
  });

  describe("loading", () => {
    it("shows the fallback and a hidden image while loading", () => {
      render(<Example />);
      expect(image()).toHaveAttribute("hidden");
      expect(fallback()).toHaveTextContent("JD");
      expect(screen.queryByRole("img")).toBeNull();
    });

    it("writes the status as data-state on every part", () => {
      render(<Example />);
      expect(root()).toHaveAttribute("data-state", "loading");
      expect(image()).toHaveAttribute("data-state", "loading");
      expect(fallback()).toHaveAttribute("data-state", "loading");

      fireEvent.load(image());
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(image()).toHaveAttribute("data-state", "loaded");

      fireEvent.error(image());
      expect(root()).toHaveAttribute("data-state", "error");
      expect(image()).toHaveAttribute("data-state", "error");
      expect(fallback()).toHaveAttribute("data-state", "error");
    });

    it("shows the image and removes the fallback when the image loads", () => {
      render(<Example />);
      fireEvent.load(image());
      expect(image()).not.toHaveAttribute("hidden");
      expect(fallback()).toBeNull();
      expect(screen.getByRole("img", { name: "Jane Doe" })).toBe(image());
    });

    it("keeps the image hidden and the fallback after an error", () => {
      render(<Example />);
      fireEvent.error(image());
      expect(image()).toHaveAttribute("hidden");
      expect(fallback()).toHaveTextContent("JD");
      expect(screen.queryByRole("img")).toBeNull();
    });

    it("renders no image and shows the fallback without a src", () => {
      render(<Example src={null} />);
      expect(screen.queryByTestId("image")).toBeNull();
      expect(fallback()).toHaveAttribute("data-state", "idle");
      expect(root()).toHaveAttribute("data-state", "idle");
    });

    it("treats an empty src like no src", () => {
      render(<Example src="" />);
      expect(screen.queryByTestId("image")).toBeNull();
      expect(root()).toHaveAttribute("data-state", "idle");
    });

    it("starts loading again when src changes", () => {
      const { rerender } = render(<Example />);
      fireEvent.load(image());
      expect(fallback()).toBeNull();

      rerender(<Example src={OTHER} />);
      expect(image()).toHaveAttribute("src", OTHER);
      expect(image()).toHaveAttribute("hidden");
      expect(image()).toHaveAttribute("data-state", "loading");
      expect(root()).toHaveAttribute("data-state", "loading");
      expect(fallback()).toHaveTextContent("JD");

      fireEvent.load(image());
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(fallback()).toBeNull();
    });

    it("goes back to idle when the src is removed", () => {
      const { rerender } = render(<Example />);
      fireEvent.load(image());
      rerender(<Example src={null} />);
      expect(screen.queryByTestId("image")).toBeNull();
      expect(root()).toHaveAttribute("data-state", "idle");
      expect(fallback()).toHaveTextContent("JD");
    });

    it("is loaded at once for an image that finished before it mounted", () => {
      stubImages({ [SRC]: "loaded" });
      const onStatusChange = vi.fn();
      render(<Example onStatusChange={onStatusChange} />);
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(image()).not.toHaveAttribute("hidden");
      expect(fallback()).toBeNull();
      expect(onStatusChange.mock.calls).toEqual([["loaded"]]);
    });

    it("is an error at once for an image that failed before it mounted", () => {
      stubImages({ [SRC]: "error" });
      render(<Example />);
      expect(root()).toHaveAttribute("data-state", "error");
      expect(image()).toHaveAttribute("hidden");
      expect(fallback()).toHaveTextContent("JD");
    });
  });

  describe("onStatusChange", () => {
    it("fires once per change", () => {
      const onStatusChange = vi.fn();
      const { rerender } = render(<Example onStatusChange={onStatusChange} />);
      expect(onStatusChange.mock.calls).toEqual([["loading"]]);
      fireEvent.load(image());
      fireEvent.load(image());
      expect(onStatusChange.mock.calls).toEqual([["loading"], ["loaded"]]);
      rerender(<Example onStatusChange={onStatusChange} src={OTHER} />);
      fireEvent.error(image());
      expect(onStatusChange.mock.calls).toEqual([["loading"], ["loaded"], ["loading"], ["error"]]);
    });

    it("does not fire for an avatar that never had an image", () => {
      const onStatusChange = vi.fn();
      render(<Example src={null} onStatusChange={onStatusChange} />);
      expect(onStatusChange).not.toHaveBeenCalled();
    });
  });

  describe("delayMs", () => {
    it("shows the fallback after the delay", () => {
      vi.useFakeTimers();
      render(<Example delayMs={400} />);
      expect(fallback()).toBeNull();
      act(() => {
        vi.advanceTimersByTime(399);
      });
      expect(fallback()).toBeNull();
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(fallback()).toHaveTextContent("JD");
    });

    it("never shows the fallback for an image that loads within the delay", () => {
      vi.useFakeTimers();
      render(<Example delayMs={400} />);
      fireEvent.load(image());
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(fallback()).toBeNull();
      expect(image()).not.toHaveAttribute("hidden");
    });

    it("shows the fallback at once when the image fails", () => {
      vi.useFakeTimers();
      render(<Example delayMs={400} />);
      expect(fallback()).toBeNull();
      fireEvent.error(image());
      expect(fallback()).toHaveTextContent("JD");
    });

    it("shows the fallback at once without delay", () => {
      render(<Example delayMs={0} />);
      expect(fallback()).toHaveTextContent("JD");
    });

    it("stops the timer when the avatar unmounts", () => {
      vi.useFakeTimers();
      const { unmount } = render(<Example delayMs={400} />);
      expect(vi.getTimerCount()).toBe(1);
      unmount();
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe("composition", () => {
    it("composes each part onto another element with render", () => {
      render(
        <AvatarRoot render={<div />} data-testid="root">
          <AvatarImage
            src={SRC}
            alt="Jane Doe"
            render={<img data-extra="" />}
            data-testid="image"
          />
          <AvatarFallback render={<b />} data-testid="fallback">
            JD
          </AvatarFallback>
        </AvatarRoot>,
      );
      expect(root().tagName).toBe("DIV");
      expect(root()).toHaveAttribute("data-slot", "root");
      expect(image()).toHaveAttribute("data-extra");
      expect(image()).toHaveAttribute("data-slot", "image");
      expect(fallback()?.tagName).toBe("B");
      expect(fallback()).toHaveAttribute("data-slot", "fallback");
      fireEvent.load(image());
      expect(root()).toHaveAttribute("data-state", "loaded");
    });

    it("forwards host attributes, refs, and handlers", () => {
      const rootRef = vi.fn();
      const imageRef = vi.fn();
      const onLoad = vi.fn();
      const onError = vi.fn();
      render(
        <AvatarRoot ref={rootRef} className="avatar" data-testid="root">
          <AvatarImage
            ref={imageRef}
            src={SRC}
            alt="Jane Doe"
            className="photo"
            crossOrigin="anonymous"
            loading="lazy"
            onLoad={onLoad}
            onError={onError}
            data-testid="image"
          />
        </AvatarRoot>,
      );
      expect(root()).toHaveClass("avatar");
      expect(rootRef).toHaveBeenCalledWith(root());
      expect(imageRef).toHaveBeenCalledWith(image());
      expect(image()).toHaveClass("photo");
      expect(image()).toHaveAttribute("crossorigin", "anonymous");
      expect(image()).toHaveAttribute("loading", "lazy");
      fireEvent.load(image());
      expect(onLoad).toHaveBeenCalledTimes(1);
      expect(root()).toHaveAttribute("data-state", "loaded");
      fireEvent.error(image());
      expect(onError).toHaveBeenCalledTimes(1);
    });

    it("re-renders useAvatar consumers when the status changes", () => {
      function Status() {
        return <output>{useAvatar().status}</output>;
      }
      render(
        <AvatarRoot>
          <AvatarImage src={SRC} alt="Jane Doe" data-testid="image" />
          <Status />
        </AvatarRoot>,
      );
      expect(screen.getByRole("status")).toHaveTextContent("loading");
      fireEvent.load(image());
      expect(screen.getByRole("status")).toHaveTextContent("loaded");
    });
  });

  describe("server rendering", () => {
    it("puts the image and the fallback in the HTML, because nothing has loaded on the server", () => {
      const html = renderToString(<Example id="jane" />);
      expect(html).toMatch(/<img[^>]*src="https:\/\/example\.test\/jane\.png"/);
      expect(html).toMatch(/<img[^>]*hidden=""/);
      expect(html).toContain('alt="Jane Doe"');
      expect(html).toContain(">JD</span>");
      expect(html).toContain('data-state="loading"');
    });

    it("leaves the fallback out of the HTML while a delay is set", () => {
      const html = renderToString(<Example id="jane" delayMs={400} />);
      expect(html).toContain("<img");
      expect(html).not.toContain("JD");
    });

    it("renders only the fallback for an avatar without a src", () => {
      const html = renderToString(<Example id="jane" src={null} />);
      expect(html).not.toContain("<img");
      expect(html).toContain(">JD</span>");
      expect(html).toContain('data-state="idle"');
    });

    it("settles an image that finished before hydration, without a mismatch warning", () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const container = document.body.appendChild(document.createElement("div"));
      container.innerHTML = renderToString(<Example id="jane" />);
      stubImages({ [SRC]: "loaded" });
      render(<Example id="jane" />, { container, hydrate: true });
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(image()).not.toHaveAttribute("hidden");
      expect(fallback()).toBeNull();
      expect(error).not.toHaveBeenCalled();
    });

    it("settles an image that failed before hydration", () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const container = document.body.appendChild(document.createElement("div"));
      container.innerHTML = renderToString(<Example id="jane" />);
      stubImages({ [SRC]: "error" });
      render(<Example id="jane" />, { container, hydrate: true });
      expect(root()).toHaveAttribute("data-state", "error");
      expect(image()).toHaveAttribute("hidden");
      expect(fallback()).toHaveTextContent("JD");
      expect(error).not.toHaveBeenCalled();
    });
  });

  it("has no axe violations while loading, loaded, and failed", async () => {
    const { container } = render(<Example />);
    await expectNoAxeViolations(container);
    fireEvent.load(image());
    await expectNoAxeViolations(container);
    fireEvent.error(image());
    await expectNoAxeViolations(container);
  });

  it("has no axe violations for a decorative image and a named root", async () => {
    const { container } = render(
      <div>
        <AvatarRoot role="img" aria-label="Jane Doe">
          <AvatarFallback>JD</AvatarFallback>
        </AvatarRoot>
        <AvatarRoot>
          <AvatarImage src={SRC} alt="" />
          <AvatarFallback aria-hidden="true">JD</AvatarFallback>
        </AvatarRoot>
        <p>Jane Doe</p>
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
