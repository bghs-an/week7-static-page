# week7-static-page

第 7 周作业：用 React 写一个静态页面，构建成 dist，发布到公网。

线上地址：https://bghs-an.github.io/week7-static-page/

## 本地跑

```bash
npm install     # 按 package.json 把依赖下载到 node_modules
npm run dev     # 开发服务器，改 App.jsx 立刻刷新
```

## 构建与发布

```bash
npm run build   # 输出静态文件到 dist/
git push        # 推到 GitHub，Actions 自动构建并部署到 Pages
```

`vite.config.js` 里 `base: './'` 让产物用相对路径引用 assets —— 页面部署在
`/week7-static-page/` 这种子路径下时才不会整页 404。

## 结构

- `src/App.jsx` —— 页面内容：标题、说明、四步命令、卡点回顾、文件清单
- `src/index.css` / `src/App.css` —— 纸面、墨色、铜绿单点强调的排印样式
- `vite.config.js` —— 相对 base + 构建结束写 `dist/build-info.json`（文件大小与 gzip 体积）
- `.github/workflows/deploy.yml` —— push 到 main 后构建并发布到 GitHub Pages
