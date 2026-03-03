import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8080, // your frontend port
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // backend URL
        changeOrigin: true, // handle CORS automatically
        secure: false, // allow self-signed localhost certs
      },
    },
  },
  resolve: {
    alias: {
      '@': '/src', // so imports like '@/components/...' work
    },
  },
});
