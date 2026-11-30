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
  preview: copy('Workflow', '核心工作流'),
  architecture: copy('System topology', '分层系统架构'),
  implementation: copy('Core pipeline & code', '子系统管线与代码设计'),
  decisions: copy('Trade-offs & notes', '工程取舍与技术笔记'),
};

function section(id: keyof typeof sectionLabels, title: Bilingual, ...blocks: CaseBlock[]): CaseSection {
  return { id, label: sectionLabels[id], title, blocks };
}

export const projectHeaders: Record<string, { overview: Bilingual; specs: Bilingual[] }> = {
  originmark: {
    overview: copy(
      'An end-to-end image provenance platform combining TIDE diffusion watermarking, classical frequency marks, and C2PA content credentials—partitioned across a Python/TypeScript control plane, a bounded-memory Rust media core, and GPU neural runtimes.',
      '端到端图像溯源与内容凭证平台：融合 TIDE 扩散生成水印、传统频域水印与 C2PA 数字签名，在架构上解耦 Python/TypeScript 控制面、有界内存的 Rust 媒体核心与 GPU 神经计算运行时。',
    ),
    specs: [
      copy('Image Provenance Platform', '图像溯源平台'),
      copy('Rust · Python / TS · PyTorch · C2PA · PostgreSQL', 'Rust · Python / TS · PyTorch · C2PA · PostgreSQL'),
      copy('Research & Systems', '研究与工程系统'),
    ],
  },
  'epub-toolkit': {
    overview: copy(
      'A reversible EPUB 2/3 omnibus engine running identically in browser Web Workers, Node.js, and a Python CLI—isolating colliding volume paths, pooling identical binary assets, and rewriting relative XHTML/CSS/SVG references without data loss.',
      '跨浏览器 Web Worker、Node.js 与 Python CLI 的可逆 EPUB 2/3 归档引擎：隔离多卷同名路径冲突、去重池化公共字体与插图、精确重写跨层级相对引用，并支持按内嵌记录无损拆回原卷。',
    ),
    specs: [
      copy('Reversible EPUB 2/3 Engine', '可逆 EPUB 2/3 引擎'),
      copy('TypeScript · Web Worker · Python CLI', 'TypeScript · Web Worker · Python CLI'),
      copy('Open Source', '开源软件'),
    ],
  },
  'personal-agent': {
    overview: copy(
      'A self-hosted agent workspace and Studio across Web, QQ, and WeChat backed by durable SQLite step checkpoints—decoupling stateless LLM turns from versioned workflow execution, capability-scoped tools, and human write approvals.',
      '跨网页、QQ 与微信的自托管智能体工作台与 Studio：以 SQLite 持久化步骤检查点为核心，将无状态模型回合与锁定版本的工作流执行、工具权限门控和外部写入人工审批彻底解耦。',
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
      copy('Unified Provenance Across Generation, Release Protection, and Audit', '贯通生成写入、发布前保护与多维核验的工作台'),
      {
        paragraphs: [
          copy(
            'Provenance breaks down when generation, post-hoc signing, and verification live in disconnected scripts. OriginMark unifies all three workflows on a persistent Studio canvas: authors can generate an image with TIDE spectral evidence embedded during denoising, apply post-release protection and C2PA credentials to existing assets, or audit an untrusted file with independent evidence readouts.',
            '如果生成时水印、发布前签名与事后核验分散在孤立的脚本里，一条完整的溯源证据链很容易在格式转换或重传中断裂。OriginMark 在同一套持久化工作台中打通了三类操作：生成阶段通过 TIDE 在扩散轨迹中原生写入水印，发布阶段为既有资产注入水印与 C2PA 签名凭证，核验阶段则对任意来路不明的文件输出正交的证据报告。',
          ),
        ],
      },
      {
        title: copy('End-to-end provenance lifecycle', '端到端溯源生命周期'),
        steps: [
          step(
            'generate',
            copy('In-Generation Mark', '生成时内生写入'),
            copy('Embed TIDE Fourier evidence at step τ with orthogonal trajectory guidance.', '在扩散第 τ 步写入 TIDE 频域图案并施加正交轨迹引导。'),
            copy('Matched clean & marked pair', '配对参照图与带水印图'),
          ),
          step(
            'protect',
            copy('Sign & Re-verify Bytes', '签发与最终字节复核'),
            copy('Normalize pixels in Rust, inject C2PA manifest, and re-verify the final file bytes.', '经 Rust 归一化与 C2PA 签名后，对最终编码字节执行回读复核。'),
            copy('Signed file + fenced release', '签名产物与围栏发布记录'),
          ),
          step(
            'verify',
            copy('Orthogonal Audit', '多通道独立核验'),
            copy('Evaluate spectral distance, payload token, and certificate trust as separate findings.', '分别评估频谱距离、载荷令牌与签名信任链，互不掩盖。'),
            copy('Typed verification report', '结构化核验报告'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('Layered Control, Native Media, and Neural Compute Planes', '控制面、Rust 原生媒体核心与神经计算的分层解耦'),
      {
        paragraphs: [
          copy(
            'Image provenance spans three incompatible execution profiles: I/O-heavy stateful orchestration, CPU/memory-bound container codecs, and GPU-bound neural inference. OriginMark partitions the system into a Python/TypeScript Control Plane above two specialized compute planes—Native Compute in Rust and Neural Compute on PyTorch/CUDA—converging on PostgreSQL, RabbitMQ, and object storage.',
            '图像溯源同时横跨三种截然不同的负载形态：重状态编排的控制流、受限于内存带宽的图像编解码与像素度量，以及受限于显存吞吐的深度学习推理。OriginMark 将平台划分为顶层控制面与左右两个异构计算层——左侧为 Rust 原生计算面，右侧为 PyTorch/CUDA 神经计算面，底层统一收敛于 PostgreSQL、RabbitMQ 与对象存储。',
          ),
          copy(
            'PostgreSQL acts as the transactional coordination backbone via the outbox pattern. Workers claim versioned leases from RabbitMQ dispatches, execute deterministic media or neural adapters, upload immutable artifacts first, and commit final metadata only if their claim_version and lease remain active.',
            'PostgreSQL 通过事务性 Outbox 充当全局状态真值源：Worker 经 RabbitMQ 唤醒后领取带版本号的租约，调用底层媒体或模型运行时，先将不可变产物写入对象存储，最后仅在租约与 claim_version 均有效时原子提交发布记录。',
          ),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy('Inside the Rust Media Pipeline and Lease-Fenced Execution', '深入 Rust 媒体核心管线与租约围栏实现'),
      {
        title: copy('Bounded-memory native media pipeline', '有界内存的 Rust 原生媒体管线'),
        paragraphs: [
          copy(
            'Evaluating watermarks only on in-memory tensors misses subtle mutations introduced during 8-bit quantization, ICC profile conversion, or C2PA JUMBF container serialization. OriginMark routes encoded image bytes through a dedicated Rust Media Core before and after signing.',
            '如果只在内存浮点张量上测试水印，往往会漏掉 8-bit 量化、ICC 色彩转换或 C2PA 容器块写入带来的细微字节偏移。OriginMark 在签发前后均将编码字节送入独立的 Rust Media Core 处理。',
          ),
          copy(
            'The core validates container dimensions against memory ceilings before allocation, decodes into a canonical sRGB Image Buffer, runs classical watermarking, geometric transforms, and SIMD PSNR/SSIM metrics in parallel over borrowed slices, and emits pixel-integrity digests alongside encoded bytes back to the Python/C2PA orchestration layer.',
            '媒体核心在分配内存前先做尺寸与字节上限校验，解码归一化为标准 Image Buffer，随后在只读内存切片上并行执行传统水印、几何变换与 SIMD 质量评估，最后将编码结果与像素完整性摘要一并交回上层编排与 C2PA 模块。',
          ),
        ],
        figure: 'subsystem-pipeline',
      },
      {
        title: copy('Zero-copy buffer audit & fenced SQL commit', '零拷贝像素审计与防脑裂 SQL 提交契约'),
        paragraphs: [
          copy(
            'At the code boundary, two invariants keep the platform deterministic under load: the Rust media core enforces strict byte budgets while sharing immutable pixel views across Rayon tasks, and the PostgreSQL commit query fences out late GPU workers whose leases expired during long diffusion inversions.',
            '在代码实现层，两条核心不变量保证了高负载下的确定性：其一是 Rust 媒体层通过 MediaLimits 拦截畸形大图并在并行算子间零拷贝共享标准像素切片；其二是数据库提交层通过条件更新拦截因 GPU 长尾延迟而租约过期的旧 Worker，杜绝脏写覆盖。',
          ),
        ],
        code: {
          language: 'rust',
          filename: 'crates/media-core/src/pipeline.rs',
          caption: copy(
            'Header budget guard, canonical sRGB normalization, and parallel watermark + SIMD metric execution over shared slice views.',
            '头部内存预算守卫、标准 sRGB 归一化，以及在共享只读切片上并行执行水印检测与 SIMD 指标计算。',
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
        pixel_sha256: buffer.pixel_sha256(),
        media_metadata: meta,
        watermark: wm_finding?,
        metrics,
    })
}`,
        },
      },
      {
        paragraphs: [
          copy(
            'For TIDE verification, decision thresholds are pinned to explicit calibration profiles (model hash, sampler steps, inversion steps, and Fourier mask). Calibrated on 5,000 unmarked images at a 1% false-positive target, the detector separates unmarked JPEG/PNG cohorts cleanly while leaving uncalibrated configurations explicitly inconclusive rather than guessing.',
            '在神经水印回读侧，TIDE 的判定阈值与（模型版本、采样步数、反演步数、频域掩码）严格绑定。完整配置基于 5,000 张无水印样本在 1% 误报率目标下完成校准；遇到缺少匹配校准配置的输入时，系统保留原始频谱距离并将结论标为“未定”，避免跨分布误判。',
          ),
        ],
        figure: 'calibration',
      },
    ),
    section(
      'decisions',
      copy('Verification Boundaries and Engineering Deep-Dives', '核验边界、工程取舍与系列技术文章'),
      {
        decisions: [
          decision(
            'verification',
            copy('Verify the exact downloadable bytes', '核验实际交付的最终字节'),
            copy(
              'Candidate PNGs are checked before C2PA signing and re-verified after manifest injection so container serialization can never silently degrade watermark recoverability or pixel hashes.',
              '候选图像在签名前检验水印与质量，写入 C2PA 容器后再对最终文件重新验签、比对像素哈希并回读载荷，防止序列化过程静默破坏证据。',
            ),
          ),
          decision(
            'boundary',
            copy('Orthogonal evidence channels', '多维证据通道正交呈现'),
            copy(
              'Zero-bit TIDE detection, multi-bit payload lookup, C2PA signature validity, and certificate trust are stored and displayed independently—never collapsed into an ambiguous pass/fail badge.',
              '零比特 TIDE 检出、载荷令牌查询、C2PA 签名完整性与签发者信任链各自独立出据——绝不混同成含糊的单一“真伪”标签。',
            ),
          ),
          decision(
            'tradeoff',
            copy('Isolate heterogeneous runtimes', '隔离异构计算运行时'),
            copy(
              'CPU-resident TrustMark workers can be killed on timeout, PixelSeal dynamically micro-batches on Ray Serve, and byte codecs stay in bounded-memory Rust.',
              '常驻 CPU 子进程支持超时强杀，PixelSeal 经 Ray Serve 动态凑批跑满 GPU，高带宽编解码固定在内存受控的 Rust 管线内。',
            ),
          ),
          decision(
            'verification',
            copy('Input-bound immutable audit snapshots', '绑定输入快照的不可变核验'),
            copy(
              'Every verification report pins the submitted SHA-256, detector profile version, and raw distance; re-encoded or resized derivatives require their own distinct audit record.',
              '每份核验报告永久绑定送检字节哈希、检测器配置版本与原始距离；任何缩放或转码后的派生文件都必须作为新快照独立送检。',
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
      copy('Lossless Multi-Volume Merging, Inspection, and Volume Recovery', '多卷电子书的无损合并、结构检查与原卷还原'),
      {
        paragraphs: [
          copy(
            'Combining a multi-volume book series into a single omnibus EPUB makes cross-volume reading and full-text search effortless, yet naive mergers routinely overwrite colliding chapter filenames, duplicate multi-megabyte fonts, or permanently destroy volume boundaries. EPUB Toolkit treats omnibus creation as a strictly reversible compiler pass across Merge, Split, and Inspect.',
            '将一套多卷电子书合成单册合订本能显著改善跨卷阅读与全文检索体验，但粗暴的合并工具往往会覆盖同名章节、重复打包十几 MB 的字体，甚至永久抹去分卷边界。EPUB Toolkit 将合订本构建设计为完全可逆的归档编译过程，在一个工作台内提供合并、拆分与结构检查。',
          ),
        ],
      },
      {
        title: copy('Reversible archive lifecycle', '可逆归档处理流程'),
        steps: [
          step(
            'collect',
            copy('Lazy Index', '轻量元数据索引'),
            copy('Read OPF manifests, spines, and TOC trees in a Worker without inflating media.', '在 Worker 中仅解析 OPF 清单、阅读顺序与目录树，不提前解压大图。'),
            copy('Per-volume package ASTs', '各卷包结构摘要'),
          ),
          step(
            'merge',
            copy('Namespace & Pool', '路径隔离与资源池化'),
            copy('Isolate colliding XHTML paths, deduplicate byte-identical fonts/images, and rewrite relative URLs.', '隔离同名章节路径、按内容哈希去重公共字体插图，并重写跨目录相对引用。'),
            copy('EPUB 3 + merge-record.json', 'EPUB 3 合订本与合并记录'),
          ),
          step(
            'restore',
            copy('Lossless Split', '按记录无损拆回'),
            copy('Rehydrate pooled assets back to original per-volume paths and rebuild standalone OPFs.', '将共享资源还原至各卷原始字面路径，重建独立可通过校验的分卷。'),
            copy('EPUBCheck-clean volumes', '通过校验的独立原卷'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('One Archive Contract Across Browser Worker, Node, and Python CLI', '贯通浏览器 Worker、Node 与 Python CLI 的统一归档架构'),
      {
        paragraphs: [
          copy(
            'EPUB Toolkit shares a deterministic TypeScript archive core between the offline-capable Web PWA and the Node.js CLI, paired with an independent Python CLI implementation that reads and writes the exact same versioned META-INF/epub-toolkit-merge.json contract. A book merged in the browser on an iPad can be split back into standalone volumes years later from a terminal script.',
            'EPUB Toolkit 在离线优先的 Web 应用与 Node.js 命令行之间共享同一套纯 TypeScript 归档核心，同时提供独立的 Python CLI 实现，双方共同遵循带版本号的 META-INF/epub-toolkit-merge.json 归档契约。在平板浏览器里合成的合订本，日后随时可以用命令行脚本无损拆回原卷。',
          ),
        ],
        figure: 'architecture',
      },
      { figure: 'merge-record' },
    ),
    section(
      'implementation',
      copy('Inside the Reference Rewriter and Request-Fenced Worker Pipeline', '相对引用重写核心与请求围栏 Worker 管线'),
      {
        title: copy('Deterministic path isolation, asset pooling, and URI rewriting', '确定性路径隔离、内容寻址去重与单次 URI 重写'),
        paragraphs: [
          copy(
            'When two volumes both contain OEBPS/Styles/book.css referencing ../Images/ornament.png, pooling identical image bytes under a canonical path changes the relative directory depth from Volume 2’s relocated stylesheet. Meanwhile, ZIP entry names are raw UTF-8 strings while XHTML/SVG/CSS references are RFC 3986 percent-encoded strings with optional #fragment identifiers.',
            '当两卷书都包含引用了 ../Images/ornament.png 的 OEBPS/Styles/book.css，且相同字节的插图被去重池化后，第 2 卷样式表到目标资源的相对目录层级就会发生改变。同时，ZIP 归档条目使用未编码的 UTF-8 字面路径，而 XHTML、SVG 与 CSS 引用则是带可选 #锚点 的百分号编码 URI。',
          ),
          copy(
            'The rewrite pipeline parses OPF 2/3 manifests, hashes binary payloads to pool byte-identical assets of matching media-type, decodes each relative URI path exactly once for POSIX lookup, computes the relocated relative path, and re-encodes path segments while preserving query strings and fragment anchors intact.',
            '重写管线解析各卷 OPF 2/3 清单，对同媒体类型的二进制资源按哈希池化去重；在解析局部引用时严格执行“剥离锚点 → 单次 URI 解码 → 映射表寻址 → 计算新相对路径 → 编码还原并拼回锚点”，彻底避免含百分号或中文文件名在往返转换中损坏。',
          ),
        ],
        figure: 'subsystem-pipeline',
      },
      {
        title: copy('Single-pass relative reference resolver', '单遍相对引用解析与重写实现'),
        paragraphs: [
          copy(
            'The core URI rewriter handles XHTML href/src, SVG xlink:href, EPUB 2 NCX src, and CSS url(...) tokens uniformly. Any missing internal target aborts assembly before producing a broken download, while external http/https/mailto/data URIs pass through untouched.',
            '核心重写器统一处理 XHTML、SVG、EPUB 2 NCX 与 CSS url(...) 中的相对引用：外部协议与页内纯锚点原样放行，任何缺失的内部引用目标都会在打包写出前触发快速失败，绝不向用户交付损坏的电子书。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/engine/uri-rewriter.ts',
          caption: copy(
            'Resolving percent-encoded document references against literal POSIX ZIP entries without double-decoding bugs.',
            '在字面 ZIP 路径与百分号编码文档引用之间执行精确的单次转换与跨层级重写。',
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
    ),
    section(
      'decisions',
      copy('Format Invariants and Engineering Deep-Dives', '格式边界、工程取舍与系列技术文章'),
      {
        decisions: [
          decision(
            'tradeoff',
            copy('Two-phase lazy inflation in Web Workers', '两阶段按需解压保证界面帧率'),
            copy(
              'Queueing books parses only small XML/TOC entries; multi-megabyte images and fonts are inflated sequentially only at export time, keeping reordering smooth on mobile browsers.',
              '入队仅读取数 KB 的 XML 与目录结构，大体积插画与字体推迟到导出阶段逐卷按需解压，确保移动端拖拽排序依然丝滑。',
            ),
          ),
          decision(
            'boundary',
            copy('Require explicit merge records for Split', '拆分严格依赖显式合并记录'),
            copy(
              'Inspect works on any valid EPUB, whereas Split requires an embedded merge record because TOC hierarchy alone cannot uniquely reconstruct original OPF paths and pooled asset ownership.',
              '检查工具支持任意合规 EPUB，而无损拆分严格要求内嵌合并记录——因为仅凭目录层级无法唯一逆推原始 OPF 字面路径与共享资源归属。',
            ),
          ),
          decision(
            'verification',
            copy('Epoch-fenced worker cancellation', '基于 Epoch 围栏的异步取消'),
            copy(
              'Cancelling an export terminates the Web Worker immediately and increments a monotonic request epoch so late postMessage payloads can never overwrite active state.',
              '取消任务会立即终止 Worker 线程并递增请求 Epoch，从根本上杜绝残余异步消息回写污染当前工作台状态。',
            ),
          ),
          decision(
            'verification',
            copy('Fail fast & validate with EPUBCheck', '导出前结构快检与 EPUBCheck 验证'),
            copy(
              'Malformed package XML, missing local targets, or unsupported fixed-layout overlays halt export cleanly; both merged omnibuses and restored volumes validate cleanly under EPUBCheck.',
              '包文档损坏、局部引用缺失或遇到不支持的固定版式会立即中止导出；合成的合订本与拆回的原卷均独立通过 EPUBCheck 校验。',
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
      copy('Recurring Research Watches, Authoring Studio, and Cited Delivery', '跨渠道定时追踪、Studio 编排与带引证报告投递'),
      {
        paragraphs: [
          copy(
            'Personal Agent pairs a calm member inbox (accessible across Web, QQ, and WeChat) with a full workflow Studio. Members delegate recurring topic watches—such as tracking arXiv papers, software releases, or technical docs—and receive structured reading notes whose citations trace directly back to the exact workflow run and source passage.',
            'Personal Agent 将面向日常使用的多端个人工作台（支持网页、QQ 与微信）与面向构建者的 Studio 结合在一起。成员可以交办周期性的文献、版本发布或技术文档追踪任务，收到的每份阅读笔记都附有精确原文引证，并支持一键回溯背后的当次运行轨迹。',
          ),
          copy(
            'In Studio, authors configure capabilities, bind knowledge sources, wire multi-step workflows, and publish immutable snapshots—allowing members to run stable versions on a schedule while authors iterate safely on drafts.',
            '在 Studio 中，作者将模型参数、知识库和工具权限与工作流拓扑解耦编辑，并发布不可变版本快照——作者修改草稿的同时，线上排期任务依然稳定运行已锁定的发布版本。',
          ),
        ],
      },
      {
        title: copy('Lifecycle of a scheduled watch', '一次定时关注任务的完整闭环'),
        steps: [
          step(
            'plan',
            copy('Approve Scope', '确认计划与边界'),
            copy('Bind sources, schedule cadence, quiet hours, and target channel under member identity.', '在绑定身份下确认订阅源、执行排期、免打扰时段与收件渠道。'),
            copy('Version-pinned schedule', '锁定快照的排期计划'),
          ),
          step(
            'execute',
            copy('Checkpoint Run', '持久化分步执行'),
            copy('Advance DAG steps in SQLite; gate external writes on explicit human approval.', '在 SQLite 中逐步提交检查点，外部写入操作自动挂起等待人工审批。'),
            copy('Auditable run trace', '可回放的执行轨迹'),
          ),
          step(
            'deliver',
            copy('Cite & Deliver', '引证投递与回执'),
            copy('Deliver the report with source links and persist the channel delivery receipt.', '向目标渠道投递带原文出处的报告，并记录投递回执。'),
            copy('Cited note + receipt', '带引证笔记与回执'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('Identity, Durable SQLite Execution, and Scoped Agent Runtime', '统一身份控制面、SQLite 持久化内核与受限运行时'),
      {
        paragraphs: [
          copy(
            'Self-hosted agent tools often collapse when a long-running workflow restarts or when personal chat context leaks into group channels. Personal Agent separates the system into an Identity & Studio Plane, a Durable Workflow Core backed by transactional SQLite checkpoints, and a Scoped Agent Runtime wrapping stateless Pi model turns.',
            '自托管智能体最常见的两类隐患，是进程重启导致长耗时任务重复执行，以及多渠道接入时个人隐私上下文泄露到群聊。Personal Agent 在架构上划分为顶层多端身份与 Studio 控制面、基于 SQLite 检查点的持久化工作流核心，以及严格受权限约束的 Agent 运行时。',
          ),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy('Inside the SQLite Checkpoint Engine and Capability Adapter', '深入 SQLite 检查点状态机与工具权限门控实现'),
      {
        title: copy('Crash-safe step checkpoints and approval gates', '崩溃可恢复的步骤检查点与外部写入审批管线'),
        paragraphs: [
          copy(
            'Instead of keeping multi-step progress inside an ephemeral LLM conversation loop, every workflow node claims a short-lived step lease in SQLite. Read tools execute only against resources granted to the published snapshot; if a step proposes an external write, the engine persists the proposed payload digest, transitions the step to awaiting_approval, and releases worker resources cleanly until the reviewer approves.',
            '系统不把多步执行状态寄存在易失的模型上下文里，而是为每个工作流节点在 SQLite 中分配带租约的步骤锁。只读工具严格限制在当前应用快照授权的数据源内；一旦节点请求外部写入，引擎立即持久化待写载荷摘要并将步骤置为 awaiting_approval，释放工作线程资源，直至人工审批通过后从断点无缝恢复。',
          ),
        ],
        figure: 'subsystem-pipeline',
      },
      {
        title: copy('Fenced step commit and idempotent child-run linking', '租约校验检查点提交与父子运行幂等关联'),
        paragraphs: [
          copy(
            'Each scheduled occurrence links atomically to its spawned workflow_run via a deterministic idempotency key. If the daemon restarts while an application run is mid-flight, the scheduler re-attaches to the existing child run rather than spawning duplicates, and step commits verify the active lease token inside a SQLite transaction.',
            '每次排期触发时，调度器通过唯一幂等键在同一事务中建立排期实例与应用子运行的双向关联。即便守护进程在任务运行中途重启，恢复逻辑也会自动重挂到既有子运行而非重复拉起；所有步骤落盘均在 SQLite 事务内核对当前 lease_token。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/runtime/step-runner.ts',
          caption: copy(
            'Transactional SQLite checkpoint commit with lease verification and automatic suspension on external write proposals.',
            '在 SQLite 事务内校验步骤租约令牌，并对包含外部副作用的操作自动转入持久态审批门控。',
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
      { figure: 'agent-reading-note' },
    ),
    section(
      'decisions',
      copy('Safety Boundaries and Engineering Deep-Dives', '安全边界、工程取舍与系列技术文章'),
      {
        decisions: [
          decision(
            'tradeoff',
            copy('Preserve raw source diffs even if LLM fails', '模型不可用时仍完整保留原始增量'),
            copy(
              'arXiv, RSS, and release feeds are deduplicated by normalized URL and content fingerprint first; raw matched items and links remain readable even when optional model synthesis is skipped.',
              'arXiv、RSS 与版本动态先按规范化链接和内容指纹做确定性去重落库；即便模型摘要超时或跳过，原始增量条目与出处链接依然完整可读。',
            ),
          ),
          decision(
            'boundary',
            copy('Reuse watch templates, never authorizations', '复用关注模板，绝不沿用隐私授权'),
            copy(
              'Cloning a watch reuses feed URLs and filter rules, but any change to schedule cadence, recipient channel, or external write scope requires fresh owner confirmation.',
              '复制关注任务仅复用订阅源与过滤规则；任何排期频率、接收渠道或外部写入范围的变更都必须由当前成员重新确认。',
            ),
          ),
          decision(
            'boundary',
            copy('Strict personal vs. group memory isolation', '个人记忆与群聊上下文严格隔离'),
            copy(
              'Confirmed personal memories and linked tasks are assembled only in direct member sessions; group chats on QQ or WeChat never inherit private member memory.',
              '已确认的个人记忆与关联私有任务仅在成员个人会话中按预算装配，QQ 与微信群聊绝不继承任何个人记忆上下文。',
            ),
          ),
          decision(
            'verification',
            copy('Corrections spawn audited sibling runs', '纠错重跑保留完整历史与新回执'),
            copy(
              'Re-running a report with corrected inputs pins the same workflow snapshot, preserves the prior report for comparison, and requires a new approval receipt for any modified write.',
              '修正输入重新运行时沿用同一工作流版本并保留原报告对照；任何修改了参数的外部写入都会生成新摘要，必须重新获得审批回执。',
            ),
          ),
        ],
      },
    ),
  ],
};
