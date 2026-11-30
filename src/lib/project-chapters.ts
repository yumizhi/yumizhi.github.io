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
  preview: copy('Motivation & Workflow', '背景与业务链路'),
  architecture: copy('Layered Architecture', '分层系统架构'),
  implementation: copy('Deep-Dive Engineering', '核心管线与代码设计'),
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
      copy('Why Provenance Breaks Between Research Scripts and Production Release', '问题背景：为什么溯源证据链总是断裂在研究脚本与工程发布之间'),
      {
        paragraphs: [
          copy(
            'In academic benchmarks, image watermarking looks like a self-contained tensor operation: generate or load a float32 array, embed a spectral or spatial perturbation, apply synthetic attacks in memory, and compute a ROC curve. The moment that same algorithm enters a real publishing workflow, however, the surrounding media stack introduces a cascade of silent failure modes that pure research code never models.',
            '在学术评测脚本里，图像水印往往被简化为一段封闭的内存张量计算：读取或生成 float32 数组、写入空域或频域扰动、叠加合成变换、统计检出率。然而一旦把同一套算法放进真实的生产签发链路，外围媒体基础设施就会引入一连串研究代码从未覆盖的静默失效点。',
          ),
          copy(
            'First, quantization from floating-point latents to 8-bit sRGB channels, ICC color-profile conversion, premultiplied-alpha rounding, and EXIF orientation normalization alter pixel values before the file ever touches disk. Second, attaching cryptographic content credentials (C2PA) injects JUMBF metadata boxes into the container structure; if a signing library inadvertently re-encodes chunks or strips color profiles, either the cryptographic pixel hash or a sensitive detector threshold breaks. Third, once an image circulates online, social platforms routinely strip C2PA metadata while re-compressing pixels—meaning cryptographic signatures and signal-domain watermarks fail under completely orthogonal threat models.',
            '首先，从浮点张量量化到 8-bit sRGB 像素、ICC 色彩配置转换、Alpha 预乘舍入以及 EXIF 旋转方向归一化，都会在落盘前改变底层字节；其次，写入 C2PA 密码学内容凭证需要向容器注入 JUMBF 元数据块，一旦签名工具链发生隐式重编码，像素哈希或脆弱的信号域检测阈值便会立即失准；再者，图像进入公网流转后，社交平台普遍会剥离容器元数据并重压缩像素——这意味着密码学签名与信号域水印面对的是完全正交的失效模式，任何单一手段都无法独自撑起完整溯源。',
          ),
          copy(
            'OriginMark was designed to close this gap end to end. Instead of treating generation, post-hoc protection, C2PA signing, and forensic audit as disconnected command-line utilities, OriginMark unifies them inside one persistent Studio backed by strict byte-level invariants. Every asset—whether synthesized natively with TIDE or uploaded as an existing photograph—carries an immutable input digest, a version-pinned detector profile, and a durable run history that survives browser disconnects, worker crashes, and partial retries.',
            'OriginMark 的设计目标正是从头到尾闭合这条工程鸿沟。系统没有把扩散生成写入、发布前保护、C2PA 签名与事后取证拆成孤立的脚本，而是将它们统一在同一套持久化工作台内，并以字节级不变量贯穿全程：无论是用 TIDE 原生生成的图像，还是外部上传的既有摄影资产，每一次操作都永久绑定不可变的输入字节摘要、显式锁定版本的检测配置，以及在断连、崩溃与重试下依然连续可查的运行轨迹。',
          ),
        ],
      },
      {
        title: copy('Three operational lifecycles on one canvas', '同一工作台打通的三条核心业务闭环'),
        steps: [
          step(
            'generate',
            copy('In-Generation Mark', '生成时内生写入'),
            copy('Synthesize matched clean and TIDE-watermarked outputs from identical prompts and seeds to inspect visual fidelity alongside spectral distance.', '使用相同提示词与种子并行运行无水印参照与 TIDE 带水印采样，直观比对构图保真度与频谱可分性。'),
            copy('Matched clean & marked pair', '配对参照图与带水印图'),
          ),
          step(
            'protect',
            copy('Protect, Sign & Re-verify', '保护、签名与最终字节复核'),
            copy('Normalize pixels in Rust, embed watermark, inject C2PA manifest, and re-decode the exact downloadable file bytes before release.', '在 Rust 核心完成归一化与水印嵌入，注入 C2PA 清单后对最终交付字节重新解码验签与回读。'),
            copy('Signed artifact + fenced release', '受保护文件与围栏发布记录'),
          ),
          step(
            'verify',
            copy('Orthogonal Forensic Audit', '多通道正交取证核验'),
            copy('Evaluate zero-bit spectral match, multi-bit payload token, C2PA signature integrity, and certificate trust as four separate verdicts.', '独立评估零比特频谱匹配、多比特载荷令牌、签名完整性与签发者信任链，四项结论互不掩盖。'),
            copy('Typed audit report', '结构化可导出核验报告'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('Layered Architecture: Separating Control, Rust Media, and Neural Compute', '分层系统架构：为什么必须拆开业务控制层、Rust 媒体层与神经推理层'),
      {
        paragraphs: [
          copy(
            'In an early monolithic prototype, a single Python worker handled API state transitions, PIL/NumPy image decoding, classical DWT/DCT watermarking, and PyTorch model inference. Under concurrent batch uploads, three structural bottlenecks immediately surfaced: large PNG/WebP decodes triggered transient multi-hundred-megabyte NumPy copies and Python GIL stalls; a slow DDIM partial inversion on GPU starved heartbeat loops and caused false lease expirations; and a stuck CPU detector subprocess could not be cleanly aborted without tearing down the entire web worker.',
            '在早期的单体原型中，同一个 Python 进程同时承担业务状态流转、PIL/NumPy 解码、传统频域水印以及 PyTorch 模型推理。一旦进入并发批量负载，三类结构性矛盾立刻集中爆发：高分辨率 PNG/WebP 解码产生数百 MB 的瞬时数组拷贝并引发严重的 GIL 争用；耗时较长的扩散部分反演阻塞事件循环，导致正常的任务续租超时误判；而某个底层检测库在畸形输入上卡死时，甚至无法在不拖垮整个服务进程的前提下单独终止。',
          ),
          copy(
            'OriginMark resolves these tensions by partitioning the platform into three strictly bounded layers over shared durable storage. At the top, the Control Plane (Python FastAPI + TypeScript Studio) owns authentication, immutable input registration, version routing, and resumable Server-Sent Event streams—without ever allocating pixel buffers or importing torch. In the middle, workloads fan out into two specialized compute planes: Native Compute implemented in Rust for deterministic, memory-bounded byte processing, and Neural Compute running isolated GPU/CPU model runtimes.',
            '为此，OriginMark 在持久化存储底座之上将系统拆分为职责严密隔离的三层结构。顶层控制编排面（Python FastAPI 与 TypeScript 工作台）只负责鉴权、注册不可变输入哈希、版本路由与断线可续传的事件流推送，进程内绝不分配像素缓冲或加载深度学习框架；中间层则按计算特性分流至左右两个专用计算面——左侧为承载确定性字节管线的 Rust 原生媒体层，右侧为承载异构模型环境的神经计算推理层。',
          ),
          copy(
            'Inside Neural Compute, each model family runs under the execution model that matches its failure profile: PixelSeal runs behind Ray Serve to dynamically micro-batch compatible GPU tensor requests and map results back by request ID; TrustMark runs inside a resident, timeout-killable CPU subprocess pool so pathological inputs can be terminated cleanly; and TIDE runs in a pinned diffusion/inversion environment behind an explicit versioned artifact contract.',
            '在右侧神经计算层内部，不同特性的算法进一步匹配各自的运行隔离策略：PixelSeal 通过 Ray Serve 实现 GPU 动态微批处理（Micro-batching），在不牺牲单请求响应延迟的前提下吃满显卡吞吐；TrustMark 运行于独立的常驻 CPU 子进程池，支持单任务硬超时强杀与自动拉起；TIDE 生成与空提示词反演则锁定在受控的采样器与权重环境中，通过带版本的契约接口与 Worker 交互。',
          ),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy('Core Engineering: Bounded-Memory Rust Pipeline, Lease Fencing, and Byte-Exact Release', '核心管线与代码设计：有界内存 Rust 引擎、防脑裂租约围栏与签后字节闭环'),
      {
        title: copy('1. Defending Memory Ceilings & Sharing Zero-Copy Slices in Rust', '一、防御解压炸弹与单次解码零拷贝切片并发'),
        paragraphs: [
          copy(
            'Any public-facing verification endpoint must treat uploaded bytes as adversarial. A crafted 1.5 MB PNG or WebP file can advertise header dimensions of 30,000 × 30,000, causing a naive decoder to request nearly 3.6 GB of raw RGBA heap memory before validation even runs. Furthermore, passing decoded buffers across Python, classical watermark scripts, perceptual metrics, and C2PA wrappers typically clones the full frame three or four times per request.',
            '任何面向真实输入开放的核验服务都必须将外部文件视作不可信字节流：一个压缩体积仅 1.5 MB 的构造图像，只需在容器头部声明 30,000 × 30,000 的宽高，就能诱导朴素解码器瞬间申请近 3.6 GB 的原始像素堆内存（即“解压炸弹”）。与此同时，如果用 Python 胶水代码串联传统水印、几何变换与画质评估，同一张图往往要在不同库之间被反复拷贝三四次。',
          ),
          copy(
            'OriginMark’s Rust Media Core enforces an explicit pre-allocation gate: probe_container_header parses only container metadata chunks first, checking width, height, channel count, and checked-multiply byte size against MediaLimits before allocating pixel memory. Once validated, decode_and_normalize_srgb resolves EXIF orientation and ICC profiles deterministically into a single owned ImageBuffer. Classical watermark verification and SIMD-accelerated PSNR/SSIM calculations then execute concurrently via Rayon over borrowed &[u8] read-only slices—compiling cleanly both as a native Rust backend crate and as WASM/native SDK targets.',
            'OriginMark 的 Rust 媒体核心在内存分配前设立了硬性守卫：probe_container_header 仅流式读取容器头元数据块，利用整数溢出安全乘法核算所需帧字节数并与 MediaLimits 比对，超限请求在分配任何像素缓冲前即被拒绝。通过校验后，管线一次性完成解码、EXIF 方向纠正与标准 sRGB 归一化，产出唯一所有权的 ImageBuffer；随后的传统频域水印检测与 SIMD 加速 PSNR/SSIM 计算通过 Rayon 在只读切片 &[u8] 上零拷贝并发运行，且同一套核心库可直接编译为服务端原生组件与前端 WASM SDK。',
          ),
        ],
        code: {
          language: 'rust',
          filename: 'crates/media-core/src/pipeline.rs',
          caption: copy(
            'Pre-allocation dimension/byte guard, deterministic sRGB normalization, and zero-copy Rayon fan-out over shared pixel slices.',
            '分配前容器头预算守卫、确定性 sRGB 归一化，以及基于 Rayon 只读切片的零拷贝并发水印审计与 SIMD 度量。',
          ),
          code: `pub struct MediaLimits {
    pub max_dimension: u32,
    pub max_frame_bytes: usize,
}

pub fn audit_encoded_image(
    encoded_bytes: &[u8],
    limits: &MediaLimits,
    watermark: &dyn ClassicalWatermark,
    clean_ref: Option<&ImageBuffer>,
) -> Result<MediaAuditReport, MediaError> {
    let meta = probe_container_header(encoded_bytes)?;
    let required = (meta.width as usize)
        .checked_mul(meta.height as usize)
        .and_then(|px| px.checked_mul(3))
        .ok_or(MediaError::DimensionOverflow)?;

    if meta.width > limits.max_dimension
        || meta.height > limits.max_dimension
        || required > limits.max_frame_bytes
    {
        return Err(MediaError::BudgetExceeded { required, cap: limits.max_frame_bytes });
    }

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
        title: copy('2. Transactional Outbox & Claim-Version Lease Fencing', '二、事务性 Outbox 与防脑裂租约围栏提交协议'),
        paragraphs: [
          copy(
            'Decoupling HTTP ingestion from asynchronous GPU workers introduces two classic distributed-systems races. First, if an API handler writes a database row and then publishes a RabbitMQ message in two separate steps, a crash in between leaves an orphaned job that never executes. Second, if Worker A claims a GPU diffusion job, experiences a network pause past its lease timeout, and finishes moments after a reconciliation task has already bumped the lease and assigned the job to Worker B, an unfenced commit from Worker A will clobber Worker B’s state or publish duplicate artifacts.',
            '将 Web API 与后台异构 Worker 解耦后，系统必须正面解决两个经典的分布式竞态问题：第一是“双写不一致”，如果接口先写数据库再发消息队列，中间一旦崩溃就会留下永远无人消费的僵尸任务；第二是“过期慢节点脑裂”，如果 Worker A 领取耗时 GPU 反演后因瞬时网络抖动错过续租，恢复协程已推进租约并将任务重排给 Worker B，稍后算完的 Worker A 若无阻拦地回写结果，就会覆盖新状态或产生重复发布。',
          ),
          copy(
            'OriginMark eliminates both races by anchoring all authority in PostgreSQL. Submitting an operation writes the Run, immutable input snapshot, Job, and an outbox_messages row inside one ACID transaction; a lightweight relay drains the outbox to RabbitMQ with at-least-once delivery. Every worker claim atomically increments claim_version and sets lease_expires_at. When execution finishes, the worker writes immutable bytes to content-addressed object storage first, then executes a single conditional CTE update fenced on job_id, claim_version, worker_id, and lease_expires_at > NOW(). A superseded worker matches zero rows and discards its late output harmlessly.',
            'OriginMark 将全部状态权威严格收敛在 PostgreSQL 内以同时根治这两类竞态：创建任务时在单个 ACID 事务中原子写入 Run、输入快照、Job 与 Outbox 待投递记录，再由中继协程至少一次地投递至 RabbitMQ；每次领取任务都会原子递增 claim_version 并刷新租约到期时间。计算完成后，Worker 先将产物落盘至内容寻址对象存储，最后执行如下单条带围栏的 CTE 条件更新——只有同时满足当前 claim_version、持有者 ID 与未过期租约的节点才能登记发布产物，慢节点的迟到写入会精确命中 0 行并安全放弃。',
          ),
        ],
        code: {
          language: 'sql',
          filename: 'migrations/014_fenced_job_commit.sql',
          caption: copy(
            'Atomic fenced publication CTE: guarantees at-most-once state promotion per active claim_version even under queue redelivery or GPU tail stalls.',
            '带租约与版本号围栏的原子发布 SQL：即便发生消息重投或 GPU 长尾延迟，也能严格保证结果状态的唯一推进。',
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
        title: copy('3. Post-Signing Final-Byte Verification & Orthogonal Evidence Model', '三、C2PA 签后字节闭环复核与四维正交证据模型'),
        paragraphs: [
          copy(
            'In the Protect workflow, OriginMark refuses to mark a release succeeded based solely on pre-signing buffers. After embedding the watermark and checking PSNR/SSIM on the candidate PNG, the worker invokes the C2PA signer to embed the signed manifest, then feeds the exact final signed file bytes back through both C2PA signature validation and watermark readback—asserting that the decoded BLAKE3 pixel digest remained bit-identical across container signing before committing the release.',
            '在“发布前保护（Protect）”链路中，OriginMark 绝不凭签名前的内存缓冲就宣布任务成功。Worker 在嵌入水印并完成画质阈值核验后，调用 C2PA 签名器注入密码学清单，紧接着对签名完成后的最终交付文件字节重新执行一次完整闭环：既重新验签、核对解码后的 BLAKE3 像素摘要与签名前零比特偏差，又在最终字节上实测回读水印载荷，全部通过后才提交发布记录。',
          ),
          copy(
            'Equally important, verification reports model evidence as four orthogonal typed channels rather than one boolean badge: zero-bit spectral distance (e.g., TIDE), multi-bit payload lookup, C2PA manifest cryptographic integrity, and X.509 issuer trust chain. When a social platform strips C2PA metadata, TIDE spectral evidence still verifies generator provenance; conversely, when a self-signed certificate signs an unmarked image, cryptographic integrity reports valid while issuer trust and watermark channels report untrusted and absent respectively.',
            '同样关键的是，核验报告在数据结构上将证据建模为四个彼此正交的类型化通道，而非含糊的单一“真/伪”布尔值：零比特频谱匹配（如 TIDE）、多比特载荷令牌检索、C2PA 签名结构完整性，以及签发者证书信任链。当图片经社交平台转发丢失元数据后，信号域通道依然能独立给出频谱证据；而当一张无水印图片被自签名证书封装时，系统会清晰区分“签名结构完整”与“签发者未受信任、无水印信号”，只陈述字节本身能够证明的事实。',
          ),
        ],
        code: {
          language: 'python',
          filename: 'services/worker/release_guard.py',
          caption: copy(
            'Closed-loop post-signing release check ensuring C2PA container injection preserves pixel hashes and recoverable watermark payload.',
            '签后最终字节闭环守卫：强制校验 C2PA 容器封装未破坏像素一致性且最终文件仍可准确回读水印。',
          ),
          code: `def verify_and_seal_release(
    unsigned_png: bytes,
    signer: C2paSigner,
    detector: WatermarkAdapter,
    expected_payload: bytes | None,
) -> SealedRelease:
    pre_audit = media_core.audit_encoded_image(unsigned_png, STRICT_LIMITS)
    signed_png = signer.sign_png_bytes(unsigned_png, claim_generator="OriginMark/1.0")

    post_audit = media_core.audit_encoded_image(signed_png, STRICT_LIMITS)
    if post_audit.pixel_blake3 != pre_audit.pixel_blake3:
        raise ReleaseIntegrityError("C2PA container signing mutated decoded sRGB pixels")

    c2pa_state = signer.validate_manifest(signed_png)
    readback = detector.verify_final_bytes(signed_png, expected_payload=expected_payload)
    if not c2pa_state.signature_valid or not readback.passed:
        raise ReleaseIntegrityError("Final downloadable bytes failed closed-loop readback")

    return SealedRelease(
        final_bytes=signed_png,
        sha256=hashlib.sha256(signed_png).hexdigest(),
        pixel_blake3=post_audit.pixel_blake3.hex(),
        c2pa=c2pa_state,
        watermark=readback,
    )`,
        },
      },
    ),
    section(
      'decisions',
      copy('Empirical Calibration and Explicit System Boundaries', '分布校准验证与系统工程边界'),
      {
        paragraphs: [
          copy(
            'A statistical watermark detector is only as trustworthy as its false-positive calibration. Because 8×8 DCT block quantization in JPEG alters high-frequency spectral tails relative to uncompressed PNGs and camera photographs, applying one uncalibrated cutoff across mismatched codecs quietly inflates false alarms. OriginMark binds every TIDE threshold to a frozen calibration profile tuple (model digest, sampler steps, partial inversion steps, and Fourier ring mask). Using 5,000 unedited, unmarked images to freeze the 1% false-positive cutoff, the calibrated profile detected all 1,000 marked PNGs in a held-out evaluation while keeping false positives within expected cohort bounds—and marks any uncalibrated configuration explicitly inconclusive while reporting the raw spectral distance.',
            '统计型水印检测器的可信度完全取决于误报率（FPR）校准。由于 JPEG 的 8×8 分块离散余弦量化会系统性改变高频残差尾部，使其分布不同于无损 PNG 与自然相机照片，跨分布套用单一经验阈值会悄然抬高误报。OriginMark 将每个 TIDE 判定阈值严格绑定至锁定的校准配置元组（模型哈希、采样步数、反演步数、频域环掩码）：在 5,000 张未经编辑的无水印样本上固定 1% 误报率阈值后，独立测试集中 1,000 张带水印 PNG 全部检出；对于缺少匹配校准配置的输入，报告始终保留原始频谱距离并将结论标为“未定”，拒绝无依据裁决。',
          ),
        ],
        figure: 'calibration',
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
      copy('Why Naive Ebook Merging Corrupts Multi-Volume Collections', '问题背景：为什么朴素的电子书合并脚本总会破坏多卷丛书结构'),
      {
        paragraphs: [
          copy(
            'Readers collecting multi-volume novels, technical series, or translated light novels frequently want a single omnibus EPUB with unified search and continuous navigation—without losing the option to split the omnibus back into its original standalone volumes later. At first glance, since an EPUB is just a ZIP archive containing XHTML chapters, stylesheets, images, and an XML package manifest (OPF), merging looks as trivial as unzipping books into one folder and concatenating their chapter lists.',
            '许多整理多卷技术丛书、长篇小说或轻小说的读者，都希望将整套分卷合并为一册带统一目录与全文检索的合订本，同时保留日后随时按原卷无损拆回的能力。初看之下，EPUB 不过是一个打包了 XHTML 章节、CSS 样式、插图与 OPF 清单的 ZIP 压缩包，似乎只要解压到同一目录再拼接阅读顺序即可完成合并。',
          ),
          copy(
            'In practice, real-world publisher archives immediately break naive mergers in three ways. First, every volume generated by the same publishing pipeline reuses identical internal paths—OEBPS/Text/chapter01.xhtml, OEBPS/Images/cover.jpg, OEBPS/Styles/main.css—causing direct path collisions. Second, CJK editions routinely embed 10–18 MB serif/sans font files in every single volume; naively prefixing folders into v1/, v2/, ..., v10/ balloons a ten-volume collection by over 150 MB of redundant font bytes. Third, once shared fonts and identical ornament images are deduplicated into a shared pool while stylesheets move deeper into per-volume subdirectories, every relative url(../Fonts/body.otf) and xlink:href="../Images/map.jpg" breaks silently.',
            '然而面对真实出版物时，粗暴拼接会立刻触发三类严重故障：第一是“同名路径冲突”，同一出版社流水线产出的各卷几乎都包含 OEBPS/Text/chapter01.xhtml、cover.jpg 与 main.css；第二是“重型资源冗余爆炸”，中文电子书单卷常内嵌 10–18 MB 的正文字体，若仅简单套上 v1/ 至 v10/ 目录前缀，十卷合订本就会凭空膨胀百余 MB 的重复字体字节；第三则是“跨层级相对引用断裂”，一旦把重复字体与插画池化到公共目录，被迁入分卷子目录的 CSS 与 SVG 中的相对路径（如 ../Fonts/body.otf）就会全部指向错误层级。',
          ),
          copy(
            'EPUB Toolkit solves this by treating multi-volume merging and splitting as a strictly reversible, deterministic archive compiler. Available as an offline-capable Web PWA, a Node.js CLI, and an independent Python CLI, the engine isolates document namespaces, pools byte-identical assets by cryptographic digest, rewrites relative URIs across XHTML/SVG/NCX/CSS in a single pass, and embeds a self-contained reconstruction manifest inside the omnibus itself.',
            'EPUB Toolkit 将多卷合并与拆分从底层建模为严格可逆的确定性归档编译器，同时提供纯本地离线运行的浏览器端 PWA、Node.js CLI 与独立实现的 Python CLI。引擎在隔离各卷文档命名空间的同时，按内容哈希对同类型二进制资源池化去重，单遍精确重写 XHTML、SVG、NCX 与 CSS 中的跨层级相对引用，并将还原分卷所需的双向映射完整内嵌于合订本内部。',
          ),
        ],
      },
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
            copy('Isolate XHTML/CSS paths per volume, deduplicate identical fonts/images, rewrite relative links, and emit META-INF/epub-toolkit-merge.json.', '按卷隔离章节样式路径、按哈希池化共享资源、单遍重写相对 URI 并写入内嵌合并清单。'),
            copy('EPUB 3 + merge-record.json', 'EPUB 3 合订本与合并记录'),
          ),
          step(
            'restore',
            copy('Lossless Volume Split', '跨端按记录无损拆书'),
            copy('Rehydrate pooled assets back to each volume’s literal archive paths and rebuild standalone OPF and TOC documents.', '将共享资源还原回各卷原始字面路径，精确重建各卷独立 OPF 清单与导航目录。'),
            copy('EPUBCheck-clean volumes', '独立通过校验的原卷'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('Compiler Architecture: One Bidirectional Contract Across Browser, Node, and Python', '分层编译器架构：贯通浏览器 Worker、Node 与 Python 的双向归档契约'),
      {
        paragraphs: [
          copy(
            'A core architectural goal of EPUB Toolkit is longevity: an omnibus merged today in a mobile browser should still split cleanly ten years from now from a command-line script, without relying on browser IndexedDB state or external sidecar files. Achieving that requires separating interactive workspace concerns from a pure, specification-driven archive engine and defining an explicit on-disk round-trip contract.',
            'EPUB Toolkit 的一项核心架构原则是“长期可恢复性”：今天在平板浏览器里顺手合成的一册合订本，哪怕十年后换到一台只有命令行的机器上，在不依赖任何浏览器缓存或外部辅助文件的前提下，依然必须能够一字不差地拆回原卷。这要求我们将前端交互状态与纯粹的归档编译内核彻底剥离，并在 EPUB 容器内部定义自包含的跨语言往返契约。',
          ),
          copy(
            'The browser PWA and Node.js CLI share a zero-DOM TypeScript compiler core, while the standalone Python CLI implements the exact same archive layout and JSON manifest specification independently. Why can’t a splitter simply infer volume boundaries from the omnibus Table of Contents? Because two volumes may use completely different internal folder conventions (e.g., Volume 1 puts its package at OEBPS/content.opf while Volume 2 puts it at OPS/package.opf), spine items may contain non-linear frontmatter unlisted in the TOC, and pooled fonts must know every source path they originally occupied.',
            '在实现上，离线 Web 工作台与 Node.js CLI 共用一套零 DOM 依赖的纯 TypeScript 归档核心，而独立的 Python CLI 则完全遵循同一份规范独立实现并交叉验证。为什么拆书不能只靠读取合订本的目录树来逆推？因为不同分卷往往具有不同的内部目录布局（例如第 1 卷的包文档位于 OEBPS/content.opf，第 2 卷却位于根目录 package.opf），部分扉页与版权页属于未列入目录的 spine 条目，且被去重池化的一份公共字体必须精确知道它在拆回时应当还原到哪几卷的哪个原始路径下。',
          ),
          copy(
            'EPUB Toolkit records all of those invariants inside META-INF/epub-toolkit-merge.json—a standard-compliant location inside the EPUB container ignored gracefully by normal e-readers while preserving exact per-volume metadata, literal OPF paths, spine ordering, and bidirectional asset relocation maps.',
            '为此，EPUB Toolkit 将上述全部结构不变量编码写入归档内的 META-INF/epub-toolkit-merge.json：普通电子书阅读器会按规范安全忽略该元数据文件，而任意一端的拆分引擎读取该记录后，都能精确还原每卷的原始元数据、字面 OPF 路径、阅读顺序与共享资源归属。',
          ),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy('Core Engineering: Single-Pass URI Codec, Merge Manifests, and Epoch-Fenced Workers', '核心管线与代码设计：单遍 URI 编解码、可逆清单契约与 Epoch 围栏 Worker'),
      {
        title: copy('1. Eliminating Double-Decoding & Depth Bugs in Relative URI Rewriting', '一、单进单出 URI 编解码边界与跨目录相对路径重写'),
        paragraphs: [
          copy(
            'The subtlest source of archive corruption in EPUB processors lies at the boundary between ZIP entry names and XML/CSS URI attributes. Inside a ZIP central directory, entry paths are raw, unescaped UTF-8 POSIX strings—books in the wild routinely contain spaces, CJK characters, brackets, or literal percent characters such as OEBPS/Images/100%_chart.png or OEBPS/插图/图 01.jpg. Inside XHTML href/src, SVG xlink:href, EPUB 2 NCX content[@src], and CSS url(...) declarations, however, those exact files are referenced as RFC 3986 percent-encoded relative URIs with optional ?query and #fragment identifiers.',
            '在 EPUB 处理工具中，最隐蔽的文件损坏往往发生在“ZIP 字面路径”与“文档内 URI 引用”的转换边界上。在 ZIP 中央目录里，归档条目名是未经转义的原始 UTF-8 字符串，真实书籍中大量存在空格、中文字符、方括号甚至字面百分号（如 OEBPS/Images/100%_chart.png 或 OEBPS/插图/图 01.jpg）；但在 XHTML 的 href/src、SVG 的 xlink:href、EPUB 2 NCX 以及 CSS 的 url(...) 声明里，它们又以带可选 ?查询 与 #章节锚点 的 RFC 3986 百分号编码形式出现。',
          ),
          copy(
            'If an engine calls decodeURIComponent more than once—or stores URI-encoded strings inside its manifest table—filenames containing %25 silently mutate into %, breaking lookup on split; if it forgets to re-encode path segments after computing a new relative path across relocated directories (for instance, rewriting ../Images/ornament.png from OEBPS/Styles/book.css to ../../../v1/OEBPS/Images/ornament.png), strict validators like EPUBCheck reject the output immediately. Our resolver enforces a strict single-pass pipeline: bypass external schemes and pure #hash links, strip query and fragment first, decode pathname once to resolve against the containing document’s literal POSIX directory, look up the relocated target in the pooled manifest map, fail fast on any dangling reference, compute the new relative POSIX path, and percent-encode segments once before re-attaching search and hash.',
            '一旦在管线中发生二次解码（Double-decode），含 %25 的文件名就会静默退化并导致拆书寻址失败；而若在重算跨层级相对路径（例如第 2 卷样式表指向池化到 v1 下的公共装饰图，路径深度由 ../Images/ 变为 ../../../v1/OEBPS/Images/）后漏掉重编码，EPUBCheck 校验便会直接报错。为此重写器严格实施“单进单出”不变量：外链协议与页内纯锚点原样放行；局部引用先剥离 ?query 与 #hash，仅对路径体执行一次解码以定位源 ZIP 字面路径，通过全局重映射表查出目标新位置（缺失目标立即抛错中止打包），算出新的 POSIX 相对路径后再单次编码还原并拼回锚点。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/engine/uri-rewriter.ts',
          caption: copy(
            'Single-pass relative reference resolver handling XHTML, SVG, NCX, and CSS url() tokens with strict POSIX vs. RFC 3986 separation.',
            '严格区分字面归档路径与 RFC 3986 编码引用的单遍重写实现，统一覆盖 XHTML、SVG、NCX 与 CSS。',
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
        title: copy('2. Two-Phase Lazy Inflation & Monotonic Epoch-Fenced Web Workers', '二、两阶段按需解压与单调 Epoch 围栏异步取消机制'),
        paragraphs: [
          copy(
            'Client-side archive processing faces severe memory and responsiveness constraints in browsers. Dropping eight illustrated light-novel volumes (often 400–600 MB total) onto a web page and inflating every ZIP entry eagerly on the main thread—or structured-cloning unzipped Uint8Arrays across Worker postMessage—freezes drag-and-drop sorting and crashes mobile Safari tabs due to peak heap spikes.',
            '纯前端在浏览器内处理大型电子书归档，面临极严苛的主线程帧率与移动端内存上限约束。如果用户拖入八卷插画版轻小说（总计常达 400–600 MB）时就立即全量解压图片和字体，或者通过 postMessage 克隆展开后的二进制数组，不仅拖拽调序会严重卡顿，移动端浏览器标签页也会因瞬时内存峰值直接崩溃。',
          ),
          copy(
            'EPUB Toolkit decouples queue inspection from archive assembly. In Phase 1 (Ingestion), the Web Worker reads only the ZIP central directory, container.xml, the OPF XML, and navigation documents, returning a compact kilobyte-scale metadata summary while keeping File blobs untouched; reordering volumes or switching between grouped and continuous TOC modes recomputes preview trees instantaneously on the main thread. In Phase 2 (Export), the Worker inflates binary entries sequentially one volume at a time. To support instant cancellation when a user aborts a large export or changes merge settings mid-flight—where cooperative boolean flags cannot interrupt a synchronous compression loop—cancelCurrent() calls worker.terminate() immediately and increments a monotonic activeEpoch so any stale postMessage event already in flight is dropped cleanly.',
            '引擎为此采用“两阶段懒解压”配合“单调 Epoch 请求围栏”：第一阶段（入队预览）在 Worker 中仅读取 ZIP 中央目录及数 KB 的包描述与目录文件，向主线程返回精简结构摘要，用户调序或切换分组/连续目录时零二进制拷贝即时刷新预览树；第二阶段（导出组装）才逐卷按需解压资源。由于合并、拆分、检查共享同一工作台，用户随时可能在打包中途点击取消或修改配置，而协作标志位无法打断同步压缩计算——控制器直接调用 worker.terminate() 释放线程与内存，同时递增单调 activeEpoch，将旧线程残留在事件队列中的任何迟到回复精准拦截在状态层之外。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/worker/fenced-client.ts',
          caption: copy(
            'Epoch-fenced Web Worker controller guaranteeing instant cancellation and preventing stale worker messages from overwriting active workspace state.',
            '基于单调递增 Epoch 与即时线程终止的 Worker 控制器，彻底根治取消或切换工具时的异步竞态回写。',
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
        title: copy('3. Cross-Language Merge Record Schema & Lossless Restoration', '三、跨语言合并记录 Schema 与分卷无损还原协议'),
        paragraphs: [
          copy(
            'When splitting an omnibus back into standalone books, the engine iterates over each recorded volume descriptor in META-INF/epub-toolkit-merge.json, copies pooled assets from their shared omnibus path back into every volume that originally owned them, reverses the relative URI rewrite back to the volume’s original directory depth, and reconstructs each volume’s original literal OPF path and navigation documents. Readers can download the two-volume specimen Light and Shade below to inspect the embedded record directly or test round-trip splitting in either the web app or CLI.',
            '当执行拆分还原时，引擎遍历内嵌 META-INF/epub-toolkit-merge.json 中的分卷描述符：将池化存储的公共字体与插图精确复制回原先拥有它们的每一册分卷，将跨目录相对引用逆向还原为原卷层级，并按字面路径重建各卷独立的 OPF 包文档与目录。您可直接下载下方的《光与影》双卷合订本样本，查看其内嵌记录或在网页端与命令行中实测往返拆分。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/engine/merge-record-schema.ts',
          caption: copy(
            'Versioned META-INF/epub-toolkit-merge.json contract shared between the TypeScript engine and the standalone Python CLI.',
            'TypeScript 引擎与独立 Python CLI 共同遵循的内嵌合并记录数据结构契约。',
          ),
          code: `export interface MergeRecordV1 {
  format: 'epub-toolkit-merge';
  version: 1;
  tocMode: 'grouped' | 'continuous';
  volumes: Array<{
    index: number;
    originalFileName: string;
    literalOpfPath: string; // Raw archive path, never URI-decoded again
    metadataXml: string;
    spineItemIds: string[];
    entries: Array<{
      originalPosix: string;
      omnibusPosix: string; // May point to a hash-pooled shared asset
      mediaType: string;
      rewrittenReferences: boolean;
    }>;
  }>;
}`,
        },
        figure: 'merge-record',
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
      copy('Why Chat-Loop Agents Fail at Recurring, Multi-Channel Delegation', '问题背景：为什么纯对话循环智能体难以胜任跨渠道长期委派'),
      {
        paragraphs: [
          copy(
            'Most personal AI tools are built around an interactive chat loop: a user sends a prompt, an LLM streams tool calls in memory, and the turn ends when text prints on screen. That interaction model works well for ad-hoc Q&A, but collapses as soon as you delegate ongoing, real-world responsibility—such as monitoring arXiv preprints, SQLite documentation updates, or equipment alerts on a recurring schedule, pausing before any external write for human confirmation, and delivering cited reading notes to QQ, WeChat, or a web inbox.',
            '目前绝大多数个人智能体工具都围绕“即时对话循环”构建：用户发出指令，模型在内存连接中串行调用工具并流式输出文本。这种模式很适合临时问答，但一旦进入长期的真实任务委派——例如定时追踪 arXiv 论文、软件发布或技术文档变更，在执行外部写入前挂起等待人工确认，并将带原文出处的阅读笔记稳定投递至网页收件箱、QQ 或微信——纯对话循环就会迅速暴露架构缺陷。',
          ),
          copy(
            'Three failure modes dominate in-memory agent loops. First, if the local daemon restarts during an update—or if a human reviewer replies to an approval prompt on WeChat four hours later—in-memory tool state vanishes, either dropping the task or re-executing earlier side effects. Second, coupling live scheduled tasks directly to mutable prompt/workflow drafts means editing an agent in Studio can break tonight’s scheduled digest mid-run. Third, connecting one personal assistant to both private direct messages and multi-member QQ/WeChat group chats creates a severe privacy hazard if personal memories or private task context leak into group prompts.',
            '具体而言，内存态循环存在三大硬伤：其一是“脆弱的生命周期”，服务一旦在运行中途重启，或者用户四小时后才在微信里点击审批通过，内存里的工具调用栈早已消失，极易丢单或重复触发副作用；其二是“草稿与生产耦合”，正在 Studio 里调试修改的工作流如果直接被夜间排期读取，半成品配置会直接搞挂线上投递；其三是“多渠道隐私串扰”，同一套智能体同时接入个人单聊与多人 QQ/微信群聊时，若缺乏严格的上下文边界，个人私有记忆与历史任务极易被模型带入群聊回复。',
          ),
          copy(
            'Personal Agent addresses all three problems in a single self-hosted system without requiring heavyweight external orchestrators like Temporal or Kafka. It pairs a calm member workspace (Web, QQ, WeChat) with a visual Studio, backed by a transactional SQLite workflow engine that treats LLM turns as stateless, capability-scoped step functions.',
            'Personal Agent 在无需部署重型分布式队列或外部编排集群的前提下，用一套轻巧严密的单机自托管架构同时解决了上述三类问题：前端打通多渠道个人工作台与可视化 Studio，底层则以基于 SQLite 事务的步骤检查点状态机为核心，把每次模型调用严格约束为无状态、受权限门控的局部计算算子。',
          ),
        ],
      },
      {
        title: copy('End-to-end lifecycle of a recurring watch', '一次周期性关注任务的完整执行闭环'),
        steps: [
          step(
            'plan',
            copy('Confirm & Pin Scope', '确认授权与锁定快照'),
            copy('Draft a watch in chat, explicitly confirm sources, local schedule cadence, quiet hours, and target channel against a pinned Studio snapshot.', '在对话中起草计划，显式确认数据源、当地排期、免打扰时段与收件渠道，并绑定不可变应用快照。'),
            copy('Version-pinned schedule', '锁定快照的排期计划'),
          ),
          step(
            'execute',
            copy('Checkpoint & Gate', '事务检查点与写入审批'),
            copy('Advance DAG steps in SQLite under verified step leases; suspend external writes cleanly to disk with zero worker hold.', '在租约保护下逐节点写入 SQLite 检查点；遇到外部写入自动落盘挂起且零线程占用。'),
            copy('Resumable run trace', '崩溃可续跑的执行轨迹'),
          ),
          step(
            'deliver',
            copy('Cite & Deliver', '引证投递与权限复核'),
            copy('Re-verify member access before sending the cited report to inbox or chat, preserving run provenance and delivery receipts.', '投递前二次校验成员访问权限，发送附带原文引证的报告并永久保存运行追溯与回执。'),
            copy('Cited note + receipt', '带引证阅读笔记与回执'),
          ),
        ],
      },
    ),
    section(
      'architecture',
      copy('Layered Runtime Architecture: Capability Fences and SQLite State Machines', '分层运行时架构：多端身份围栏、SQLite 检查点内核与受限模型回合'),
      {
        paragraphs: [
          copy(
            'Personal Agent organizes execution into three horizontal layers. Layer 1 handles Multi-Channel Ingress and Studio Authoring: Web sessions, QQ bots, and WeChat bindings all resolve to a unified member identity, while Studio separates agent/tool definitions from workflow graphs and publishes immutable version snapshots. Editing a draft never mutates an already-published snapshot referenced by active schedules.',
            'Personal Agent 在纵向上划分为三层清晰职责。第一层为多端接入与 Studio 编排层：网页端、QQ 与微信消息均映射至统一的已绑定成员身份；Studio 将模型指令、知识库与工作流拓扑分离管理，并支持发布不可变的版本快照——作者日常修改草稿绝不会污染线上排期正在引用的已发布版本。',
          ),
          copy(
            'Layer 2 splits into the Durable Workflow Core and the Scoped Agent Runtime. Instead of letting an LLM loop own control flow, the SQLite workflow engine owns the directed graph, step leases, persisted step outputs, and pending human approvals. When a node invokes an agent turn via the Pi runtime adapter, the adapter receives only the inputs and read-only tools explicitly granted to that snapshot; the moment the turn returns structured output and citations, its context is torn down and committed.',
            '第二层拆分为左侧的 SQLite 持久化工作流核心与右侧的受限智能体运行时。系统彻底反转了控制权：模型不再持有跨步控制流，而是由 SQLite 引擎持有节点状态、步骤租约、中间产物与待审批请求。当某个节点通过 Pi 适配器拉起一次模型回合时，该回合仅能访问当前应用快照显式授权的数据源与只读工具；一旦返回结构化摘要与原文引证并通过校验，本轮模型生命周期即刻终结。',
          ),
          copy(
            'Layer 3 governs Cited Delivery and Memory Isolation. Every report stores primary-source links alongside its delivery receipt, and context assembly enforces an architectural wall between direct member sessions (where confirmed personal memories are eligible within token budget) and group channels (which never inherit private member memory).',
            '第三层负责引证交付与私有记忆隔离底座。每份产出的阅读笔记均持久保存原文引证与渠道投递回执；同时上下文装配器在底层建立硬隔离墙——已确认的个人记忆与关联私有任务仅允许在成员单聊或个人收件箱中按预算装配，任何多人协作群聊均严格禁止读取个人记忆域。',
          ),
        ],
        figure: 'architecture',
      },
    ),
    section(
      'implementation',
      copy('Core Engineering: Lease-Checked Checkpoints, Idempotent Restarts, and Scoped Context', '核心管线与代码设计：租约检查点事务、父子运行幂等重挂与上下文隔离装配'),
      {
        title: copy('1. Transactional Step Checkpoints & Zero-Hold Approval Suspension', '一、带租约校验的步骤检查点提交与零占用写入挂起'),
        paragraphs: [
          copy(
            'To make multi-step workflows resilient to crashes and arbitrarily long human approval delays, every step execution acquires a short-lived lease_token in SQLite. When the Pi adapter finishes a read/synthesis turn—or proposes an external write—finalizeStepTurn validates inside a single SQLite transaction that the step is still running under the caller’s exact lease_token, preventing zombie workers from overwriting state after a timeout.',
            '为了让多步工作流既能抵御随时发生的进程重启，又能优雅应对长达数小时甚至跨天的人工审批延迟，每个工作流节点在执行前都会先在 SQLite 中申领带时效的 lease_token。当模型回合完成归纳或提出外部写入请求时，finalizeStepTurn 会在单个 SQLite 事务内严格核对当前步骤状态与 lease_token，防止超时失联的旧工作线程覆盖后续状态。',
          ),
          copy(
            'Crucially, when a step proposes an external write (such as modifying a shared note or pushing an alert action), the transaction atomically parks the step in awaiting_approval and records a canonical action digest in write_approvals, freeing the worker thread immediately. Whether approval arrives ten seconds later on the web or six hours later from a bound chat, any available worker can resume the workflow graph from the exact next eligible node—and if a reviewer edits inputs during review, the changed digest invalidates prior authorization and requires a fresh approval receipt.',
            '最关键的设计在于外部副作用的挂起方式：一旦节点产出包含外部写入的提案，同一事务会将步骤状态原子切换为 awaiting_approval，并将待写载荷及其摘要指纹写入 write_approvals 表，随后立即释放工作线程与内存（0 worker hold）。无论审批是在十秒后来自网页端，还是六小时后来自微信回复，任意空闲 Worker 都能直接读取已提交的前序检查点从断点处无缝续跑；若复核者修改了写入参数，摘要指纹随之改变，系统会强制要求重新生成审批回执。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/runtime/step-runner.ts',
          caption: copy(
            'Atomic SQLite step transition verifying lease ownership and parking external write proposals on disk without holding worker threads.',
            '在单个 SQLite 事务内核验步骤租约所有权，并将外部写入提案零占用挂起至持久化审批表。',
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
        title: copy('2. Idempotent Parent–Child Run Recovery Across Daemon Restarts', '二、排期实例与应用子运行的幂等绑定与重启恢复'),
        paragraphs: [
          copy(
            'When a member’s personal schedule invokes a published Studio application, ownership spans two domains: the member-owned scheduled_occurrence (tracking schedule cadence, quiet hours, and target chat) and the project-scoped workflow_run (tracking versioned DAG execution). If a daemon crashes right after spawning the child run, naive schedulers wake up, see an unfinished schedule slot, and launch a duplicate workflow run—sending duplicate messages to the user.',
            '当成员的定时关注任务触发某个已发布的 Studio 应用时，数据归属横跨两个域：归属成员个人的排期实例 scheduled_occurrence（管理触发时刻、免打扰时段与投递去向）与归属应用快照的子运行 workflow_run（管理节点推进）。若守护进程在刚拉起子运行后意外重启，朴素的定时调度器醒来看到排期尚未完成，就会再次拉起重复子运行并向用户连发多份重复报告。',
          ),
          copy(
            'Personal Agent enforces a unique idempotency index on (task_id, scheduled_for_utc) and writes child_run_id while transitioning the occurrence to awaiting_app in the same transaction that creates the child run. On startup recovery, the scheduler joins awaiting_app occurrences against their existing child_run_id, resumes following the in-flight run, and performs a fresh member-permission check right before final delivery.',
            'Personal Agent 通过在 (task_id, scheduled_for_utc) 上建立唯一幂等索引，并在创建子运行的同一事务内写入 child_run_id 及 awaiting_app 状态，彻底消除了重启重入窗口。进程恢复启动时，调度器直接联表重挂既有子运行并继续跟踪其终态，且在最终向聊天渠道投递前再次核验成员当前的访问权限。',
          ),
        ],
        code: {
          language: 'sql',
          filename: 'migrations/009_idempotent_occurrence.sql',
          caption: copy(
            'Deterministic idempotency constraint and startup recovery query re-attaching parent schedules to in-flight application runs.',
            '唯一幂等索引与启动恢复联表查询：确保守护进程任意重启均自动续接原应用子运行而不重复触发。',
          ),
          code: `CREATE UNIQUE INDEX IF NOT EXISTS idx_occurrence_idempotency
  ON scheduled_occurrences (task_id, scheduled_for_utc);

-- Startup recovery: re-attach awaiting schedules to their existing child workflow_run
SELECT o.occurrence_id, o.member_id, o.destination_channel, o.child_run_id, r.status AS child_status
  FROM scheduled_occurrences o
  JOIN workflow_runs r ON r.run_id = o.child_run_id
 WHERE o.status = 'awaiting_app'
   AND r.status IN ('running', 'awaiting_approval', 'succeeded', 'failed');`,
        },
      },
      {
        title: copy('3. Deterministic Context Assembly & Group-Chat Memory Isolation', '三、确定性上下文预算装配与单聊/群聊记忆硬隔离'),
        paragraphs: [
          copy(
            'Before invoking a model turn, the context assembler constructs a bounded prompt window with strict priority and privacy rules. Recent turns in the active thread always claim budget first; only when channelKind === "direct" may confirmed personal memories and linked member tasks fill remaining budget, ordered by relevance and then restored to chronological order for coherent reading. In group channels, private memory retrieval is short-circuited at the type level—ensuring personal preferences and private watch notes never cross into shared chats.',
            '在发起每一轮模型推理前，上下文装配器按严格的优先级与隐私边界构造有界窗口：当前会话的最近几轮对话始终优先占用预算；仅当会话类型显式判定为个人直连（direct）时，才允许按相关性检索已确认的个人记忆与关联任务填入剩余预算，并在送入模型前恢复时间先后顺序；而在任何群聊（group）场景下，个人记忆检索在入口处即被硬性短路，从代码层面杜绝私有上下文外泄。',
          ),
        ],
        code: {
          language: 'typescript',
          filename: 'src/runtime/context-assembler.ts',
          caption: copy(
            'Budgeted context assembly enforcing hard structural isolation between direct member sessions and multi-member group channels.',
            '带 Token 预算控制与会话域硬隔离的上下文装配器：群聊通道在入口处直接物理屏蔽个人私有记忆。',
          ),
          code: `export function assembleTurnContext(
  session: { memberId: string; channelKind: 'direct' | 'group'; turns: Turn[] },
  memoryStore: MemberMemoryStore,
  tokenBudget: number,
): AssembledPrompt {
  const recent = takeRecentWithinBudget(session.turns, Math.floor(tokenBudget * 0.65));
  let remaining = tokenBudget - countTokens(recent);

  // Hard privacy invariant: group chats never query or inherit personal member memory
  if (session.channelKind !== 'direct' || remaining <= 0) {
    return { systemScope: 'group-isolated', turns: recent, memories: [] };
  }

  const candidates = memoryStore.listConfirmedForMember(session.memberId);
  const selected = selectRelevantWithinBudget(candidates, recent, remaining)
    .sort((a, b) => a.confirmedAt - b.confirmedAt);

  return { systemScope: 'member-direct', turns: recent, memories: selected };
}`,
        },
        figure: 'agent-reading-note',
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
