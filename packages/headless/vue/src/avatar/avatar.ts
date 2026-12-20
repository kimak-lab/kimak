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
import { defineComponent, h, type PropType, type VNode } from "vue";
import { createKimakId } from "../create-id.js";
import { mergeProps } from "../merge-props.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { asProp, createPartContext, partProps, type PartProps } from "../part.js";
import { tracked, useMachine } from "../use-machine.js";
import { useTrackWhile } from "../use-track-while.js";

/**
 * Props of {@link AvatarRoot}: the avatar machine props (`id`, `ids`, `onStatusChange`) and the
 * host tag. Other attributes go to the `<span>`.
 */
export interface AvatarRootProps extends CoreAvatarProps, PartProps {}

/**
 * Props of {@link AvatarImage}: `src`, a required `alt`, and the host tag. Other attributes
 * (`crossorigin`, `loading`, `onLoad`, …) go to the `<img>`.
 */
export interface AvatarImageProps extends PartProps {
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
}

/**
 * Props of {@link AvatarFallback}: `delayMs` and the host tag. Other attributes go to the
 * `<span>`.
 */
export interface AvatarFallbackProps extends PartProps {
  /**
   * How long to wait, in milliseconds, before the fallback shows, so a picture that loads
   * quickly does not flash it. It does not apply once the image has failed.
   *
   * @default 0
   */
  delayMs?: number;
}

interface AvatarContext {
  /** The plain service: the parts hand it to the track effects. */
  service: AvatarService;
  /** Builds the api from the tracked service, so a read in a render follows the status. */
  getApi: () => AvatarApi<VuePropTypes>;
}

const AVATAR_MACHINE_KEYS = machinePropKeys(avatarSpec);

const [provideAvatarContext, useAvatarContext] = createPartContext<AvatarContext>("Avatar");

/**
 * Reads the api of the nearest {@link AvatarRoot} (`status`, `isFallbackVisible`, and the part
 * prop getters). Returns a getter, so a read in a render function or `computed` stays reactive
 * and re-runs when the status changes.
 *
 * @example
 * ```ts
 * const getAvatar = useAvatar();
 * return () => h("span", { class: "sr-only" }, getAvatar().status === "loaded" ? "Photo" : "No photo");
 * ```
 */
export function useAvatar(): () => AvatarApi<VuePropTypes> {
  return useAvatarContext().getApi;
}

/**
 * Renders the root `<span>`, runs the avatar machine, and provides it to the parts. The root's
 * `id` is the component `id`.
 */
export const AvatarRoot = defineComponent({
  name: "KimakAvatarRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreAvatarProps["ids"]>,
    onStatusChange: Function as PropType<CoreAvatarProps["onStatusChange"]>,
    getRootNode: Function as PropType<CoreAvatarProps["getRootNode"]>,
    ...partProps,
  },
  setup(props, { slots, attrs }) {
    const defaultId = createKimakId();
    const service = useMachine(createAvatarMachine, () => {
      const [machineProps] = splitProps(props, AVATAR_MACHINE_KEYS);
      return { ...machineProps, id: props.id ?? defaultId };
    });

    const getApi = () => connectAvatar(tracked(service), normalizeProps);
    provideAvatarContext({ service, getApi });

    return (): VNode =>
      h(props.as ?? "span", mergeProps(getApi().getRootProps(), attrs), slots.default?.());
  },
});

/**
 * Renders the `<img>` as soon as it has a `src`, so the browser loads it and server-rendered
 * HTML contains it. It has the `hidden` attribute until it has loaded, and keeps it when loading
 * fails. It reports its loading status to the root, also for an image that finished before the
 * component hydrated. The consumer's `onLoad` and `onError` handlers still run.
 */
export const AvatarImage = defineComponent({
  name: "KimakAvatarImage",
  inheritAttrs: false,
  props: {
    src: String,
    alt: { type: String, required: true },
    as: asProp(),
  },
  setup(props, { attrs }) {
    const { service, getApi } = useAvatarContext();

    // Runs while the part is mounted, also while it renders nothing, so the status goes back to
    // `idle` when `src` is removed. `src` is the restart key: the cleanup drops the listeners of
    // the previous picture before the next run attaches new ones.
    useTrackWhile(
      () => true,
      service,
      (plain) => trackAvatarImage(plain, props.src),
      () => props.src,
    );

    return (): VNode | null => {
      if (!hasAvatarSource(props.src)) return null;
      // `getImageProps()` is typed as a generic element, which is `Record<string, unknown>` in
      // Vue, so `h()` takes it as it is. `normalizeProps` writes `hidden: true` as the boolean
      // attribute and drops it for `undefined`.
      return h(
        props.as ?? "img",
        mergeProps(getApi().getImageProps({ src: props.src }), { alt: props.alt }, attrs),
      );
    };
  },
});

/**
 * Renders the `<span>` that stands for the picture: initials or an icon. It is mounted while the
 * image is not loaded (after `delayMs`) and unmounts when the image has loaded.
 */
export const AvatarFallback = defineComponent({
  name: "KimakAvatarFallback",
  inheritAttrs: false,
  props: {
    delayMs: Number,
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    const { service, getApi } = useAvatarContext();

    // Runs while this part is mounted, also while it renders nothing, so the wait counts from
    // when it mounted. `delayMs` is the restart key.
    useTrackWhile(
      () => true,
      service,
      (plain) => trackAvatarFallback(plain, props.delayMs),
      () => props.delayMs,
    );

    return (): VNode | null => {
      const api = getApi();
      if (!api.isFallbackVisible({ delayMs: props.delayMs })) return null;
      return h(props.as ?? "span", mergeProps(api.getFallbackProps(), attrs), slots.default?.());
    };
  },
});
