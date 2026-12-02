// Server-only app config. Do not import this from a "use client" component.
// Values come from the single root .env (see front/next.config.ts).
export const APP_NAME = process.env.APP_NAME ?? "PronoLeague";
export const IS_DEV = (process.env.NODE_ENV ?? "development") !== "production";
