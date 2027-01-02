import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react({ include: /\.[jt]sx?$/ }),
    tailwindcss(),
    {
      name: "bundle-notebook",
      apply: "build",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          return html.replace('<script src="app.js">', '<script type="module" src="app.js">');
        },
      },
    },
  ],
  build: { rollupOptions: { input: ["index.html", "prototype/index.html"] } },
  optimizeDeps: { esbuildOptions: { loader: { ".js": "jsx" } } },
  esbuild: {
    loader: "jsx",
    include: /\.js$/,
    exclude: /node_modules/,
  },
});
