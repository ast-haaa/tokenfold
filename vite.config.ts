import { defineConfig } from "vite";
export default defineConfig({
  esbuild: { jsx: "automatic" },
  build: { target: "es2022" },
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "**/.git/**",
        "**/artifacts/**",
        "**/data/**",
        "**/.wrangler/**",
        "**/*.pem",
        "**/*.crt",
      ],
    },
  },
});
