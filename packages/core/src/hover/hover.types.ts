/** The slice of a DOM pointer event the hover handlers read. */
export interface HoverPointerEvent {
  /** `"mouse"`, `"pen"`, or `"touch"`. A missing value counts as a mouse. */
  pointerType?: string;
  clientX: number;
  clientY: number;
}

/** The slice of a DOM keyboard event the trigger handler reads. */
export interface HoverKeyEvent {
  key: string;
}

/** The slice of a DOM focus event the blur handlers read. */
export interface HoverFocusEvent {
  /** The element that receives focus, or `null` when focus leaves the document. */
  relatedTarget?: EventTarget | null;
}
