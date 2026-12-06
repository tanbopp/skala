import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import JavaScriptObfuscator from 'javascript-obfuscator';

function obfuscateAppBundle() {
  return {
    name: 'obfuscate-app-bundle',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (
          chunk.type === 'chunk' &&
          fileName.endsWith('.js') &&
          !fileName.includes('vendor-')
        ) {
          const obfuscated = JavaScriptObfuscator.obfuscate(chunk.code, {
            compact: true,
            controlFlowFlattening: true,
            controlFlowFlatteningThreshold: 0.5,
            deadCodeInjection: true,
            deadCodeInjectionThreshold: 0.2,
            identifierNamesGenerator: 'hexadecimal',
            selfDefending: true,
            stringArray: true,
            stringArrayEncoding: ['base64'],
            stringArrayRotate: true,
            stringArrayShuffle: true,
            stringArrayThreshold: 0.75,
            splitStrings: true,
            splitStringsChunkLength: 8,
            transformObjectKeys: true,
            simplify: true
          });
          chunk.code = obfuscated.getObfuscatedCode();
        }
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), obfuscateAppBundle()],
  base: './',
  build: {
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        passes: 2
      },
      mangle: {
        toplevel: true
      },
      format: {
        comments: false
      }
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'vendor-three';
          if (id.includes('node_modules/react')) return 'vendor-react';
        }
      }
    }
  }
});
