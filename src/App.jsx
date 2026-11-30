import { useEffect, useState } from 'react'
import './App.css'

const SITE = 'https://bghs-an.github.io/week7-static-page/'
const REPO = 'https://github.com/bghs-an/week7-static-page'

const STEPS = [
  {
    cmd: 'npm install',
    desc: '按 package.json 把依赖下载到 node_modules，同时生成 lockfile。',
  },
  {
    cmd: 'npm run dev',
    desc: '起开发服务器，跑在内存里。改一行 App.jsx，页面立刻变。',
  },
  {
    cmd: 'npm run build',
    desc: '把源码合并、压缩，输出到 dist/。产物是纯静态文件，不需要 Node。',
  },
  {
    cmd: 'git push',
    desc: '推到 GitHub，Actions 自动构建并部署到 Pages，拿到 https 地址。',
  },
]

function formatSize(bytes) {
  if (!Number.isFinite(bytes)) return '—'
  if (bytes < 1024) return bytes + ' B'
  const kb = bytes / 1024
  return (kb < 10 ? kb.toFixed(1) : Math.round(kb)) + ' kB'
}

function formatTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function Manifest({ info }) {
  // index.html 是入口，放最前面；其余按路径排
  const files = [...(info?.files ?? [])].sort(
    (a, b) => Number(b.path === 'index.html') - Number(a.path === 'index.html'),
  )

  return (
    <aside className="manifest" aria-label="构建产物清单">
      <p className="manifest-head">
        <strong>dist/</strong>
        <span>{files.length ? `${files.length} 个文件` : '读取中'}</span>
      </p>
      <ul>
        {files.map((file) => (
          <li key={file.path}>
            <span className="path">{file.path}</span>
            <span className="size">{formatSize(file.bytes)}</span>
          </li>
        ))}
      </ul>
      {info && (
        <p className="manifest-foot">
          <span>合计 {formatSize(info.totals.bytes)}</span>
          <span>gzip {formatSize(info.totals.gzip)}</span>
        </p>
      )}
      <p className="manifest-note">构建于 {formatTime(info?.builtAt)}</p>
    </aside>
  )
}

function App() {
  const [info, setInfo] = useState(null)

  useEffect(() => {
    let alive = true
    fetch(`${import.meta.env.BASE_URL}build-info.json`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data) => {
        if (alive) setInfo(data)
      })
      .catch(() => {
        if (alive) setInfo(null)
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <>
      <a className="skip" href="#main">
        跳到正文
      </a>

      <div className="plate">
        <header className="masthead">
          <span className="masthead-name">bghs-an</span>
          <span>第 7 周 · 2026 年 11 月 30 日</span>
        </header>

        <main id="main">
          <section className="hero">
            <div className="hero-copy">
              <h1>
                <span>这页是我写的，</span>
                <span>也是构建出来的。</span>
              </h1>
              <p className="lead">
                这是 Agent 工程课第 7 周的作业：用 React 写一页，构建成静态文件，发布到公网。没有后端，不连数据库，打开之后它只是几个躺在托管服务器上的文件。
              </p>
              <p className="lead">
                真走一遍才发现，难的往往不是写页面，是路径。源码怎么变成 dist，dist 里的 index.html 怎么找到 assets，部署到 /week7-static-page/ 这种子路径下，那些以 / 开头的引用为什么会一排 404。
              </p>
              <ul className="links">
                <li>
                  <a href={SITE}>线上地址</a>
                </li>
                <li>
                  <a href={REPO}>源码</a>
                </li>
                <li>
                  <a href={`${REPO}/actions`}>构建记录</a>
                </li>
              </ul>
            </div>

            <Manifest info={info} />
          </section>

          <section className="steps" aria-labelledby="steps-title">
            <h2 id="steps-title">这一周，四步</h2>
            <ol>
              {STEPS.map((step, index) => (
                <li key={step.cmd}>
                  <span className="step-no">{String(index + 1).padStart(2, '0')}</span>
                  <code className="step-cmd">{step.cmd}</code>
                  <p className="step-desc">{step.desc}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="reflect">
            <p className="reflect-label">卡在哪</p>
            <blockquote>
              白屏。构建成功、本地一切正常，一上线就是白屏，控制台一排 404——地址多了 /week7-static-page/ 这一层，而资源还在按 / 开头的路径找。把 base 改成 './'，重新构建，才活过来。
            </blockquote>
          </section>
        </main>

        <footer className="foot">
          <p>React 19 · Vite 8 · GitHub Pages。没有后端，也不会有。</p>
          <p>清单里那些数字不是手写的：构建结束时扫一遍 dist 生成 build-info.json，页面读它渲染。</p>
        </footer>
      </div>
    </>
  )
}

export default App
