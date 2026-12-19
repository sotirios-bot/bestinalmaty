/** Result shape shared by Server Actions. `error` is a stable key the UI maps to a message. */
export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: string };
