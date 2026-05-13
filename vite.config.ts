import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { visualizer } from "rollup-plugin-visualizer";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on mode
  const env = loadEnv(mode, process.cwd(), '');

  return {
    envDir: "./",
    envPrefix: "VITE_",
    server: {
      host: "::",
      port: 8080,
    },
    plugins: [
    react(),
    visualizer({
      filename: "./dist/stats.html",
      open: false,
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks for better caching
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'form-vendor': ['react-hook-form', 'zod', '@hookform/resolvers'],
          'ui-vendor': ['framer-motion', 'clsx', 'tailwind-merge', 'class-variance-authority'],
          'date-vendor': ['date-fns', 'react-day-picker'],
          'chart-vendor': ['recharts'],
          'pdf-vendor': ['jspdf'],
        },
      },
    },
    // Increase chunk size warning limit since we understand the size
    chunkSizeWarningLimit: 600,
  },
  };
});
