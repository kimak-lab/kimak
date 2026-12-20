// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { avatarSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectAvatar, getAvatarIds } from "./avatar.connect.js";
import { createAvatarMachine, getAvatarImageStatus } from "./avatar.machine.js";
import type { AvatarProps } from "./avatar.types.js";

const SRC = "https://example.test/me.png";

function setup(props: AvatarProps = { id: "me" }) {
  const service = createAvatarMachine(props);
  return {
    service,
    current: () => connectAvatar(service, identityPropTypes),
  };
}

describe("avatar connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current } = setup();
    expectConnectContract(avatarSpec, {
      root: current().getRootProps(),
      image: current().getImageProps({ src: SRC }),
      fallback: current().getFallbackProps(),
    });
  });

  it("starts idle with no source", () => {
    const { current } = setup();
    expect(current().status).toBe("idle");
    expect(current().getRootProps()).toMatchObject({
      "data-scope": "avatar",
      "data-slot": "root",
      id: "me",
      "data-state": "idle",
    });
    expect(current().getFallbackProps()).toMatchObject({
      "data-slot": "fallback",
      id: "me:fallback",
      "data-state": "idle",
    });
    const image = current().getImageProps();
    expect(image).toMatchObject({ "data-slot": "image", id: "me:image", "data-state": "idle" });
    expect(image.src).toBeUndefined();
    expect(image.hidden).toBe(true);
  });

  it("treats an empty src like no src", () => {
    const { current } = setup();
    expect(current().getImageProps({ src: "" })).toMatchObject({ "data-state": "idle" });
    expect(current().getImageProps({ src: "" }).src).toBeUndefined();
  });

  it("is loading and hidden for a src the machine has not been told about yet", () => {
    const { current } = setup();
    const image = current().getImageProps({ src: SRC });
    expect(image).toMatchObject({ src: SRC, hidden: true, "data-state": "loading" });
    expect(current().status).toBe("idle");
  });

  it("applies ids overrides", () => {
    const ids = getAvatarIds({ id: "me", ids: { image: "photo" } });
    expect(ids).toEqual({ root: "me", image: "photo", fallback: "me:fallback" });
    expect(
      setup({ id: "me", ids: { image: "photo" } })
        .current()
        .getImageProps().id,
    ).toBe("photo");
    expect(getAvatarIds({})).toMatchObject({ root: "avatar" });
  });

  it("maps a status to the image state for the src it renders", () => {
    const { service } = setup();
    expect(getAvatarImageStatus(service.getSnapshot().context, undefined)).toBe("idle");
    expect(getAvatarImageStatus(service.getSnapshot().context, SRC)).toBe("loading");
  });
});
