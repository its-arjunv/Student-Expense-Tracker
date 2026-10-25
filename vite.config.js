import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

function reactHomeEntryPlugin() {
  return {
    name: 'react-home-entry',
    transformIndexHtml(html, ctx) {
      if (ctx.filename && ctx.filename.endsWith('home.html')) {
        return html.replace(
          '<!-- VITE_REACT_ENTRY -->',
          '<script type="module" src="/src/main.jsx"></script>'
        );
      }
      return html;
    }
  };
}

export default defineConfig({
  plugins: [react(), reactHomeEntryPlugin()],
  server: {
    port: 5173,
    open: '/home.html'
  },
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        home: resolve(__dirname, 'home.html'),
        signup: resolve(__dirname, 'signup.html'),
        signin: resolve(__dirname, 'signin.html'),
        tracker: resolve(__dirname, 'tracker.html'),
        savings: resolve(__dirname, 'savings.html'),
        calendar: resolve(__dirname, 'calendar.html')
      }
    }
  }
});
