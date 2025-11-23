import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import viteCompression from 'vite-plugin-compression' // لو حابة تضغطي الملفات

export default defineConfig({
  plugins: [
    react(),
    viteCompression() // يضغط ملفات js/css بشكل تلقائي
  ],
  build: {
    outDir: 'build', // نخرج الملفات في مجلد build (انقليه بعدين على مجلد الـ plugin)
    emptyOutDir: true, // يمسح القديم قبل كل build
    sourcemap: false, // نطفي source maps في الإنتاج عشان نحسن الأداء
    minify: 'esbuild', // أو ممكن 'terser' لو محتاجة ضغط أقوى
    rollupOptions: {
      input: 'src/main.jsx' // غيري المسار حسب الملف الأساسي عندك
    }
  },
  server: {
    port: 3000,
    open: true
  }
})
