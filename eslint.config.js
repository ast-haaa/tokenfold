import tseslint from "typescript-eslint";
export default tseslint.config(
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      "data/**",
      "artifacts/**",
      "media/**",
      ".wrangler/**",
    ],
  },
  ...tseslint.configs.recommended,
);
