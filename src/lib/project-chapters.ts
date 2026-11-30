export type Bilingual = { en: string; zh: string };
export type ArticleFigure = 'epub-worker-handoff' | 'epub-path-roundtrip' | 'originmark-teapot-report' |
  'originmark-lease-recovery' | 'agent-run-link' | 'agent-runtime-trace' | 'agent-reading-note';

export type CaseCheck = { title: Bilingual; body: Bilingual };
export type ProjectStep = { id: string; label: Bilingual; body: Bilingual; output: Bilingual };
type CaseFigure = ArticleFigure | 'architecture' | 'merge-record' | 'epub-docs' | 'tide-link' | 'calibration';
export type CaseBlock = { title?: Bilingual; paragraphs?: Bilingual[]; figure?: CaseFigure; steps?: ProjectStep[]; decisions?: Decision[] };
export type CaseSection = { id: string; label: Bilingual; title: Bilingual; blocks: CaseBlock[] };

const copy = (en: string, zh: string): Bilingual => ({ en, zh });
const tags = { tradeoff: copy('Trade-off', '取舍'), boundary: copy('Boundary', '边界'), verification: copy('Verification', '验证') };
type Decision = CaseCheck & { tag: keyof typeof tags };
export const decisionTags = tags;
const decision = (tag: Decision['tag'], title: Bilingual, body: Bilingual): Decision => ({ tag, title, body });
const step = (id: string, label: Bilingual, body: Bilingual, output: Bilingual): ProjectStep => ({ id, label, body, output });
const sectionLabels = {
  preview: copy('Product flow', '产品流程'),
  architecture: copy('Architecture', '系统架构'),
  implementation: copy('Runtime', '运行机制'),
  decisions: copy('Trade-offs', '工程取舍'),
};
function section(id: keyof typeof sectionLabels, title: Bilingual, ...blocks: CaseBlock[]): CaseSection {
  return { id, label: sectionLabels[id], title, blocks };
}

export const projectHeaders: Record<string, { overview: Bilingual; specs: Bilingual[] }> = {
  'personal-agent': {
    overview: copy('A self-hosted workspace for recurring tasks and reports across Web, QQ and WeChat. Studio lets authors build, test and publish workflows that members can run on demand or on a schedule.',
      '一套自托管的工作台，在网页、QQ 和微信上接收定时任务的结果。作者可在 Studio 编排、测试并发布工作流，成员既能即时运行，也能设定排期。'),
    specs: [copy('Workspace & Studio', '成员工作台与 Studio'), copy('Web / QQ / WeChat · SQLite', '网页 / QQ / 微信 · SQLite'), copy('Self-hosted', '自托管')],
  },
  originmark: {
    overview: copy('OriginMark can generate a watermarked image with TIDE or protect an existing file before release. Verification keeps watermark findings, signature integrity and issuer trust separate.',
      'OriginMark 可用 TIDE 生成带水印的图像，也能在发布前为现有图像加上保护。核验报告分别记录水印、签名完整性与签发者信任。'),
    specs: [copy('Image Provenance', '图像来源验证'), copy('TIDE · C2PA · FastAPI · PostgreSQL · RabbitMQ', 'TIDE · C2PA · FastAPI · PostgreSQL · RabbitMQ'), copy('Private Source', '源码私有')],
  },
  'epub-toolkit': {
    overview: copy('Merge a series of reflowable EPUBs into one book without losing chapter order or resource references. The archive carries a merge record so the browser or CLI can reconstruct the original volumes.',
      '把多卷可重排 EPUB 合成一册，保留章节顺序与资源引用。合订本内嵌合并记录，浏览器和命令行都能据此还原原卷。'),
    specs: [copy('EPUB 2/3 Engine', 'EPUB 2/3 引擎'), copy('TypeScript · Web Worker · Python CLI', 'TypeScript · Web Worker · Python CLI'), copy('Open Source', '开源')],
  },
};

export const projectArticles: Record<string, CaseSection[]> = {
  'personal-agent': [
    section('preview', copy('From a request to a recurring report', '从一句交办到定期报告'),
      { paragraphs: [
        copy('Draft a watch in a chat, then approve its sources, local time and destination. The workspace keeps the plan and delivered reports together, so members can revisit a cited source or adjust the next delivery even after closing the chat.',
          '在聊天里起草关注任务，再确认来源、当地时间和收件渠道。计划和历次报告都留在工作台，关掉聊天后仍能找到某条引文，也能调整下次投递。'),
        copy('Studio separates model, knowledge and tool settings from workflow steps and branches. The same workflow is editable on a canvas or in a mobile step list. Authorized members run the published snapshot while the author edits a draft.',
          'Studio 将模型、知识和工具配置与工作流的步骤、分支分开。作者可在画布或手机端步骤列表里编辑同一个流程；草稿更新时，获授权的成员仍可运行已发布版本。'),
      ] },
      { title: copy('One scheduled delivery', '一次定时投递'), steps: [
        step('plan', copy('Confirm', '确认'), copy('Review the sources, schedule and destination.', '核对订阅来源、排期和收件渠道。'), copy('Approved plan', '已批准的计划')),
        step('execute', copy('Run', '运行'), copy('Resume the published workflow from saved checkpoints.', '按发布版本运行，从已保存的检查点接着做。'), copy('Versioned run', '锁定版本的运行记录')),
        step('deliver', copy('Deliver', '投递'), copy('Send the report and keep its citations and receipt.', '投递报告，保留引文与投递回执。'), copy('Report + receipt', '报告与回执')),
      ] }),
    section('architecture', copy('Identity, execution and delivery', '身份、执行与投递'),
      { paragraphs: [
        copy('Web, QQ and WeChat resolve to a bound member identity. Scheduled tasks belong to that member. Published applications keep their own project permissions, version and run history. Dispatched results return to the chosen channel and remain accessible from the originating task.',
          '网页、QQ 和微信都对应已绑定的成员身份。定时任务归成员所有，已发布应用则有自己的项目权限、版本和运行历史。结果发往选定渠道，也始终能从原任务打开。'),
      ], figure: 'architecture' },
      { figure: 'agent-reading-note' }),
    section('implementation', copy('Resume the run that already exists', '恢复同一次运行'),
      { paragraphs: [
        copy('A scheduled occurrence records its child application run. After a scheduler restart, it can wait for that run instead of launching a duplicate. SQLite checkpoints let a new worker continue from the next eligible step, including after a human approval pause.',
          '每次排期都会记录它启动的子应用运行。调度器重启后可以继续等待原运行，无需重复启动。SQLite 保存各步骤的检查点，换一个工作进程或等到人工审批完成，也能从下一个可执行步骤接续。'),
      ], figure: 'agent-run-link' },
      { paragraphs: [
        copy('A Pi model turn can use only the knowledge and tools granted to its deployment, and reads are checked before results return. The workflow engine owns the active step, saved results and pending approvals, all of which can outlast the model call.',
          'Pi 的一次模型调用只会使用当前部署获准的知识与工具，读取结果经过校验才返回。当前步骤、已保存结果和待审批操作由工作流引擎持久保存，可以比一轮模型调用存在得更久。'),
      ], figure: 'agent-runtime-trace' }),
    section('decisions', copy('What can be reused, and what needs approval', '哪些可以复用，哪些需要重新确认'),
      { decisions: [
        decision('tradeoff', copy('Source facts survive a missing model response', '没有模型解读也能交付原始材料'), copy('Release feeds, arXiv and RSS are compared with the last successful poll by normalized link and title or excerpt fingerprint. The digest keeps pending items and original links. Optional commentary is stored separately.', '软件发布动态、arXiv 和 RSS 按规范化链接及标题或摘录指纹与上次成功快照比较。待汇总条目及原文链接单独保留，不依赖可选的模型解读。')),
        decision('boundary', copy('Reuse the watch, not its authorization', '复用关注规则，不沿用授权'), copy('Keep a successful watch’s sources, keywords and digest rules. A new schedule, recipient or changed source list needs approval. Relevance feedback tunes priority without unsubscribing, and quiet hours still apply.', '可保留一次成功关注的来源、关键词和摘要规则。新的排期、收件渠道或来源列表需要确认。相关性反馈只改变优先级，不取消订阅，免打扰规则照常生效。')),
        decision('boundary', copy('Personal context stays personal', '个人上下文不进入群聊'), copy('Recent turns take priority. Relevant confirmed memories, linked tasks and older turns fill the remaining budget in chronological order. Members can withdraw memories, and groups do not inherit them.', '优先保留最近几轮，其余空间按相关性补入已确认的记忆、关联任务和早期消息，再按时间顺序交给模型。成员可撤回记忆，群聊不会继承这些内容。')),
        decision('verification', copy('A correction gets a new receipt', '更正与回执分别归入新运行'), copy('Reviewers record a reason and can resubmit with corrected inputs under the same workflow version. Both reports remain available. Any revised external write requires fresh approval, with its receipt attached to the new run.', '复核者记录原因，修正输入后仍用同一工作流版本重新运行，两份报告都保留。更改后的外部写入须重新审批，新回执归入新运行。')),
      ] }),
  ],
  originmark: [
    section('preview', copy('Generate, protect and verify in one Studio', '在一个工作台内完成生成、保护与验证'),
      { paragraphs: [
        copy('Protect and Verify can use the image already on the canvas. Activity links the file to the operation that produced it, even after the browser disconnects. Verify displays completed evidence while a detector is pending or lacks calibration.',
          '保护和验证可直接使用画布中的文件。即使浏览器断开连接，Activity 也能从文件追溯到产生它的操作。检测还在运行或缺少校准时，已获得的证据仍然可见。'),
      ] },
      { title: copy('The release flow', '图像发布流程'), steps: [
        step('generate', copy('Generate', '生成'), copy('Use one prompt and seed for a clean reference and a TIDE-marked image.', '用相同提示词和种子生成无水印参照和 TIDE 带水印图。'), copy('Matched image pair', '配对图像')),
        step('protect', copy('Protect', '保护'), copy('Embed, serialize and check before signing. Recheck the final bytes before release.', '嵌入水印、序列化并检查，再签名。发布前复核最终文件。'), copy('Protected file + release', '受保护文件与发布记录')),
        step('verify', copy('Verify', '验证'), copy('Read the watermark and any signed credential independently.', '独立检查水印与签名凭证。'), copy('Verification report', '核验报告')),
      ] }),
    section('architecture', copy('A persistent run behind every file', '每份文件都有可追溯的运行记录'),
      { paragraphs: [
        copy('FastAPI records the Run, immutable input, Job and outbox entry in PostgreSQL. RabbitMQ wakes the worker, which claims a lease before calling an adapter. Outputs go to object storage before a fenced database commit makes their records visible.',
          'FastAPI 将运行、输入快照、任务与待投递消息写入 PostgreSQL。RabbitMQ 唤起 Worker，Worker 持有效租约才调用适配器。结果先上传对象存储，再经核对租约的事务登记为可见产物。'),
      ], figure: 'architecture' },
      { paragraphs: [
        copy('TrustMark runs in a resident CPU subprocess that can be terminated on timeout. PixelSeal batches compatible GPU requests with Ray Serve and maps outputs back by request ID. TIDE keeps its pinned generation and inversion environment behind a versioned file interface.',
          'TrustMark 使用可在超时时终止的常驻 CPU 子进程。PixelSeal 通过 Ray Serve 在 GPU 上批处理兼容请求，按请求编号归还结果。TIDE 则在固定的研究环境里生成和反演，通过有版本的文件接口交接。'),
      ], figure: 'originmark-teapot-report' }),
    section('implementation', copy('Lease recovery and calibrated readback', '租约恢复与校准后的水印回读'),
      { paragraphs: [
        copy('On lease expiry, reconciliation advances the claim version. Cancel requests become cancelled, eligible work requeues, and exhausted work fails. A late GPU result from the old worker cannot publish under the stale claim.',
          '租约到期后，恢复程序推进领取版本。已请求取消的任务转为取消，可重试任务重新排队，耗尽次数的任务标记失败。旧 Worker 即使后来收到 GPU 结果，也无法用旧版本提交。'),
      ], figure: 'originmark-lease-recovery' },
      { paragraphs: [
        copy('A TIDE threshold is tied to the sampler, inversion settings and watermark configuration. Without a matching profile, the report keeps the raw distance and leaves detection inconclusive. The full profile used 5,000 unmarked images to set the cutoff and detected all 1,000 marked PNGs in a separate evaluation.',
          'TIDE 阈值绑定采样器、反演设置和水印配置。没有匹配的校准时，报告保留原始距离，结论为未定。完整配置用 5,000 张无水印图设定阈值，在独立评估中检出了全部 1,000 张带水印 PNG。'),
      ], figure: 'calibration' }),
    section('decisions', copy('What a release can actually prove', '发布记录究竟能证明什么'),
      { decisions: [
        decision('verification', copy('Check the downloadable bytes', '核验实际交付的字节'), copy('Check the candidate PNG’s watermark and quality, then sign it. Revalidate the signature, pixels and expected payload on the signed file. The lease-guarded transaction commits its content hash, artifact and publication event together.', '先检查候选 PNG 的水印与质量，再签名。正式文件重新验签、比对像素并回读预期载荷。持有效租约的事务一起提交内容哈希、产物和发布事件。')),
        decision('boundary', copy('Keep evidence channels independent', '不同证据分别报告'), copy('The unsigned teapot can carry a TIDE mark without a C2PA credential. A valid signature can come from an untrusted issuer. Payload engines can look up a release token, but a detector finding alone does not establish authorship or ownership.', '未签名的茶壶图可以检出 TIDE 水印。签名完整也不代表签发者受信。载荷型引擎能按令牌查发布记录，但仅凭检出水印不能断定作者或所有权。')),
        decision('tradeoff', copy('Retry items, not entire reports', '只重试失败的项目'), copy('Detector steps update the case under a parent lock, so completed findings survive retries. Batch items also keep their own attempts and hashes. JSON or CSV manifests let publishers keep successful outputs and retry only failures.', '检测步骤在持有父记录锁时更新案例，重试不丢失已有证据。批次中的图像也分别保存尝试记录和哈希。发布者可凭 JSON 或 CSV 清单保留成果，仅重试失败项。')),
        decision('verification', copy('Tie every report to its input snapshot', '报告绑定实际送检的文件'), copy('The library distinguishes input assets, derived artifacts and thumbnails. Verify keeps the submitted bytes, detector profile and findings together. A read-only link, PDF or JSON shares the report, while a resized file needs its own check.', '素材库区分输入、派生产物和缩略图。核验单独保存送检文件、检测配置及结果，可通过只读链接、PDF 或 JSON 交付。缩放后的文件须另行送检。')),
      ] },
      { figure: 'tide-link' }),
  ],
  'epub-toolkit': [
    section('preview', copy('One reading order for a set of books', '给一套分卷书排出连续的阅读顺序'),
      { paragraphs: [
        copy('Drag volumes into reading order and preview either grouped or continuous navigation. Pass a finished collection straight to Inspect or Split. Every view keeps its own session files, while a change to merge settings invalidates the previous download.',
          '拖动调整卷序，目录可按卷分组，也可连续排列。合成后可直接交给「检查」或「拆分」。各工具保留本次会话中的文件，修改合并设置才会使旧下载失效。'),
      ] },
      { title: copy('Two inputs, one reversible archive', '两卷原书，一册可拆回的合集'), steps: [
        step('collect', copy('Inspect', '读取'), copy('Read each volume’s package and reading order independently.', '分别读取各卷包文档和阅读顺序。'), copy('Two package maps', '两份包结构')),
        step('merge', copy('Merge', '合并'), copy('Namespace chapter paths, pool identical fonts and rewrite local links.', '分开同名章节路径，共用相同字体，重写本地链接。'), copy('EPUB + merge record', 'EPUB 与合并记录')),
        step('restore', copy('Split', '拆分'), copy('Copy shared assets back to each volume and restore its local references.', '把共用资源复制回各卷，恢复本地引用。'), copy('Two standalone EPUBs', '两册可独立阅读的 EPUB')),
      ] }),
    section('architecture', copy('One archive contract across browser and CLI', '浏览器与命令行共用的归档格式'),
      { paragraphs: [
        copy('The browser and Node share a TypeScript engine. An independent Python CLI reads and writes the same versioned merge record inside the book. The EPUB 3 output carries both its manifest and spine and enough information to split back into the source volumes.',
          '浏览器和 Node 共用 TypeScript 引擎，独立的 Python CLI 读写书中同一种带版本的合并记录。EPUB 3 合集既有资源清单和阅读顺序，也带着还原分卷所需的信息。'),
      ], figure: 'architecture' },
      { figure: 'merge-record' }),
    section('implementation', copy('Reversible paths without blocking the interface', '可逆的路径，不卡顿的界面'),
      { paragraphs: [
        copy('Two volumes can both use chapters/01.xhtml. Namespacing prevents collisions, and same-type assets with identical bytes share storage. The resolver handles EPUB 2 NCX, EPUB 3 navigation, XHTML, SVG and CSS references relative to their containing file. It decodes URI paths once for ZIP lookup, encodes them on output and preserves queries and fragments. External and data URLs pass through.',
          '两卷都可能有 chapters/01.xhtml。引擎按卷隔离路径，字节和媒体类型相同的资源只保留一份。EPUB 2 NCX、EPUB 3 目录以及 XHTML、SVG 和 CSS 的引用均相对所在文件解析。查找 ZIP 时只解码一次，写出时重新编码并保留查询参数和片段，外链与 data URL 原样保留。'),
      ], figure: 'epub-path-roundtrip' },
      { paragraphs: [
        copy('The Web Worker turns each source File into compact preview metadata. Reordering uses that record, and only export assembles the ZIP Blob. Each job retains its originating tool. Cancellation terminates the worker and invalidates the request, preventing a late message from restoring stale output.',
          'Web Worker 先把每个源文件解析成精简的预览记录。调卷序只更新记录，导出才组装 ZIP Blob。作业始终绑定发起它的工具；取消时终止 Worker、作废请求，迟到的消息不能恢复旧结果。'),
      ], figure: 'epub-worker-handoff' }),
    section('decisions', copy('What the engine restores and where it stops', '引擎能还原什么，遇到什么会停止'),
      { decisions: [
        decision('tradeoff', copy('Keep one ZIP engine', '保留一套 ZIP 引擎'), copy('Sources load one at a time and members inflate on demand, but output chunks still occupy memory. Compressed-entry passthrough was slower on the tested image workload and would have added a second synchronous path.', '源书逐卷加载，成员按需解压，但输出分块仍占内存。直接复用压缩成员的原型在所测图片负载下更慢，还需另维护一条同步路径。')),
        decision('boundary', copy('Require a record to recover volumes', '按合并记录还原卷界'), copy('Inspect works without a merge record. Split requires one because identical tables of contents can come from different source divisions. The original OPF path is a literal archive path and must not be URI-decoded again.', '没有合并记录的 EPUB 也能检查，但目录相同不代表原来的分卷方式相同，拆分必须依靠记录。保存的原 OPF 路径是归档中的字面路径，不应再做一次 URI 解码。')),
        decision('verification', copy('Fail before offering a broken download', '不交付有缺失的合订本'), copy('Missing local targets or malformed package XML stop export, even when no assets are pooled. Fixed-layout and media-overlay books are outside the supported reflowable format.', '即使没有共享资源，缺少本地引用目标或包文档 XML 损坏也会中止导出。固定版式与同步媒体叠加不在可重排格式的支持范围内。')),
        decision('verification', copy('Check the reconstructed books', '单独检查还原出的两卷'), copy('Split writes shared assets back to their original places and reconstructs navigation and relative links. The collection and restored volumes can each be checked with EPUBCheck.', '拆分把共享资源写回原位，恢复各卷的目录和相对链接。合集和还原出的分卷都可用 EPUBCheck 单独检查。')),
      ] },
      { figure: 'epub-docs' }),
  ],
};
