import type { TechCodeBlock } from './tech-posts';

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
  | 'subsystem-pipeline'
  | 'merge-record'
  | 'epub-docs'
  | 'tide-link'
  | 'calibration';

export type TreeBranch = {
  href: string;
  kicker: Bilingual;
  title: Bilingual;
  note: Bilingual;
};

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
  deepDive?: TreeBranch;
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
  preview: copy('Overview', '项目概述与流程'),
  architecture: copy('Architecture', '系统架构设计'),
  implementation: copy('Core Engineering', '核心技术与代码实现'),
  decisions: copy('Boundaries & Trade-offs', '验证边界与工程取舍'),
};

function section(id: keyof typeof sectionLabels, title: Bilingual, ...blocks: CaseBlock[]): CaseSection {
  return { id, label: sectionLabels[id], title, blocks };
}

export const projectHeaders: Record<string, { overview: Bilingual; specs: Bilingual[] }> = {
  originmark: {
    overview: copy(
      'An end-to-end image provenance platform uniting TIDE diffusion watermarking, classical frequency marks, and C2PA cryptographic credentials—engineered across a Python/TypeScript control plane, a bounded-memory Rust media core, and isolated GPU neural runtimes.',
      '端到端图像溯源与内容凭证平台：融合 TIDE 扩散生成水印、传统频域水印与 C2PA 密码学签名，在工程上贯通 Python/TypeScript 控制面、有界内存 Rust 媒体核心与异构 GPU 神经计算运行时。',
    ),
    specs: [
      copy('Image Provenance Platform', '图像溯源平台'),
      copy('Rust · Python / TS · PyTorch · C2PA · PostgreSQL', 'Rust · Python / TS · PyTorch · C2PA · PostgreSQL'),
      copy('Research & Systems', '研究与工程系统'),
    ],
  },
  'epub-toolkit': {
    overview: copy(
      'A reversible EPUB 2/3 omnibus compiler running identically across browser Web Workers, Node.js, and an independent Python CLI—isolating colliding volume paths, pooling identical fonts and illustrations, and rewriting relative XHTML/CSS/SVG links without losing the ability to split back cleanly.',
      '跨浏览器 Web Worker、Node.js 与 Python CLI 的可逆 EPUB 2/3 归档编译引擎：隔离多卷同名路径冲突、按内容哈希去重共享字体与插图、单遍重写跨层级相对引用，并凭内嵌记录无损拆回独立原卷。',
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
      '跨网页、QQ 与微信的自托管个人智能体工作台与 Studio：以 SQLite 持久化步骤检查点为核心，将无状态模型回合与锁定版本的工作流执行、能力边界控制以及外部写入人工审批彻底解耦。',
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
      copy('What OriginMark Builds: One Provenance Loop from Generation to Audit', '项目定位：打通生成写入、发布保护与事后核验的完整闭环'),
      {
        paragraphs: [
          copy(
            'Image provenance usually breaks at the seams between research scripts and production publishing. A diffusion model writes a watermark in float32 latent space, a separate web pipeline re-encodes the image to PNG or JPEG, a signing tool injects a C2PA JUMBF container box, and downstream platforms strip container metadata on upload. If any link in that chain silently alters pixel alignment or calibration assumptions, verification degrades without warning.',
            '图像溯源最容易断裂在“研究脚本”与“工程发布”的接缝处：扩散模型在浮点潜空间写入水印，业务管线将其量化编码为 PNG/JPEG，签名工具往容器里插入 C2PA 元数据块，而下游社交平台又会在转发时抹去元数据。只要其中任意一环悄悄改变了像素对齐或检测阈值前提，溯源证据链就会静默失效。',
          ),
          copy(
            'OriginMark unifies generation-time watermarking (TIDE), post-hoc image protection (TrustMark / PixelSeal / classical DWT-DCT + C2PA), and multi-channel verification inside one persistent Studio. Every file produced or audited is bound to an immutable input snapshot, a versioned detector profile, and a reproducible run record that survives browser disconnects and worker retries.',
            'OriginMark 将生成时内生水印（TIDE）、已有资产发布前保护（TrustMark / PixelSeal / 传统频域水印 + C2PA 签名）与多通道事后核验统一在同一个持久化工作台内。每一份生成或送检的图像都绑定不可变输入快照、带版本号的检测配置以及可追溯的运行记录，即便浏览器断连或后台任务重试，审计链路依然连续完整。',
          ),
        ],
      },
      {
        title: copy('Three operational modes in one platform', '平台覆盖的三条核心业务链路'),
        steps: [
          step(
            'generate',
            copy('In-Generation Mark', '生成时内生写入'),
            copy('Run matched clean and TIDE-marked diffusion trajectories from the same seed so fidelity and spectral evidence are inspectable side by side.', '以相同种子并行生成参照图与 TIDE 带水印图，在画布上直接核对构图保真度与频谱证据。'),
            copy('Matched clean & marked pair', '配对参照图与带水印图'),
          ),
          step(
            'protect',
            copy('Protect, Sign & Re-check', '保护、签发与最终字节复核'),
            copy('Embed watermark, normalize pixels in Rust, attach C2PA credentials, and re-verify the exact downloadable bytes before publishing.', '嵌入水印并在 Rust 管线完成归一化与质量检测，附加 C2PA 签名后对最终交付字节执行回读复核。'),
            copy('Signed artifact + release record', '签名产物与发布记录'),
          ),
          step(
            'verify',
            copy('Orthogonal Verification', '多维正交核验'),
            copy('Evaluate zero-bit spectral distance, multi-bit payload lookup, signature integrity, and issuer trust independently without collapsing findings.', '将零比特水印距离、多比特载荷检索、签名完整性与签发者信任链分别出据，绝不混淆。'),
            copy('Typed audit report', '结构化核验报告'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('System Architecture: Decoupling Control, Native Media, and Neural Compute', '系统架构：控制面、原生媒体计算与神经推理的三层解耦'),
      {
        paragraphs: [
          copy(
            'Putting codec decoding, classical watermarking, GPU diffusion inversion, and database state transitions inside a single Python worker fails under real workloads. Image decoding and SIMD perceptual metrics are memory-bandwidth bound and prone to buffer bloat under untrusted uploads; neural detectors require isolated CUDA batching or killable CPU subprocesses; and transactional publication demands deterministic lease renewals unaffected by slow GPU batches.',
            '把图像编解码、传统水印、GPU 扩散反演与数据库事务塞进同一个 Python Worker 进程，在真实并发下会迅速暴露结构性冲突：编解码与像素度量是内存带宽密集型负载且面临畸形大图攻击风险；神经推理需要独立的 CUDA 动态凑批或超时可强杀进程；而状态发布要求租约续期稳定可控，不能被慢速推理阻塞。',
          ),
          copy(
            'OriginMark therefore partitions the platform into three strict planes over shared durable infrastructure: a Python FastAPI + TypeScript Control Plane that owns authentication, immutable input snapshots, outbox dispatch, and event streaming; a Rust Native Compute plane compiling identical media/watermark/SIMD logic for both backend workers and WASM/native SDKs; and a Neural Compute plane isolating TIDE (pinned generation/inversion environment), PixelSeal (Ray Serve micro-batching), and TrustMark (timeout-guarded resident CPU subprocess).',
            '因此 OriginMark 将系统严格拆分为三个职责平面并统一收敛到底层持久化存储：顶层 Python FastAPI / TypeScript 控制面仅负责鉴权、不可变快照、Outbox 分发与事件流，不触碰像素或权重；左侧 Rust 原生计算面统一承载有界内存媒体管线、传统水印与 SIMD 度量，并同时复用至服务端与 WASM/原生 SDK；右侧神经计算面隔离运行 TIDE 固定反演环境、Ray Serve 微批处理的 PixelSeal 以及超时可控的 TrustMark 子进程。',
          ),
        ],
        figure: 'architecture',
      },
      {
        title: copy('Transactional Outbox and Lease-Fenced Publication', '事务性 Outbox 与防脑裂租约围栏提交'),
        paragraphs: [
          copy(
            'PostgreSQL—never RabbitMQ—is the single source of truth. Submitting an operation atomically persists the Run, immutable input hash, Job, and Outbox row in one database transaction. When a worker claims a job, PostgreSQL increments claim_version and sets lease_expires_at. If a GPU worker stalls past its lease, reconciliation advances the version and requeues the job to a healthy worker.',
            '系统以 PostgreSQL 而非消息队列作为唯一状态真值源：提交任务时在单事务内原子写入 Run、不可变输入哈希、Job 与 Outbox；Worker 领取任务时递增 claim_version 并签发租约；若某台 GPU 节点因长尾延迟错过续租，恢复协程推进版本号并将任务重新派发给健康节点。',
          ),
          copy(
            'To guarantee a late worker can never overwrite artifacts or emit duplicate releases after its lease expires, final publication uploads bytes to object storage first and then executes a single fenced conditional update. If claim_version or lease_expires_at no longer matches, zero rows update and the stale worker aborts cleanly.',
            '为彻底杜绝“迟到的旧 Worker 覆盖新结果”，产物先写入内容寻址对象存储，再执行单条带围栏的条件更新：一旦版本号被推进或租约已过期，条件更新命中 0 行，旧 Worker 安全丢弃本次提交，不会污染发布记录。',
          ),
        ],
        code: {
          language: 'sql',
          filename: 'migrations/014_fenced_job_commit.sql',
          caption: copy(
            'Atomic lease-fenced publication: only the worker holding the active claim_version and unexpired lease can promote artifacts to visible release records.',
            '原子租约围栏提交：仅持有当前有效 claim_version 且未过期租约的 Worker 才能将对象存储产物登记为可见发布记录。',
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
        deepDive: {
          href: '/writing/originmark-layered-architecture/',
          kicker: copy('Extended Engineering Note', '专题展开 · 架构设计'),
          title: copy('Partitioning Control, Native Media, and Neural Compute in OriginMark', 'OriginMark 架构设计：控制面、Rust 媒体核心与神经计算的解耦'),
          note: copy('Full analysis of outbox reconciliation, runtime isolation boundaries, and orthogonal verdict modeling.', '深入拆解 Outbox 状态恢复、多运行时隔离边界与正交核验数据模型。'),
        },
      },
    ),
    section(
      'implementation',
      copy('Core Engineering: Bounded-Memory Rust Media Core & Calibrated Readback', '核心工程实现：有界内存 Rust 媒体管线与校准回读'),
      {
        title: copy('Why Signing Requires Byte-to-Byte Media Verification in Rust', '为什么签发闭环必须落到 Rust 字节级媒体管线'),
        paragraphs: [
          copy(
            'Verifying watermarks only on in-memory float32 tensors ignores three production mutations: 8-bit quantization rounding, ICC/EXIF orientation normalization, and C2PA JUMBF container serialization. Furthermore, untrusted uploads can carry decompression bombs whose compressed size is 2 MB while declaring a 24,000 × 24,000 pixel canvas.',
            '仅在内存浮点张量上回读水印，会漏掉 8-bit 量化舍入、EXIF/ICC 方向与色彩归一化以及 C2PA 容器封装带来的真实字节变化；同时对外上传服务必须抵御解压炸弹（仅数 MB 的压缩包声明数万像素宽高，瞬间打爆内存）。',
          ),
          copy(
            'OriginMark routes encoded bytes through a dedicated Rust Media Core before and after C2PA signing. The pipeline probes container headers against strict dimension and frame-byte ceilings before allocating a single pixel, decodes once into an owned canonical sRGB ImageBuffer, fans out zero-copy immutable slice views across Rayon tasks for classical watermark detection, geometric transforms, and SIMD PSNR/SSIM metrics, and emits a BLAKE3 pixel digest alongside final encoded bytes.',
            'OriginMark 在 C2PA 签名前后都将原始编码字节交由独立的 Rust Media Core 处理：分配内存前先探测容器头并校验宽高与字节上限，单次解码归一化为标准 sRGB 缓冲区，再通过只读切片由 Rayon 零拷贝并行驱动传统水印、几何变换与 SIMD 质量指标计算，最终输出像素 BLAKE3 摘要并交回 Python/C2PA 层完成签后复核。',
          ),
        ],
        figure: 'subsystem-pipeline',
      },
      {
        title: copy('Bounded decode guard and zero-copy Rayon fan-out', '内存上界守卫与只读切片并发审计实现'),
        paragraphs: [
          copy(
            'By enforcing MediaLimits before pixel allocation and borrowing buffer.as_rgb_slice() across parallel stages, the Rust core keeps tail memory predictable under batch workloads and eliminates intermediate NumPy/PIL copies across the FFI boundary.',
            '在分配缓冲区前执行 MediaLimits 溢出校验，并在并行算子间共享 buffer.as_rgb_slice() 只读视图，使批处理场景下的峰值内存严格有界，同时彻底消除了 Python/NumPy 跨语言胶水层的重复拷贝。',
          ),
        ],
        code: {
          language: 'rust',
          filename: 'crates/media-core/src/pipeline.rs',
          caption: copy(
            'Header budget guard, canonical sRGB normalization, and zero-copy parallel watermark + SIMD quality evaluation.',
            '容器头内存预算守卫、标准 sRGB 归一化，以及共享只读切片上的并发水印检测与 SIMD 指标计算。',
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
        deepDive: {
          href: '/writing/originmark-rust-media-pipeline/',
          kicker: copy('Extended Engineering Note', '专题展开 · 媒体管线'),
          title: copy('Designing a Bounded-Memory Rust Media Pipeline for Provenance', '面向图像溯源的有界内存 Rust 媒体管线设计'),
          note: copy('Detailed breakdown of arena memory caps, sRGB canonicalization, and C2PA post-sign re-verification.', '展开讲解内存预算模型、色彩与方向归一化细节，以及 C2PA 签名后字节回读机制。'),
        },
      },
      {
        title: copy('Codec-Aware Threshold Calibration for Neural Readback', '面向编码分布的神经水印阈值校准'),
        paragraphs: [
          copy(
            'A TIDE spectral distance cannot be judged by a hardcoded constant: 8×8 DCT quantization in JPEG shifts null-distribution tails relative to lossless PNGs and natural photographs. OriginMark binds every cutoff to an explicit profile tuple (model hash, sampler steps, inversion steps, Fourier mask), calibrated on 5,000 unmarked images at a 1% false-positive target—and honestly marks unmatched profiles inconclusive while preserving the raw distance.',
            'TIDE 频谱匹配距离不能依赖硬编码经验值：JPEG 的 8×8 分块量化、无损 PNG 与自然摄影图像在无水印分布的尾部存在系统性差异。OriginMark 将阈值严格绑定于（模型哈希、采样步数、反演设置、频域掩码）校准配置——完整配置在 5,000 张无水印图上按 1% 误报率目标标定，并在独立评估中检出全部 1,000 张带水印 PNG；缺失匹配配置时则如实保留原始距离并标记“未定”。',
          ),
        ],
        figure: 'calibration',
        deepDive: {
          href: '/research/tide/',
          kicker: copy('Underlying Research · NeurIPS 2026', '背后研究 · NeurIPS 2026'),
          title: copy('TIDE: Trajectory-Aware Watermark Propagation for Text-to-Image Diffusion Models', 'TIDE：面向文生图扩散模型的轨迹感知水印传播'),
          note: copy('Mathematical formulation of intermediate Fourier injection, orthogonal subspace guidance, and null-prompt inversion.', '查看中间步频域写入、正交子空间引导与空提示词部分反演的完整数学推导与验证。'),
        },
      },
    ),
    section(
      'decisions',
      copy('Verification Boundaries and Engineering Trade-offs', '核验边界与关键工程取舍'),
      {
        decisions: [
          decision(
            'verification',
            copy('Check the exact downloadable bytes', '核验实际交付的最终字节'),
            copy(
              'Candidate PNGs are audited before signing and re-validated after C2PA manifest injection. Pixel hashes, container validity, and watermark readback must all pass on the exact published artifact.',
              '候选 PNG 在签名前先检水印与画质，写入 C2PA 容器后再对最终交付文件重新验签、比对像素哈希并回读载荷，确保封装不引入静默退化。',
            ),
          ),
          decision(
            'boundary',
            copy('Keep evidence channels strictly independent', '不同证据通道严格正交'),
            copy(
              'An unsigned file can still carry verifiable TIDE spectral evidence; a valid C2PA signature can come from an untrusted certificate. Watermark findings alone never overclaim legal authorship.',
              '未签名文件依然可以检出 TIDE 频谱水印，完整签名也可能源自不受信任的证书。系统分项陈述事实，不以单一检出结果过度推断作者或版权归属。',
            ),
          ),
          decision(
            'tradeoff',
            copy('Retry failed items without erasing completed findings', '按项重试，绝不丢弃已完成证据'),
            copy(
              'Detector steps update the parent verification case under a row lock so completed findings survive partial retries; batch publishers export manifests to retry only failed assets.',
              '各检测步骤在父记录锁保护下增量落库，单步超时重试不丢失其余通道已获得的证据；批量发布支持凭清单仅重试失败条目。',
            ),
          ),
          decision(
            'verification',
            copy('Bind every audit report to its submitted byte hash', '核验报告永久绑定送检快照'),
            copy(
              'Reports pin the exact submitted SHA-256, detector profile version, and raw distance. Resized or re-compressed copies must run their own verification record.',
              '每份只读链接、PDF 或 JSON 报告均锁定送检字节哈希与检测配置版本；任何经过缩放或转码的副本必须作为独立快照重新核验。',
            ),
          ),
        ],
      },
    ),
  ],

  'epub-toolkit': [
    section(
      'preview',
      copy('What EPUB Toolkit Builds: A Reversible Compiler for Multi-Volume Ebooks', '项目定位：面向多卷电子书的可逆归档编译工具'),
      {
        paragraphs: [
          copy(
            'Multi-volume ebooks and light-novel series produced by the same publisher almost always share identical internal paths across volumes: OEBPS/Text/chapter01.xhtml, OEBPS/Styles/book.css, and multi-megabyte embedded CJK fonts. Merging them naively either overwrites chapters, bloats archive size by duplicating fonts N times, or breaks internal links and permanently erases original volume boundaries.',
            '同一套多卷电子书或轻小说几乎必然在各卷中复用相同的内部路径（如 OEBPS/Text/chapter01.xhtml、Styles/book.css 以及十几 MB 的嵌入中文字体）。朴素的合并脚本要么直接覆盖同名章节，要么将重型字体重复打包 N 份，要么改坏相对引用并永久抹掉原始分卷边界。',
          ),
          copy(
            'EPUB Toolkit treats merging as a reversible compiler pass running identically in an offline browser PWA, a Node.js CLI, and an independent Python CLI. Authors queue volumes in reading order, choose grouped or continuous navigation, export an EPUBCheck-clean EPUB 3 omnibus, and can split that omnibus back into standalone original volumes at any time without external sidecar files.',
            'EPUB Toolkit 将电子书合并建模为严格可逆的归档编译过程，并在离线可用的浏览器端 PWA、Node.js CLI 与独立 Python CLI 中共享同一套归档契约。读者按阅读顺序排列分卷、选择按卷分组或连续目录即可导出符合 EPUBCheck 的 EPUB 3 合订本，日后无需任何外部记录文件即可无损拆回独立原卷。',
          ),
        ],
      },
      {
        title: copy('Reversible archive lifecycle', '从入队索引到可逆拆分的完整链路'),
        steps: [
          step(
            'collect',
            copy('Lazy Metadata Index', '轻量元数据索引'),
            copy('Read only ZIP central directory, container.xml, OPF manifest, and TOC inside a Worker—leaving heavy images compressed.', '在 Worker 内仅读取 ZIP 中央目录、OPF 包文档与目录树，不提前解压大体积插图。'),
            copy('Kilobyte package ASTs', '数 KB 级各卷结构摘要'),
          ),
          step(
            'merge',
            copy('Namespace, Pool & Rewrite', '隔离、池化与引用重写'),
            copy('Isolate colliding paths per volume, deduplicate identical fonts/images by hash, rewrite relative URIs, and embed merge-record.json.', '按卷隔离同名路径、按哈希去重共享字体插图、重写跨目录相对引用并内嵌合并记录。'),
            copy('EPUB 3 + merge-record.json', 'EPUB 3 合订本与合并记录'),
          ),
          step(
            'restore',
            copy('Lossless Split', '按记录无损拆回'),
            copy('Rehydrate shared assets back to original literal paths and rebuild per-volume OPFs and navigation cleanly.', '将池化资源复制回各卷原始字面路径，重建各卷 OPF 与导航，独立通过校验。'),
            copy('Standalone EPUBs', '独立合规的原卷电子书'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('Bidirectional Archive Architecture Across TypeScript and Python', '贯通浏览器与命令行的双向可逆归档架构'),
      {
        paragraphs: [
          copy(
            'Rather than locking split recovery into a single runtime, EPUB Toolkit defines a language-neutral archive contract stored inside META-INF/epub-toolkit-merge.json. The browser PWA and Node.js CLI share a pure TypeScript compiler core, while an independent Python CLI implements the exact same manifest schema and reference rewriting rules.',
            '为避免拆书能力被绑定在单一运行环境，EPUB Toolkit 在归档内定义了语言无关的带版本清单 META-INF/epub-toolkit-merge.json。浏览器端与 Node.js 共享纯 TypeScript 归档核心，独立的 Python CLI 实现完全一致的清单协议与重写规则。',
          ),
          copy(
            'Every volume entry in the merge record stores its original metadata, literal archive OPF path, spine ordering, and a bidirectional map between omnibus archive paths and original per-volume paths. A table of contents alone can never tell a splitter which pooled font belonged to Volume 1 vs. Volume 2 or where a stylesheet originally lived; the embedded merge record makes round-trip reconstruction exact.',
            '合并记录保存了各卷原始元数据、字面 OPF 路径、章节顺序以及合集路径到原卷路径的双向映射。仅凭合集目录无法唯一逆推原始分卷边界与共享资源归属，而内嵌记录使跨平台无损往返成为确定性操作。',
          ),
        ],
        figure: 'architecture',
      },
      { figure: 'merge-record' },
    ),
    section(
      'implementation',
      copy('Core Engineering: Single-Pass URI Rewriting and Request-Fenced Workers', '核心工程实现：单遍相对 URI 重写与请求围栏 Web Worker'),
      {
        title: copy('Preventing Double-Decoding and Relative Depth Breakage', '彻底根治双次 URI 解码与跨目录层级断裂'),
        paragraphs: [
          copy(
            'Inside a ZIP container, entry names are literal UTF-8 POSIX strings (including spaces, CJK characters, or literal percent signs). Inside XHTML href, SVG xlink:href, EPUB 2 NCX src, and CSS url() tokens, those same targets appear as RFC 3986 percent-encoded relative references with optional ?query and #fragment suffixes. When Volume 2’s OEBPS/Styles/book.css is relocated under v2/ while referencing a pooled image stored once under shared/, both the relative depth and encoding boundary must be resolved with zero ambiguity.',
            '在 ZIP 中央目录中，条目名是未编码的 UTF-8 字面路径（可能含空格、中文甚至字面百分号）；而在 XHTML、SVG、EPUB 2 NCX 与 CSS url() 中，它们则是带可选 ?查询 与 #锚点 的 RFC 3986 百分号编码相对引用。当第 2 卷样式表被移入 v2/ 且指向去重池化后的公共图片时，目录相对深度与编解码边界必须一次算准。',
          ),
          copy(
            'The rewriter enforces a strict single-pass codec boundary: pass through external schemes and pure #fragment anchors untouched, split off query/hash first, decode pathname exactly once for POSIX manifest lookup, fail fast if any internal target is missing, compute the relocated relative POSIX path, and percent-encode output segments once before re-attaching query and hash.',
            '重写器严格执行单进单出契约：外链协议与纯页内锚点直接放行；内部引用先剥离查询参数与片段锚点，仅对路径部分执行一次 URI 解码完成清单寻址；遇到缺失目标立即中止导出；计算出新的相对路径后再单次编码并拼回锚点，绝不损坏含 %25 或中文字符的文件名。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/engine/uri-rewriter.ts',
          caption: copy(
            'Single-pass relative URI rewriting across XHTML, SVG, NCX, and CSS url() without double-decoding bugs.',
            '统一处理 XHTML、SVG、NCX 与 CSS url() 的单遍相对路径重写，杜绝重复解码与悬空引用。',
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
        deepDive: {
          href: '/writing/epub-reversible-omnibus/',
          kicker: copy('Extended Engineering Note', '专题展开 · 归档引擎'),
          title: copy('Reversible EPUB 3 Archives: Namespacing, Asset Pooling, and URI Rewriting', '可逆 EPUB 3 合订本：路径隔离、资源池化与相对引用往返重写'),
          note: copy('Complete walkthrough of OPF 2/3 normalization, CSS url() tokenization, and merge-record schema invariants.', '展开阅读 OPF 2/3 兼容归一化、CSS 引用解析边界与合并记录契约细节。'),
        },
      },
      {
        title: copy('Two-Phase Lazy Inflation and Monotonic Epoch Fencing in Browser Workers', '浏览器端两阶段懒解压与单调 Epoch 请求围栏'),
        paragraphs: [
          copy(
            'Illustrated light-novel queues easily exceed 300 MB across six volumes. Inflating binary entries eagerly on file drop would freeze drag-and-drop UI and exhaust mobile browser memory. EPUB Toolkit therefore splits browser execution into two phases: ingestion parses only kilobyte XML manifests to power 60 fps queue reordering and live TOC preview, while full binary inflation runs sequentially inside a dedicated Web Worker only when exporting.',
            '六卷带插画的轻小说轻松超过 300 MB，若入队时就全量解压会在主线程造成明显卡顿并撑爆移动端标签页内存。因此浏览器端严格拆成两阶段：入队阶段仅在 Worker 中读取数 KB 的 XML 清单支撑 60fps 拖拽排序与即时目录预览；导出阶段才逐卷按需解压二进制内容组装 ZIP Blob。',
          ),
          copy(
            'Because Merge, Split, and Inspect share one workspace and users can cancel mid-export or tweak TOC settings while a worker is busy, cooperative flags are insufficient to interrupt synchronous compression blocks. Calling cancelCurrent() terminates the Web Worker immediately and increments a monotonic activeEpoch so any stale queued postMessage reply is dropped before touching React state.',
            '由于合并、拆分与检查共用工作台，用户随时可能在打包中途取消或修改目录模式，而协作标志位无法打断同步压缩块。cancelCurrent() 会立即终止 Worker 线程并递增单调 activeEpoch，从根源上防止旧线程残余消息覆盖当前状态或复活过期下载链接。',
          ),
        ],
        figure: 'subsystem-pipeline',
        code: {
          language: 'typescript',
          filename: 'src/worker/fenced-client.ts',
          caption: copy(
            'Monotonic epoch fencing paired with immediate worker.terminate() ensures rapid setting edits or cancellation never surface stale archive blobs.',
            '单调 Epoch 围栏配合 worker.terminate() 确保取消或快速修改配置后绝不会回写过期归档 Blob。',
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
        deepDive: {
          href: '/writing/epub-worker-fencing/',
          kicker: copy('Extended Engineering Note', '专题展开 · 前端并发'),
          title: copy('Zero-Jank Browser Archive Processing with Request-Fenced Web Workers', '零卡顿纯前端归档引擎：请求围栏与懒解压的 Web Worker 设计'),
          note: copy('Deep dive into memory budgeting, Blob URL lifecycle cleanup, and worker restart semantics.', '深入拆解浏览器内存水位控制、Blob URL 回收与 Worker 取消语义。'),
        },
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
              'Sources load one volume at a time and inflate on demand. A prototype for raw compressed-entry passthrough was slower on tested illustrated workloads and would have doubled maintenance surface.',
              '源书逐卷加载并按需解压；实测表明压缩流直通原型在插图负载下反而更慢，且需维护两条同步路径，因此收敛为单一清晰引擎。',
            ),
          ),
          decision(
            'boundary',
            copy('Require explicit merge records for Split', '拆分严格依赖显式合并记录'),
            copy(
              'Inspect handles any valid EPUB, while Split requires an embedded merge record because identical TOC trees can come from different source divisions and original OPF paths are literal archive paths.',
              '检查工具兼容任意合法 EPUB，但无损拆分必须依据内嵌合并记录，因为相同目录结构无法唯一反推原始分卷边界与字面 OPF 路径。',
            ),
          ),
          decision(
            'verification',
            copy('Fail fast before offering a broken download', '导出前结构快检，绝不交付残损文件'),
            copy(
              'Missing local references, malformed package XML, or unsupported fixed-layout / media-overlay archives halt export with actionable diagnostics rather than silently emitting invalid EPUBs.',
              '局部引用目标缺失、包 XML 损坏或遇到不支持的固定版式会立即中止导出并给出明确报错，而非交付打不开的电子书。',
            ),
          ),
          decision(
            'verification',
            copy('Verify both omnibus and split outputs via EPUBCheck', '合订本与拆回原卷双向通过 EPUBCheck'),
            copy(
              'Automated round-trip fixtures merge real multi-volume inputs, split them back across both TypeScript and Python engines, and validate every resulting archive independently.',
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
      copy('What Personal Agent Builds: Durable Workflows Across Web, QQ, and WeChat', '项目定位：跨多端渠道的持久化智能体工作台与 Studio'),
      {
        paragraphs: [
          copy(
            'Most personal AI assistants work fine for single-turn chat but fall apart on recurring, multi-step delegation: monitoring arXiv papers or release feeds overnight, pausing halfway for human approval before modifying an external workspace, and delivering cited reading notes back to QQ, WeChat, or a web inbox without duplicating runs after a server restart.',
            '大多数个人智能体只擅长即时单轮对话，一旦涉及长期异步委派便捉襟见肘：夜间定时追踪 arXiv 论文或版本动态、执行到外部写入前暂停等待人工审批、重启后不重复跑任务，并把附带原文引证的阅读笔记稳定送达网页收件箱或绑定的 QQ/微信。',
          ),
          copy(
            'Personal Agent pairs a calm member workspace with a visual authoring Studio. Members approve recurring watches with explicit schedules, quiet hours, and destinations; authors wire agents, tools, and branching workflows in Studio and publish immutable version snapshots so live schedules never break while drafts evolve.',
            'Personal Agent 将日常成员工作台与可视化 Studio 合二为一：成员在绑定身份下确认关注源、排期与免打扰时段；作者在 Studio 中解耦编辑指令、知识源与多步工作流并发布不可变快照——草稿持续迭代的同时，线上排期任务始终稳定运行锁定版本。',
          ),
        ],
      },
      {
        title: copy('Lifecycle of a scheduled source watch', '一次定时关注任务的端到端闭环'),
        steps: [
          step(
            'plan',
            copy('Confirm Scope', '确认计划与授权'),
            copy('Draft in chat, then explicitly confirm sources, local schedule time, quiet hours, and delivery channel.', '在对话中起草任务，再显式确认订阅源、当地排期、免打扰时段与投递渠道。'),
            copy('Version-pinned schedule', '锁定快照的排期计划'),
          ),
          step(
            'execute',
            copy('Checkpoint & Gate', '持久化分步与审批'),
            copy('Commit each completed workflow node to SQLite; suspend cleanly on external writes until approved.', '每个完成节点原子写入 SQLite 检查点；遇到外部写入自动落盘挂起等待审批。'),
            copy('Auditable run trace', '可回放的执行轨迹'),
          ),
          step(
            'deliver',
            copy('Cite & Deliver', '引证交付与回执'),
            copy('Deliver the reading note with original source citations and persist the channel delivery receipt.', '向选定渠道投递附带原文出处的报告，并永久保留运行链接与投递回执。'),
            copy('Cited note + receipt', '带引证笔记与回执'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('Execution & Privacy Architecture: Capability Fences Over SQLite', '系统架构：基于 SQLite 的持久化内核与隐私隔离边界'),
      {
        paragraphs: [
          copy(
            'Running a self-hosted multi-channel runtime requires solving two failure classes simultaneously: crash durability without deploying heavyweight external brokers, and strict privacy scoping when the same engine serves both private member inboxes and multi-member group chats on QQ and WeChat.',
            '自托管多渠道运行时的核心挑战有两点：其一是在不引入重型外部队列集群的前提下实现进程崩溃可恢复；其二是在同一引擎同时接入个人单聊与 QQ/微信群聊时，确保个人记忆与工具权限绝不越界泄露。',
          ),
          copy(
            'Personal Agent enforces a clear capability fence between channel ingress (Web, QQ, WeChat, Studio) and the durable SQLite workflow core. Every request resolves to a bound member identity and a pinned application snapshot; the Pi model runtime executes only as a bounded, stateless turn limited to snapshot-granted read tools; and confirmed personal memories live in an isolated domain accessible exclusively in direct member sessions—never inherited by group channels.',
            'Personal Agent 在多端入口与 SQLite 持久化内核之间设立显式权限围栏：所有请求先解析为绑定成员身份与锁定版本快照；Pi 模型运行时只作为受限的无状态单步计算，仅可调用当前部署授权的只读工具；已确认的个人记忆严格隔离于个人单聊域，群聊上下文绝不继承。',
          ),
        ],
        figure: 'architecture',
      },
      { figure: 'agent-reading-note' },
    ),
    section(
      'implementation',
      copy('Core Engineering: SQLite Step Checkpoints, Idempotent Recovery, and Write Gates', '核心工程实现：SQLite 步骤检查点、幂等恢复与写入审批门控'),
      {
        title: copy('Decoupling Ephemeral Model Turns from Durable Workflow State', '将易失模型回合与持久化工作流状态彻底解耦'),
        paragraphs: [
          copy(
            'If a multi-step agent keeps workflow progress inside an in-memory LLM streaming loop, a process restart—or a human approval arriving four hours later—either drops the task or re-triggers side-effecting tool calls. Personal Agent inverts ownership: SQLite owns the workflow DAG, step leases, outputs, citations, and pending approval payloads, while each Pi model turn terminates as soon as its validated step output commits.',
            '如果把多步进度保存在内存态的 LLM 工具循环里，服务中途重启或人工四小时后才点批准，都会导致上下文丢失甚至重复触发副作用。Personal Agent 反转了控制权：由 SQLite 持有工作流有向图、步骤租约、产物引证与待审批载荷，每次 Pi 模型回合在输出校验落盘后即刻释放。',
          ),
          copy(
            'When a scheduled occurrence fires, a single SQLite transaction creates the child workflow_run under a deterministic idempotency key (task_id, scheduled_for) and marks the parent awaiting_app. After any daemon restart, the scheduler inspects awaiting_app rows, re-attaches to the existing child_run_id instead of spawning duplicates, and re-checks member access rights right before final channel delivery.',
            '当排期触发时，单条 SQLite 事务以 (task_id, scheduled_for) 幂等键原子创建应用子运行并将排期实例置为 awaiting_app。即便守护进程随时重启，恢复逻辑也只会沿 child_run_id 续接既有运行而不重复拉起，并在最终投递前二次复核成员访问权限。',
          ),
        ],
        figure: 'subsystem-pipeline',
      },
      {
        title: copy('Transactional lease-verified checkpoint & approval suspension', '租约校验检查点提交与零占用审批挂起实现'),
        paragraphs: [
          copy(
            'Before writing step results, finalizeStepTurn verifies inside a SQLite transaction that the worker still owns the active lease_token. Read-only steps advance the graph immediately; any step proposing an external write persists its payload digest into write_approvals and parks in awaiting_approval with zero resident worker memory until an authorized reviewer approves.',
            'finalizeStepTurn 在 SQLite 事务内先核验当前 lease_token 是否有效，防止过期进程写入脏状态；只读步骤落盘后立即推进下游节点；任何包含外部写入提案的步骤则持久化操作摘要并转入 awaiting_approval，彻底释放工作线程资源直至审批通过。',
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
        deepDive: {
          href: '/writing/personal-agent-durable-workflows/',
          kicker: copy('Extended Engineering Note', '专题展开 · 持久化工作流'),
          title: copy('Crash-Safe Local Agent Workflows on SQLite: Step Checkpoints and Capability Gates', '基于 SQLite 的崩溃可恢复本地工作流：步骤检查点与权限门控'),
          note: copy('Detailed examination of parent–child run idempotency, capability checking on Pi tool turns, and memory budget ordering.', '深入拆解父子运行幂等关联、Pi 回合权限校验以及个人/群聊上下文预算裁剪策略。'),
        },
      },
      {
        title: copy('Idempotent Parent–Child Re-attachment & Feed Fingerprinting', '父子运行幂等重挂与确定性订阅去重'),
        paragraphs: [
          copy(
            'Deterministic source polling (arXiv, GitHub Releases, RSS) runs ahead of any LLM turn: items are normalized by canonical URL and title/excerpt fingerprint against the last successful snapshot. Even if an optional model commentary step times out or is disabled, raw matched items and original links are still persisted and deliverable.',
            'arXiv、版本动态与 RSS 抓取在进入任何模型回合之前先完成确定性处理：按规范化链接及标题/摘录指纹与上次成功快照比对增量。即便可选的模型点评步骤超时或被关闭，原始增量条目与原文出处依然完整入库并可交付。',
          ),
        ],
        code: {
          language: 'sql',
          filename: 'migrations/009_idempotent_occurrence.sql',
          caption: copy(
            'Idempotency unique index guaranteeing a scheduled watch never spawns duplicate child workflow runs across restarts.',
            '唯一幂等约束确保定时任务在任意重启与重放场景下都不会拉起重复的应用子运行。',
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
    ),
    section(
      'decisions',
      copy('Safety Boundaries and Engineering Trade-offs', '安全边界与工程取舍'),
      {
        decisions: [
          decision(
            'tradeoff',
            copy('Source facts survive an unavailable model', '没有模型解读也能完整交付原始材料'),
            copy(
              'Normalized URL and excerpt fingerprinting run deterministically before model synthesis, keeping matched feeds and citations readable even if LLM generation is skipped.',
              '规范化链接与摘录指纹去重独立于模型摘要运行，即使模型不可用或跳过解读，原始条目与原文引证依然完整保留。',
            ),
          ),
          decision(
            'boundary',
            copy('Reuse watch rules, never reuse authorizations', '复用关注规则，绝不沿用隐私授权'),
            copy(
              'Cloning a working watch keeps its feed URLs and digest filters, while any new schedule cadence, destination channel, or write permission requires explicit re-approval.',
              '复制成熟关注任务可复用来源与过滤规则；但任何排期、收件渠道或外部写入范围变更都须重新确认，免打扰时段照常生效。',
            ),
          ),
          decision(
            'boundary',
            copy('Personal memory never enters group chats', '个人上下文严格隔离于群聊之外'),
            copy(
              'Recent turns take priority, followed chronologically by relevant confirmed personal memories within token budget; members can withdraw memories anytime and group chats never inherit them.',
              '上下文按最近轮次优先、再按相关性与时间序补入已确认记忆；成员可随时撤回记忆，QQ/微信群聊绝不继承个人记忆。',
            ),
          ),
          decision(
            'verification',
            copy('Corrections produce audited sibling runs and fresh receipts', '纠错重跑保留历史并要求新回执'),
            copy(
              'Reviewers record a reason and re-run corrected inputs under the exact same pinned workflow snapshot; both reports remain inspectable and any revised external write requires fresh approval.',
              '复核修正输入后沿用同一版本快照重跑并保留原报告对照；修改后的外部写入生成新摘要，须重新获得审批回执并归入新运行。',
            ),
          ),
        ],
      },
    ),
  ],
};
