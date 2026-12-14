# Monorepo MVP 运行手册

一个能跑通「开发 → 校验 → 构建 → 部署 → 回滚」的最小工程化样板。所有命令都在仓库根目录执行。

## 目录

```text
apps/web                 Vue 3 + Vite 8 应用，部署到 GitHub Pages
packages/ui              @demo/ui 组件库，源码直连消费，可独立构建
packages/eslint-config   共享 lint 配置，单一来源
e2e                      Playwright 主链路用例
.github/workflows        CI/CD 流水线
```

## 环境

| 项 | 版本 | 说明 |
|---|---|---|
| Node | 22 | CI 固定 22 |
| pnpm | 10.28.2 | 由 `packageManager` 字段锁定 |
| TypeScript | ~5.9 | 不能升到 6 以上：`typescript-eslint` 的 peer 上限是 `<6.1.0` |

## 常用命令

```bash
pnpm dev            # turbo 并行起所有包的 dev
pnpm build          # 按依赖拓扑构建，ui 先于 web
pnpm lint           # ESLint（含类型感知规则）
pnpm typecheck      # vue-tsc 类型检查
pnpm test           # Vitest + 覆盖率
pnpm e2e            # Playwright，跑在 vite preview 的构建产物上
pnpm verify         # 全量校验：lint + typecheck + test + build + stylelint + cspell + e2e
```

`pnpm e2e` 依赖 `dist`，单独跑之前先 `pnpm build`，或者直接跑 `pnpm verify`。

## 新增一个包

1. 在 `apps/` 或 `packages/` 下建目录，`package.json` 里写 `"type": "module"` 和 `lint`/`build` 脚本。
2. 加 `tsconfig.json`，`include` 必须覆盖**所有会被 lint 的 ts 文件**，包括 `vite.config.ts`、`vitest.config.ts`。漏掉会报 `was not found by the project service`。
3. 需要测试就加 `vitest.config.ts`，脚本写 `vitest run --coverage`。
4. 提依赖用 `workspace:*`，例如 `"@demo/ui": "workspace:*"`。
5. 不用改 turbo 配置，`turbo run <task>` 会自动按包内的同名脚本执行。

## 新增一条检查

- 加到 `package.json` 的 `verify` 里，CI 会自动带上，不用动 workflow。
- 只影响单个包的检查，写成该包的脚本，交给 `turbo run` 调度。
- 新增检查后本地先跑一遍 `pnpm verify`，避免出现「CI 绿、本地红」的倒挂。

## 发版

```bash
pnpm changeset          # 交互式选包与变更级别，生成 .changeset/*.md
pnpm changeset version  # 应用变更：改版本号、生成 CHANGELOG、消费掉 changeset 文件
```

`changeset version` 只改版本与日志。真正发布到 npm 需要 `changeset publish`，并且要先 `npm login` 或配置 token，本仓库目前没有做这一步。

## 部署

推到 `main` 自动执行：

```text
verify → 上传 dist 产物 → deploy job 复用产物 → 部署 Pages → 冒烟检查
```

- 部署地址：`https://yorusaku.github.io/cicd/`
- 子路径由 `APP_BASE` 控制，CI 里是 `/<repo>/`，本地默认 `/`。
- 部署前必须已在仓库 Settings → Pages 把 Source 选成 **GitHub Actions**。`GITHUB_TOKEN` 没有创建站点的权限，`configure-pages` 的 `enablement` 会报 `Resource not accessible by integration`。

## 回滚

两种方式，都不需要改代码：

1. **快**：Actions 里找到上一次成功的 `CI/CD` 运行，Re-run all jobs，用旧 commit 的产物重新部署。
2. **稳**：`git revert <坏提交>` 后推送，走一遍正常流水线。

静态托管是整体原子发布，没有版本目录。想要多版本并存和秒级切换，需要把发布器换成对象存储 + CDN，构建与校验部分不用改。

## 缓存规则

- Turborepo 的任务哈希只认源码、依赖和显式声明的 `env`。
- **任何影响构建产物的环境变量都要写进 `turbo.json` 的 `env`**，否则换环境仍会命中旧缓存。`APP_BASE` 已经加进去了。
- 验证命中：连续两次 `pnpm build`，看是否出现 `FULL TURBO` 和 `Cached: N cached`；CI 里这些行会写进 job summary。

## 提交卡点

- `pre-commit`：`lint-staged`，只对暂存区的 ts/vue/css 跑 `eslint --fix`、`stylelint --fix`。
- `commit-msg`：`commitlint`，type 必须是 feat / fix / docs / style / refactor / perf / test / build / ci / chore / revert，`subject-case` 已关闭以适配中文。
- 分支保护要求 `main` 上 `verify` 通过才可合并。

本地钩子能被 `git commit --no-verify` 绕过，所以真正生效的是 CI 加分支保护。

## 排障速查

| 报错 | 原因 | 处理 |
|---|---|---|
| `'eslint' is not recognized` | runner 不在根依赖里，只在共享配置包 | 根 `package.json` 加 `eslint` |
| `was not found by the project service` | 文件没被任何 tsconfig 的 `include` 覆盖 | 把 `vite.config.ts`、`vitest.config.ts` 等写进 include |
| `ERR_PNPM_OUTDATED_LOCKFILE` | CI 或类 CI 环境默认冻结锁文件 | 本地跑 `pnpm install --no-frozen-lockfile` 更新锁文件后再提交 |
| `Resource not accessible by integration` | 用 `GITHUB_TOKEN` 创建 Pages 站点 | 手动在 Settings → Pages 选 GitHub Actions |
| 页面白屏、资源 404 | `APP_BASE` 与部署子路径不一致，或缓存没算该变量 | 检查产物里资源路径前缀，确认 `turbo.json` 的 `env` |
| E2E 打不开页面 | `dist` 不存在，或 base 与 `preview` 路径不一致 | 先 `pnpm build`，确认 `APP_BASE` 两侧一致 |

## 已知边界

- Pages 无版本目录、无手动发布顺序控制，回滚依赖重跑旧运行。
- Playwright 浏览器首装约 150MB，国内网络可用 `PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright`。
- `configure-pages@v5` 等 action 仍跑在 Node 20 上，会被强制升到 Node 24，日志里有弃用告警，不影响功能。
- 没有开启类型感知之外的深度规则集，也没有接入代码覆盖率门禁，按需再加。
