import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 部署在仓库名子路径下
  base: '/triones-label-designer/',
  plugins: [react()],
  resolve: {
    // pnpm 会因 peer 版本不同安装多份，必须共用一份，否则表单上下文失效、页面白屏
    dedupe: ['@formily/react'],
  },
})
