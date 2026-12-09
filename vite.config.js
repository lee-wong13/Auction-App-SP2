cript
Vite.config
 · JS
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";
 
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/Auction-App-SP2/" : "/",
  appType: "mpa",
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        login: resolve(__dirname, "pages/auth/login.html"),
        signup: resolve(__dirname, "pages/auth/signup.html"),
        listing: resolve(__dirname, "pages/listing/index.html"),
        create: resolve(__dirname, "pages/listing/create/index.html"),
        edit: resolve(__dirname, "pages/listing/edit/index.html"),
        profile: resolve(__dirname, "pages/profile/index.html"),
        editProfile: resolve(__dirname, "pages/profile/edit/index.html"),
      },
    },
  },
}));