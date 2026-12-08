import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';

/** Strenge Content-Security-Policy nur im Build: keine Verbindungen nach außen, nur eigene Ressourcen. */
function cspForBuild(): Plugin {
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "connect-src 'none'",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join('; ');
  return {
    name: 'csp-for-build',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`),
  };
}

// Prototyp: keine externen Ressourcen, relative Pfade für den Build.
export default defineConfig({
  base: './',
  plugins: [react(), cspForBuild()],
  build: { outDir: 'dist', sourcemap: false },
});
