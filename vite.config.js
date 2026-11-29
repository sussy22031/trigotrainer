import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const periodicTablePage = resolve(root, 'chemistry/periodic-table.html');

function copyStaticSite() {
  return {
    name: 'copy-static-site',
    closeBundle() {
      for (const directory of ['chemistry', 'computer-science', 'css', 'js', 'language', 'machine-learning', 'mathematics', 'physics', 'Resources']) {
        cpSync(resolve(root, directory), resolve(root, 'build', 'web', directory), {
          recursive: true,
          filter: (source) => resolve(source) !== periodicTablePage,
        });
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), copyStaticSite()],
  build: {
    outDir: 'build/web',
    rollupOptions: {
      input: {
        index: resolve(root, 'index.html'),
        'chemistry/periodic-table': periodicTablePage,
      },
    },
  },
});
