<script lang="ts">
  import { AvatarFallback, AvatarImage, AvatarRoot } from "../index.js";
  import type { AvatarImageProps, AvatarRootProps } from "../types.js";

  /** `src` of `null` renders an image part without one. */
  let {
    src = "https://example.test/jane.png",
    delayMs,
    imageProps = {},
    ...rootProps
  }: Omit<AvatarRootProps, "children"> & {
    src?: string | null;
    delayMs?: number;
    imageProps?: Partial<AvatarImageProps>;
  } = $props();
</script>

<AvatarRoot data-testid="root" {...rootProps}>
  <AvatarImage src={src ?? undefined} alt="Jane Doe" data-testid="image" {...imageProps} />
  <AvatarFallback {delayMs} data-testid="fallback">JD</AvatarFallback>
</AvatarRoot>
