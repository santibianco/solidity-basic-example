import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  server: {
    // Lets the page import Foundry's output (ABI and address), one folder up.
    fs: { allow: [projectRoot] },
  },
  plugins: [
    {
      // Vite only watches this folder. Watch Foundry's output too, so the page
      // picks up a new deployment without restarting.
      name: "watch-foundry-output",
      configureServer(server) {
        server.watcher.add([`${projectRoot}out`, `${projectRoot}broadcast`]);
      },
    },
  ],
});
