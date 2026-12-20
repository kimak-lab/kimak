import type { SheetPart } from "@kimak/spec";
import { connectDialog, getDialogIds, type DialogApi } from "../dialog/dialog.connect.js";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import type { SheetService } from "./sheet.machine.js";
import { sheetVariant } from "./sheet.variant.js";

/** What `connectSheet()` returns. It is the dialog api, emitted under the sheet scope. */
export type SheetApi<T extends PropTypes = DictPropTypes> = DialogApi<T>;

/**
 * The id of every sheet part. There is no root element, so each id is `<id>:<part>`, unless
 * `ids` overrides it. The id defaults to `"sheet"`.
 *
 * @example
 * ```ts
 * getSheetIds({ id: "filters" }).content; // "filters:content"
 * ```
 */
export function getSheetIds(props: {
  id?: string;
  ids?: Partial<Record<string, string>>;
}): Record<SheetPart, string> {
  // The sheet has the dialog's part names, so the dialog's ids are the sheet's.
  return getDialogIds(props, sheetVariant);
}

/**
 * Turns a sheet service into the props of its parts: the dialog's, emitted under the `sheet`
 * scope.
 *
 * @example
 * ```ts
 * const api = connectSheet(service, normalizeProps);
 * const contentProps = api.getContentProps();
 * ```
 */
export function connectSheet<T extends PropTypes>(
  service: SheetService,
  normalize: NormalizeProps<T>,
): SheetApi<T> {
  return connectDialog(service, normalize, sheetVariant);
}
