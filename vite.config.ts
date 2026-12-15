import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const APP_BUILD_VERSION = String(Date.now());

function versionManifestPlugin() {
  return {
    name: 'version-manifest-plugin',
    closeBundle() {
      const outDir = path.resolve(__dirname, 'dist');
      if (fs.existsSync(outDir)) {
        fs.writeFileSync(
          path.join(outDir, 'version.json'),
          JSON.stringify(
            { version: APP_BUILD_VERSION, builtAt: new Date().toISOString() },
            null,
            2
          )
        );
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), versionManifestPlugin()],
  define: {
    __APP_BUILD_VERSION__: JSON.stringify(APP_BUILD_VERSION),
  },
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-icons': ['lucide-react'],
          'vendor-qr': ['qrcode'],
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
  },
});
