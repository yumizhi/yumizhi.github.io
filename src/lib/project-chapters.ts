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
      copy("What survives the trip from image to file?", "图像交付之后，还能核验哪些证据？"),
      { paragraphs: [
        copy("Consider a marked image that will be compressed, signed and published. The detector first sees pixels in memory. The recipient sees the bytes that came out of the encoder. A release check performed before that boundary says little about what the recipient can actually recover.", "一幅带水印的图像还要经历压缩、签名和发布。检测器最初看到的是内存里的像素，收件人拿到的是编码器输出的文件。只在编码前检测，无法回答收件人还能从最终文件中读出什么。"),
        copy("OriginMark records the input, policy and processing run, then reads the released file back. Its report keeps watermark detection, decoded payload, credential integrity and signer trust separate. A file can retain a watermarked signal after losing its metadata. A credential can also be intact while the signer is unfamiliar to the verifier.", "OriginMark 记录输入、策略和执行过程，再回读交付文件。报告分别给出水印检测、载荷解码、凭据完整性和签名者信任结果。元数据消失，水印仍可能留在图像里。凭据保持完整，签名者也可能不在核验方信任的名单中。"),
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
      copy("Where execution state lives", "执行状态保存在哪里"),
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
        title: copy('1. Defending Against Decompression Bombs and Eliminating Buffer Clones in Rust', '一、防御图像解压炸弹与基于零拷贝切片的确定性媒体管线'),
        paragraphs: [
          copy(
            'Any public-facing verification endpoint must treat uploaded image bytes as potentially hostile. Compressed formats such as PNG, JPEG, and WebP decouple wire size from uncompressed pixel dimensions: a specially crafted 1.2 MB PNG filled with repetitive scanlines can declare header dimensions of 32,000 × 32,000, tricking a naive decoder into requesting over 4 GB of contiguous RGBA heap memory before any application-level validation executes. Even on benign 4K photographs, gluing together Python Pillow decoding, OpenCV color conversion, NumPy DWT/DCT scripts, and perceptual quality metrics typically duplicates the full uncompressed frame four or five times per request—turning memory bandwidth into the primary throughput ceiling.',
            '任何接收外部文件的图像溯源服务，首先面对的都是不可信字节流带来的安全与内存挑战。PNG、JPEG 与 WebP 等压缩容器的文件体积与解压后像素规模完全解耦：攻击者只需构造一个不足 1.2 MB 的高压缩率重复扫描线文件，并在文件头声明 32,000 × 32,000 的宽高，就能诱导朴素的解码调用在进入业务逻辑前瞬间申请超过 4 GB 的连续 RGBA 堆内存（即经典的“解压炸弹”攻击），直接触发容器 OOM 崩溃。即便面对正常的 4K 高清摄影图，传统 Python 胶水方案在 Pillow 解码、OpenCV 色彩转换、NumPy 频域变换与画质评估之间来回传递数据时，单次请求往往会产生四到五份完整的未压缩帧拷贝，使内存带宽与垃圾回收暂停成为系统的首要吞吐瓶颈。',
          ),
          copy(
            'OriginMark’s Rust Media Core eliminates both hazards structurally. Before touching pixel payloads, a streaming header parser inspects only container metadata chunks, computing width × height × channels via checked integer arithmetic and rejecting any stream that exceeds explicit dimension or byte budgets. Accepted inputs pass through a single canonicalization stage that resolves EXIF orientation tags, strips non-essential ancillary chunks, and converts arbitrary source color spaces into a deterministic 8-bit sRGB owned buffer. From that point onward, classical frequency watermark extraction, geometric cropping checks, and SIMD-accelerated PSNR/SSIM evaluations execute in parallel via Rayon work-stealing threads over borrowed read-only byte slices—achieving zero intermediate frame copies while compiling from the exact same Rust crate to both server-side native binaries and client-side WebAssembly SDKs.',
            'OriginMark 的 Rust 媒体核心从内存模型层面同时根治了这两类问题。在触碰任何压缩像素流之前，管线先以零帧分配的流式探测阶段仅解析容器头部元数据块，使用带溢出检查的整数乘法精确核算预期帧字节数；凡超出预设宽高上限或单帧内存预算的输入，在分配第一个像素字节前即被确定性拦截。通过守卫的合法输入随后经历唯一一次标准解码与色彩空间收束，统一解析 EXIF 旋转标记并将各类源色彩配置转换为标准 sRGB 唯一所有权缓冲。此后无论是传统 DWT/DCT 频域水印检测、几何裁剪检验，还是基于 SIMD 指令集加速的 PSNR/SSIM 画质核算，全部通过 Rayon 工作窃取线程池在借用的只读字节切片上并发完成——全程零中间帧拷贝，且同一套无运行时依赖的 Rust 核心库既可编译为服务端高性能原生组件，也可直接编译为浏览器端 WASM 离线核验 SDK。',
          ),
        ],
        figure: 'originmark-pipeline',
      },
      {
        title: copy('2. Transactional Outbox and Claim-Version Lease Fencing Across Heterogeneous Workers', '二、事务性 Outbox 投递与防脑裂单调租约围栏协议'),
        paragraphs: [
          copy(
            'Decoupling fast HTTP ingestion from multi-second GPU diffusion and batch verification introduces two classic distributed-systems failure modes. The first is the dual-write orphan problem: if an API server commits a new job row in PostgreSQL and then publishes a dispatch message to RabbitMQ in two separate network calls, a process crash or broker blip in the gap leaves a job permanently stuck in "queued" state that no worker ever receives—or conversely delivers a queue message for a transaction that rolled back. The second, far subtler hazard is slow-worker split brain: suppose GPU Worker A claims a TIDE inversion job with a 60-second lease, hits a transient CUDA/network stall at second 58, and pauses while the recovery daemon expires its lease at second 61 and reassigns the job to Worker B. If Worker A wakes up at second 63 and writes its result back unconditionally, it will overwrite Worker B’s active state, emit duplicate events, or corrupt the release record.',
            '将毫秒级响应的 HTTP 接入层与耗时数秒乃至数十秒的异构 GPU 工作节点解耦后，异步任务调度必须正面解决分布式系统中最经典的两类一致性故障。第一类是“双写孤儿竞态”：若接口先提交 PostgreSQL 任务记录、再向 RabbitMQ 发送调度消息，两次网络调用之间一旦发生进程崩溃或代理闪断，就会在数据库中留下永远无人消费的“僵尸排队任务”；反之若先发消息后写库失败，消费者又会读到不存在的任务状态。第二类则是更为隐蔽的“慢节点过期脑裂”：假设 GPU 节点 A 领取了一项租约为 60 秒的扩散反演任务，在第 58 秒遭遇瞬时显存回收或网络停顿而未能续租；后台巡检协程在第 61 秒判定租约过期并将该任务重新派发给节点 B；倘若节点 A 在第 63 秒恢复并毫无阻拦地回写结果，就会直接覆盖节点 B 的执行状态或造成同一资产被重复签发。',
          ),
          copy(
            'OriginMark anchors all state authority inside PostgreSQL to make both races structurally impossible. Job creation writes the parent Run, the immutable input SHA-256 snapshot, the Job record, and a serialized dispatch event into an outbox table within a single ACID database transaction; an asynchronous relay process drains committed outbox rows into RabbitMQ with at-least-once delivery and idempotent deduplication. On the consumer side, every worker claim atomically increments a monotonic integer claim_version alongside worker_id and lease_expires_at. Workers upload generated or signed artifacts to content-addressed storage first—where identical bytes hash to deterministic keys—and then execute a single conditional state-promotion query fenced simultaneously on job_id, the exact claim_version, worker_id, running status, and an unexpired database clock lease. A superseded slow worker matches zero rows, learns immediately that its fence token is stale, and discards its late work without side effects.',
            'OriginMark 将全部状态转换的最终裁决权严格收敛在 PostgreSQL 内部，从协议结构上彻底消除了这两类竞态。创建任务时，控制面在同一个 ACID 数据库事务内原子写入主运行记录、不可变输入快照、子任务行以及一条 Outbox 待投递消息，随后由轻量级中继协程将已提交的 Outbox 记录以“至少一次”语义推送至 RabbitMQ，从而保证数据库状态与队列消息绝不脱节。在消费端，工作节点每次领取或重试任务时，数据库都会原子递增单调整数版本号 claim_version，同时绑定当前 worker_id 与数据库服务端时钟下的租约到期时间。当计算结束时，节点先将产物写入具备幂等特性的内容寻址对象存储，最后向数据库发起单条复合条件更新——唯有同时匹配任务 ID、当前最新 claim_version、持有者标识、运行态以及未过期租约的请求才能推进状态并写入发布表；任何租约已被回收接管的慢节点在提交时都会精确命中零行并安全丢弃迟到结果。',
          ),
        ],
        figure: 'originmark-lease-recovery',
      },
      {
        title: copy('3. Closed-Loop Post-Signing Byte Audit and the Four-Channel Evidence Model', '三、C2PA 签后最终字节闭环复核与四通道正交证据模型'),
        paragraphs: [
          copy(
            'Most content-protection pipelines treat cryptographic signing as a trusted post-processing step: once the watermarked image passes quality thresholds in memory, they hand the buffer to a C2PA library, stream the output to storage, and mark the job done. During engineering testing, we found why that assumption is dangerous: certain container metadata writers normalize PNG ancillary chunks, re-index palette tables, or re-encode WebP lossy/lossless sub-chunks when injecting JUMBF manifest boxes. Relying on pre-signing memory metrics can silently ship a file whose signature validates on paper while its embedded watermark was attenuated—or whose pixel digest no longer matches the pre-signing audit.',
            '许多内容保护流水线习惯将 C2PA 数字签名视作最后一步“可信封装”：只要内存里的带水印图像通过了 PSNR/SSIM 画质门限，就直接交给签名库写入元数据并上传归档。然而在工程实测中我们发现，这种假设潜藏着极高的工程风险——部分容器封装实现向 PNG、JPEG 或 WebP 插入 JUMBF 清单数据块时，可能会规范化辅助数据块顺序、重排色彩索引甚至触发有损子块的隐式重编码。如果仅凭签名前的内存缓冲就判定发布成功，系统完全可能对外交付一份“签名表面合法但水印已被削弱”或“解码像素与签名前不一致”的缺陷文件。',
          ),
          copy(
            'OriginMark enforces a strict closed-loop final-byte gate on every protected release. After the Rust core embeds the watermark and verifies perceptual quality against the clean reference, the worker invokes the C2PA signer to produce the exact candidate release bytes. Before any database commit occurs, the worker feeds those final encoded file bytes back through the full verification stack from scratch: re-decoding the container under strict memory limits, asserting bit-for-bit equality of the post-signing BLAKE3 normalized pixel digest against the pre-signing buffer, validating the C2PA JUMBF cryptographic signature and certificate chain, and executing live watermark readback on the decoded final pixels. Only when all four post-signing assertions succeed is the artifact promoted to released status.',
            '为此，OriginMark 在“发布保护”链路中强制实施了严苛的“签后最终字节闭环门禁”。当工作节点完成水印嵌入并通过参照图画质阈值校验后，先调用 C2PA 签名器生成完整的候选交付文件字节；在向数据库提交任何成功状态之前，节点必须将这串最终编码字节视作全新外部输入，完整倒灌回核验管线重跑一遍：重新解码容器并断言签后像素的 BLAKE3 摘要与签名前零比特偏差、完整校验 JUMBF 清单密码学哈希与证书结构，并在解码出的最终像素上实测回读水印信号。四项签后复核但凡有一项未通过，整个发布即被中止拦截。',
          ),
          copy(
            'On the forensic verification side, OriginMark deliberately rejects collapsing provenance into a single binary "Authentic / Fake" traffic light. Instead, every verification report models evidence as four orthogonal, independently typed channels: zero-bit spectral watermark detection (such as TIDE), multi-bit watermark payload extraction, C2PA manifest cryptographic integrity, and X.509 certificate issuer trust. This orthogonality captures real-world nuances cleanly: a TIDE-generated image shared through WeChat or X loses its C2PA container metadata, so the report states "Watermark: Detected · C2PA: No credential · Issuer trust: Not evaluated" rather than falsely flagging tampering; conversely, an unwatermarked photograph signed by an unknown self-signed key reports intact signature structure alongside untrusted issuer status and absent watermark signal.',
            '与之对应，在取证核验端，OriginMark 刻意拒绝把复杂的溯源事实粗暴折叠成一个非黑即白的“真图 / 假图”单选标签，而是将证据严格建模为四个正交且强类型的独立维度：零比特频谱水印检出（如 TIDE）、多比特水印载荷解码、C2PA 清单密码学完整性，以及 X.509 签发机构证书信任链。正交建模让系统能够诚实、精准地刻画真实传播场景：一张由 TIDE 原生生成的图片经微信或社交平台转发后丢失了容器元数据，核验报告会清晰呈现“水印：已检出 · 签名：无凭证 · 签发者信任：未评估”，而不会误判为伪造；反之，一张被陌生自签名证书重新封装的无水印网图，则会如实报告“签名结构未篡改、签发者不在受信根内、未检出水印信号”，确保每一条结论都严格止步于字节本身所能证明的技术边界。',
          ),
        ],
        figure: 'originmark-teapot-report',
      },
      {
        figure: 'originmark-matrix',
      },
      {
        title: copy('4. Null-Distribution Tail Theory Under Codec Shift and Version-Pinned Profiles', '四、跨编码分布偏移下的零假设尾部分析与不可变校准档案'),
        paragraphs: [
          copy(
            'A continuous spectral distance D_wm only becomes a scientifically defensible provenance verdict when evaluated against a rigorously specified null hypothesis H₀ (the distribution of D_wm over unmarked images inverted to step τ). Under H₀, if Fourier coefficients inside the annular mask M of cardinality |M| are modeled as weakly correlated complex random variables, the normalized ℓ₁ distance D_wm concentrates around its null expectation μ₀ with tail variance governed by the high-frequency power spectral density of the input family. In real deployments, however, lossless synthetic PNGs, natural camera photographs (with sensor shot noise and demosaicing correlations), and 8×8 block-DCT quantized JPEGs exhibit distinct mid-to-high-frequency spectral tails. Applying a threshold τ_α calibrated solely on clean synthetic PNGs directly to wild re-compressed images shifts the standardization baseline and distorts the target significance level α.',
            '连续的频谱匹配距离 D_wm 本身只是一个标量检验统计量，唯有置于严格定义的零假设分布 H₀（即无水印图像经部分反演至第 τ 步后在环形掩码 M 内的自然残差分布）之下，才能转化为经得起推敲的溯源证据。从数理统计视角看，当掩码环 M 包含 |M| 个频域分量时，无水印样本的归一化 ℓ₁ 距离 D_wm 围绕零假设均值 μ₀ 集中分布，其左尾分布形态直接受图像家族的中高频功率谱密度支配。然而在真实业务流转中，无损合成 PNG、带传感器散粒噪声与拜耳去马赛克相关性的自然相机照片，以及经历 8×8 分块离散余弦截断的有损 JPEG 图像，在中高频傅里叶尾部具有截然不同的方差与偏度结构；若将单一无损分布下标定的临界阈值 τ_α 直接外推至异构编码图像，零假设分布的尾概率积分就会发生系统性偏移。',
          ),
          copy(
            'OriginMark enforces statistical rigor by treating calibration profiles as first-class versioned immutable entities keyed by the exact four-tuple of generator weight digest, DDIM scheduler configuration, partial inversion timestep τ, and Fourier ring mask geometry M. Each profile pins the complete empirical null cumulative distribution function F̂₀(D_wm) across codec families so any observed distance maps to an exact non-parametric p-value and false-positive bound α. Whenever an incoming verification request specifies an experimental or uncalibrated parameter tuple, the engine still computes and displays the raw spectral distance D_wm for diagnostic inspection, but structurally locks the categorical verdict to "Inconclusive (Uncalibrated Profile)"—ensuring uncalibrated scalar distances can never masquerade as formal forensic proof.',
            '为了在工程上彻底杜绝阈值失配，OriginMark 将“阈值校准档案（Calibration Profile）”设计为一等公民级别的不可变版本化实体，每份档案均以（生成模型权重哈希、采样调度器配置、部分反演步数 τ、频域圆环掩码几何 M）四元组作为唯一复合主键。每份冻结档案完整固化了跨编码族群的零假设经验累积分布函数 F̂₀(D_wm)，使得任意实测频谱距离都能精确映射为非参数尾概率 p 值与受控误报边界 α。一旦某次实验性核验请求所使用的模型或反演步数尚未挂载对应的冻结校准档案，引擎虽仍会完整算出并展示原始频谱距离 D_wm 供研究诊断，但会在类型系统层面将定性结论强制锁定为“未定（缺少匹配校准档案）”，从制度上杜绝未标定裸分数冒充正式取证结论。',
          ),
        ],
      },
      {
        title: copy('5. Design Q&A: Why Not Redis Distributed Locks or Pure Python Asyncio?', '五、深度追问：为什么不用 Redis 分布式锁或纯 Python 异步管线？'),
        paragraphs: [
          copy(
            'A frequent systems question is why OriginMark enforces leases directly inside PostgreSQL rather than using a lightweight Redis TTL lock (such as SETNX with an expiry timer). Consider the failure timeline: Worker A acquires a Redis lock, pauses during CUDA memory compaction until its Redis key expires, and loses ownership while Worker B acquires the new Redis lock; Worker A then resumes and writes to PostgreSQL. Because the relational database does not participate in Redis’s lock epoch, Worker A’s stale write still commits! Embedding the monotonic fencing token claim_version inside the exact same ACID transaction that promotes the release record closes that Time-of-Check-to-Time-of-Use (TOCTOU) window completely.',
            '在架构评审中，一个最常被追问的问题是：为什么不直接用现成的 Redis 分布式锁（如带过期时间的 SETNX）来管理 GPU 任务互斥，而非要在 PostgreSQL 里维护单调递增的 claim_version？不妨推演一个真实故障时序：节点 A 拿到 Redis 锁后遭遇显存碎片整理停顿，期间 Redis 键自动超时过期并被节点 B 合法接管；紧接着节点 A 恢复运行并直接向业务数据库发起写入——由于关系型数据库本身对 Redis 里的锁世代毫不知情，节点 A 的过期写请求依然会畅通无阻地落盘覆盖！唯有把单调递增的围栏版本号（Fencing Token）直接放进记录最终产物的同一笔 PostgreSQL ACID 事务内做原子条件比对，才能从数学上彻底封闭这扇检查与使用脱节（TOCTOU）的时间差窗口。',
          ),
          copy(
            'Similarly, why couldn’t Python asyncio + Pillow ImageFile.MAX_IMAGE_PIXELS replace the Rust Media Core? Setting a pixel count cap stops giant headers, yet Python still materializes separate intermediate heap arrays when converting ICC profiles in LittleCMS, casting uint8 H×W×C buffers into float64 arrays for DWT/DCT frequency routines, evaluating structural similarity, and serializing bytes into C2PA bindings—multiplying per-request memory bandwidth by 5× to 6× under concurrent load. Rust’s ownership and borrowing model guarantees one canonical sRGB allocation shared as zero-copy read-only slices (&[u8]) across every parallel verification lane.',
            '同理，也有读者会问：给 Python Pillow 设一个最大像素上限，能不能替代 Rust 媒体核心？像素总数上限确实能拦住超大尺寸文件头，却拦不住运行时的内存带宽放大：一张常规的高清摄影原图在 Python 生态内依次经历 LittleCMS 色彩配置转换、扩展为双精度浮点数组做 DWT/DCT 频域变换、计算结构相似性 SSIM 再序列化送入 C2PA 绑定时，每一次跨库调用都会在堆上物化出一份全新的全画幅中间副本，使单次请求的瞬态内存开销放大五至六倍；而在 Rust 核心内，所有权与借用检查机制保证了全流程仅存在唯一一份归一化 sRGB 内存缓冲，后续所有并发频域与画质算子均以零拷贝只读切片（&[u8]）共享访问，内存水位始终平坦可控。',
          ),
        ],
      },
    ),
    section(
      'decisions',
      copy("What a verification report establishes", "一份核验报告能说明什么"),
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
      copy("Two volumes, one chapter name", "两卷书里都有同名章节"),
      { paragraphs: [
        copy("Open two EPUB files as ZIP archives. Each can legally contain a chapter named Text/chapter.xhtml. In a single combined archive that path now has two possible owners. Renaming the file alone leaves the table of contents, images and stylesheet links pointing to the old location.", "分别打开两卷 EPUB，它们都可以合法地包含 Text/chapter.xhtml。合订后，同一路径有了两个来源。只给文件改名，目录、图片和样式表中的引用还会指向旧位置。"),
        copy("The engine first gives each source volume its own path mapping. References can then be resolved in the source book and expressed relative to the new document. A merge record travels in the collection so a later split can recover which resources each book owned. The downloadable Light and Shade example uses this collision directly.", "引擎先为各卷建立路径映射。它在来源卷中解析引用，再相对新文档写出目标路径。合并记录随书保存，拆分时可查回各卷的资源归属。下文可下载的《光与影》样书就包含这组同名章节。"),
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
      copy("What the three runtimes share", "三种运行环境共享什么"),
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
        title: copy('1. The ZIP-vs-URI Boundary: Preventing Double-Decoding Corruption in Relative Link Rewriting', '一、跨越 ZIP 字面路径与 RFC 3986 引用边界：根治二次解码与相对深度漂移'),
        paragraphs: [
          copy(
            'The hardest bug class in any EPUB processor lives at the boundary between ZIP archive entry names and XML/CSS URI references. Inside a ZIP central directory, entry filenames are stored as raw literal UTF-8 strings—meaning real books routinely contain spaces, CJK characters, brackets, or even literal percent signs such as OEBPS/Images/100%_chart.png or OEBPS/Text/第01章 序幕.xhtml. Inside XHTML href/src attributes, SVG xlink:href attributes, NCX navPoints, and CSS url(...) declarations, however, those exact targets are referenced as RFC 3986 relative URIs with percent-escaping and #fragment identifiers.',
            '在电子书归档处理领域，最隐蔽也最致命的一类缺陷，潜伏在“ZIP 归档字面文件名”与“文档内部 URI 相对引用”的协议交界处。在 ZIP 中央目录表里，每个成员条目的路径都是未经转义的原始字面 UTF-8 字符串——真实书源中大量存在空格、中文字符、方括号乃至字面百分号（例如 OEBPS/Images/100%_chart.png 或 OEBPS/Text/第01章 序幕.xhtml）。然而在 XHTML 的 href/src 属性、SVG 的图像属性、EPUB 2 的 NCX 导航点以及 CSS 样式表的 url(...) 声明中，指向这些文件的链接却遵循 RFC 3986 规范，以百分号编码并携带 #章节锚点 的形式出现。',
          ),
          copy(
            'If a compiler decodes URI references eagerly or runs multiple normalization passes, a file named 100%_chart.png encoded in XHTML as 100%25_chart.png gets decoded once to 100%_chart.png and then decoded a second time—either throwing a malformed URI exception or mutating %25 into a broken character and leaving a dead image in the output book. Simultaneously, when Volume 2’s stylesheet moves from OEBPS/Styles/book.css to OEBPS/v2/OEBPS/Styles/book.css while its shared ornament PNG is deduplicated into Volume 1’s asset pool at OEBPS/v1/OEBPS/Images/pixel.png, the stylesheet’s relative reference ../Images/pixel.png must be recomputed across the exact POSIX directory delta to ../../../v1/OEBPS/Images/pixel.png—and then reversed back to ../Images/pixel.png upon splitting.',
            '倘若编译器在路径归一化过程中发生多次解码（Double-decoding），XHTML 中合法编码的 100%25_chart.png 第一次解码还原为字面路径 100%_chart.png，第二次经过通用路由函数时就会因把字面“%_”误判为残缺转义序列而直接抛出异常，或将含十六进制字符的文件名静默篡改为死链。与此同时，资源池化还会改变引用双方的相对目录深度：当第二卷的样式表从 OEBPS/Styles/book.css 迁入隔离目录 OEBPS/v2/OEBPS/Styles/book.css，而它引用的公共插图因与第一卷字节一致被池化复用至 OEBPS/v1/OEBPS/Images/pixel.png 时，样式表内的 ../Images/pixel.png 必须精准重算目录树相对深度并改写为 ../../../v1/OEBPS/Images/pixel.png；而在日后执行拆书时，这条路径又必须分毫不差地逆向还原回 ../Images/pixel.png。',
          ),
          copy(
            'EPUB Toolkit enforces a strict single-pass codec discipline across every markup and stylesheet parser. External schemes (http:, https:, mailto:, data:) and pure intra-document fragments (#note-1) short-circuit untouched. Local relative references strip query and #fragment suffixes first, percent-decode each path segment exactly once to resolve against the source document’s literal POSIX directory, look up the relocated or hash-pooled destination in an immutable manifest map—halting immediately with a structured diagnostic if a source book contains a broken target—compute the new relative POSIX path from the relocated host file, and percent-encode path segments once before reattaching the exact original fragment.',
            '为此，EPUB Toolkit 在所有标记文档与 CSS 解析器之上建立了一套严格的“单遍编解码不变量”：凡属外部协议（http/https/mailto/data）或纯页内锚点（#note-1）一律原样短路放行；凡属包内相对引用，先无损剥离查询参数与 #锚点后缀，对路径分段严格执行且仅执行一次百分号解码，结合宿主文档所在的原始字面目录解析出唯一源归档键；随后在不可变重定位映射表中查找该资源的新位置（无论它是进入了本卷隔离目录还是跨卷哈希共享池，一旦发现源书存在悬空断链立即前置报错中止），算出相对于新宿主文件目录的最小化 POSIX 相对路径后，再单次编码分段并拼回原锚点，彻底杜绝了转义污染与断链隐患。',
          ),
        ],
        figure: 'epub-pipeline',
      },
      {
        title: copy('2. Two-Phase Lazy ZIP Inflation and Monotonic Epoch-Fenced Web Workers', '二、两阶段按需 ZIP 解压与单调 Epoch 围栏异步取消机制'),
        paragraphs: [
          copy(
            'Running an archive compiler entirely inside a client browser exposes harsh memory and responsiveness constraints—especially on mobile Safari and tablets. If a user drops a multi-volume illustrated series into the workspace and the app eagerly unzips all member payloads into ArrayBuffers or clones raw buffers across postMessage, tab memory scales with total uncompressed payload size and the main thread stalls before the user can even reorder Volume 2 ahead of Volume 3.',
            '将多卷归档编译器搬进纯前端浏览器本地运行，最大的工程挑战来自移动端和平板浏览器严苛的单标签页内存上限与主线程响应要求。如果用户一次性拖入整套带高清彩插与内嵌字体的多卷丛书，而前端像传统脚本那样在入队瞬间就把所有 ZIP 条目全量解压进内存缓冲，甚至通过 postMessage 在线程间克隆传递庞大字节数组，页面内存占用会随解压后总字节数急剧攀升，用户还没来得及拖拽调整第 2 卷和第 3 卷的先后顺序，浏览器标签页就会陷入长帧阻塞甚至崩溃。',
          ),
          copy("Queue analysis reads a compressed input buffer and inflates its container, package and navigation. It skips image and font inflation at this stage. Merge takes one source at a time and inflates documents individually. Large input files still cost memory for their compressed bytes. Cancelling terminates the worker and invalidates its request, so an old result cannot replace the current one.", "队列分析仍会读入一卷的压缩数据，只展开容器描述、包清单和导航；图片与字体留到处理阶段。合并逐卷读取，并逐篇展开文档。大文件的压缩字节本身仍占内存。取消操作会终止 Worker、让请求失效，旧结果因此无法替换当前结果。"),
        ],
        figure: 'epub-worker-handoff',
      },
      {
        figure: 'epub-calculator',
      },
      {
        title: copy('3. Stylesheet Path Round-Tripping and Live Omnibus Specimen Verification', '三、跨卷样式表路径往返还原与真书合订本实证校验'),
        paragraphs: [
          copy(
            'Deduplicating shared binary assets across volumes introduces a subtle asymmetry between merging and splitting. During merge, N source paths from different volumes collapse onto 1 canonical archive entry (a many-to-one mapping), and every volume’s CSS and XHTML references are rewritten toward whichever canonical slot holds that asset. During split, that mapping must invert cleanly into a one-to-many hydration pass: the single pooled PNG or OTF byte stream is copied back into each standalone volume at that volume’s exact historical path, while every rewritten ../../../v1/... link inside Volume 2’s stylesheets is restored to its original intra-volume relative path.',
            '跨卷池化共享二进制资源，在合并与拆分两个方向上构成了一对非对称映射：合并是多对一的折叠过程——原本分散在 N 个分卷不同目录下的同内容字体或装饰插图，收敛为合订本内唯一一份物理存储，各卷样式表与章节统一改写指向该共享槽位；而拆分则是一对多的扇出还原过程——引擎读取内嵌合并记录中的双向资源表，将那一份共享字节流分别复制回每一卷最初所在的原始字面路径，同时把第二卷样式表中跨目录层级的 ../../../v1/... 引用重新局部化还原为最初的卷内相对路径。',
          ),
          copy(
            'Rather than asking readers to trust synthetic unit-test mocks alone, EPUB Toolkit ships with downloadable real-world multi-volume specimens—such as Light and Shade, where both source volumes name their opening chapter chapters/01.xhtml and share pooled styling assets—and verifies every single merge and split artifact across both the TypeScript and Python engines against the industry-standard W3C EPUBCheck validator.',
            '为了让这套可逆归档机制可被任何人直观检验，我们不仅构建了覆盖重名章节、共享图片、中文百分号路径与跨端交叉拆分的自动化测试矩阵，还在页面内直接提供了真实的双卷合成样本《光与影》（两卷源书均包含同名的 chapters/01.xhtml 与共享资源）供读者下载实测。无论是合并产出的合订本，还是用浏览器或 Python 命令行拆回的独立单卷，均须零错误通过 W3C 官方标准校验器 EPUBCheck 的完整结构与引用检查。',
          ),
        ],
        figure: 'epub-path-roundtrip',
      },
      {
        figure: 'merge-record',
      },
      {
        title: copy('4. Design Q&A: Why Not Copy Raw Deflate Streams or Split by Regex Chapter Titles?', '四、深度追问：为什么不直接复用原始压缩数据块，也不靠章节标题正则切分？'),
        paragraphs: [
          copy(
            'When optimizing ZIP export speed, an appealing shortcut is raw deflate passthrough: copying unmodified compressed byte ranges straight from the source EPUB into the output ZIP without inflating and re-deflating them. We built and benchmarked that prototype—and discarded it for two reasons. First, computing SHA-256 content hashes to deduplicate identical fonts and illustrations across volumes published by different tools (which may use different zlib compression levels for the exact same font bytes!) already requires inspecting uncompressed payloads; raw passthrough missed cross-level duplicates and performed worse on image-heavy books due to scattered Blob slice seeks. Second, maintaining one canonical streaming deflate pipeline guarantees deterministic CRC-32 and local header flags across Browser, Node.js, and Python.',
            '在优化归档导出性能时，一个非常诱人的直觉捷径是“原始压缩块直通（Raw deflate passthrough）”：对于不需要改写文本内容的图片与字体，直接把源 ZIP 里的压缩字节流原封不动拷进目标合订本，省去解压与重压缩。我们曾专门实现并实测过这一原型，最终却果断将其淘汰，原因有二：其一，不同分卷哪怕内嵌了逐字节完全一致的同一款字体，只要当初打包时选用了不同的 zlib 压缩等级，它们的压缩后字节流就截然不同——如果不解压计算原始内容哈希，去重池就会漏掉大量同源重型资产；其二，浏览器端碎片化的压缩块随机切片读取在多插图样本上反而慢于顺序流式处理，坚持单一标准解压写出路径还能严格保证三端（Web、Node、Python）产出的 CRC-32 与归档头标志位完全一致。',
          ),
          copy(
            'Similarly, why refuse to split arbitrary third-party omnibuses by matching "Volume 1 / 第1卷" regular expressions in the TOC? Because heuristic splitting silently loses per-volume OPF metadata (ISBNs, series indices, translators, publication dates), drops non-linear frontmatter and backmatter unlisted in the TOC, and leaves orphaned CSS/font files behind—producing archives that look plausible at first glance yet fail EPUBCheck or render with missing glyphs.',
            '同理，为什么我们坚决拒绝为没有内嵌合并记录的外部合订本提供“按目录标题正则猜分卷”的启发式拆分？因为启发式切分看似方便，实则会静默丢失各卷独立的 ISBN、译者、出版日期等 OPF 元数据，遗漏未挂入可视目录树的扉页、版权页与注释页，并造成跨卷引用的样式与字体残缺——交付一本“表面能翻开、实则丢页少字且无法通过规范校验”的残损电子书，违背了归档编译器最核心的无损契约。',
          ),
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
      copy("How does a reading note reach its reader?", "一份阅读笔记怎样到达收件人？"),
      { paragraphs: [
        copy("A reader subscribes to a topic and later opens a note in a web inbox or linked chat. By that time the workflow author may have edited the draft, the source may have changed and the process that started the task may have restarted. The delivered note needs an identifiable source and a record of the workflow that produced it.", "读者订阅一个主题，稍后在网页收件箱或关联聊天中打开笔记。这段时间里，作者可能改过工作流草稿，信息源可能更新，最初启动任务的进程也可能重启。送达的笔记需要能查到来源，也需要能查到生成它的工作流版本。"),
        copy("Studio publishes a workflow release. A run binds that release to the member, records step results in SQLite and routes the resulting artifact to the selected destination. Separating the run from delivery lets the operator inspect a completed reading step even if a channel still needs to retry.", "Studio 将工作流发布为版本。运行时绑定版本与成员，将步骤结果记录在 SQLite 中，并把产物投递到指定目的地。分开记录运行与投递后，即使渠道还在重试，操作者也能复查已经完成的阅读步骤。"),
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
      copy("Where a workflow keeps its state", "工作流在哪里保存状态"),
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
        title: copy('1. Lease-Fenced Step Checkpoints and Zero-Worker-Hold Human Approval Gates', '一、步骤级租约检查点与零工作线程占用的外部写入审批门'),
        paragraphs: [
          copy(
            'Delegating real utility to a personal agent inevitably crosses from passive reading into state-changing writes—creating calendar entries, filing issue tickets, updating external notes, or sending messages to third parties. Blocking an async worker coroutine in memory while waiting for a human to approve a write on their phone wastes resources and fails across restarts; worse, if the underlying request parameters drift or a duplicate approval webhook arrives twice, an unfenced executor can run an unapproved or duplicated action.',
            '要让个人智能体真正承担实用工作，就不可避免地要从“只读信息搜集”跨越到“改变外部状态的写入操作”——例如写入日程、提交工单、修改外部知识库或向指定群组推送通知。如果在等待人工审批期间让工作协程一直挂在内存里阻塞轮询，不仅长时间白白占用执行槽位，一旦期间服务重启还会导致审批上下文丢失；更危险的是，倘若审批回调因网络重试触发了两次，或者挂起期间底层配置发生了漂移，缺乏围栏保护的执行器就可能重复执行副作用甚至执行未经确认的参数。',
          ),
          copy(
            'Personal Agent models human write approval as a first-class persisted state transition rather than a blocking callback. Before executing any step, a worker acquires a monotonic step lease token in SQLite. Read-only steps commit their structured output and source citations atomically upon verifying that their lease token is still current. Whenever a step proposes an external write capability, the same SQLite transaction transitions the step to awaiting_approval, computes a cryptographic SHA-256 digest over the exact canonicalized tool name and arguments, writes the approval request row, and immediately frees the worker thread (zero worker hold). Whether the owner approves ten seconds or twelve hours later via Web or WeChat, any available worker can reload the prior step checkpoints from disk, verify that the approved action digest matches the serialized payload byte-for-byte, and execute the write exactly once—requiring explicit fresh re-approval if any input or instruction was edited.',
            'Personal Agent 将人工写入审批从底层设计为持久化的状态机跃迁，而非阻塞式的内存回调。工作节点在执行任意步骤前，先在 SQLite 中原子获取单调递增的步骤租约令牌（lease_token）；纯只读步骤完成后，凭未过期的匹配令牌在同一事务内落盘结构化输出与引文证据。一旦某个步骤产出了涉及外部写入的工具请求，同一笔 SQLite 事务会将该步骤状态原子切换为“等待审批”，同时对规范化后的目标工具名与完整参数负载计算确定性哈希摘要写入审批表，随即立刻释放工作线程（实现零线程驻留等待）。无论主人是在十秒后还是十二小时后从网页或微信点击通过，任意空闲工作线程均可从磁盘检查点无缝接续，严格比对获批摘要与待执行载荷一字不差后方才放行单次写入；只要期间修改过任何输入或指令导致摘要变化，系统都会强制要求重新发起审批。',
          ),
        ],
        figure: 'agent-pipeline',
      },
      {
        title: copy('2. Idempotent Schedule-to-Run Attachment Across Daemon Restarts', '二、排期实例与应用子运行的幂等绑定与守护进程重启恢复'),
        paragraphs: [
          copy(
            'In a self-hosted environment—a home Mac mini, a lab workstation, or a lightweight VPS—daemon restarts, OS sleep cycles, and container upgrades are routine events rather than rare anomalies. A naive cron scheduler that simply spawns a child workflow whenever the clock passes a due timestamp will either miss runs that fell inside a maintenance window or spawn duplicate child runs when restarted while a previous scheduled run is still executing.',
            '在真实的个人自托管环境（如家中的常开主机、实验室工作站或轻量云服务器）中，系统休眠唤醒、进程更新重启与网络闪断都是家常便饭。朴素的定时任务触发器往往只在内存中比对当前时刻：一旦错过触发窗口就会静默漏跑；反过来，若守护进程在某次长耗时关注任务仍在运行时重启，恢复后的调度器看到排期尚未标记完成，又极易重复拉起第二个相同的子运行，导致用户收件箱收到多份重复轰炸。',
          ),
          copy(
            'Personal Agent separates schedule timing from workflow execution through two explicitly linked SQLite entities: a scheduled_occurrence record (owning the canonical due timestamp, pinned app version, and target delivery channel) enforced by a composite unique index on (task_id, scheduled_for_utc), and the child workflow_run record. Creating the child run and transitioning the occurrence to awaiting_app happen inside one atomic SQLite transaction. On startup, the recovery sweep joins awaiting occurrences directly against their linked child runs—re-attaching seamlessly to any in-flight run, resuming from its last committed step checkpoint if a step lease expired during downtime, and running a fresh channel-permission and quiet-hour check before delivering the finished report.',
            'Personal Agent 通过将“排期触发实例（scheduled_occurrence）”与“工作流子运行（workflow_run）”建模为一对强关联的持久化实体，彻底解决了重启漏跑与重复拉起问题。排期表在（任务 ID，标准计划触发时间）二元组上建立了唯一性索引约束，并在创建子运行的同一笔 SQLite 事务中原子写入父子关联键并将排期置为“等待子运行完成”状态。每当守护进程重启恢复时，启动巡检直接通过外键联表扫描所有未决排期：若关联子运行仍在推进则无缝重挂监听；若子运行因刚才的停机导致当前步骤租约过期，则直接从上一个已提交的步骤检查点精准续跑，绝不重头浪费已完成的检索与推理；待子运行抵达终态后，再经过最新的渠道绑定与免打扰复核完成唯一次投递。',
          ),
        ],
        figure: 'agent-run-link',
      },
      {
        title: copy('3. Deterministic Upstream Diffing, Context Budgeting, and Group-Chat Memory Isolation', '三、确定性信源增量去重、上下文预算装配与单聊/群聊记忆硬隔离'),
        paragraphs: [
          copy(
            'Feeding raw arXiv RSS feeds, documentation changelogs, or GitHub release pages directly into an LLM on every schedule tick wastes tokens and invites hallucinated diffs: if the model omits an item or times out on one run, stateful prompt-only trackers lose track of what was already delivered. Personal Agent places a deterministic feed-diffing layer ahead of any model invocation: upstream items are canonicalized by URL, identifier, and content hash in SQLite first. Only genuinely new or changed items enter the model turn for synthesis—and even if LLM commentary is disabled or times out, the raw verified items and source links are still preserved and deliverable.',
            '如果每次定时任务触发都把原始的 arXiv 列表、文档变更日志或软件发布页全文直接塞进大模型，让他自己判断“今天有哪些新内容”，不仅平白消耗海量上下文预算，还会使增量追踪沦为脆弱的概率游戏——一旦某次模型漏提某篇论文或中途超时，后续排期就会彻底搞混已读边界。Personal Agent 在任何模型回合之前前置了一层纯确定性的信源指纹去重器：先按规范化链接、条目唯一标识与正文摘要哈希在 SQLite 中完成精确集合求差，唯有真正新增或发生实质修订的条目才会进入本轮模型提炼；即便用户关闭了模型解读或遇到上游推理接口超时，经过去重的原始更新条目与出处链接依然能够完整落库交付。',
          ),
          copy(
            'When assembling the prompt for a model turn, the context assembler enforces both a deterministic token budget and a hard privacy firewall. Recent turns from the active conversation claim the primary budget share; only when the session’s channel kind is verified as a private 1-on-1 direct session does the assembler query confirmed, revocable personal memories to fill the remaining budget. Whenever the agent is invoked from a multi-member QQ or WeChat group chat, personal memory retrieval is structurally short-circuited at the assembler entry point—making cross-context leakage of private notes impossible regardless of prompt phrasing or adversarial group messages. Every delivered reading note in the inbox carries clickable citations to both the external primary manual/paper and the exact originating run receipt.',
            '在进入模型推理前的上下文装配阶段，系统同时实施了确定性的容量预算分配与架构级的隐私防火墙。当前会话的最近数轮对话优先获得主预算配额；唯有当会话入口被严格核实为“成员本人一对一私聊或个人工作台”时，装配器才会按相关性与确认时间检索可随时撤回的个人长期记忆填入剩余配额。一旦当前触发源自多成员共享的 QQ 群或微信群，装配器在函数入口处即对个人记忆表执行硬性短路拦截——这意味着无论群内出现何种诱导性提问，模型上下文里从物理上就不存在任何个人私有记忆字节。最终送达收件箱与私聊的每一份阅读笔记，均同时内嵌指向外部原始文献的引文链接以及一键跳回本次运行检查点的回执锚点。',
          ),
        ],
        figure: 'agent-reading-note',
      },
      {
        figure: 'agent-firewall',
      },
      {
        title: copy('4. Architecture Q&A: Why Local SQLite WAL Instead of Temporal—and Why Prompt Firewalls Fail', '四、深度追问：为什么单机 SQLite WAL 足以替代重型编排集群，而提示词防火墙必然失效？'),
        paragraphs: [
          copy(
            'Engineers familiar with cloud microservices often ask why Personal Agent builds its own step state machine on SQLite rather than adopting Temporal or Celery + Redis. For a personal or small-lab assistant running a few hundred scheduled watches and interactive runs per day, operating a multi-container JVM/Go orchestrator, external database, and message broker consumes gigabytes of idle RAM and introduces network configuration fragility. In SQLite’s Write-Ahead Logging (WAL) mode on local NVMe storage, an atomic transaction that verifies a step lease token, records structured output, and enqueues an approval row completes in under 0.3 milliseconds—giving deterministic ACID durability inside a single backup-friendly file.',
            '熟悉云原生微服务的读者可能会问：为什么不直接引入 Temporal 或 Celery + Redis，而要基于 SQLite 自研一套步骤检查点状态机？原因在于场景尺度的精确匹配：对于个人或小型课题组自托管场景（每日数百次定时信源巡检与交互委派），维护一套由多容器编排服务、独立数据库与消息队列组成的集群，仅空载内存就要消耗数 GB，且任何容器间网络配置抖动都会增加自运维负担。而在本地固态硬盘上开启 WAL（预写日志）模式的 SQLite 中，一笔同时完成“核对步骤租约令牌 + 写入检查点证据 + 登记待审批摘要”的完整 ACID 事务仅耗时不到 0.3 毫秒，且全部状态浓缩在单个可直接快照备份的本地文件中。',
          ),
          copy(
            'Equally important is why privacy isolation lives in TypeScript/SQL control code rather than LLM instructions. Any system prompt saying "You are in a group chat; do not mention the owner’s private notes" still loads those private notes into the KV cache—where indirect prompt injection from an external webpage or a playful group message can coax the model into summarizing or hinting at them. By short-circuiting personal memory queries before prompt construction whenever channelKind !== "direct", private tokens never enter model memory in the first place.',
            '另一个值得深究的设计点是：为什么群聊隐私隔离必须写在确定性代码里，而不能靠提示词约束？任何试图把个人记忆先塞进上下文、再用系统提示词叮嘱模型“当前是群聊，请勿透露上述私人信息”的做法，在注意力机制层面都是不设防的——无论是被抓取网页里的间接提示词注入，还是群友构造的旁敲侧击提问，都有概率诱导模型泄露已进入 KV 缓存的敏感信息。唯有在上下文装配函数入口根据渠道类型直接物理短路数据库查询，让私有记忆在群聊回合中连一个字节都不曾进入模型输入窗口，才能实现真正可证明的隐私边界。',
          ),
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
