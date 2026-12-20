"use client";

import { useId, useLayoutEffect, type ComponentProps } from "react";
import {
  connectAvatar,
  createAvatarMachine,
  hasAvatarSource,
  machinePropKeys,
  splitProps,
  trackAvatarFallback,
  trackAvatarImage,
  type AvatarApi,
  type AvatarProps as CoreAvatarProps,
  type AvatarService,
} from "@kimak/core";
import { avatarSpec } from "@kimak/spec";
import { createServiceContext } from "../create-service-context.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";

const AVATAR_MACHINE_KEYS = machinePropKeys(avatarSpec);

const [AvatarServiceContext, useAvatarService] = createServiceContext<AvatarService>("Avatar");

function useAvatarApi(service: AvatarService): AvatarApi<ReactPropTypes> {
  useSnapshot(service);
  return connectAvatar(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link AvatarRoot} (`status`, `isFallbackVisible`, and the part
 * prop getters) and re-renders the caller when the status changes.
 *
 * @example
 * ```tsx
 * function Presence() {
 *   const { status } = useAvatar();
 *   return <span className="sr-only">{status === "loaded" ? "Photo" : "No photo"}</span>;
 * }
 * ```
 */
export function useAvatar(): AvatarApi<ReactPropTypes> {
  return useAvatarApi(useAvatarService());
}

/**
 * Props of {@link AvatarRoot}: the avatar machine props (`id`, `ids`, `onStatusChange`), the
 * native `<span>` attributes, and `render`.
 */
export interface AvatarRootProps
  extends Omit<ComponentProps<"span">, "dir">, CoreAvatarProps, WithRender {}

/**
 * Renders the root `<span>`, runs the avatar machine, and provides it to the parts. The root's
 * `id` is the component `id`.
 */
export function AvatarRoot({ children, render, ...props }: AvatarRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, AVATAR_MACHINE_KEYS);
  const service = useMachine(createAvatarMachine, {
    ...machineProps,
    id: machineProps.id ?? reactId,
  });
  const api = useAvatarApi(service);
  const rootProps = useMergedProps(api.getRootProps(), hostProps);

  return (
    <AvatarServiceContext value={service}>
      <Primitive.span render={render} {...rootProps}>
        {children}
      </Primitive.span>
    </AvatarServiceContext>
  );
}

/**
 * Props of {@link AvatarImage}: the native `<img>` attributes, `render`, and a required `alt`.
 */
export type AvatarImageProps = WithRender<Omit<ComponentProps<"img">, "alt" | "src">> & {
  /**
   * The accessible name of the avatar: the name of the person or thing, or `""` when the picture
   * is decoration because the name is written next to it. Read once the image has loaded.
   */
  alt: string;
  /**
   * The URL of the picture. Without it the part renders nothing and the fallback shows. A new
   * `src` starts loading again.
   */
  src?: string;
};

/**
 * Renders the `<img>` as soon as it has a `src`, so the browser loads it and server-rendered
 * HTML contains it. It has the `hidden` attribute until it has loaded, and keeps it when loading
 * fails. It reports its loading status to the root, also for an image that finished before the
 * component hydrated.
 */
export function AvatarImage({ render, src, ...props }: AvatarImageProps) {
  const service = useAvatarService();
  const api = useAvatarApi(service);
  const imageProps = useMergedProps(api.getImageProps({ src }), props);

  // Restarts when `src` changes: the cleanup drops the listeners of the previous picture.
  useLayoutEffect(() => trackAvatarImage(service, src), [service, src]);

  if (!hasAvatarSource(src)) return null;
  return <Primitive.img render={render} {...imageProps} />;
}

/** Props of {@link AvatarFallback}: the native `<span>` attributes, `render`, and `delayMs`. */
export type AvatarFallbackProps = WithRender<ComponentProps<"span">> & {
  /**
   * How long to wait, in milliseconds, before the fallback shows, so a picture that loads
   * quickly does not flash it. It does not apply once the image has failed.
   *
   * @default 0
   */
  delayMs?: number;
};

/**
 * Renders the `<span>` that stands for the picture: initials or an icon. It is mounted while the
 * image is not loaded (after `delayMs`) and unmounts when the image has loaded.
 */
export function AvatarFallback({ render, delayMs, ...props }: AvatarFallbackProps) {
  const service = useAvatarService();
  const api = useAvatarApi(service);
  const fallbackProps = useMergedProps(api.getFallbackProps(), props);

  // The part runs this while it renders nothing, so the wait counts from when it mounted.
  useLayoutEffect(() => trackAvatarFallback(service, delayMs), [service, delayMs]);

  if (!api.isFallbackVisible({ delayMs })) return null;
  return <Primitive.span render={render} {...fallbackProps} />;
}
