export const APP_NAME = "Ai Frontend";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";
export const API_ACCESS_KEY = import.meta.env.VITE_API_ACCESS_KEY ?? "";

// Extend ImportMeta interface for Vite env variables
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_API_ACCESS_KEY: string;
  // add other env variables here if needed
}

declare global {
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}
