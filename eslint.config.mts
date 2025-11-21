import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import pluginReact from "eslint-plugin-react";
import { defineConfig } from "eslint/config";

const mergedGlobals = { ...globals.browser, ...globals.node };

export default defineConfig([
  {
    ignores: ["**/.next/**", "node_modules/**"],
    files: ["**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: mergedGlobals },
    settings: { react: { version: 'detect' } },
    rules: {
      "react/react-in-jsx-scope": "off"
    }
  },
  tseslint.configs.recommended,
  pluginReact.configs.flat.recommended,
  {
    rules: {
      "react/react-in-jsx-scope": "off",
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-expressions": "warn",
      "no-cond-assign": "warn",
      "@typescript-eslint/no-this-alias": "warn",
      "no-prototype-builtins": "warn",
      "no-undef": "warn",
      "no-useless-escape": "warn",
      "react/no-unescaped-entities": "warn",
      "prefer-const": "warn"
    }
  }
]);

