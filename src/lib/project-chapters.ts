export type Bilingual = { en: string; zh: string };

export type TechCodeBlock = {
  language: 'rust' | 'typescript' | 'python' | 'sql';
  filename: string;
  caption: Bilingual;
  code: string;
};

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
  | 'merge-record'
  | 'epub-docs'
  | 'tide-link'
  | 'calibration';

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
  code?: TechCodeBlock;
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
  preview: copy('Overview', '项目概述'),
  architecture: copy('Architecture', '系统架构'),
  implementation: copy('Engineering', '核心实现'),
  decisions: copy('Boundaries', '取舍与边界'),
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
      copy('One Provenance Loop from Generation to Audit', '贯通生成写入、发布保护与事后核验的完整闭环'),
      {
        paragraphs: [
          copy(
            'Image provenance usually breaks at the seams between research code and production publishing. A diffusion model embeds spectral evidence in float32 latent space, a separate web pipeline quantizes and re-encodes the pixels to PNG or JPEG, a signing step injects a C2PA JUMBF container manifest, and downstream platforms strip metadata on upload. If any step silently alters pixel alignment or shifts calibration assumptions, verification degrades without warning.',
            '图像溯源往往断裂在“研究脚本”与“工程发布”的接缝处：扩散模型在浮点潜空间写入水印，业务服务将其量化编码为 PNG/JPEG，签名工具再往容器里插入 C2PA 元数据，而社交平台在转发时又会抹除容器元数据。只要任意环节悄悄改变了像素对齐或检测阈值前提，整条溯源证据链就会静默失效。',
          ),
          copy(
            'OriginMark unifies in-generation watermarking (TIDE), post-hoc image protection (TrustMark, PixelSeal, and classical DWT/DCT marks paired with C2PA), and multi-channel verification inside a single persistent Studio. Every generated or audited file stays tied to its immutable input byte hash, a versioned detector profile, and a durable execution record that survives browser disconnects and worker retries.',
            'OriginMark 将生成时内生水印（TIDE）、已有资产发布前保护（TrustMark / PixelSeal / 传统频域水印 + C2PA）与多通道事后核验统一在同一个持久化工作台内。每一份生成或送检的文件都永久绑定不可变输入字节哈希、带版本号的检测配置与持久化运行记录，即便浏览器断连或后台任务重试，审计链路依然连续可查。',
          ),
        ],
      },
      {
        title: copy('Operational lifecycle', '核心业务链路'),
        steps: [
          step(
            'generate',
            copy('In-Generation Mark', '生成时内生写入'),
            copy('Run matched clean and TIDE-marked diffusion trajectories from one seed so layout fidelity and spectral evidence stay directly comparable.', '用同一随机种子并行生成无水印参照与 TIDE 带水印图，在画布上直接核对构图保真与频谱证据。'),
            copy('Matched clean & marked pair', '配对参照图与带水印图'),
          ),
          step(
            'protect',
            copy('Sign & Re-verify Bytes', '签发与最终字节复核'),
            copy('Normalize pixels in Rust, attach C2PA credentials, and re-decode the exact downloadable bytes before marking a release visible.', '经 Rust 管线归一化与 C2PA 签名后，对最终交付字节重新解码回读，确认无损才登记发布。'),
            copy('Signed artifact + release record', '签名产物与发布记录'),
          ),
          step(
            'verify',
            copy('Orthogonal Audit', '多维正交核验'),
            copy('Report zero-bit spectral distance, payload token lookup, signature integrity, and issuer trust as separate typed findings.', '将零比特频谱距离、多比特载荷检索、签名完整性与签发者信任链分别出据，互不掩盖。'),
            copy('Typed verification report', '结构化核验报告'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('Decoupling Control, Native Media, and Neural Compute', '三平面架构：控制编排、Rust 媒体核心与神经推理的彻底解耦'),
      {
        paragraphs: [
          copy(
            'Putting container decoding, classical watermarking, GPU diffusion inversion, and transactional database commits inside one Python worker process fails rapidly under real load. Codec normalization and pixel-level SSIM/PSNR metrics are memory-bandwidth bound and vulnerable to decompression bombs from untrusted uploads; neural models demand isolated GPU micro-batching or killable CPU subprocesses; and transactional publication requires predictable lease heartbeats unaffected by long-tail diffusion inversions.',
            '把图像编解码、传统水印、GPU 扩散反演与数据库事务塞进同一个 Python Worker 进程，在真实并发下会迅速暴露冲突：编解码与像素度量属于内存带宽密集型负载且面临畸形大图攻击风险；深度学习检测器需要独立的 GPU 凑批或超时可强杀进程；而状态发布要求租约续期稳定可控，不能被长尾推理拖垮。',
          ),
          copy(
            'OriginMark partitions the system into three distinct planes over PostgreSQL, RabbitMQ, and content-addressed object storage. The Python FastAPI and TypeScript Control Plane handles authentication, immutable snapshots, outbox dispatch, and event streaming without ever decoding pixel buffers or loading model weights. Deterministic byte work moves into a Rust Media Core compiled identically for backend workers and WASM/native SDKs, while Neural Compute isolates TIDE (version-pinned diffusion/inversion), PixelSeal (Ray Serve GPU batching), and TrustMark (timeout-guarded resident CPU subprocess).',
            '因此 OriginMark 在 PostgreSQL、RabbitMQ 与内容寻址对象存储之上严格拆分三个平面：Python FastAPI 与 TypeScript 控制面只负责鉴权、不可变快照、Outbox 分发与事件流，不触碰像素缓冲区或模型权重；确定性的字节级处理全部下沉至 Rust 媒体核心并同时复用于服务端与 WASM/原生 SDK；神经计算面则隔离运行固定反演环境的 TIDE、经 Ray Serve 动态凑批的 PixelSeal 以及超时可控的 TrustMark 子进程。',
          ),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy('Bounded-Memory Media Auditing and Lease-Fenced Commits', '核心工程实现：有界内存 Rust 媒体审计与租约围栏提交'),
      {
        title: copy('Zero-Copy Pixel Auditing & Final-Byte C2PA Verification', '有界内存解码、只读切片并发与签后字节复核'),
        paragraphs: [
          copy(
            'Evaluating watermarks solely on float32 tensors in memory misses mutations introduced during 8-bit sRGB quantization, ICC/EXIF orientation normalization, and C2PA JUMBF container serialization. Worse, an untrusted 2 MB upload can declare a 24,000 × 24,000 canvas that would exhaust host memory if decoded naively.',
            '仅在内存浮点张量上测试水印，会漏掉 8-bit sRGB 量化、EXIF/ICC 方向与色彩归一化以及 C2PA 容器封装带来的真实字节变化；更危险的是，对外上传接口如果直接朴素解码，一个仅 2 MB 的恶意压缩包声明超大宽高就能瞬间耗尽宿主机内存。',
          ),
          copy(
            'OriginMark routes every image through a bounded-memory Rust Media Core both before and after C2PA signing. The core probes container headers against explicit dimension and frame-byte ceilings before allocating a single pixel, decodes once into an owned canonical sRGB ImageBuffer, and borrows immutable slice views across Rayon tasks to run classical watermark extraction, robustness transforms, and SIMD PSNR/SSIM metrics in parallel—eliminating intermediate Python/NumPy copies and computing a deterministic BLAKE3 pixel digest for the exact bytes offered for download.',
            'OriginMark 在 C2PA 签名前后都将编码字节交由有界内存的 Rust 媒体核心处理：分配内存前先探测容器头校验宽高与总字节上界；随后单次解码归一化为标准 sRGB 缓冲区，通过只读切片由 Rayon 零拷贝并发执行传统水印检测、鲁棒性变换与 SIMD PSNR/SSIM 指标计算，彻底消除跨语言数组拷贝，并为最终交付字节生成确定性 BLAKE3 像素摘要。',
          ),
        ],
        code: {
          language: 'rust',
          filename: 'crates/media-core/src/pipeline.rs',
          caption: copy(
            'Header budget guard, canonical sRGB normalization, and zero-copy Rayon fan-out across watermark verification and SIMD quality metrics.',
            '容器头内存预算守卫、标准 sRGB 归一化，以及在共享只读切片上并发执行水印检测与 SIMD 指标计算。',
          ),
          code: `pub fn audit_encoded_image(
    encoded_bytes: &[u8],
    limits: &MediaLimits,
    watermark: &dyn ClassicalWatermark,
    clean_ref: Option<&ImageBuffer>,
) -> Result<MediaAuditReport, MediaError> {
    let meta = probe_container_header(encoded_bytes)?;
    limits.ensure_within_budget(meta.width, meta.height, meta.channels)?;

    let buffer = decode_and_normalize_srgb(encoded_bytes)?;
    let (wm_finding, metrics) = rayon::join(
        || watermark.verify_slice(buffer.as_rgb_slice(), buffer.width, buffer.height),
        || clean_ref.map(|r| simd::compute_psnr_ssim(r.as_rgb_slice(), buffer.as_rgb_slice())),
    );

    Ok(MediaAuditReport {
        pixel_blake3: buffer.pixel_blake3(),
        media_metadata: meta,
        watermark: wm_finding?,
        metrics,
    })
}`,
        },
      },
      {
        title: copy('Transactional Outbox & Fenced GPU Publication', '事务性 Outbox 与防脑裂租约围栏提交'),
        paragraphs: [
          copy(
            'Splitting work across async queues introduces a classic distributed hazard: Worker A claims a long GPU diffusion inversion, misses its lease heartbeat during a spike, and reconciliation advances claim_version to requeue the job onto Worker B. Without a write fence, Worker A returning seconds later could overwrite artifacts or register duplicate releases.',
            '引入异步消息队列与异构计算后，最核心的一致性风险在于“迟到的旧 Worker”：Worker A 领取耗时推理后若因长尾波动错过续租，恢复协程推进 claim_version 并将任务重排给 Worker B；若缺少提交围栏，稍后算完的 Worker A 就会覆盖产物或写入重复的发布记录。',
          ),
          copy(
            'OriginMark treats PostgreSQL—not RabbitMQ—as the source of truth. Job creation writes the Run, immutable input record, Job, and Outbox entry in one transaction. Every worker uploads finished bytes to object storage first, then promotes the release using a single conditional SQL update fenced on job_id, claim_version, worker_id, and unexpired lease_expires_at. Any stale worker updates zero rows and aborts cleanly.',
            'OriginMark 将状态真值严格收敛于 PostgreSQL：创建任务时单事务原子写入 Run、输入快照、Job 与 Outbox；产物先落盘内容寻址对象存储，再凭 job_id、claim_version、worker_id 与未过期的 lease_expires_at 执行单条条件更新。任何持有过期版本的旧 Worker 均命中 0 行并安全退出。',
          ),
        ],
        code: {
          language: 'sql',
          filename: 'migrations/014_fenced_job_commit.sql',
          caption: copy(
            'Conditional publication query: a late worker with a superseded claim_version updates zero rows and cannot pollute visible release state.',
            '带围栏的发布更新：持有过期 claim_version 的慢速 Worker 命中 0 行，无法污染可见的发布记录。',
          ),
          code: `WITH committed_job AS (
  UPDATE provenance_jobs
     SET status = 'succeeded',
         completed_at = NOW(),
         output_sha256 = $4
   WHERE job_id = $1
     AND claim_version = $2
     AND worker_id = $3
     AND status = 'running'
     AND lease_expires_at > NOW()
   RETURNING job_id, run_id
)
INSERT INTO release_artifacts (run_id, job_id, storage_key, sha256, evidence_json)
SELECT run_id, job_id, $5, $4, $6::jsonb
  FROM committed_job;`,
        },
      },
      {
        title: copy('Codec-Aware Threshold Calibration for TIDE Readback', '面向编码格式分布的 TIDE 阈值校准'),
        paragraphs: [
          copy(
            'Even without intentional editing, container encoding shifts detector tails: JPEG 8×8 DCT quantization leaves different spectral residuals than lossless PNGs or natural camera photographs. OriginMark binds every TIDE decision cutoff to an explicit profile tuple (model hash, sampler steps, inversion steps, and Fourier mask). Calibrated on 5,000 unmarked images at a 1% false-positive target, the full profile detected all 1,000 marked PNGs in an independent check; whenever an input lacks a matching profile, the report preserves the raw spectral distance and marks the verdict inconclusive rather than guessing.',
            '即便没有人为编辑，容器编码本身也会系统性改变检测统计分布：JPEG 的 8×8 分块量化在高频残差尾部与无损 PNG、自然照片存在明显差异。OriginMark 将每个 TIDE 判定阈值绑定至显式配置元组（模型哈希、采样步数、反演步数、频域掩码）。完整配置在 5,000 张无水印图像上按 1% 误报率目标标定，并在独立评测中检出全部 1,000 张带水印 PNG；遇到缺少匹配校准配置的输入时，系统如实保留原始距离并将结论标记为“未定”，绝不凭猜测强行裁决。',
          ),
        ],
        figure: 'calibration',
      },
    ),
    section(
      'decisions',
      copy('Verification Boundaries and Engineering Trade-offs', '核验边界与工程取舍'),
      {
        decisions: [
          decision(
            'verification',
            copy('Verify the exact downloadable bytes', '核验实际交付的最终字节'),
            copy(
              'Candidate PNGs are audited before C2PA signing and re-validated after manifest injection so container serialization can never silently degrade watermark recoverability or pixel integrity.',
              '候选图像在签名前检验水印与质量，写入 C2PA 容器后再对最终交付文件重新验签、比对像素哈希并回读载荷，防止封装引入静默退化。',
            ),
          ),
          decision(
            'boundary',
            copy('Keep evidence channels independent', '多维证据通道严格正交'),
            copy(
              'Zero-bit TIDE detection, multi-bit payload lookup, C2PA signature validity, and certificate trust fail differently across platforms and are always reported independently—never collapsed into one ambiguous checkmark.',
              '零比特 TIDE 检出、载荷令牌检索、C2PA 签名完整性与签发者信任链面临不同的失效模式，系统分项如实呈现，绝不混同成含糊的单一标签。',
            ),
          ),
          decision(
            'tradeoff',
            copy('Retry failed items without losing completed findings', '局部失败按项重试，不丢弃既有证据'),
            copy(
              'Detector steps update the parent case under a row lock so retries preserve already-completed channel verdicts; batch publishers export manifests to retry only failed assets.',
              '各检测步骤在父记录锁保护下增量落库，单步超时重试不丢失其余通道结论；批量签发支持凭清单仅重试失败项。',
            ),
          ),
          decision(
            'verification',
            copy('Bind every report to its submitted byte hash', '每份核验报告永久绑定送检快照'),
            copy(
              'Shareable links, PDFs, and JSON exports pin the submitted SHA-256, detector profile version, and raw distance. Resized or re-encoded copies require their own audit record.',
              '只读链接、PDF 与 JSON 报告均绑定送检文件哈希与检测配置版本；任何经过缩放或转码的副本须作为独立快照重新核验。',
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
      copy('A Reversible Compiler for Multi-Volume Ebooks', '面向多卷电子书的可逆归档编译引擎'),
      {
        paragraphs: [
          copy(
            'Multi-volume ebooks and light-novel series produced by the same publisher routinely reuse identical internal paths across every volume: OEBPS/Text/chapter01.xhtml, OEBPS/Styles/book.css, and multi-megabyte embedded CJK fonts. Naive mergers either overwrite colliding chapters, bloat file size by duplicating fonts N times, or break relative links while permanently erasing original volume boundaries.',
            '同一套丛书或轻小说的各个分卷通常出自同一排版模板，内部几乎必然存在大量同名路径（如 chapter01.xhtml、book.css 与十几 MB 的嵌入字体）。粗暴的合并脚本要么覆盖同名章节，要么把相同字体重复打包 N 份，要么改坏相对引用并永久抹去原始分卷边界。',
          ),
          copy(
            'EPUB Toolkit treats merging as a deterministic, reversible compiler pass shared across an offline browser PWA, a Node.js CLI, and an independent Python CLI. Readers queue volumes in order, choose grouped or continuous navigation, export an EPUBCheck-clean EPUB 3 omnibus, and can split that omnibus back into standalone original volumes years later without external sidecar files.',
            'EPUB Toolkit 将电子书合并建模为严格可逆的归档编译过程，在离线可用的浏览器 PWA、Node.js CLI 与独立 Python CLI 间共享同一套归档契约。用户按阅读顺序排列分卷、选择按卷分组或连续目录即可导出通过 EPUBCheck 校验的 EPUB 3 合订本，日后无需任何外部辅助文件即可无损拆回独立原卷。',
          ),
        ],
      },
      {
        title: copy('Reversible archive lifecycle', '从入队索引到无损拆回的完整链路'),
        steps: [
          step(
            'collect',
            copy('Lazy Metadata Index', '轻量元数据索引'),
            copy('Read only ZIP central directory, container.xml, OPF manifest, and TOC inside a Worker—leaving heavy images compressed.', '在 Worker 中仅读取 ZIP 中央目录、OPF 包文档与目录树，不提前解压大体积插画。'),
            copy('Kilobyte package ASTs', '数 KB 级各卷结构摘要'),
          ),
          step(
            'merge',
            copy('Namespace, Pool & Rewrite', '隔离、池化与引用重写'),
            copy('Isolate colliding paths per volume, pool identical fonts/images by hash, rewrite relative URIs, and embed merge-record.json.', '按卷隔离同名路径、按哈希去重共享字体插图、单遍重写跨目录相对引用并内嵌合并记录。'),
            copy('EPUB 3 + merge-record.json', 'EPUB 3 合订本与合并记录'),
          ),
          step(
            'restore',
            copy('Lossless Split', '按记录无损拆回'),
            copy('Copy pooled assets back to each volume’s original literal path and rebuild standalone EPUBCheck-clean packages.', '将共享资源还原至各卷原始字面路径，重建独立可通过校验的分卷包。'),
            copy('Standalone EPUBs', '独立合规的原卷电子书'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('One Bidirectional Contract Across Browser Worker, Node, and Python', '贯通浏览器 Worker、Node 与 Python 的双向归档契约'),
      {
        paragraphs: [
          copy(
            'To avoid locking reversible splitting to one runtime, EPUB Toolkit writes a language-neutral versioned manifest inside META-INF/epub-toolkit-merge.json. The browser PWA and Node.js CLI execute the same pure TypeScript compiler core, while an independent Python CLI implements the exact same manifest schema and reference rewriting contract.',
            '为了不让无损拆书能力受限于单一运行环境，EPUB Toolkit 在归档内写入带版本号的语言无关清单 META-INF/epub-toolkit-merge.json。浏览器端与 Node.js 共享纯 TypeScript 归档核心，独立的 Python CLI 遵循完全一致的协议与重写规范。',
          ),
          copy(
            'Each volume entry records original metadata, its literal archive OPF path, spine sequence, and a bidirectional map between omnibus archive paths and original per-volume paths. Because identical tables of contents can arise from different volume splits—and pooled fonts must know which standalone volumes need them back—the embedded merge record makes round-trip restoration exact.',
            '每卷记录完整保存原始元数据、字面 OPF 路径、章节顺序以及合集路径到原卷路径的双向映射。由于仅靠目录树无法唯一反推原始分卷界线及共享资源的原归属，内嵌合并记录使跨语言无损往返成为确定性操作。',
          ),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy('Single-Pass URI Rewriting and Request-Fenced Web Workers', '核心工程实现：单遍相对 URI 重写与请求围栏 Web Worker'),
      {
        title: copy('Preventing Double-Decoding and Relative Depth Breakage', '彻底根治双次 URI 解码与跨目录层级断裂'),
        paragraphs: [
          copy(
            'Real-world EPUBs routinely contain spaces, CJK characters, and literal percent signs in filenames. Inside the ZIP central directory, entry names are raw UTF-8 POSIX strings, whereas inside XHTML href, SVG xlink:href, EPUB 2 NCX src, and CSS url() tokens they appear as RFC 3986 percent-encoded relative references with optional ?query and #fragment suffixes. When Volume 2’s OEBPS/Styles/book.css moves into v2/ while referencing a pooled illustration stored once under shared/, both directory depth and URI encoding boundaries must be resolved in a single exact pass.',
            '真实电子书的文件名常含空格、中日韩字符甚至字面百分号。在 ZIP 中央目录中条目路径是未编码的 UTF-8 字面字符串，而在 XHTML、SVG、EPUB 2 NCX 与 CSS url() 中则是带可选 ?查询 与 #锚点 的 RFC 3986 百分号编码相对引用。当第 2 卷样式表迁入 v2/ 且指向去重池化后的公共图片时，目录相对深度与编解码边界必须一次算准。',
          ),
          copy(
            'Decoding twice corrupts filenames containing %25, while omitting re-encoding fails EPUBCheck. The resolver enforces a strict single-pass codec boundary: external schemes and pure #fragment links pass through untouched; local references strip query/hash first, decode pathname exactly once for POSIX manifest lookup, abort export if any target is missing, compute the relocated relative POSIX path, and re-encode output segments once before re-attaching query and fragment.',
            '重复解码会破坏含 %25 的文件名，漏掉重编码则无法通过 EPUBCheck。解析器严格遵循单进单出契约：外链协议与纯页内锚点直接放行；内部引用先剥离查询参数与锚点，仅对路径做一次解码完成清单寻址，缺失目标立即快速失败，计算出新相对路径后再单次编码还原并拼回锚点。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/engine/uri-rewriter.ts',
          caption: copy(
            'Single-pass relative URI rewriting across XHTML, SVG, NCX, and CSS url() while preserving queries, fragments, and external schemes.',
            '统一处理 XHTML、SVG、NCX 与 CSS url() 的单遍相对路径重写，完整保留查询参数与页内锚点。',
          ),
          code: `export function rewriteDocumentReference(
  rawAttr: string,
  sourceDocPosix: string,
  targetDocPosix: string,
  manifestMap: ReadonlyMap<string, string>,
): string {
  const value = rawAttr.trim();
  if (!value || value.startsWith('#') || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
    return rawAttr;
  }

  const { pathname, search, hash } = splitUriParts(value);
  const resolvedSource = posixNormalize(
    posixJoin(posixDirname(sourceDocPosix), decodeUriComponentOnce(pathname)),
  );
  const relocatedTarget = manifestMap.get(resolvedSource);
  if (!relocatedTarget) {
    throw new UnresolvedManifestTargetError(sourceDocPosix, rawAttr, resolvedSource);
  }

  const relativePosix = posixRelative(posixDirname(targetDocPosix), relocatedTarget);
  return encodePosixSegments(relativePosix) + search + hash;
}`,
        },
      },
      {
        title: copy('Two-Phase Lazy Inflation and Monotonic Epoch Fencing', '两阶段懒解压与单调 Epoch 请求围栏'),
        paragraphs: [
          copy(
            'Illustrated light-novel queues easily exceed 300 MB across six volumes. Inflating images and fonts eagerly on file drop would freeze drag-and-drop reordering and crash mobile browser tabs. EPUB Toolkit splits browser execution into two phases: queueing parses only kilobyte XML manifests inside a Web Worker to keep drag-and-drop and live TOC previews at 60 fps, while full binary inflation runs sequentially only when the user exports.',
            '六卷带插画的轻小说体积常超 300 MB，若入队时就全量解压会在主线程造成明显掉帧甚至撑爆移动端标签页内存。因此浏览器端拆分为两阶段：入队仅在 Worker 内解析数 KB 的 XML 清单以维持 60fps 拖拽排序与即时目录预览；导出时才逐卷按需解压二进制资源组装 ZIP Blob。',
          ),
          copy(
            'Because Merge, Split, and Inspect share one workspace—and cooperative cancellation flags cannot interrupt synchronous deflate blocks—cancelling an export or editing merge settings terminates the active Web Worker immediately and increments a monotonic activeEpoch. Any queued message from an older epoch is discarded before touching React state or revoking active object URLs.',
            '由于合并、拆分与检查共用工作台，且协作标志位无法打断同步压缩块，取消导出或修改设置会立即调用 worker.terminate() 并递增单调 activeEpoch。任何携带旧 Epoch 的残余消息在进入状态层前即被丢弃，彻底杜绝过期 Blob 复活。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/worker/fenced-client.ts',
          caption: copy(
            'Monotonic epoch fencing paired with immediate worker.terminate() prevents late replies from resurrecting stale archive outputs.',
            '单调 Epoch 围栏配合 worker.terminate() 杜绝异步取消或改配置后的脏结果回写。',
          ),
          code: `export class ArchiveWorkerController {
  private worker: Worker | null = null;
  private activeEpoch = 0;

  dispatch<T extends WorkerJob>(job: T): Promise<WorkerResult<T>> {
    const epoch = ++this.activeEpoch;
    const worker = (this.worker ??= createArchiveWorker());

    return new Promise((resolve, reject) => {
      const onMessage = (event: MessageEvent<WorkerEnvelope>) => {
        if (event.data.epoch !== epoch) return;
        worker.removeEventListener('message', onMessage);
        if (epoch !== this.activeEpoch) {
          reject(new CancelledJobError(epoch));
          return;
        }
        event.data.ok ? resolve(event.data.value) : reject(new Error(event.data.error));
      };
      worker.addEventListener('message', onMessage);
      worker.postMessage({ ...job, epoch });
    });
  }

  cancelCurrent(): void {
    this.activeEpoch += 1;
    this.worker?.terminate();
    this.worker = null;
  }
}`,
        },
      },
      {
        title: copy('Verifiable Round-Trip Specimen', '可下载验证的双卷往返示例'),
        paragraphs: [
          copy(
            'To let readers inspect the merge contract firsthand, the two-volume specimen Light and Shade demonstrates colliding chapters/01.xhtml paths rewritten into v1/ and v2/ namespaces and restored cleanly back into standalone books by either engine.',
            '下方的双卷示例《光与影》直观展示了同名章节 chapters/01.xhtml 如何在合订本中隔离至 v1/ 与 v2/ 命名空间，读者也可以直接下载该 EPUB 在浏览器或命令行中亲自验证无损拆分。',
          ),
        ],
        figure: 'merge-record',
      },
    ),
    section(
      'decisions',
      copy('Format Invariants and Engineering Trade-offs', '格式边界与工程取舍'),
      {
        decisions: [
          decision(
            'tradeoff',
            copy('Keep one deterministic ZIP assembly path', '保持单一确定性 ZIP 组装路径'),
            copy(
              'Sources load one volume at a time and inflate on demand. A compressed-entry passthrough prototype was slower on tested illustrated workloads and would have doubled maintenance surface.',
              '源书逐卷加载并按需解压；压缩流直通原型在实测插图负载下反而更慢且引入第二条同步路径，因此收敛为单一清晰引擎。',
            ),
          ),
          decision(
            'boundary',
            copy('Require explicit merge records for Split', '拆分严格依赖显式合并记录'),
            copy(
              'Inspect works on any valid EPUB, while Split requires an embedded merge record because TOC hierarchy alone cannot uniquely reconstruct original volume divisions or literal OPF paths.',
              '检查工具支持任意合规 EPUB，但无损拆分必须依据内嵌合并记录，因为相同目录树无法唯一反推原始分卷界线与字面 OPF 路径。',
            ),
          ),
          decision(
            'verification',
            copy('Fail fast before offering a broken download', '导出前结构快检，不交付残损文件'),
            copy(
              'Missing local references, malformed package XML, or unsupported fixed-layout / media-overlay books halt export with clear diagnostics rather than silently producing invalid archives.',
              '局部引用缺失、包 XML 损坏或遇到不支持的固定版式会立即中止导出并给出清晰诊断，绝不静默产出损坏合订本。',
            ),
          ),
          decision(
            'verification',
            copy('Validate both omnibus and split volumes via EPUBCheck', '合订本与拆回原卷双向通过 EPUBCheck'),
            copy(
              'Automated round-trip suites merge multi-volume books, split them across both TypeScript and Python engines, and validate every resulting archive independently.',
              '往返测试集覆盖多卷合并及跨 TypeScript/Python 双向拆书，确保合订本与还原分卷均独立通过 EPUBCheck 校验。',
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
      copy('Durable Workflows Across Web, QQ, and WeChat', '跨网页、QQ 与微信的持久化智能体工作台'),
      {
        paragraphs: [
          copy(
            'Most personal AI assistants work well for single-turn chat but break down on recurring, multi-step delegation: monitoring arXiv papers or release feeds overnight, pausing halfway for human approval before executing an external write, and delivering cited reading notes back to QQ, WeChat, or a web inbox without duplicating runs after a daemon restart.',
            '大多数个人智能体仅擅长即时单轮问答，一旦涉及周期性多步委派便捉襟见肘：夜间定时追踪 arXiv 论文或版本动态、执行到外部写入前挂起等待人工批准、进程重启后不重复跑任务，并把附带原文引证的阅读笔记稳定送达网页收件箱或绑定的 QQ/微信。',
          ),
          copy(
            'Personal Agent pairs a calm member workspace with a visual authoring Studio. Members approve recurring watches with explicit schedules, quiet hours, and target channels; authors configure instructions, sources, tools, and branching graphs in Studio and publish immutable version snapshots so live schedules never break while drafts evolve.',
            'Personal Agent 将日常成员工作台与可视化 Studio 合二为一：成员在绑定身份下确认订阅源、排期与免打扰时段；作者在 Studio 中解耦配置指令、数据源、工具与工作流分支并发布不可变快照——草稿持续迭代的同时，线上排期任务始终稳定运行已锁定版本。',
          ),
        ],
      },
      {
        title: copy('Lifecycle of a scheduled source watch', '一次定时关注任务的端到端闭环'),
        steps: [
          step(
            'plan',
            copy('Confirm Scope', '确认计划与授权'),
            copy('Draft in chat, then explicitly confirm sources, local schedule time, quiet hours, and delivery destination.', '在对话中起草关注任务，再显式确认订阅源、当地排期、免打扰时段与投递渠道。'),
            copy('Version-pinned schedule', '锁定快照的排期计划'),
          ),
          step(
            'execute',
            copy('Checkpoint & Gate', '持久化分步与审批'),
            copy('Commit each finished workflow node to SQLite; suspend cleanly on external writes until approved.', '每个完成节点原子写入 SQLite 检查点；遇到外部写入自动落盘挂起等待人工审批。'),
            copy('Auditable run trace', '可回放的执行轨迹'),
          ),
          step(
            'deliver',
            copy('Cite & Deliver', '引证交付与回执'),
            copy('Deliver the reading note with original source links and persist the channel delivery receipt.', '向选定渠道投递附带原文出处的报告，并永久保留运行链接与投递回执。'),
            copy('Cited note + receipt', '带引证笔记与回执'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('Capability Fences and Memory Isolation Over SQLite', '基于 SQLite 的持久化执行内核与隐私边界架构'),
      {
        paragraphs: [
          copy(
            'Running a self-hosted multi-channel agent requires solving two failure classes without heavyweight external infrastructure: crash-safe workflow durability across restarts, and strict privacy scoping when the same runtime serves both private member inboxes and multi-member group channels on QQ and WeChat.',
            '自托管多端运行时必须同时解决两类核心问题，且无需引入重型分布式队列集群：一是任意进程重启下的工作流断点续跑，二是同一引擎同时接入个人收件箱与 QQ/微信群聊时的严格隐私隔离。',
          ),
          copy(
            'Personal Agent places an explicit capability fence between channel ingress (Web, QQ, WeChat, Studio) and its durable SQLite execution core. Every request resolves to a bound member identity and a pinned application snapshot; each Pi model turn executes as a bounded, stateless compute step restricted strictly to snapshot-granted read tools; and confirmed personal memories live in an isolated domain assembled exclusively in direct member sessions—never inherited by group channels.',
            'Personal Agent 在多端入口与 SQLite 持久化内核之间设立显式权限围栏：每次请求均解析为绑定成员身份与锁定快照版本；单次 Pi 模型回合仅作为受限的无状态计算步骤，只可调用快照授权的只读工具；已确认的个人记忆则严格隔离在个人单聊域中，群聊上下文绝不继承。',
          ),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy('SQLite Step Checkpoints, Approval Gates, and Idempotent Recovery', '核心工程实现：SQLite 步骤检查点、写入审批与幂等恢复'),
      {
        title: copy('Decoupling Ephemeral Model Turns from Durable Workflow State', '将易失模型回合与持久化工作流状态彻底解耦'),
        paragraphs: [
          copy(
            'When a multi-step agent keeps progress inside an in-memory LLM streaming loop, a process restart—or a human approval arriving four hours later on WeChat—drops workflow context or re-executes side-effecting tool calls. Personal Agent inverts ownership: SQLite owns the workflow DAG, active step leases, evidence citations, and pending approval payloads, while each Pi model turn terminates the moment its validated step checkpoint commits.',
            '如果多步进度寄存在内存态的 LLM 工具循环里，服务重启或人工几小时后才点击审批，都会丢失上下文甚至重复触发外部副作用。Personal Agent 反转了控制权：由 SQLite 持有工作流图、步骤租约、引证证据与待审批载荷，每次 Pi 模型回合在输出通过校验并落盘后即刻释放。',
          ),
          copy(
            'Before committing step output, finalizeStepTurn verifies inside a SQLite transaction that the worker still owns the current lease_token. Read-only steps advance the graph immediately; any step proposing an external write persists its payload digest into write_approvals and parks in awaiting_approval with zero resident worker memory until an authorized reviewer confirms.',
            '在落盘步骤结果前，finalizeStepTurn 在 SQLite 事务内先核验当前 lease_token 是否有效；只读步骤提交后立即推进下游节点；任何包含外部写入提案的步骤则持久化操作摘要并转入 awaiting_approval，零线程占用等待审批通过后再无缝接续。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/runtime/step-runner.ts',
          caption: copy(
            'Transactional SQLite checkpoint commit with lease verification and zero-hold suspension on proposed external writes.',
            '带租约校验的 SQLite 检查点事务：只读步骤即时推进，外部写入提案落盘挂起且零线程占用。',
          ),
          code: `export function finalizeStepTurn(
  db: Database,
  lease: { runId: string; stepId: string; token: string },
  result: ValidatedTurnOutput,
): 'committed' | 'paused_for_approval' | 'stale_lease' {
  return db.transaction(() => {
    const row = db
      .prepare('SELECT status, lease_token FROM workflow_steps WHERE run_id = ? AND step_id = ?')
      .get(lease.runId, lease.stepId) as { status: string; lease_token: string } | undefined;

    if (!row || row.status !== 'running' || row.lease_token !== lease.token) {
      return 'stale_lease';
    }

    const next = result.pendingWrite ? 'awaiting_approval' : 'completed';
    db.prepare(
      \`UPDATE workflow_steps
          SET status = ?, output_json = ?, evidence_json = ?, updated_at = unixepoch()
        WHERE run_id = ? AND step_id = ?\`,
    ).run(next, JSON.stringify(result.output), JSON.stringify(result.citations), lease.runId, lease.stepId);

    if (result.pendingWrite) {
      db.prepare(
        'INSERT INTO write_approvals (run_id, step_id, digest, request_json) VALUES (?, ?, ?, ?)',
      ).run(lease.runId, lease.stepId, result.pendingWrite.digest, JSON.stringify(result.pendingWrite));
      return 'paused_for_approval';
    }
    return 'committed';
  })();
}`,
        },
      },
      {
        title: copy('Idempotent Parent–Child Linking & Deterministic Source Diffs', '排期与子运行的幂等重挂与确定性增量去重'),
        paragraphs: [
          copy(
            'When a member’s scheduled source watch triggers a published Studio application, two records coordinate: the member-owned scheduled_occurrence (cadence and destination) and the versioned workflow_run (graph execution). Linking them via a deterministic unique index on (task_id, scheduled_for_utc) ensures that after any daemon restart, the scheduler simply re-attaches to the existing child_run_id instead of launching a duplicate—and performs a fresh access check before delivering the final reading note.',
            '当成员的定时关注触发已发布的 Studio 应用时，排期实例与版本化应用子运行通过 (task_id, scheduled_for_utc) 唯一幂等索引原子绑定。进程重启后调度器直接沿既有 child_run_id 重新挂载并等待结果，绝不重复拉起，并在最终投递前二次复核成员访问权限。',
          ),
          copy(
            'Upstream feeds (arXiv, GitHub Releases, RSS) are polled and deduplicated deterministically by normalized URL and excerpt fingerprint ahead of any model turn. Even when optional LLM commentary is skipped or unavailable, raw matched entries and original citations remain persisted and deliverable to the inbox.',
            '上游数据源（arXiv、软件发布动态、RSS）在进入模型回合前先按规范化链接与摘录指纹完成确定性增量比对。即便可选的模型点评步骤超时或关闭，原始新增条目与原文链接依然完整落库并可直接交付。',
          ),
        ],
        code: {
          language: 'sql',
          filename: 'migrations/009_idempotent_occurrence.sql',
          caption: copy(
            'Unique idempotency index preventing duplicate child workflow runs across daemon restarts.',
            '唯一幂等索引确保定时排期在任意重启或重放场景下均不会拉起重复子运行。',
          ),
          code: `CREATE UNIQUE INDEX IF NOT EXISTS idx_occurrence_idempotency
  ON scheduled_occurrences (task_id, scheduled_for_utc);

-- On daemon restart: re-attach pending parents to their existing child_run_id
SELECT o.occurrence_id, o.child_run_id, r.status AS child_status
  FROM scheduled_occurrences o
  JOIN workflow_runs r ON r.run_id = o.child_run_id
 WHERE o.status = 'awaiting_app'
   AND r.status IN ('running', 'awaiting_approval', 'succeeded', 'failed');`,
        },
      },
      {
        title: copy('Delivered Reading Note with Verifiable Provenance', '带原文出处与运行追溯的投递成果'),
        paragraphs: [
          copy(
            'Every delivered digest retains both its cited primary sources and a direct pointer back to the exact workflow run that generated it, allowing members to inspect intermediate evidence or re-run with adjusted inputs under the same published snapshot.',
            '每份送达收件箱的阅读笔记都同时保留原始文档引证与生成该报告的运行记录链接，成员可随时回查当次执行上下文，或在修正输入后沿用同一版本快照重新运行。',
          ),
        ],
        figure: 'agent-reading-note',
      },
    ),
    section(
      'decisions',
      copy('Safety Boundaries and Engineering Trade-offs', '安全边界与工程取舍'),
      {
        decisions: [
          decision(
            'tradeoff',
            copy('Source facts survive an unavailable model', '没有模型解读也能交付原始材料'),
            copy(
              'Normalized URL and excerpt fingerprinting run deterministically before model synthesis, keeping matched items and original links readable even when optional LLM commentary is skipped.',
              '规范化链接与摘录指纹去重独立于模型摘要运行，即使模型不可用或跳过点评，原始增量条目与原文链接依然完整可读。',
            ),
          ),
          decision(
            'boundary',
            copy('Reuse watch rules, never reuse authorizations', '复用关注规则，绝不沿用隐私授权'),
            copy(
              'Cloning a watch reuses feed URLs and digest filters, while any new schedule cadence, recipient channel, or write permission requires explicit re-approval and respects quiet hours.',
              '复制成熟关注任务仅复用订阅源与过滤规则；任何排期、收件渠道或外部写入变更都须重新确认，免打扰时段照常生效。',
            ),
          ),
          decision(
            'boundary',
            copy('Personal memory never enters group chats', '个人上下文严格隔离于群聊之外'),
            copy(
              'Recent turns take priority, followed chronologically by relevant confirmed personal memories within budget; members can withdraw memories anytime and group chats never inherit them.',
              '上下文按最近轮次优先、再按相关性与时间序补入已确认记忆；成员可随时撤回记忆，QQ 与微信群聊绝不继承个人记忆。',
            ),
          ),
          decision(
            'verification',
            copy('Corrections spawn audited sibling runs', '纠错重跑保留历史并要求新回执'),
            copy(
              'Reviewers record a reason and re-run corrected inputs under the exact same workflow snapshot; both reports remain inspectable and any revised external write requires fresh approval.',
              '复核修正输入后沿用同一版本快照重跑并保留原报告对照；修改后的外部写入生成新摘要，须重新获得审批回执。',
            ),
          ),
        ],
      },
    ),
  ],
};
