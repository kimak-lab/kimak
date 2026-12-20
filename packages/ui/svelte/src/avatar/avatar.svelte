<!--
  @component
  A picture that stands for a person or a thing: `AvatarRoot` with `size` written as
  `data-size`. Put an `AvatarImage` and an `AvatarFallback` inside it. The fallback shows while
  the image is loading or when it fails.

  The parts are also available as static members (`Avatar.Image`, `Avatar.Fallback`).

  ```svelte
  <Avatar size="lg">
    <AvatarImage src="/jane.png" alt="Jane Doe" />
    <AvatarFallback>JD</AvatarFallback>
  </Avatar>
  ```
-->
<script lang="ts">
  import { AvatarRoot, type AvatarRootProps } from "@kimak/headless-svelte/avatar";
  import { avatarAttrs, type AvatarSize } from "./avatar-attrs.js";

  /** Props of `Avatar`: every `AvatarRoot` prop plus the look prop `size`. */
  export interface AvatarProps extends AvatarRootProps {
    /**
     * The width and height, written as `data-size`: 1.5rem at `sm`, 2rem at `md`, 2.5rem at
     * `lg`. A `data-size` attribute passed directly wins.
     * @default "md"
     */
    size?: AvatarSize;
  }

  let { children, size, ...props }: AvatarProps = $props();
  const look = $derived(avatarAttrs({ size }));
</script>

<AvatarRoot {...look} {...props}>
  {@render children?.()}
</AvatarRoot>
