# music-grade3 · 音乐小阶梯

[打开在线网站](https://branchecho.github.io/music-grade3/) · [GitHub 仓库](https://github.com/branchecho/music-grade3) · [验收记录](reports/ACCEPTANCE_REPORT.md) · [线上浏览器测试](reports/ONLINE_BROWSER_TEST_REPORT.md)

适合小学三年级儿童的基本乐科三级练习网站。React + TypeScript + Vite，VexFlow真实五线谱，IndexedDB本地学习记录。核心功能完全在静态网站运行，没有登录、后端或付费API。

## 本阶段题库

按用户最新要求，乐理直接整理提供的十套出版社模拟卷中“基本乐理”100个原题记录，不含听力、视唱，不生成1000道题凑数。97题启用，3题隔离待老师确认：第六套第10题震音、第八套第6题宫音定义、第八套第10题稳定音级。保留原题顺序、选项和答案来源；转录修订只纠正重绘/录入，不擅自勘误原卷。

常识按老师四格汇总图拆分最小事实，每个有效事实有正向、反向和判断三种不同问法；原图缺36、45号，疑点另列。常识知识点的覆盖分母仅使用有效事实；老师资料的待确认事实不会冒充已掌握内容。

只有100个乐理来源记录，不能保证长期连续不重复。综合/模拟均为50题、每题2分；这是自定义训练规格，不代表官方题量。先用未出现题，随后进入复习覆盖；同卷不出现重复语义指纹，同类任务有模板配额。原题重练可例外；配额放宽会显示说明。专项与薄弱训练最多20题。

## 使用

1. 音乐常识/乐理：综合刷题即时解析；模拟考试交整卷后显示答案。可以上一题、下一题、标记不确定、暂停、答题卡定位。
2. 答错自动收录，按知识点、次数和到期时间筛选。连续3次不同练习答对并完成至少1道不同原题/不同有效问法才归档；同次练习的立即巩固不算两次独立练习。
3. 学习报告分别显示首次答题正确率、覆盖、题库使用、考试历史及薄弱处。错题重练不会混入首次正确率。
4. 学习报告可导出/恢复JSON；恢复前会先导出本设备记录。数据按网站域名和浏览器隔离，换设备请导入备份。不要把备份提交GitHub。

## 本地运行

需要Node.js 22.12或更高版本。

```sh
npm ci
npm run dev
```

打开终端输出的 `/music-grade3/` 地址。生产构建与预览：

```sh
npm run build
npm run preview
```

## 验证

```sh
npm test
npm run audit
npx playwright install --with-deps chromium
node tests/run-browser.mjs
node scripts/check-dist.mjs
```

Windows浏览器测试默认使用已安装的Chrome。可用`CHROME_PATH`指定可执行文件；Linux默认用Playwright Chromium。`TEST_URL`可测试部署后的地址。纯静态构建预览可设`SKIP_GALLERY=1`，跳过仅开发环境可用的全谱例画廊。

报告见`reports/`：覆盖、题型、计算答案验证、待确认清单、浏览器测试。生成报告只描述实际运行结果，不把编译成功当作浏览器测试成功。

## 数据维护

- `src/data/common.ts`：老师常识事实与三种问法；重复来源事实合并，保留多处出处。
- `src/data/theory-questions.ts`：100条模拟卷记录、结构化谱面与逐项解析；`status=pending`禁止进卷。
- `src/data/knowledge.ts`：教材课次和基础规律。
- `src/theory.ts` / `src/validator.ts`：保留音名拼写的独立计算；不只按半音判音程。
- `src/engine.ts`：分层抽题、历史、错题与掌握规则。
- `src/storage.ts`：IndexedDB schema v2、v1兼容迁移、备份校验及未来SyncAdapter接口。
- `src/Score.tsx`：VexFlow谱面和无音频键盘辅助。字体随应用打包，不依赖外部字体服务。

更新题库应保持现有question_id、knowledge_id稳定；内容修正增加bankVersion。数据库名称保持`music-grade3-learning`，升级仅新增/迁移字段，不删除object store。尚未实现Supabase同步，只预留适配器接口。

## GitHub Pages

仓库名称固定`music-grade3`，默认分支`main`。Vite base固定`/music-grade3/`，使用hash导航，刷新子页面不会依赖服务器路由。按照[Vite官方部署说明](https://vite.dev/guide/static-deploy)和[GitHub Pages文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)，仓库Settings → Pages → Source选择GitHub Actions。main每次更新会运行单元验证、200套组卷检查、浏览器测试并部署`dist`。

`.github/workflows/deploy.yml`已固定官方Actions提交SHA。原始扫描件、sources、work、学习备份、环境文件与node_modules均不提交，部署只上传dist。源资料仍留在本地原目录。

## 原始资料审查

请先读`SOURCE_AUDIT.md`、`KNOWLEDGE_MAP.md`、`EXAM_ANALYSIS.md`及`reports/PENDING_CONFIRMATION.md`。旧版HTML和独立考纲未提供，不能声称当前官方考纲已核对。2004教材与2018模拟卷版本范围不同；题目范围遵照用户指定的十套卷，不能据此反推当前官方考级标准。
