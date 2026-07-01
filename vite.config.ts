// This plugin package already includes the core Vite + React + Tailwind + path alias setup.
// Do not duplicate those plugins manually, or the app may get duplicate config.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
