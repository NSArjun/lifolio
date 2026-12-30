import { registerPlugin } from "@capacitor/core";

export type WidgetKind = "habits" | "tasks" | "stats" | "quote";

interface LifolioWidgetsPlugin {
  /** Store the latest snapshot (JSON string) and redraw every widget. */
  update(o: { data: string }): Promise<void>;
  /** The page a widget tap asked for, if the app was opened from one. Clears it. */
  getLaunchRoute(): Promise<{ route?: string }>;
  /** Ask the launcher to place a widget (Android 8+, where the launcher supports it). */
  pin(o: { kind: WidgetKind }): Promise<{ requested: boolean }>;
}

/** The app's own Android plugin (android/app/src/main/java/app/lifolio/tracker/widgets). */
export const LifolioWidgets = registerPlugin<LifolioWidgetsPlugin>("LifolioWidgets");
