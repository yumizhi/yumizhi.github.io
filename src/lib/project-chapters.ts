export type Bilingual = { en: string; zh: string };

export type ArticleFigure =
  | 'epub-worker-handoff'
  | 'epub-path-roundtrip'
  | 'originmark-teapot-report'
  | 'originmark-lease-recovery'
  | 'agent-run-link'
  | 'agent-runtime-trace'
  | 'agent-reading-note';

export type CaseCheck = { title: Bilingual; body: Bilingual };
export type ProjectStep = { id: string; label: Bilingual; body: Bilingual; output: Bilingual };
export type CaseFigure =
  | ArticleFigure
  | 'architecture'
  | 'originmark-pipeline'
  | 'epub-pipeline'
  | 'agent-pipeline'
  | 'originmark-matrix'
  | 'epub-calculator'
  | 'agent-firewall'
  | 'merge-record'
  | 'epub-docs'
  | 'tide-link';

const copy = (en: string, zh: string): Bilingual => ({ en, zh });
const tags = {
  tradeoff: copy('Trade-off', '架构取舍'),
  boundary: copy('Boundary', '系统边界'),
  verification: copy('Verification', '一致性与校验'),
};
export type Decision = CaseCheck & { tag: keyof typeof tags };
export const decisionTags = tags;

export type CaseBlock = {
  title?: Bilingual;
  paragraphs?: Bilingual[];
  figure?: CaseFigure;
  steps?: ProjectStep[];
  decisions?: Decision[];
};

export type CaseSection = {
  id: string;
  label: Bilingual;
  title: Bilingual;
  blocks: CaseBlock[];
};

const decision = (tag: Decision['tag'], title: Bilingual, body: Bilingual): Decision => ({ tag, title, body });
const step = (id: string, label: Bilingual, body: Bilingual, output: Bilingual): ProjectStep => ({ id, label, body, output });

const sectionLabels = {
  preview: copy('Motivation & Workflow', '背景与业务链路'),
  architecture: copy('Layered Architecture', '分层系统架构'),
  implementation: copy('Deep-Dive Engineering', '核心机制与深度剖析'),
  decisions: copy('Verification & Trade-offs', '校准验证与工程取舍'),
};

function section(id: keyof typeof sectionLabels, title: Bilingual, ...blocks: CaseBlock[]): CaseSection {
  return { id, label: sectionLabels[id], title, blocks };
}

export const projectHeaders: Record<string, { overview: Bilingual; specs: Bilingual[] }> = {
  originmark: {
    overview: copy(
      'An end-to-end image provenance platform uniting TIDE diffusion watermarking, classical frequency marks, and C2PA cryptographic credentials across a Python/TypeScript control plane, a bounded-memory Rust media core, and isolated GPU neural runtimes.',
      '端到端图像溯源与内容凭证平台：融合 TIDE 扩散生成水印、传统频域水印与 C2PA 数字签名，贯通 Python/TypeScript 控制面、有界内存 Rust 媒体核心与异构 GPU 神经计算运行时。',
    ),
    specs: [
      copy('Image Provenance Platform', '图像溯源平台'),
      copy('Rust · Python / TS · PyTorch · C2PA · PostgreSQL', 'Rust · Python / TS · PyTorch · C2PA · PostgreSQL'),
      copy('Research & Systems', '研究与工程系统'),
    ],
  },
  'epub-toolkit': {
    overview: copy(
      'A reversible EPUB 2/3 omnibus compiler running identically across browser Web Workers, Node.js, and an independent Python CLI—isolating colliding volume paths, pooling identical fonts and illustrations, and rewriting relative links without losing volume boundaries.',
      '跨浏览器 Web Worker、Node.js 与 Python CLI 的可逆 EPUB 2/3 归档编译引擎：隔离多卷同名路径冲突、按内容哈希池化共享字体与插图、单遍重写跨层级相对引用，并支持无损拆回原卷。',
    ),
    specs: [
      copy('Reversible EPUB 2/3 Engine', '可逆 EPUB 2/3 引擎'),
      copy('TypeScript · Web Worker · Python CLI', 'TypeScript · Web Worker · Python CLI'),
      copy('Open Source', '开源软件'),
    ],
  },
  'personal-agent': {
    overview: copy(
      'A self-hosted personal agent workspace and authoring Studio across Web, QQ, and WeChat backed by durable SQLite step checkpoints—decoupling stateless LLM turns from versioned workflow execution, capability-scoped tools, and human write approvals.',
      '跨网页、QQ 与微信的自托管个人智能体工作台与 Studio：以 SQLite 持久化步骤检查点为核心，将无状态模型回合与锁定版本的工作流执行、工具权限边界和外部写入审批彻底解耦。',
    ),
    specs: [
      copy('Durable Agent Workspace', '持久化智能体工作台'),
      copy('TypeScript · SQLite · Pi Runtime · Web / QQ / WeChat', 'TypeScript · SQLite · Pi 运行时 · 多端投递'),
      copy('Self-Hosted', '自托管系统'),
    ],
  },
};

export const projectArticles: Record<string, CaseSection[]> = {
  originmark: [
    section(
      'preview',
      copy("Image provenance from creation to verification", "从图像生成、保护到来源核验"),
      { paragraphs: [
        copy("OriginMark is a workspace for generating watermarked images, protecting existing media and inspecting a file received from someone else. Generation starts with a prompt. Protection starts with an existing image and a policy for embedding or signing. Verification starts with the file a recipient actually received.", "OriginMark 围绕三种任务组织工作台：根据提示词生成带水印图像，为已有图像嵌入水印或签发凭据，以及核验从外部收到的文件。三条路径的输入不同，共享媒体处理、任务执行与证据记录。"),
        copy("The control plane records jobs and policies. A Rust media core handles image bytes, while separate model workers handle neural inference. Their outputs meet at the release boundary: the system reads the final file back and records watermark presence, payload recovery, credential integrity and signer trust as distinct observations.", "控制面记录任务与策略，Rust 媒体核心处理图像字节，独立模型进程负责神经网络推理。这些结果在文件交付时汇合：系统回读最终文件，分别记录水印是否存在、载荷能否恢复、凭据是否完整以及签名者是否受信。"),
      ] },
      {
        title: copy('Three operational lifecycles on one canvas', '同一工作台打通的三条核心业务闭环'),
        steps: [
          step(
            'generate',
            copy('In-Generation Mark', '生成期原生写入'),
            copy('Synthesize matched clean and TIDE-watermarked images under identical prompts and seeds to inspect visual fidelity alongside spectral distance.', '使用相同提示词与随机种子并行生成无水印参照图与 TIDE 带水印样本，直观比对构图保真度与频谱可分性。'),
            copy('Matched clean & marked pair', '同源无水印对照与带水印成图'),
          ),
          step(
            'protect',
            copy('Protect, Sign & Re-verify', '保护、签名与签后字节复核'),
            copy('Normalize pixels in Rust, embed watermark, inject C2PA manifest, and re-decode the exact downloadable file bytes before release.', '在 Rust 核心内完成归一化与水印嵌入，注入 C2PA 清单后对最终交付字节重新解码验签与回读。'),
            copy('Signed artifact + release receipt', '签发文件与闭环复核回执'),
          ),
          step(
            'verify',
            copy('Orthogonal Forensic Audit', '多通道正交取证核验'),
            copy('Evaluate zero-bit spectral match, multi-bit payload token, C2PA signature integrity, and certificate trust as four separate verdicts.', '独立评估零比特频谱匹配、多比特载荷检索、签名完整性与签发者信任链，四项结论互不掩盖。'),
            copy('Typed audit report', '结构化可复现核验报告'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy("The control plane and model workers", "控制面与模型执行层"),
      {
        paragraphs: [
          copy("Consider the time between an upload and its verification report. The API can accept a file long before a model is ready to read it. Making both activities one request would tie a client connection to a potentially long calculation. OriginMark records the work first and gives the caller a run identifier. Reconnecting the client resumes the event stream from the saved sequence.", "从文件上传到收到核验报告，中间可能有一段等待。API 能立即接收请求，模型却可能还在处理前一项任务。若两者绑在同一次请求上，客户端就必须保持连接。OriginMark 先登记工作并返回运行编号。客户端重连时，可以从已保存的事件序号继续读取。"),
          copy("PostgreSQL holds the execution record. The dispatcher carries job identifiers to the queue. Workers retrieve media bytes from object storage and return candidate outputs. This division matters during a retry because a second message can refer to an existing job. The worker checks the job record before spending compute on a new attempt.", "PostgreSQL 保存执行记录，派发进程把任务编号交给队列。工作进程从对象存储取回媒体并写出候选结果。这种分工在重试时尤其重要：第二条消息可能仍指向同一个任务。工作进程先检查任务记录，再决定是否启动下一次计算。"),
          copy("A model runner can survive an invalid input while keeping its weights loaded. A timeout or lost lease has a different recovery path. The locked TIDE runner closes the child before reusing the worker. A later request can start a fresh child, while the failed attempt remains visible in the run history.", "输入无效时，模型运行器可以保留已加载的权重，只让该任务失败。超时或丢失租约则走另一条路径：TIDE 运行器关闭子进程，再复用工作进程。下一项请求可启动新的子进程，失败的尝试仍留在运行记录里。"),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy("From input bytes to a release", "从输入字节到发布记录"),
      {
        title: copy("Reading and normalizing input images", "读取与规范化图像"),
        paragraphs: [
          copy(
            "The compressed file size does not bound the memory needed to decode it. The media core reads dimensions first and checks the expected frame size against its limits before allocating pixel buffers. This check belongs before conversion, watermarking and scoring, since all three need a decoded image.",
            "压缩文件的大小不能限定解码所需内存。媒体核心先读取尺寸，核对预期帧大小与预算，再分配像素缓冲区。色彩转换、水印和评分都要用到解码图像，因此检查必须在它们之前。",
          ),
          copy(
            "Normalization gives the later stages a common pixel representation. Keeping these operations in the media core lets several stages read the same decoded image and keeps format handling separate from model inference.",
            "规范化让后续步骤使用一致的像素表示。媒体操作集中在同一层后，多个步骤可以读取同一份解码图像，模型进程也无需分别实现各文件格式的处理。",
          ),
        ],
        figure: 'originmark-pipeline',
      },
      {
        title: copy("Dispatch and lease ownership", "派发任务与租约归属"),
        paragraphs: [
          copy(
            "A job row and a queue message must describe the same unit of work. If they are written independently, a crash between the writes can leave an accepted job without a message. The control plane writes the job and its outbox entry in one PostgreSQL transaction. A dispatcher publishes the committed entry to RabbitMQ.",
            "任务记录与队列消息指向同一份工作。若分别写入，两步之间的中断会留下已接收却未派发的任务。控制面在一个 PostgreSQL 事务中写入任务和 Outbox 条目，再由派发进程把已提交的条目送入 RabbitMQ。",
          ),
          copy(
            "Delivery can repeat when an acknowledgement is lost. The queue message carries the job ID, while the ledger records which worker owns the current attempt. Publication checks that ownership again when committing the result.",
            "确认消息丢失时可能出现重复投递。队列只携带任务编号，账本记录当前尝试归谁所有。发布结果时再核对一次所有权，重复消息就不会自动获得写入结果的资格。",
          ),
        ],
        figure: 'originmark-lease-recovery',
      },
      {
        title: copy("Verifying the signed file", "核验签名后的文件"),
        paragraphs: [
          copy(
            "The encoder and signer operate after watermark insertion. A check on the decoded input says nothing about changes made by those later operations. OriginMark therefore treats the completed file as a new verification input before releasing it.",
            "编码和签名都发生在水印嵌入之后。只检查内存中的图像，无法看见后续环节可能带来的变化。因此，OriginMark 在交付前把已经编码、签名的文件作为新输入重新核验。",
          ),
          copy(
            "The receipt links the report to the released bytes. A recovered payload can identify a record, while an intact signature can authenticate the signed claims. Signer trust depends on a separate trust policy. Each observation remains visible even when another channel returns no evidence.",
            "回执将报告绑定到交付字节。恢复出的载荷可以指向一条记录，完好的签名可以认证已签署的声明，而是否信任签名者取决于核验方的信任策略。即使某一路没有证据，其他观测仍分别保留。",
          ),
        ],
        figure: 'originmark-teapot-report',
      },
      {
        figure: 'originmark-matrix',
      },
      {
        title: copy("Calibration under a change of codec", "编码格式变化后的阈值校准"),
        paragraphs: [
          copy(
            "A raw detector distance takes its meaning from a reference population of unmarked samples. Changing the model, preprocessing or codec can move that distribution. Reusing a threshold from a different profile can therefore change how often clean images are flagged.",
            "检测距离的含义来自无水印样本的参照分布。模型、预处理或编码格式的变化都可能移动这个分布。直接套用另一套配置的阈值，便可能改变无水印图像被误报的频率。",
          ),
          copy(
            "Recording the calibration profile alongside the report ties the decision to a specific reference. The distance remains available for inspection if a later deployment adopts a different profile.",
            "把校准配置与报告一起保存，可以追溯做出判定时采用的参照。后续部署若更换配置，原始距离仍可供复查。",
          ),
        ],
      },
      {
        title: copy("Lease ownership at commit time", "提交结果时核对租约"),
        paragraphs: [
          copy("A paused worker can resume after another worker has claimed its job. Expiring the first lease makes the job available again, but it cannot retract work already in flight. Checking the claim version when the result is written lets the database reject a stale completion.", "进程可能在暂停期间失去租约，恢复时另一进程已接管任务。租约过期允许重新分配任务，却无法撤回已经在途的计算。因此在结果写入的同一事务里核对认领版本，才能拒绝旧进程迟到的提交。"),
        ],
      },
    ),
    section(
      'decisions',
      copy("Reading a verification report", "解读核验报告"),
      {
        paragraphs: [
          copy(
            'Across generation, post-hoc protection, and forensic verification, OriginMark enforces a clear separation between mathematical invariants that can be proven from file bytes and external legal claims that lie outside any algorithm’s scope. A verified TIDE spectral match under a version-pinned calibration profile establishes that the pixel trajectory passed through a specific generator configuration at step τ; a valid C2PA manifest establishes that the container bytes have not been modified since the holder of a specific X.509 private key signed them. Keeping these four channels orthogonal—and auditing the exact downloadable file bytes after container packaging—prevents both false security and false rejection.',
            '在生成期原生写入、事后混合保护与多维取证核验三条链路中，OriginMark 始终严守一条认识论边界：严格区分“可由文件字节在数学上证明的客观技术不变量”与“超出任何算法证明能力的外部法律推断”。在锁定版本的校准档案下检出 TIDE 频谱信号，证明的是该图像的潜空间生成轨迹在第 τ 步确曾受特定生成配置约束；C2PA 密码学验签通过，证明的是容器字节自特定 X.509 私钥持有者签发以来未遭篡改。将四路证据正交呈现，并强制在最终落盘字节上执行签后闭环回读，既杜绝了“带病签发”的虚假安全感，也避免了社交平台剥离元数据后的误杀。',
          ),
        ],
      },
      {
        decisions: [
          decision(
            'verification',
            copy('Audit the downloadable bytes, never just tensors', '核验最终交付字节，而非中间内存张量'),
            copy(
              'Every release artifact passes pre-signing quality checks and post-signing C2PA + watermark readback on the exact bytes uploaded to object storage.',
              '每份发布产物均须通过签名前质量检查与签名后最终字节的验签、像素哈希比对及水印回读双重闭环。',
            ),
          ),
          decision(
            'boundary',
            copy('Separate provenance evidence from ownership claims', '区分客观溯源证据与版权归属推断'),
            copy(
              'Spectral detection proves generator origin under a calibrated profile, and C2PA proves signer integrity—neither is overstated as standalone proof of legal authorship.',
              '频谱检出仅证明图像源自特定生成配置，C2PA 仅证明签发链路未被篡改；报告严守技术事实边界，不做越权的法律归属断言。',
            ),
          ),
          decision(
            'tradeoff',
            copy('Incremental item locking for partial retries', '行锁增量落库支持按项局部重试'),
            copy(
              'Multi-detector audits commit completed channel findings under a parent lock so transient GPU timeouts can retry a single detector without discarding finished checks.',
              '多检测器核验在父记录锁下增量保存已完成通道的结果，单个模型超时重试不会抹去其余通道证据，批处理亦支持仅重跑失败项。',
            ),
          ),
          decision(
            'verification',
            copy('Immutable input-bound audit snapshots', '核验报告与送检快照字节强绑定'),
            copy(
              'Read-only report links, PDFs, and JSON manifests pin the exact submitted SHA-256 and calibration version; resized derivatives require a separate audit.',
              '导出的只读链接、PDF 与 JSON 均锁定送检字节 SHA-256 与校准版本；任何缩放重压后的衍生图都必须作为新样本独立送检。',
            ),
          ),
        ],
      },
      { figure: 'tide-link' },
    ),
  ],

  'epub-toolkit': [
    section(
      'preview',
      copy("A reversible EPUB collection", "可拆回分卷的 EPUB 合订本"),
      { paragraphs: [
        copy("EPUB Toolkit combines multiple EPUB volumes into a navigable collection and splits collections produced by the toolkit back into their constituent books. A reader sees one publication with a single reading order. Underneath it, each source volume still owns its metadata, documents and resource references.", "EPUB Toolkit 可以将多卷 EPUB 合并成一本有完整目录和阅读顺序的合订本，也能把由工具生成的合订本拆回分卷。读者面对的是一本书，引擎仍需区分各卷的元数据、正文、字体、图片及其引用关系。"),
        copy("The engine reads each package and its spine, builds a map of archive paths, rewrites document references and writes the combined package. A merge record preserves the information needed for splitting. The browser worker and command-line tools expose these operations in different environments.", "引擎先解析各卷的包文档与书脊，再建立归档路径映射、改写正文引用并输出合订包。书内的合并记录保留拆分所需的信息。浏览器工作线程和命令行工具让这套流程可以用于交互整理和批处理。"),
      ] },
      {
        title: copy('Three-stage reversible archive pipeline', '三阶段可逆归档编译链路'),
        steps: [
          step(
            'collect',
            copy('Two-Phase Lazy Index', '两阶段轻量索引'),
            copy('Parse only ZIP central directories, container.xml, OPF manifests, and navigation trees inside a Worker—leaving heavy media compressed.', '入队仅在 Worker 中读取中央目录、OPF 清单与导航树，不提前解压大体积插图与字体。'),
            copy('Kilobyte package ASTs', '数 KB 级各卷包结构摘要'),
          ),
          step(
            'merge',
            copy('Namespace, Pool & Rewrite', '隔离、池化与引用重写'),
            copy('Isolate XHTML/CSS paths per volume, deduplicate identical fonts/images, rewrite relative links, and emit META-INF/epub-merge-tool.json.', '按卷隔离章节样式路径、按哈希池化共享资源、单遍重写相对 URI 并写入内嵌合并清单。'),
            copy('EPUB 3 + merge-record.json', 'EPUB 3 合订本与合并记录'),
          ),
          step(
            'restore',
            copy('Lossless Volume Split', '跨端按记录无损拆书'),
            copy('Rehydrate pooled assets back to each volume’s literal archive paths and rebuild standalone OPF and TOC documents.', '将共享资源还原回各卷原始字面路径，精确重建各卷独立 OPF 清单与导航目录。'),
            copy('EPUBCheck-clean volumes', 'EPUBCheck-clean volumes'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy("The archive engine across runtimes", "不同运行环境中的归档引擎"),
      {
        paragraphs: [
          copy(
            'A foundational requirement of EPUB Toolkit is decade-scale longevity: an omnibus assembled today inside a tablet browser must remain losslessly splittable ten years from now on a headless Linux server, without depending on browser IndexedDB caches, cloud accounts, or external sidecar files. Achieving that guarantee requires cleanly decoupling interactive workspace orchestration from a pure, specification-driven archive engine.',
            'EPUB Toolkit 在立项之初就确立了一项核心架构准则——“跨十年尺度的自包含可恢复性”：今天用户在平板浏览器里脱机合成的一册多卷合订本，哪怕十年后拷到一台没有任何图形界面的命令行服务器上，在不依赖任何浏览器本地存储、云端数据库或外部附属说明文件的前提下，依然必须能够一字不差地拆回各册独立原卷。这一目标要求我们将前端交互工作台与底层归档编译内核彻底解耦。',
          ),
          copy(
            'Architecturally, the browser PWA and the Node.js CLI execute the exact same zero-DOM TypeScript compiler core, while the standalone Python CLI implements the identical archive layout and manifest specification from scratch using Python’s standard zipfile and XML libraries. Maintaining two independent implementations against one formal contract immediately surfaces subtle specification ambiguities—such as Unicode NFC/NFD filename normalization on macOS, ZIP mimetype uncompressed first-entry ordering rules, and EPUB 2 NCX versus EPUB 3 XHTML navigation spine fallbacks.',
            '在系统分层上，离线浏览器工作台与 Node.js CLI 直接共享同一套零 DOM 依赖的纯 TypeScript 编译核心；与此同时，项目还用 Python 标准归档与 XML 解析库完全独立地实现了第二套遵循同一规范的 CLI 引擎。以“双语言独立实现 + 交叉往返测试”共同锚定同一份归档协议，帮助我们在开发早期就揪出了大量极易被单一代码库掩盖的边缘陷阱——包括 macOS 文件系统下的 Unicode NFC/NFD 路径归一化差异、EPUB 规范强制要求的归档首条目未压缩 mimetype 字节序，以及老旧 EPUB 2 NCX 导航表向现代 EPUB 3 XHTML 导航文档升级时的层级回退语义。',
          ),
          copy("A table of contents can omit a colophon, a cover wrapper or an unlinked spine entry. It also cannot tell us that two source volumes used different filenames for a pooled font. The record in META-INF/epub-merge-tool.json stores volume ownership, paths and reading order. Split reconstructs a standalone publication from that record. The original ZIP byte sequence, package signatures and unknown metadata extensions are outside the reconstruction contract.", "目录可能漏掉版权页、封面包装或未链接的阅读顺序条目。它也无法告诉我们，两卷原本给同一共享字体起了什么文件名。META-INF/epub-merge-tool.json 记录卷归属、路径与阅读顺序。拆分据此重建可独立阅读的出版物。恢复契约涵盖受支持的书籍结构，原 ZIP 字节序列、包签名和未知元数据扩展都在范围之外。"),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy("Inside the archive engine", "归档引擎内部"),
      {
        title: copy("Archive paths and document references", "归档路径与文档引用"),
        paragraphs: [
          copy(
            "A ZIP member name is a literal archive path. An XHTML or CSS reference is a URI relative to the document that contains it. The engine resolves the reference in the source volume before it looks up the corresponding destination path.",
            "ZIP 成员名是归档中的字面路径，XHTML 或 CSS 中的引用则是相对当前文档的 URI。引擎先在来源卷中解析引用，再通过路径映射查出它在合订包中的位置。",
          ),
          copy(
            "Moving a stylesheet changes the base for every relative URL inside it. The rewritten URL must be relative to the new stylesheet and preserve the fragment where one exists. Repeated percent decoding can change the identity of a file whose name contains a literal percent sign.",
            "样式表一旦移动，内部每条相对 URL 的基准也随之改变。改写后的 URL 必须相对新样式表，并保留原有片段标识符。文件名中的百分号可能是字面字符，多解码一次就可能指向另一个成员。",
          ),
        ],
        figure: 'epub-pipeline',
      },
      {
        title: copy("Lazy decompression and worker cancellation", "按需解压与任务取消"),
        paragraphs: [
          copy(
            "Reading the package document and navigation is enough to build an initial inventory. Fonts and illustrations can remain compressed until the merge needs them. This matters when the archive is larger than the set of files required for inspection.",
            "初步清点一本书，只需读取包文档和导航。字体与插图可以保留压缩状态，等合并真正需要时再展开。面对资源较大的书，这让检查阶段无需承担整本书的解压成本。",
          ),
          copy(
            "The browser runs the archive engine in a worker. Each request has an identity. When a user cancels or starts another operation, a late progress message from the previous worker must not update the new operation’s output.",
            "浏览器在 Worker 中运行归档引擎，每次请求都带有标识。用户取消任务或重新开始后，旧 Worker 迟到的进度消息不能覆盖新操作的界面或输出。",
          ),
        ],
        figure: 'epub-worker-handoff',
      },
      {
        figure: 'epub-calculator',
      },
      {
        title: copy("Restoring stylesheet references", "还原样式表引用"),
        paragraphs: [
          copy(
            "Resource pooling changes physical storage without changing which volumes refer to a resource. During a split, the engine uses the record of original paths to restore each volume’s local reference graph, including assets reached indirectly through a stylesheet.",
            "资源池改变的是实际存储位置，各卷对资源的引用仍需保存。拆分时，引擎根据原路径记录还原每一卷的局部引用关系，包括通过样式表间接引用的资源。",
          ),
          copy(
            "The downloadable example uses overlapping chapter names. Following a reference from its source document into the collection and back into a restored volume shows exactly which path changes at each boundary.",
            "可下载样例包含同名章节。沿着一条引用，从来源文档走到合订包，再回到还原卷，就可以逐步核对每个边界上发生的路径变化。",
          ),
        ],
        figure: 'epub-path-roundtrip',
      },
      {
        figure: 'merge-record',
      },
      {
        title: copy("Resource identity and volume ownership", "资源身份与分卷归属"),
        paragraphs: [
          copy("Two byte-identical resources can share storage in the collection while belonging to different volumes. The merge record preserves both source paths. A chapter title cannot reconstruct that relationship, or indicate which volume owned a font never listed in the table of contents.", "两个字节完全相同的资源可以在合订本内共用一份存储，却分别属于不同分卷。合并记录保存两个来源路径。只看章节标题，无法还原这种归属，也无法判断一款从未列入可视目录的字体属于哪卷。"),
        ],
      },
    ),
    section(
      'decisions',
      copy('Format Invariants and Engineering Trade-offs', '格式支持边界与工程取舍'),
      {
        decisions: [
          decision(
            'tradeoff',
            copy('One deterministic ZIP path over raw deflate passthrough', '坚持单一确定性归档路径而非压缩流直通'),
            copy(
              'Sources load sequentially and inflate members on demand. A prototype reusing raw compressed deflate chunks was slower on image-heavy books and required maintaining a second synchronous codepath.',
              '源分卷逐册加载并按需解压；实测表明直接拷贝原始压缩块的原型在多插图电子书上反而更慢，且迫使引擎维护两套不一致的写出逻辑。',
            ),
          ),
          decision(
            'boundary',
            copy('Inspect any EPUB, split only recorded omnibuses', '任意合规书可检查，无损拆分严格依赖合并记录'),
            copy(
              'Inspect parses any valid EPUB 2/3, whereas Split requires an embedded merge record rather than guessing volume cuts heuristics from chapter titles.',
              '结构检查器兼容任意标准 EPUB 2/3；而拆分功能拒绝靠章节标题启发式猜测卷界，严格依据内嵌合并记录以保证 100% 结构准确。',
            ),
          ),
          decision(
            'verification',
            copy('Fail fast before streaming broken downloads', '导出前结构完整性快检，绝不交付残损合订本'),
            copy(
              'Missing local targets, malformed package XML, or unsupported fixed-layout / media-overlay features stop export immediately with clear diagnostics.',
              '局部引用目标缺失、OPF/XML 语法损坏或遇到不支持的固定版式与同步音轨时，引擎在生成下载前立即中止并给出定位诊断。',
            ),
          ),
          decision(
            'verification',
            copy('Cross-engine EPUBCheck round-trip verification', '跨 TypeScript 与 Python 双向 EPUBCheck 校验'),
            copy(
              'Automated suites merge multi-volume fixtures in TypeScript, split in Python (and vice versa), and verify every output archive against EPUBCheck.',
              '自动化往返测试覆盖 TypeScript 合并后由 Python 拆分（及反向交叉），所有合订本与拆回原卷均独立通过 EPUBCheck 严格校验。',
            ),
          ),
        ],
      },
      { figure: 'epub-docs' },
    ),
  ],

  'personal-agent': [
    section(
      'preview',
      copy("A personal workspace for recurring work", "个人工作台中的持续任务"),
      { paragraphs: [
        copy("Personal Agent connects a self-hosted inbox, a workflow authoring Studio and chat channels. A member can request a task in a conversation or subscribe to recurring work. The system binds each run to a workflow release, executes its steps and delivers the resulting artifact to the intended member.", "Personal Agent 把自托管收件箱、工作流编排 Studio 和聊天渠道连接起来。成员可以在会话中委托任务，也可以订阅周期性工作。系统把每次运行绑定到一个已发布版本，逐步执行，再把产物投递给对应成员。"),
        copy("The architecture separates member identity and channel bindings, workflow definitions, execution state and delivery. A reading note illustrates the boundary: the note can be complete even while a chat delivery is retrying. Persisting both states lets an operator recover the failed part without repeating the reading step.", "架构依次处理成员身份与渠道绑定、工作流定义、运行状态和消息投递。以阅读笔记为例，内容可能已经完成，聊天投递却仍在重试。分开保存这两种状态，恢复时便只需重试未完成的部分。"),
      ] },
      {
        title: copy('End-to-end lifecycle of a recurring watch', '一次周期性关注任务的完整执行闭环'),
        steps: [
          step(
            'bind',
            copy('Pin Snapshot & Schedule', '锁定快照与排期绑定'),
            copy('Bind a recurring watch to an immutable published app snapshot, explicit member identity, and quiet-hour delivery policy.', '将周期性关注任务绑定至不可变的已发布应用快照、明确成员身份与免打扰投递策略。'),
            copy('Pinned watch configuration', '版本锁定的排期配置'),
          ),
          step(
            'checkpoint',
            copy('Fenced Step & Write Gate', '租约检查点与写入挂起'),
            copy('Persist each step checkpoint in SQLite with lease fencing; suspend external writes cleanly to disk until approved.', '带租约保护将每步节点产物写入 SQLite 检查点，遇到外部写入立即落盘挂起并释放工作线程。'),
            copy('Crash-resumable run state', '崩溃可续跑的执行轨迹'),
          ),
          step(
            'deliver',
            copy('Cited Delivery & Fresh Auth', '引证投递与权限复核'),
            copy('Re-verify channel access at delivery time and dispatch reading notes with traceable upstream source links and run receipts.', '投递前二次核验成员与渠道权限，发送附带原文出处链接与运行回溯入口的阅读笔记。'),
            copy('Source-cited inbox & chat note', '带出处收件箱与聊天回执'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy("Workflow state and delivery", "工作流状态与投递"),
      {
        paragraphs: [
          copy("The application must remember which release produced a note even if the model session has already ended. SQLite holds the run and step history. A model call consumes the context assembled for one step and returns an output that can be attached to the run.", "模型会话结束后，系统仍需能查到一份笔记由哪个发布版本生成。SQLite 保存运行和步骤历史。模型调用只消费当前步骤组装的上下文，返回的结果再关联到这次运行。"),
          copy(
            'Across the top layer, Web Inbox, QQ, WeChat, and the visual Studio all resolve against a unified Member Identity & Channel Binding layer. Publishing an agent or workflow in Studio serializes an immutable version snapshot—freezing system instructions, step graph edges, model parameters, and allowed read/write tool capabilities. Live schedules and manual triggers reference that immutable version ID rather than mutable Studio drafts, guaranteeing that in-flight runs and nightly watches remain completely insulated from concurrent authoring edits.',
            '在顶层接入与编排面上，网页收件箱、QQ、微信与 Studio 编辑器统一收敛至同一套成员身份与渠道绑定模型。作者在 Studio 中完成智能体或工作流调试并点击发布时，系统会将提示词模板、步骤有向图、模型参数及允许调用的读写工具白名单完整序列化为一份不可变版本快照（Immutable Snapshot）。线上排期与手动运行均严格指针绑定该快照版本号，从而保证夜间自动执行的关注任务绝不会受到白天 Studio 草稿修改的任何干扰。',
          ),
          copy(
            'Below the ingress layer, execution splits cleanly between the Durable Workflow Core (handling idempotent schedule-to-run attachment, monotonic step lease tokens, zero-hold write suspension, and audited sibling re-runs) and the Scoped Agent Runtime (handling deterministic upstream feed diffing, stateless model turns, capability enforcement, and channel-aware context budgeting). Every completed step, citation, and delivery receipt lands in SQLite WAL tables with single-millisecond local transaction latency.',
            '在接入层之下，系统职责清晰切分为左右两翼：左侧“持久化编排核心”负责排期实例与子运行的幂等绑定、步骤级单调租约锁、零线程占用的外部写入挂起以及保留历史对照的纠错重跑；右侧“受限智能体运行时”则负责上游信源的确定性增量去重、无状态模型回合执行、工具能力边界拦截以及分渠道上下文预算装配。所有中间检查点、原文引证与投递回执均落地于开启 WAL 模式的本地 SQLite 存储中，兼顾单机零外部依赖部署与毫秒级 ACID 事务保障。',
          ),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy("Following a run across retries", "追踪一次运行如何经历重试"),
      {
        title: copy("Checkpoints and human approval", "步骤检查点与人工审批"),
        paragraphs: [
          copy(
            "A workflow step can finish reading, require approval for an external write, or become eligible for retry. Recording these as persistent states lets the worker release its slot while a decision is pending. The operator can still inspect the proposed action.",
            "工作流步骤可以完成读取、等待外部写入审批，或进入可重试状态。将这些状态持久化后，等待决定时工作线程可以释放执行槽位，操作者仍能复查待执行动作。",
          ),
          copy(
            "A checkpoint binds a result to the step and its current attempt. On resume the coordinator can distinguish a pending action from a completed step. It checks the current lease before accepting results from a worker that may have outlived its claim.",
            "检查点把结果绑定到步骤和当前执行尝试。恢复时，编排层能够区分尚待审批的动作与已经完成的步骤。接收工作进程的结果前还需核对租约，因为该进程的认领权可能已经过期。",
          ),
        ],
        figure: 'agent-pipeline',
      },
      {
        title: copy("Attaching a scheduled run after restart", "重启后关联排期与运行"),
        paragraphs: [
          copy(
            "A recurring schedule describes when work is due. Each due occurrence has its own identity, distinct from the child run doing the work. This matters if the scheduler restarts after creating a run but before receiving its completion.",
            "周期排期描述工作何时到期。每个到期实例有独立标识，与实际处理工作的子运行分开。这一拆分在调度器已创建运行、尚未收到完成通知就重启时尤其重要。",
          ),
          copy(
            "Persisting the link lets recovery reattach to the existing run. If it has completed, delivery can continue from its artifact. If it is still active, the occurrence continues waiting on the same execution.",
            "把父子关系存入数据库后，恢复过程可以重新关联已有运行。运行已经完成时，后续投递可以从已有产物继续；如仍在执行，对应的到期实例就继续等待同一项工作。",
          ),
        ],
        figure: 'agent-run-link',
      },
      {
        title: copy("Collecting sources and assembling context", "信源采集与上下文组装"),
        paragraphs: [
          copy(
            "A recurring watch should carry forward the identity of material it has already read. The collection step identifies new source items before assembling context. Source references travel with each selected item so a reader can trace a sentence in the delivered note back to its input.",
            "周期性关注任务需要记住已读资料的身份。采集层先识别新增来源，再组装上下文。入选条目携带来源引用，读者可以从笔记中的具体表述回查依据。",
          ),
          copy(
            "Context size and access are independent constraints. The channel and member determine which stores are eligible. The assembler then selects material from that set within the available token budget. This ordering keeps private material outside a group task even when the prompt has spare space.",
            "上下文容量与访问权限是两个独立约束。先由渠道和成员身份决定哪些存储可读，再在允许的资料中按词元预算取舍。即使群聊任务还有剩余上下文空间，也不会因此获得私有资料。",
          ),
        ],
        figure: 'agent-reading-note',
      },
      {
        figure: 'agent-firewall',
      },
      {
        title: copy("Local transactions and context boundaries", "本地事务与上下文边界"),
        paragraphs: [
          copy("For a self-hosted instance, SQLite can keep the step checkpoint and its lease in one transaction. Channel privacy needs a separate decision earlier in the request: the context builder determines which stores it may read before it assembles the model input. A group conversation therefore need not receive material retrieved from private memory.", "在自托管实例中，SQLite 可以在一个事务里核对租约并更新步骤检查点。渠道隐私则要更早处理：上下文构建器先按渠道决定可以读取哪些存储，再组装模型输入。这样，群聊回合无需取出成员的私有记忆。"),
        ],
      },
    ),
    section(
      'decisions',
      copy('Safety Boundaries and Engineering Trade-offs', '安全边界与关键工程取舍'),
      {
        decisions: [
          decision(
            'tradeoff',
            copy('Deterministic feed diffs survive missing LLM synthesis', '确定性订阅增量独立于模型解读落库'),
            copy(
              'arXiv, RSS, and release feeds are deduplicated by normalized link and excerpt fingerprint before any model call—preserving raw items and links even if commentary is skipped.',
              'arXiv、RSS 与版本动态在调用模型前先按规范化链接与摘录指纹去重落库，即便模型超时或关闭解读，原始条目与链接仍完整交付。',
            ),
          ),
          decision(
            'boundary',
            copy('Clone watch templates, never clone authorizations', '复用关注规则模板，绝不沿用隐私授权'),
            copy(
              'Reusing a successful watch copies its sources and keyword rules, while any change to schedule cadence, recipient channel, or write scope requires fresh owner approval.',
              '复制成熟关注任务仅沿用来源与关键词过滤规则；任何排期频率、接收渠道或外部写入权限的变更均须成员重新确认。',
            ),
          ),
          decision(
            'boundary',
            copy('Revocable personal memory, zero group inheritance', '个人记忆随时可撤回，群聊零继承'),
            copy(
              'Members can inspect and withdraw confirmed personal memories at any time, and multi-member QQ/WeChat groups are structurally barred from reading personal memory tables.',
              '成员可随时查看并撤回已确认的个人记忆；多人 QQ 与微信群聊在装配层物理阻断个人记忆读取。',
            ),
          ),
          decision(
            'verification',
            copy('Audited sibling runs on correction', '纠错重跑保留完整双份记录与新回执'),
            copy(
              'Submitting corrected inputs spawns an audited sibling run pinned to the same workflow snapshot, keeping prior reports intact and requiring fresh approval for revised writes.',
              '修正输入重跑时沿用同一锁定快照生成关联兄弟运行，完整保留前次报告供对照，任何修改后的外部写入均须重新审批。',
            ),
          ),
        ],
      },
    ),
  ],
};
