/** What a button or form gets back after saving. */
export type ActionResult =
  | {
      ok: true;
      /** Replaces the button's own "done" message. */
      message?: string;
      /** Something to show once and copy: a pairing code, a device key, a link. */
      reveal?: { title: string; value: string; note?: string };
      /** Go to this page. */
      href?: string;
      /** Open this file or website. */
      open?: string;
    }
  | { ok: false; message: string };

export type FormAction = (form: FormData) => Promise<ActionResult>;
export type ClickAction = () => Promise<ActionResult>;
