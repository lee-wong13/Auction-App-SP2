import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "./", // keeps paths working on GitHub Pages
  plugins: [tailwindcss()],
});
