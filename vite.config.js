import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react({ include: /\.[jt]sx?$/ }), tailwindcss()],
  esbuild: {
    loader: "jsx",
    include: /\.js$/,
    exclude: /node_modules/,
  },
});
