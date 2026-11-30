import { gzipSync } from 'node:zlib'
import { readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * 构建结束后扫一遍 dist：文件名、体积、gzip 后的体积，写进 build-info.json。
 * 页面上的清单读这个文件渲染，所以数字永远和产物对得上。
 */
function buildInfo() {
  let outDir = 'dist'

  return {
    name: 'build-info',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    async closeBundle() {
      const root = join(process.cwd(), outDir)
      const files = []

      async function walk(dir) {
        for (const entry of await readdir(dir, { withFileTypes: true })) {
          const full = join(dir, entry.name)
          if (entry.isDirectory()) {
            await walk(full)
          } else {
            files.push({
              path: relative(root, full).replace(/\\/g, '/'),
              bytes: (await stat(full)).size,
            })
          }
        }
      }

      await walk(root)

      const list = []
      for (const file of files.sort((a, b) => a.path.localeCompare(b.path))) {
        const body = await readFile(join(root, file.path))
        list.push({ ...file, gzip: gzipSync(body, { level: 9 }).length })
      }

      const totals = list.reduce(
        (acc, file) => ({ bytes: acc.bytes + file.bytes, gzip: acc.gzip + file.gzip }),
        { bytes: 0, gzip: 0 },
      )

      await writeFile(
        join(root, 'build-info.json'),
        JSON.stringify({ builtAt: new Date().toISOString(), files: list, totals }, null, 2) + '\n',
      )
    },
  }
}

// base: './' —— GitHub Pages 的项目页在 /<仓库名>/ 子路径下，用相对路径才不会 404
export default defineConfig({
  base: './',
  plugins: [react(), buildInfo()],
})
