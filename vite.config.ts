/// <reference types="vitest/config" />
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      // Modes `e2e` et `test` (Vitest) : le point d'entrée des services désigne leur version en mémoire.
      ...(mode === "e2e" || mode === "test"
        ? [
            {
              find: /^@\/services$/,
              replacement: path.resolve(import.meta.dirname, "./src/services/memory/index.ts"),
            },
          ]
        : []),
      // Mode `laravel` : le même point d'entrée désigne les services de l'API.
      ...(mode === "laravel"
        ? [
            {
              find: /^@\/services$/,
              replacement: path.resolve(import.meta.dirname, "./src/services/laravel/index.ts"),
            },
          ]
        : []),
      { find: "@", replacement: path.resolve(import.meta.dirname, "./src") },
    ],
  },
  build: {
    rolldownOptions: {
      output: {
        // ENF-P01 : les bibliothèques changent moins souvent que le code de l'application ;
        // à part, elles restent dans le cache du navigateur d'une mise en ligne à l'autre.
        codeSplitting: {
          groups: [
            { name: "firestore", test: /node_modules[\\/].*@firebase[\\/+](firestore|webchannel)/ },
            { name: "firebase", test: /node_modules[\\/].*@?firebase[\\/+]/ },
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    // Au-dessus de l'attente des écrans (setup.ts), pour garder un message d'erreur lisible.
    testTimeout: 15000,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      include: ["src/**/*.{ts,tsx}"],
      // Hors mesure (ENF-M02) : composants shadcn générés, accès Firebase (à tester avec les émulateurs),
      // doublures en mémoire, déclarations de types, point d'entrée et outillage de test.
      exclude: [
        "src/components/ui/**",
        "src/services/firebase/**",
        "src/services/memory/**",
        "src/lib/firebase.ts",
        "src/types/**",
        "src/main.tsx",
        "src/test/**",
        "src/**/*.test.{ts,tsx}",
      ],
      thresholds: { statements: 60, branches: 60, functions: 60, lines: 60 },
    },
  },
}))
