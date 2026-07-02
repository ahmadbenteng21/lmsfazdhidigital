/**
 * Shared TypeScript types.
 * Domain types akan bertambah seiring pengerjaan phase.
 */

export type ActionResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; message: string };
