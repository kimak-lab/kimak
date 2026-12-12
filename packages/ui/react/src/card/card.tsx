import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import type { ComponentProps } from "react";
import {
  cardActionAttrs,
  cardAttrs,
  cardContentAttrs,
  cardDescriptionAttrs,
  cardFooterAttrs,
  cardHeaderAttrs,
  cardTitleAttrs,
  type CardSize,
} from "./card-attrs.js";

/** Props of a card part: the native `<div>` attributes and `render`. */
export interface CardPartProps extends ComponentProps<"div"> {
  /** Replaces the default `<div>`, for example `render={<h2 />}` on a title. */
  render?: RenderProp;
}

/** Props of {@link Card}: the native `<div>` attributes, `size`, and `render`. */
export interface CardProps extends CardPartProps {
  /**
   * The inner spacing, written as `data-size`. A `data-size` attribute passed directly wins.
   *
   * @default "md"
   */
  size?: CardSize;
}

/**
 * A surface that groups related content and actions. Renders a `<div>`; use `render` to make it
 * an `<article>` or a `<section>`.
 *
 * @example
 * ```tsx
 * <Card>
 *   <CardHeader>
 *     <CardTitle render={<h2 />}>Team</CardTitle>
 *     <CardDescription>Invite people to work with you.</CardDescription>
 *   </CardHeader>
 *   <CardContent>…</CardContent>
 * </Card>
 * ```
 */
export function Card({ size, render, ...props }: CardProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(cardAttrs({ size }), props),
  });
}

/** Props of {@link CardHeader}. */
export type CardHeaderProps = CardPartProps;

/** The top row of a {@link Card}: the title and the description, and an action at the end. */
export function CardHeader({ render, ...props }: CardHeaderProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(cardHeaderAttrs(), props),
  });
}

/** Props of {@link CardTitle}. */
export type CardTitleProps = CardPartProps;

/**
 * The name of a {@link Card}. Renders a `<div>`, so it adds no heading by default; pick the
 * level that fits the page outline with `render`, for example `render={<h2 />}`.
 */
export function CardTitle({ render, ...props }: CardTitleProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(cardTitleAttrs(), props),
  });
}

/** Props of {@link CardDescription}. */
export type CardDescriptionProps = CardPartProps;

/** Supporting text under the {@link CardTitle}, in the muted color. */
export function CardDescription({ render, ...props }: CardDescriptionProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(cardDescriptionAttrs(), props),
  });
}

/** Props of {@link CardAction}. */
export type CardActionProps = CardPartProps;

/** A control in the top end corner of a {@link CardHeader}, such as a button or a link. */
export function CardAction({ render, ...props }: CardActionProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(cardActionAttrs(), props),
  });
}

/** Props of {@link CardContent}. */
export type CardContentProps = CardPartProps;

/** The main body of a {@link Card}. */
export function CardContent({ render, ...props }: CardContentProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(cardContentAttrs(), props),
  });
}

/** Props of {@link CardFooter}. */
export type CardFooterProps = CardPartProps;

/** The bottom row of a {@link Card}, laid out as a flex row, usually for actions. */
export function CardFooter({ render, ...props }: CardFooterProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(cardFooterAttrs(), props),
  });
}
