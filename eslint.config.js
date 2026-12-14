import js from "@eslint/js"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import tseslint from "typescript-eslint"
import { defineConfig, globalIgnores } from "eslint/config"

export default defineConfig([
  globalIgnores(["dist", "coverage"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // DC-001 : hors des services, aucun accès direct à Firebase ni à une implémentation ; tout passe par `@/services`.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/services/**", "src/lib/firebase.ts", "src/test/**", "src/**/*.test.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^(firebase(/|$)|@/lib/firebase$|@/services/(firebase|memory|laravel)(/|$))",
              message: "Passer par `@/services` (DC-001).",
            },
          ],
        },
      ],
    },
  },
  {
    // Composants shadcn générés : ils exportent aussi leurs variantes `cva`
    // (buttonVariants, toggleVariants…). On ne modifie pas ces fichiers.
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: { "react-refresh/only-export-components": "off" },
  },
])
