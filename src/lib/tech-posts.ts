export type BilingualText = {
  en: string;
  zh: string;
};

export type TechCodeBlock = {
  language: 'rust' | 'typescript' | 'python' | 'sql';
  filename: string;
  caption: BilingualText;
  code: string;
};

export type TechDiagramRef =
  | 'originmark-macro'
  | 'originmark-media-core'
  | 'epub-macro'
  | 'epub-rewrite-core'
  | 'agent-macro'
  | 'agent-checkpoint-core';

export type TechPostSection = {
  id: string;
  heading: BilingualText;
  paragraphs: BilingualText[];
  diagram?: TechDiagramRef;
  code?: TechCodeBlock;
  takeaways?: BilingualText[];
};

export type TechPost = {
  slug: string;
  projectSlug: 'originmark' | 'epub-toolkit' | 'personal-agent';
  relatedPaperSlug?: 'tide';
  category: 'Systems & Engineering';
  date: string;
  readingMinutes: number;
  tags: string[];
  title: BilingualText;
  subtitle: BilingualText;
  summary: BilingualText;
  sections: TechPostSection[];
};

export const techPosts: TechPost[] = [
  {
    slug: 'originmark-layered-architecture',
    projectSlug: 'originmark',
    relatedPaperSlug: 'tide',
    category: 'Systems & Engineering',
    date: '2026-10',
    readingMinutes: 8,
    tags: ['OriginMark', 'Architecture', 'PostgreSQL', 'Rust', 'PyTorch'],
    title: {
      en: 'Partitioning Control, Native Media, and Neural Compute in OriginMark',
      zh: 'OriginMark 架构设计：控制面、Rust 媒体核心与神经计算的解耦',
    },
    subtitle: {
      en: 'Why image provenance cannot live inside a single API worker, and how lease-fenced state keeps multi-runtime execution consistent.',
      zh: '为什么图像溯源不能塞进单体 Web Worker，以及如何通过租约围栏保证异构运行时的一致性。',
    },
    summary: {
      en: 'Separating Python/TypeScript workflow orchestration from a bounded-memory Rust media pipeline and GPU neural inference, backed by transactional outbox dispatch and independent verification verdicts.',
      zh: '将业务控制面与有界内存的 Rust 媒体管线、GPU 神经推理拆分为独立计算层，配合事务性 Outbox 与多通道独立核验契约。',
    },
    sections: [
      {
        id: 'monolith-failure',
        heading: {
          en: 'Why Provenance Pipelines Break Monolithic Workers',
          zh: '单体 Worker 在图像溯源场景下的结构性瓶颈',
        },
        paragraphs: [
          {
            en: 'An image provenance request looks deceptively simple from the outside: accept an image or prompt, embed or verify a watermark, attach cryptographic credentials, and return a report. In a prototype, all four steps often sit inside one Python worker process. Under real workloads, however, those steps pull the runtime in incompatible directions.',
            zh: '从外部接口看，一次图像溯源请求似乎只是“上传或生成图片、写入或检测水印、附加签名凭证、返回报告”。在原型阶段，这几步往往被放在同一个 Python Worker 进程里；但一旦进入真实负载，不同阶段对运行时的要求其实是彼此冲突的。',
          },
          {
            en: 'Codec decoding, EXIF/ICC normalization, classical frequency-domain watermarking, and pixel-level SSIM/PSNR checks are CPU- and memory-bandwidth bound; running them in Python creates transient buffer copies and GIL contention. Conversely, TIDE partial inversion and PixelSeal/TrustMark detectors are accelerator-bound or require isolated resident processes with pinned tensor environments. Mixing both with database transactions means a stalled GPU batch or a malformed PNG container can block lease heartbeats and leave publication state ambiguous.',
            zh: '图像编解码、色彩与元数据归一化、传统频域水印以及像素级指标计算属于典型的内存带宽与 CPU 密集型任务，在 Python 中拼接极易产生多余的缓冲区拷贝与锁竞争；而 TIDE 反演、PixelSeal 批处理与 TrustMark 检测则依赖受控的 CUDA/CPU 模型环境。若将它们与数据库事务混在同一进程中，一次慢速推理或异常容器解析就可能拖垮租约续期，导致发布记录处于半完成状态。',
          },
        ],
        diagram: 'originmark-macro',
      },
      {
        id: 'three-planes',
        heading: {
          en: 'Three Planes with Explicit Data Contracts',
          zh: '三层职责边界与显式数据契约',
        },
        paragraphs: [
          {
            en: 'OriginMark splits the platform into a Control Plane and two specialized compute planes over shared durable storage. The Control Plane (FastAPI + TypeScript Studio) owns authentication, immutable input snapshots, version routing, and event streaming, but never decodes media buffers or loads model checkpoints.',
            zh: 'OriginMark 将系统划分为顶层控制面与左右两个专用计算面，底层统一收敛至持久化存储。控制面（Python FastAPI 与 TypeScript Studio）只负责身份鉴权、不可变输入快照、算法版本路由与事件流推送，不直接触碰像素缓冲区或模型权重。',
          },
          {
            en: 'Deterministic byte-level work moves into Native Compute: a Rust media core compiled both as a service library and as WASM/native SDK bindings for classical watermarks, canonical image normalization, and SIMD quality metrics. Learned generation and detection stay in Neural Compute, where Ray Serve micro-batches compatible GPU requests for PixelSeal while TIDE runs behind a version-pinned latent/file contract.',
            zh: '确定性的字节级处理下沉至 Native Compute：由 Rust 实现统一的媒体管线、传统水印、SIMD 质量度量，并复用于服务端与 WASM/原生 SDK。深度学习生成与检测则集中在 Neural Compute：PixelSeal 通过 Ray Serve 做动态微批处理，TIDE 在锁定采样与反演超参的受控环境中运行。',
          },
        ],
      },
      {
        id: 'fenced-publication',
        heading: {
          en: 'Transactional Outbox and Lease-Fenced Commits',
          zh: '事务性 Outbox 与带租约围栏的结果提交',
        },
        paragraphs: [
          {
            en: 'Splitting compute across queues introduces a classic distributed-systems hazard: a worker claims a GPU job, stalls past its visibility timeout, and finishes moments after a reconciliation sweep has already reassigned the job to a second worker. Without fencing, the late worker can overwrite artifacts or emit duplicate release records.',
            zh: '引入异步消息与多运行时后，最核心的一致性风险在于“迟到的旧 Worker”：Worker A 领取推理任务后因长尾延迟错过了续租，恢复协程推进版本号并将任务重排给 Worker B；若缺少写围栏，稍后算完的 Worker A 就会覆盖产物或写出重复的发布记录。',
          },
          {
            en: 'OriginMark treats PostgreSQL—not RabbitMQ—as the source of truth. Job creation writes the Run, Job, and outbox row atomically. Every claim increments claim_version, and final publication verifies both ownership and active lease state in a single conditional update before exposing artifacts to Studio.',
            zh: 'OriginMark 将状态真值严格收敛在 PostgreSQL 而非消息队列中：创建任务时在同一事务内写入 Run、Job 与 Outbox；每次领取递增 claim_version；产物落盘对象存储后，必须通过校验版本号与租约有效期的条件更新，才能将结果提升为可见状态。',
          },
        ],
        code: {
          language: 'sql',
          filename: 'migrations/014_fenced_job_commit.sql',
          caption: {
            en: 'Conditional publication query: a late worker with a superseded claim_version updates zero rows and aborts cleanly.',
            zh: '带围栏的提交更新：持有过期 claim_version 的慢速 Worker 会因匹配不到有效行而安全放弃提交。',
          },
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
        id: 'independent-verdicts',
        heading: {
          en: 'Modeling Evidence Channels Independently',
          zh: '将水印检出、载荷回读与加密签名建模为正交证据',
        },
        paragraphs: [
          {
            en: 'A recurring design mistake in provenance tools is collapsing verification into a single green checkmark. In practice, cryptographic manifests (C2PA) and signal-space watermarks fail in completely different ways: social platforms strip C2PA JUMBF metadata on upload while leaving TIDE spectral evidence intact, whereas a valid C2PA signature may be attached by an untrusted self-signed certificate to an unwatermarked image.',
            zh: '许多溯源工具容易犯的一个设计错误，是把核验结果压缩成单一的“通过 / 未通过”。事实上，密码学凭证（C2PA）与信号域水印面对的是完全不同的失效模式：社交平台重编码会直接剥离容器元数据，但图像潜空间里的 TIDE 水印依然存在；反过来，一张没有水印的图片也可能带有格式合法但签发者不受信任的签名。',
          },
          {
            en: 'OriginMark stores and renders zero-bit watermark distance, multi-bit payload lookup, signature integrity, and certificate trust as separate typed findings tied to the exact submitted byte hash—reporting what the file actually proves without overclaiming authorship.',
            zh: '因此在数据模型与报告界面上，OriginMark 将零比特水印距离、多比特载荷匹配、签名完整性与证书信任链保存为绑定输入字节哈希的四项独立结论——只陈述证据本身能证明的事实，不在缺失校准或证书链时做过度推断。',
          },
        ],
      },
    ],
  },
  {
    slug: 'originmark-rust-media-pipeline',
    projectSlug: 'originmark',
    category: 'Systems & Engineering',
    date: '2026-11',
    readingMinutes: 7,
    tags: ['OriginMark', 'Rust', 'SIMD', 'C2PA', 'Image Pipeline'],
    title: {
      en: 'Designing a Bounded-Memory Rust Media Pipeline for Provenance',
      zh: '面向图像溯源的有界内存 Rust 媒体管线设计',
    },
    subtitle: {
      en: 'Canonical pixel normalization, parallel watermark/metric stages, and why signing requires re-verifying the final encoded bytes.',
      zh: '像素解码归一化、并行水印与质量算子，以及为什么签发前必须回读最终编码字节。',
    },
    summary: {
      en: 'Inside OriginMark’s Rust Media Core: enforcing memory budgets on untrusted uploads, sharing normalized buffers across watermark and SIMD quality stages, and verifying final C2PA-signed files.',
      zh: '拆解 OriginMark 的 Rust 媒体核心：对不可信输入实施内存预算控制，在水印、变换与指标阶段共享标准像素缓冲区，并对签名后的最终文件做闭环复核。',
    },
    sections: [
      {
        id: 'bytes-not-tensors',
        heading: {
          en: 'Why Provenance Must Verify Final Container Bytes',
          zh: '为什么不能只核验内存张量，而必须核验最终文件字节',
        },
        paragraphs: [
          {
            en: 'Research code typically evaluates watermarks on float32 tensors in memory right after generation. Production publishing has at least three additional serialization steps: quantizing floats to 8-bit sRGB channels, encoding PNG/WebP chunks, and injecting C2PA JUMBF manifests into the container structure.',
            zh: '学术代码通常直接在生成后的内存浮点张量上评估水印；但在生产签发链路中，张量还要经历量化为 8-bit 像素、PNG/WebP 容器编码以及写入 C2PA JUMBF 元数据块等多次序列化。',
          },
          {
            en: 'Any color-profile conversion, premultiplied-alpha rounding, or inadvertent re-encoding during signing invalidates either the cryptographic pixel hash or a fragile signal threshold. OriginMark therefore structures media handling around an explicit byte-to-byte pipeline that re-decodes and verifies the exact artifact bytes destined for download.',
            zh: '其间任何一次色彩空间转换、Alpha 预乘舍入或签名工具链的隐式重编码，都会破坏密码学像素哈希或抬高信号域误报。为此，OriginMark 用独立的 Rust Media Core 统一接管从原始编码字节到最终签发字节的完整闭环。',
          },
        ],
        diagram: 'originmark-media-core',
      },
      {
        id: 'rust-core-layout',
        heading: {
          en: 'Single-Decode Buffer Sharing and Bounded Memory',
          zh: '单次解码、只读切片共享与严格内存上界',
        },
        paragraphs: [
          {
            en: 'Untrusted uploads can carry decompression bombs—a 2 MB PNG header advertising a 24,000 × 24,000 canvas would allocate over 2 GB of raw RGBA memory if decoded naively. Before allocating pixel storage, the Rust decoder inspects container headers against explicit dimension and byte ceilings.',
            zh: '面向外部上传的服务首先要防御解压炸弹：一个仅数 MB 的压缩包若声明超大宽高，朴素解码会瞬间分配数 GB 的原始像素内存。Rust Media Core 在分配缓冲区前先解析容器头部，对宽高、通道数与单次批处理内存实施硬性上界检查。',
          },
          {
            en: 'Once decoded and normalized into a canonical planar/interleaved RGB buffer (with orientation and ICC profile resolved deterministically), Watermark extraction, test Transforms, and SIMD perceptual Metrics (PSNR/SSIM) operate over immutable slice views of the same buffer via Rayon—eliminating intermediate Python/NumPy copies.',
            zh: '解码并完成方向与色彩归一化后，管线生成统一所有权的 ImageBuffer。随后的传统水印读写、鲁棒性变换以及 SIMD 加速的 PSNR/SSIM 质量评估通过只读切片并发访问同一块连续内存，彻底消除了跨语言绑定时的多份数组拷贝。',
          },
        ],
        code: {
          language: 'rust',
          filename: 'crates/media-core/src/pipeline.rs',
          caption: {
            en: 'Bounded-memory decode and zero-copy fan-out across watermark verification and pixel-integrity digesting.',
            zh: '带内存上限校验的解码入口，以及在水印检测与质量度量之间复用只读像素视图。',
          },
          code: `pub struct MediaLimits {
    pub max_dimension: u32,
    pub max_frame_bytes: usize,
}

pub struct NormalizedImage {
    pub width: u32,
    pub height: u32,
    pub srgb_bytes: Box<[u8]>,
    pub pixel_blake3: [u8; 32],
}

pub fn inspect_and_verify(
    encoded: &[u8],
    limits: &MediaLimits,
    wm: &dyn ClassicalWatermark,
    reference: Option<&NormalizedImage>,
) -> Result<MediaAudit, MediaError> {
    let header = probe_header(encoded)?;
    let required = (header.width as usize)
        .checked_mul(header.height as usize)
        .and_then(|px| px.checked_mul(3))
        .ok_or(MediaError::DimensionOverflow)?;

    if header.width > limits.max_dimension
        || header.height > limits.max_dimension
        || required > limits.max_frame_bytes
    {
        return Err(MediaError::BudgetExceeded { required, cap: limits.max_frame_bytes });
    }

    let frame = decode_canonical_srgb(encoded)?;
    let (wm_score, quality) = rayon::join(
        || wm.detect(&frame.srgb_bytes, frame.width, frame.height),
        || reference.map(|ref_img| simd_metrics::psnr_ssim(&ref_img.srgb_bytes, &frame.srgb_bytes)),
    );

    Ok(MediaAudit {
        pixel_blake3: frame.pixel_blake3,
        watermark: wm_score?,
        quality,
    })
}`,
        },
      },
      {
        id: 'cohort-calibration',
        heading: {
          en: 'Codec-Aware Threshold Calibration',
          zh: '面向编码格式的检测阈值校准',
        },
        paragraphs: [
          {
            en: 'Even when an image is unedited, container choice shifts detector statistics: 8×8 DCT quantization in JPEG alters high-frequency spectral residuals compared with lossless PNGs or natural camera photographs. Using one uncalibrated cutoff across mismatched settings quietly inflates false positives.',
            zh: '即便不经过人为篡改，不同容器编码本身也会改变检测统计量：JPEG 的 8×8 分块量化会系统性改变高频残差分布，使其与无损 PNG 或自然摄影图像呈现出不同的尾部特征。',
          },
          {
            en: 'OriginMark binds every TIDE decision threshold to an explicit profile tuple (model hash, sampler steps, inversion steps, mask specification). When a submitted file matches a calibrated profile—calibrated on 5,000 unmarked references at a 1% FPR target—the report emits a calibrated decision; otherwise it preserves the raw spectral distance and marks the verdict inconclusive rather than guessing.',
            zh: '因此 OriginMark 将每个判定阈值严格绑定在（模型权重、采样步数、反演设置、频域掩码）组成的校准配置上：匹配已知校准配置时给出 1% 误报率基准下的判定结果；配置缺失时仅如实展示原始频谱距离并标记为“未定”，绝不用硬编码阈值强行给出结论。',
          },
        ],
      },
    ],
  },
  {
    slug: 'epub-reversible-omnibus',
    projectSlug: 'epub-toolkit',
    category: 'Systems & Engineering',
    date: '2026-09',
    readingMinutes: 8,
    tags: ['EPUB Toolkit', 'TypeScript', 'Python', 'EPUB 3', 'Parser'],
    title: {
      en: 'Reversible EPUB 3 Archives: Namespacing, Asset Pooling, and URI Rewriting',
      zh: '可逆 EPUB 3 合订本：路径隔离、资源池化与相对引用往返重写',
    },
    subtitle: {
      en: 'Merging multi-volume ebooks with colliding filenames while guaranteeing byte-accurate restoration back into standalone books.',
      zh: '解决多卷电子书同名路径冲突、共享重型字体资源，并保证合订本可无损拆回独立原卷。',
    },
    summary: {
      en: 'How EPUB Toolkit resolves XHTML/CSS/SVG relative references across relocated directory depths, avoids double URI-decoding bugs, and embeds a cross-language merge record.',
      zh: '深入解析 EPUB Toolkit 的归档引擎设计：跨目录层级的 XHTML/CSS/SVG 相对路径重写、单次 URI 解码原则，以及跨 TypeScript 与 Python 的可逆分卷协议。',
    },
    sections: [
      {
        id: 'collision-problem',
        heading: {
          en: 'Why Multi-Volume EPUBs Cannot Simply Be Unzipped Together',
          zh: '为什么多卷 EPUB 不能简单解压合并',
        },
        paragraphs: [
          {
            en: 'An EPUB is a ZIP container governed by an Open Packaging Format (OPF) manifest, a reading-order spine, and navigation documents (EPUB 2 NCX or EPUB 3 XHTML nav). Across a multi-volume book series produced by the same publisher, every volume routinely reuses identical internal paths: OEBPS/Styles/book.css, OEBPS/Images/cover.jpg, and OEBPS/Text/chapter01.xhtml.',
            zh: 'EPUB 本质上是由 OPF 资源清单（manifest）、阅读顺序（spine）与导航文档约束的 ZIP 归档。同一套丛书的各个分卷往往由同一排版模板生成，内部几乎必然存在大量同名路径，例如每卷都有 OEBPS/Styles/book.css、cover.jpg 和 chapter01.xhtml。',
          },
          {
            en: 'Prefixing each volume into v1/ and v2/ prevents file overwrites, but immediately breaks two subtle invariants: shared 15 MB CJK fonts get duplicated N times across the omnibus, and when Volume 2’s stylesheet is relocated while pointing to a pooled image or font stored under Volume 1, its relative url(../Images/ornament.png) now resolves to a non-existent path.',
            zh: '仅仅给各卷加上 v1/、v2/ 前缀虽然能避免文件覆盖，但会立刻引发两个工程问题：一是十几 MB 的中文字体在十卷合订本里被重复打包十次；二是当第 2 卷的样式表被移入子目录、且其引用的公共资源被去重池化到另一路径时，原本的相对引用 url(../Images/ornament.png) 会直接失效。',
          },
        ],
        diagram: 'epub-rewrite-core',
      },
      {
        id: 'single-pass-uri',
        heading: {
          en: 'Single-Pass URI Codec and Relative Depth Rewriting',
          zh: '单次 URI 解码原则与跨层级相对路径重写',
        },
        paragraphs: [
          {
            en: 'Real-world EPUBs contain spaces, CJK characters, and literal percent signs in filenames. Inside the ZIP central directory, entry names are raw UTF-8 POSIX strings (e.g., OEBPS/Images/插图 01.jpg), whereas inside XHTML href, SVG xlink:href, and CSS url() tokens, they appear as RFC 3986 percent-encoded relative references with optional #fragment anchors.',
            zh: '真实电子书的文件名经常包含空格、中日韩字符甚至字面量百分号。在 ZIP 中央目录里，条目路径是未编码的 UTF-8 字面路径；而在 XHTML 的 href、SVG 的 xlink:href 以及 CSS 的 url() 中，它们则是带有可选 #锚点 的 URI 百分号编码相对引用。',
          },
          {
            en: 'Decoding twice corrupts filenames containing %25, while forgetting to re-encode breaks strict EPUBCheck validation. The engine enforces a strict boundary: parse away ?query and #fragment first, decode the path component exactly once to resolve against the containing document’s POSIX directory, map through the pooled manifest table, compute the new POSIX relative path, and percent-encode segments once on serialization.',
            zh: '若在管线中重复解码，含 %25 的文件名就会损坏；若写出时漏掉重编码，则无法通过 EPUBCheck 校验。因此引擎严格执行“单进单出”边界：先剥离查询参数与片段锚点，仅对路径部分执行一次 URI 解码以完成 ZIP 条目定位与重映射，计算出新的相对路径后再编码还原并拼回锚点。',
          },
        ],
        code: {
          language: 'typescript',
          filename: 'src/engine/uri-rewriter.ts',
          caption: {
            en: 'Rewriting relative references across relocated documents while preserving queries, fragments, and external schemes.',
            zh: '在重写跨目录引用时保留查询参数与章节内锚点，并严格执行单次 URI 编解码。',
          },
          code: `export function rewriteRelativeRef(
  rawRef: string,
  oldDocPath: string,
  newDocPath: string,
  pathMap: ReadonlyMap<string, string>,
): string {
  const trimmed = rawRef.trim();
  if (!trimmed || trimmed.startsWith('#') || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return rawRef;
  }

  const { pathname, search, hash } = splitReference(trimmed);
  const literalTarget = posixNormalize(posixJoin(posixDirname(oldDocPath), decodeOnce(pathname)));
  const mappedTarget = pathMap.get(literalTarget);
  if (!mappedTarget) {
    throw new BrokenReferenceError(oldDocPath, rawRef, literalTarget);
  }

  const relPosix = posixRelative(posixDirname(newDocPath), mappedTarget);
  return encodePathSegments(relPosix) + search + hash;
}`,
        },
      },
      {
        id: 'merge-record',
        heading: {
          en: 'Lossless Splitting via Embedded Merge Records',
          zh: '内嵌合并清单与跨语言无损拆书协议',
        },
        paragraphs: [
          {
            en: 'A table of contents alone cannot tell a splitter whether a shared stylesheet originally lived at Styles/main.css or OEBPS/css/book.css in Volume 2, nor which pooled illustrations belonged to both volumes. To make merging truly reversible without external sidecar files, EPUB Toolkit writes a versioned manifest inside META-INF/epub-toolkit-merge.json.',
            zh: '仅靠合订本的目录结构，拆分器无法获知第 2 卷原本的 OPF 位于哪个目录，也无法判断被去重共享的插图和字体原本属于哪几卷。为了在不依赖外部辅助文件的前提下实现真正的可逆合并，EPUB Toolkit 在归档内写入带版本号的合并记录。',
          },
          {
            en: 'Each volume entry records its original metadata, literal OPF path, spine sequence, and a mapping from omnibus archive paths back to original per-volume paths. Both the browser/Node TypeScript engine and the standalone Python CLI implement the same schema—restoring standalone volumes that pass EPUBCheck independently.',
            zh: '该记录保存了每卷的原始元数据、字面 OPF 路径、章节顺序以及合集路径到原卷路径的双向映射。浏览器端/Node 端的 TypeScript 引擎与独立的 Python CLI 遵循同一套 JSON 契约，拆出的每一册分卷都能独立通过 EPUBCheck 校验。',
          },
        ],
      },
    ],
  },
  {
    slug: 'epub-worker-fencing',
    projectSlug: 'epub-toolkit',
    category: 'Systems & Engineering',
    date: '2026-10',
    readingMinutes: 6,
    tags: ['EPUB Toolkit', 'Web Worker', 'Browser Performance', 'TypeScript'],
    title: {
      en: 'Zero-Jank Browser Archive Processing with Request-Fenced Web Workers',
      zh: '零卡顿纯前端归档引擎：请求围栏与懒解压的 Web Worker 设计',
    },
    subtitle: {
      en: 'Keeping drag-and-drop responsive on large illustrated EPUB queues without leaking stale worker outputs.',
      zh: '在处理数百 MB 插画电子书队列时保持主线程丝滑，并彻底消除异步取消后的脏状态回写。',
    },
    summary: {
      en: 'Separating fast OPF metadata indexing from export-time ZIP assembly, paired with monotonic epoch fencing when terminating long-running Web Workers.',
      zh: '通过“两阶段懒解压”分离即时目录预览与导出打包，并用单调递增的请求围栏解决 Web Worker 取消与模式切换时的竞态问题。',
    },
    sections: [
      {
        id: 'two-phase-inflate',
        heading: {
          en: 'Two-Phase Inspection: Metadata Now, Payload Inflation on Export',
          zh: '两阶段归档读取：即时索引元数据，导出时按需解压',
        },
        paragraphs: [
          {
            en: 'Illustrated light-novel volumes routinely weigh 40–120 MB each. If dropping six volumes into the browser immediately inflated every image and font on the main thread—or cloned full unzipped byte arrays across postMessage—the UI would freeze during drag-and-drop reordering and exhaust mobile Safari tab memory.',
            zh: '带插画的轻小说单卷体积常在 40–120 MB 之间。如果用户拖入六卷书时就立即全量解压图片和字体，或者通过 postMessage 拷贝展开后的字节数组，不仅拖拽排序会严重掉帧，移动端浏览器标签页也会因内存峰值直接崩溃。',
          },
          {
            en: 'EPUB Toolkit separates ingestion from assembly. When files are queued, the Web Worker reads only the ZIP central directory, META-INF/container.xml, the OPF package XML, and TOC entries—returning a compact kilobyte-scale structural summary. Reordering volumes or toggling grouped vs. continuous TOCs recomputes preview trees purely from those summaries; full member inflation happens sequentially only when the user triggers Export.',
            zh: '为此，引擎将“入队解析”与“归档导出”拆成两个阶段：文件入队时，Worker 仅读取 ZIP 中央目录及数 KB 的 container.xml、OPF 和导航文件，向主线程返回轻量结构摘要；用户调整卷序或切换目录模式时只基于摘要即时重算预览树，直到点击导出时才逐卷按需解压二进制资源。',
          },
        ],
        diagram: 'epub-macro',
      },
      {
        id: 'epoch-fencing',
        heading: {
          en: 'Request-ID Fencing Across Worker Termination',
          zh: '跨工具切换与取消时的 Epoch 请求围栏',
        },
        paragraphs: [
          {
            en: 'Because Merge, Split, and Inspect share one workspace shell, a user can start a large export, cancel halfway through, or reorder volumes while a worker is mid-flight. Cooperative cancellation flags cannot interrupt a synchronous deflate block inside WASM/JS, so true cancellation requires worker.terminate() followed by spawning a fresh worker.',
            zh: '由于合并、拆分与检查共用同一个单页工作台，用户完全可能在大型打包进行到一半时点击取消、切换工具或重新调整卷序。协作式标志位无法打断正在执行的压缩块计算，真正释放 CPU 与内存必须直接调用 worker.terminate() 并重建工作线程。',
          },
          {
            en: 'To guarantee that a queued postMessage event from a dying worker or an outdated settings state can never overwrite the active view, every dispatch stamps a monotonic requestEpoch and tool scope. Any response whose epoch or tool no longer matches the current controller state is discarded before touching React state or revoking active object URLs.',
            zh: '为防止旧线程残留的消息队列或过期配置回写覆盖当前界面，工作台控制器为每次任务派发附加单调递增的 requestEpoch 与所属工具标识。任何返回消息只要与当前活跃的 Epoch 不匹配，就会在进入状态层之前被直接丢弃，同时安全回收不再使用的 Blob URL。',
          },
        ],
        code: {
          language: 'typescript',
          filename: 'src/worker/fenced-client.ts',
          caption: {
            en: 'Monotonic epoch fencing ensures worker termination and rapid setting edits never surface stale archive blobs.',
            zh: '单调递增的 Epoch 围栏确保终止 Worker 或快速修改配置后绝不会浮现过期的归档结果。',
          },
          code: `export class ArchiveWorkerController {
  private worker: Worker | null = null;
  private activeEpoch = 0;

  dispatch<T extends WorkerJob>(job: T): Promise<WorkerResult<T>> {
    const epoch = ++this.activeEpoch;
    const worker = (this.worker ??= createArchiveWorker());

    return new Promise((resolve, reject) => {
      const onMessage = (event: MessageEvent<WorkerEnvelope>) => {
        if (event.data.epoch !== epoch) return;
        cleanup();
        if (epoch !== this.activeEpoch) {
          reject(new CancelledJobError(epoch));
          return;
        }
        event.data.ok ? resolve(event.data.value) : reject(new Error(event.data.error));
      };
      const cleanup = () => worker.removeEventListener('message', onMessage);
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
    ],
  },
  {
    slug: 'personal-agent-durable-workflows',
    projectSlug: 'personal-agent',
    category: 'Systems & Engineering',
    date: '2026-11',
    readingMinutes: 8,
    tags: ['Personal Agent', 'SQLite', 'Workflow Engine', 'Agent Runtime'],
    title: {
      en: 'Crash-Safe Local Agent Workflows on SQLite: Step Checkpoints and Capability Gates',
      zh: '基于 SQLite 的崩溃可恢复本地工作流：步骤检查点与权限门控',
    },
    subtitle: {
      en: 'Running recurring multi-channel workflows with parent–child run recovery, human write approvals, and strict memory scoping.',
      zh: '无需重型分布式调度器，在单机 SQLite 上实现跨重启续跑、外部写入审批与群聊记忆隔离。',
    },
    summary: {
      en: 'How Personal Agent decouples ephemeral LLM turns from durable SQLite workflow state, prevents duplicate child runs across restarts, and scopes tool/memory access.',
      zh: '解析 Personal Agent 的持久化执行内核：将短暂的模型回合与持久化的 SQLite 步骤状态分离，防止重启重复投递，并严格约束工具与个人记忆边界。',
    },
    sections: [
      {
        id: 'model-turn-vs-workflow',
        heading: {
          en: 'Why Model Turns Must Not Own Workflow State',
          zh: '为什么不能让单次模型对话持有工作流状态',
        },
        paragraphs: [
          {
            en: 'In a chat-only agent, an entire multi-step task lives inside one long streaming LLM loop: fetch feeds, filter items, ask the user for confirmation, write an external note, and send a summary. If the process restarts mid-turn, or if human approval arrives four hours later on WeChat or QQ, an in-memory tool loop loses its place—or worse, re-executes side-effecting steps.',
            zh: '在纯对话式 Agent 中，多步任务往往被塞进单次长连接循环里：抓取订阅源、筛选条目、等待人工确认、执行外部写入、发送汇总。一旦服务在运行中途重启，或者用户在四小时后才通过微信或 QQ 点击批准，内存态的工具循环就会彻底丢失上下文，甚至重复触发已经执行过的外部副作用。',
          },
          {
            en: 'Personal Agent inverts this ownership: the SQLite workflow engine owns the directed graph, step inputs, evidence citations, and approval gates, while a Pi model turn is treated as a bounded, stateless compute step whose authority ends the moment its structured checkpoint commits.',
            zh: 'Personal Agent 反转了这一控制权：由基于 SQLite 的持久化工作流引擎持有节点状态、步骤输入、原文引证与审批门控；而每次模型调用（Pi Turn）仅被视为一个受限的无状态计算步骤，输出一旦通过校验并写入检查点，该轮模型生命周期即告结束。',
          },
        ],
        diagram: 'agent-checkpoint-core',
      },
      {
        id: 'parent-child-idempotency',
        heading: {
          en: 'Idempotent Parent–Child Linking Across Scheduler Restarts',
          zh: '排期实例与应用子运行的幂等关联恢复',
        },
        paragraphs: [
          {
            en: 'When a member’s scheduled source watch triggers a published Studio application, two distinct records exist: the member-owned scheduled_occurrence (tracking schedule cadence and delivery channel) and the project-scoped workflow_run (tracking versioned graph execution). Linking them naively in application code creates a crash window right after child creation.',
            zh: '当成员的定时关注任务触发某个已发布的 Studio 应用时，系统内同时存在两类归属不同的记录：归属成员个人的“排期实例”（记录触发时刻与收件渠道）与归属应用快照的“工作流运行”（记录版本化的节点推进）。若在业务代码里分两步松散创建，崩溃重启就极易启动重复的子运行。',
          },
          {
            en: 'Personal Agent persists child_run_id and transitions the occurrence to awaiting_app atomically using a deterministic idempotency key derived from (task_id, scheduled_for). On restart, the scheduler inspects awaiting_app occurrences and re-attaches to the existing child run—re-verifying member access permissions right before final channel delivery.',
            zh: '系统以 (task_id, scheduled_for) 构造唯一幂等键，在单个 SQLite 事务内创建子运行并把排期实例置为 awaiting_app。进程重启后，调度器直接沿 child_run_id 重新挂载并等待既有子运行完成，并在最终投递到收件箱或绑定聊天前再次校验当前成员权限。',
          },
        ],
        code: {
          language: 'typescript',
          filename: 'src/runtime/checkpoint-store.ts',
          caption: {
            en: 'Fenced SQLite step commit: model turns persist structured outputs and pause cleanly when a downstream write requires approval.',
            zh: '带租约校验的 SQLite 步骤检查点提交：模型回合落盘结构化证据后安全释放，遇到外部写入则转入持久态等待审批。',
          },
          code: `export function commitWorkflowStep(
  db: Database,
  lease: StepLease,
  outcome: StepOutcome,
): CommitStatus {
  const tx = db.transaction(() => {
    const current = db
      .prepare(
        \`SELECT status, lease_token FROM workflow_steps
          WHERE run_id = ? AND step_id = ?\`,
      )
      .get(lease.runId, lease.stepId) as { status: string; lease_token: string } | undefined;

    if (!current || current.status !== 'running' || current.lease_token !== lease.token) {
      return 'stale_lease';
    }

    const nextStatus = outcome.requiresWriteApproval ? 'awaiting_approval' : 'completed';
    db.prepare(
      \`UPDATE workflow_steps
          SET status = ?, output_json = ?, citations_json = ?, updated_at = unixepoch()
        WHERE run_id = ? AND step_id = ?\`,
    ).run(nextStatus, JSON.stringify(outcome.data), JSON.stringify(outcome.citations), lease.runId, lease.stepId);

    if (outcome.requiresWriteApproval) {
      db.prepare(
        \`INSERT INTO approval_requests (run_id, step_id, action_digest, payload_json)
         VALUES (?, ?, ?, ?)\`,
      ).run(lease.runId, lease.stepId, outcome.actionDigest, JSON.stringify(outcome.proposedWrite));
    }
    return nextStatus;
  });

  return tx();
}`,
        },
      },
      {
        id: 'capability-and-memory',
        heading: {
          en: 'Capability-Scoped Tools and Personal Memory Isolation',
          zh: '受控工具授权与个人/群聊上下文隔离',
        },
        paragraphs: [
          {
            en: 'Because the same runtime serves personal inboxes and multi-member group channels on QQ and WeChat, prompt assembly enforces strict structural boundaries. Confirmed personal memories and linked private tasks are eligible only in direct member sessions—never injected into group-channel contexts—and every revised external write invalidates prior approval digests, requiring a fresh confirmation receipt.',
            zh: '由于同一套运行时同时服务个人工作台与 QQ/微信群聊渠道，上下文装配层实施了严格的作用域隔离：已确认的个人记忆与私有任务仅在成员单聊或个人收件箱中按预算注入，绝不向群聊上下文继承；而任何复核后修改了参数的外部写入都会生成新的摘要指纹，必须重新获得审批回执后才能执行。',
          },
        ],
      },
    ],
  },
];

export function getTechPostBySlug(slug: string): TechPost | undefined {
  return techPosts.find(post => post.slug === slug);
}

export function getTechPostsForProject(projectSlug: TechPost['projectSlug']): TechPost[] {
  return techPosts.filter(post => post.projectSlug === projectSlug);
}
