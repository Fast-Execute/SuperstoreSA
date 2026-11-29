/**
 * True only in the showcase build that ships inside the Android demo app.
 * That build has no server: it uses the demo catalogue and never sends or saves an order.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "1";
