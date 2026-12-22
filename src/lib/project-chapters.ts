import type { TechnicalFigureName } from '@/components/technical-figure';

export type Bilingual = { en: string; zh: string };

export type ArticleFigure =
  | 'epub-worker-handoff'
  | 'epub-path-roundtrip'
  | 'originmark-teapot-report'
  | 'agent-run-link'
  | 'agent-runtime-trace'
  | 'agent-reading-note';

export type CaseCheck = { title: Bilingual; body: Bilingual };
export type CaseFigure = TechnicalFigureName
  | 'compute-engines' | 'payload-frame' | 'agent-read-call'
  | ArticleFigure
  | 'agent-context-boundary' | 'epub-restore-map'
  | 'om-architecture' | 'om-lineage' | 'om-issuance' | 'om-recovery' | 'om-evidence' | 'om-batch'
  | 'coefficient'
  | 'native' | 'invocation' | 'ownership' | 'recovery'
  | 'architecture'
  | 'originmark-pipeline'
  | 'epub-pipeline'
  | 'agent-pipeline'
  | 'document-evidence' | 'watch-ledger'
  | 'merge-record'
  | 'archive-record' | 'worker-deployment'
  | 'workspace-preview'
  | 'epub-docs'
  | 'tide-link';

const copy = (en: string, zh: string): Bilingual => ({ en, zh });
export type CaseBlock = {
  anchor?: string;
  title?: Bilingual;
  paragraphs?: Bilingual[];
  figure?: CaseFigure;
};

export type CaseSection = {
  id: string;
  title: Bilingual;
  blocks: CaseBlock[];
};


function section(id: string, title: Bilingual, ...blocks: CaseBlock[]): CaseSection {
  return { id, title, blocks };
}

export const projectHeaders: Record<string, { overview: Bilingual; specs: Bilingual[] }> = {
  originmark: {
    overview: copy(
      'OriginMark brings classical, neural, and generation-time watermarking into one image provenance platform, linking the signal recovered from a delivered file to the engine that produced it and any signed content credentials.',
      'OriginMark 将经典水印、神经网络水印与生成式水印整合进同一图像溯源平台，将交付文件中读出的水印信号与生成算法配置及签名内容凭证关联起来。',
    ),
    specs: [
      copy('Image Provenance Platform', '图像溯源平台'),
      copy('Rust · Python / TS · PyTorch · C2PA · PostgreSQL', 'Rust · Python / TS · PyTorch · C2PA · PostgreSQL'),
      copy('Research & Systems', '研究与工程系统'),
    ],
  },
  'epub-toolkit': {
    overview: copy(
      'EPUB Toolkit merges multiple books into one readable collection and splits that collection back into standalone volumes, running either in the browser or from the command line.',
      'EPUB Toolkit 可将多卷电子书合并为连续阅读的合集，也能按原卷无损拆回独立书籍，支持浏览器离线使用与命令行批处理。',
    ),
    specs: [
      copy('Reversible EPUB 2/3 Engine', '可逆 EPUB 2/3 引擎'),
      copy('TypeScript · Web Worker · Python CLI', 'TypeScript · Web Worker · Python CLI'),
      copy('Open Source', '开源软件'),
    ],
  },
  'personal-agent': {
    overview: copy(
      'Personal Agent is a self-hosted workspace for model-backed workflows and personal automations. Studio defines and publishes each application, the workflow engine checkpoints its progress, and a model runtime executes individual reasoning and tool steps.',
      'Personal Agent 是一套自托管智能体与自动化工作台：作者在 Studio 编排并发布应用，成员通过网页、聊天渠道或定时任务调用；工作流引擎持久化记录进度，模型运行时负责单步推理与工具调用。',
    ),
    specs: [
      copy('Durable Agent Workspace', '持久化智能体工作台'),
      copy('Vue · Node.js · SQLite · Pi Runtime', 'Vue · Node.js · SQLite · Pi 运行时'),
      copy('Self-Hosted', '自托管系统'),
    ],
  },
};

export const projectArticles: Record<string, CaseSection[]> = {
  "originmark": [
    section(
      "architecture", copy("Platform architecture",
          "系统总体架构"),
      { paragraphs: [
        copy("An OriginMark workflow can start from either a text prompt or an existing image, producing a protected and optionally signed file for delivery while verification starts from whatever copy a recipient holds. Because signing alters file bytes without modifying RGB pixels, the platform records the exact input bytes each operation consumed, the artifact it wrote, and every check run on the delivered file.",
          "OriginMark 的流程既可以从提示词生成新图，也可以从已有图像开始保护、签名并交付，而核验始终面向收件人手中的实际副本。由于签名会改变文件字节而不改动 RGB 像素，平台必须准确记录每次操作读入的字节、写出的产物，以及交付件通过的各项检查。"),
      ] },
      { figure: "01-originmark-landscape" },
      { paragraphs: [
        copy("Six persistent records tie the workspace together: Assets represent input media, Artifacts store generated or protected outputs, Runs capture user-requested operations, Jobs track execution units, and Releases and Verification Cases record publication and verification outcomes. Because every artifact retains its originating run, a generated image can flow directly into protection and subsequent verification without losing its lineage.",
          "六类持久化记录串联起整个工作台：Asset 表示输入媒体，Artifact 保存生成或保护产物，Run 登记用户发起的操作，Job 追踪实际执行单元，Release 与核验 Case 分别记录正式发布与核验结论。由于每份产物都关联其来源 Run，生成图可直接送入保护和后续核验，链路全程可追溯。"),
        copy("The control plane pairs an API service, an outbox dispatcher, and workers backed by PostgreSQL, RabbitMQ, and object storage. Each watermark engine runs in an environment matched to its workload: TrustMark executes in a resident CPU subprocess, PixelSeal runs in-process or through a GPU Ray Serve deployment, and TIDE communicates with its research environment via a versioned runner—while the worker hides those runtime differences behind one execution and result-registration loop.",
          "控制平面由 API 服务、outbox 分发器与 Worker 组成，依托 PostgreSQL 保存业务与执行状态，经 RabbitMQ 分发任务，并以对象存储保存媒体文件和报告。各水印引擎按算力需求采用不同运行环境：TrustMark 运行于常驻 CPU 子进程，PixelSeal 支持常驻进程或 GPU 上的 Ray Serve 部署，TIDE 则经版本化 Runner 调用独立研究环境；Worker 将这些差异收敛为统一的执行与结果登记流程。"),
      ] },
    ),
    section(
      "preview", copy("Generation, protection and experiments in Studio",
          "工作台里的生成、保护与变换实验"),
      { anchor: "workspace", paragraphs: [
        copy("Studio centers generation, protection, and verification around one image canvas so any output can feed directly into the next operation. Activity logs every run and its artifacts, while Library indexes the associated files.",
          "Studio 以图像画布为核心组织生成、保护与核验操作，画布上的当前产物可直接作为下一步的输入。Activity 记录每次运行及其产物，Library 则汇总关联文件的访问入口。"),
        copy("For generation-time watermarking, TIDE can produce an unmarked reference and a marked image from identical prompt and seed settings as two separate artifacts, giving a concrete basis for visual comparison and robustness testing.",
          "在生成式水印流程中，TIDE 可在相同提示词与随机种子下分别产出无水印参考图与带水印图并作为独立文件保存，便于直观对照生成差异并开展后续鲁棒性测试。"),
      ] },
      { figure: "workspace-preview" },
      { paragraphs: [
        copy("Protect invokes a chosen watermarking engine and policy on an existing image, then runs quality, watermark-readback, and content-credential checks before release; Verify inspects any supplied file and stores each check’s finding separately. Experiment shares the same run and artifact model while saving each transformation recipe—such as resizing or re-encoding—so transformed copies trace directly back to their source marked output and detector configuration.",
          "Protect 对已有图像调用选定水印引擎与保护策略，并依次完成质量检查、水印回读与内容凭证处理；Verify 对待查文件执行独立核验并保留各项结论。变换实验沿用同一运行与产物模型，同时保存缩放、重编码等处理参数，使变换后的检测结果可精确回溯至对应的带水印原图与检测器配置。"),
      ] },
    ),
    section(
      "algorithms", copy("Watermark families and the evidence they produce",
          "三类水印的写入与检测"),
      { paragraphs: [
        copy("Protect and Generate carry different kinds of evidence. Protect embeds a release token into an existing image so a payload detector can later recover that token from pixels and look up the issuing release; Generate runs TIDE from a prompt and seed to inject a known signal during sampling, which a presence detector tests against a calibrated threshold.",
          "保护已有图像与生成式水印产生的证据形态不同：Protect 向已有图像嵌入发布标识，载荷检测器可从像素解出标识并查回对应发布记录；Generate 则由 TIDE 在采样途中写入已知信号，存在性检测器据此与标定阈值比对。"),
      ] },
      { figure: "compute-engines" },
      { title: copy("Transform-domain embedding",
          "变换域中的比特写入"), paragraphs: [
        copy("The classical engine packs a 96-bit release token with a 32-bit checksum into a 128-bit frame. Each block contributes one luminance coefficient to a bit position, shifting that coefficient to the nearest even or odd quantization level along the profile’s basis—operating directly on DCT coefficients or on the low-frequency Haar subband in the combined profile.",
          "经典引擎将 96 位发布标识与 32 位校验和组装为 128 位帧。每个图像块提供一个亮度变换系数对应其中一位，沿配置选定的基函数将系数推至最近的偶数或奇数量化级；组合配置则在 Haar 低频子带上计算 DCT 系数。"),
        copy("In larger images, multiple blocks vote on each bit with lower weight near decision boundaries before the decoder verifies the frame checksum to catch inconsistent reads. The recovered token links to a release record, while the separate credential check supplies evidence about the signer.",
          "图像足够大时，多个块共同为同一比特投票，越接近判决边界权重越低，解码器拼回消息帧后再以校验和筛查不一致读数。读出的标识用于关联发布记录，签名身份则由后续的凭证核验单独提供证据。"),
      ], figure: "09-originmark-classical-watermark" },
      { paragraphs: [
        copy("Implementation-wise, the update computes the target shift on one coefficient and projects it back to pixels through its basis while leaving all other coefficients unchanged; the worked example below traces that quantization choice on a single coefficient.",
          "实现中只需求出目标系数与原系数的差，再沿对应基函数分配回像素，其余系数保持不变；下面的数值示例单独取一个系数展示量化级选择。"),
      ], figure: "coefficient" },
      { title: copy("Neural payload encoding",
          "神经网络水印的消息编码"), paragraphs: [
        copy("Neural payload engines learn how to distribute message bits across pixels, while OriginMark enforces framing and acceptance rules around the network. For TrustMark Q and P, the adapter verifies 61-bit capacity, embeds in binary mode with BCH error correction, and accepts a readback only when the detector reports success with the expected mode and bit length.",
          "神经网络水印由嵌入网络学习如何将比特分散至像素，OriginMark 的适配器则在外围施加帧格式与采纳规则。以 TrustMark Q、P 配置为例，适配器加载时核对 61 位容量，采用带 BCH 纠错的二进制模式写入，仅当检测标志、模式与位数全部匹配时才采纳读回结果。"),
        copy("PixelSeal takes a 256-bit payload: OriginMark packs a 3-byte header, 12-byte release token, 4-byte CRC, and 13 Reed–Solomon parity bytes. On readback, the adapter converts the signs of the last 256 of 257 detector outputs into the frame; if error correction, header validation, or the checksum fails, it retains raw bits without linking the image to a release.",
          "PixelSeal 接受 256 位载荷：适配器按 3 字节帧头、12 字节发布标识、4 字节 CRC 与 13 字节 Reed–Solomon 校验符号打包。回读时，适配器取 257 项检测输出中后 256 项的符号重建消息帧；若纠错、帧头或校验和任一失败，可保留原始比特但不关联发布记录。"),
      ], figure: "payload-frame" },
      { title: copy("Generation-time marking in TIDE",
          "扩散采样中的水印"), paragraphs: [
        copy("In the TIDE paper, the carrier is an intermediate diffusion latent: the sampler writes a learned template into masked Fourier coefficients and propagates it through remaining steps under adaptive guidance. At verification time, the detector encodes the received image, partially inverts to the write step, and matches the masked spectrum using only the registered configuration—requiring neither the original prompt nor the seed.",
          "TIDE 论文以扩散采样的中间潜变量为载体，在指定步将学到的模板写入掩码频域系数，并借助自适应引导延续至成图。核验时，检测器将收到的像素编码并部分反演至写入步，在相同频带与模板比对，全程仅需已登记配置，无需原始提示词与随机种子。"),
      ] },
      { paragraphs: [
        copy("Integrating the research code into Studio requires separate profiles for reproduction and scoring. The full profile pins sampler, write-step, and inversion settings, whereas the centered deployment runs a frozen classifier over the 5–30 frequency band of a 512 × 512 RGB image against a checkpoint-specific logit cutoff. Integration checks compared Studio’s clean and marked RGB outputs against direct calls to the research package on a fixed validation pair, confirming bit-exact pixel parity before registering each profile’s detector and threshold.",
          "研究代码接入工作台时，生成复现与检测判据按配置分别管理：完整配置固定采样器、写入步与反演参数，而 centered 配置则在 512 × 512 RGB 图像的 5–30 频带上运行冻结分类器，按对应模型权重的分数阈值判定。接入校验在固定提示词与随机种子下比对了研究包与平台接口的洁净图和带水印图，确认解码为 RGB 后像素摘要一致，再将各自配套的检测器与阈值登记入库。"),
      ] },
      { figure: "tide-link" },
    ),
    section(
      "implementation", copy("Heterogeneous compute and runtime management",
          "异构计算与运行时管理"),
      { paragraphs: [
        copy("An engine descriptor bridges application requests and numerical backends by declaring each profile’s resource class, device, supported operations, and evidence type. Classical profiles operate directly on RGB buffers, whereas neural engines require model weights, preprocessing configs, and optionally a GPU; checking the descriptor at admission rejects invalid pairings—such as trying to post-hoc protect an uploaded file with a generation-only engine—before a worker loads image bytes.",
          "引擎描述在应用请求与底层计算之间充当契约，声明各配置的资源队列、设备类型、支持操作及输出证据形态。经典算法直接作用于 RGB 像素，神经引擎则依赖模型权重、预处理配置乃至 GPU；受理任务时按引擎描述校验操作兼容性，可在工作进程加载图像前拦下不匹配请求（例如用仅支持生成写入的引擎去保护上传成品图）。"),
      ] },
      { title: copy("Pixels and the Rust adapter",
          "像素与 Rust 适配器"), paragraphs: [
        copy("Because compressed file size does not bound decoded memory, Pillow validates format and pixel count before loading, then applies EXIF orientation and composites transparency onto white so classical embedding, decoding, and scoring share one canonical RGB representation.",
          "由于压缩文件体积无法限定解码内存，Pillow 解码层在载入前先校验格式与像素总数，随后校正 EXIF 方向并将透明通道合成至白底，使经典水印的嵌入、解码与质量评分共用同一规范 RGB 表示。"),
      ], figure: "native" },
      { paragraphs: [
        copy("In a 2 × 2 RGB image, the first row occupies six bytes (R, G, B for pixel one, then pixel two) and the second starts at offset six; Python passes only that raw byte slice and dimensions across PyO3 to Rust, dropping JPEG headers and EXIF metadata that no longer identify a buffer channel. Releasing the Python GIL during Rust execution lets all classical profiles share one compiled numerical core while retaining NumPy as a reference.",
          "以完成方向校正的 2 × 2 RGB 图像为例，第一行占六个字节（依次为前两像素的红、绿、蓝），第二行从偏移 6 开始；Python 经 PyO3 仅将这段裸字节切片与宽高交给 Rust，剥离已完成使命的 JPEG 头与 EXIF 标签。计算期间释放解释器锁，使各经典配置共享同一编译数值核心，同时保留 NumPy 实现作为对照。"),
      ] },
      { paragraphs: [
        copy("Model runtimes are isolated according to their failure modes: TrustMark’s resident CPU subprocess can be killed on timeout without taking down the worker, PixelSeal’s Ray Serve deployment batches compatible GPU requests by request ID, and TIDE invokes its isolated research package across a versioned file interface.",
          "各模型运行时按故障边界分别隔离：TrustMark 的常驻 CPU 子进程可在超时后单独终止而不拖垮 Worker，PixelSeal 的 Ray Serve 部署按请求标识合并 GPU 批次，TIDE 则经版本化文件接口调用独立研究环境。"),
      ], figure: "02-originmark-engine-runtimes" },
      { paragraphs: [
        copy("Inside the resident CPU runtime, the worker waits for a startup manifest before dispatching requests tagged with job ID, attempt fence, and a per-call token, continuing heartbeats while waiting on the pipe so inference latency never masquerades as worker death.",
          "在常驻推理实现中，工作进程等待子进程返回启动清单后再发送带任务编号、认领版本与单次调用标识的请求，并在等待管道期间持续发送心跳，避免模型耗时被误判为进程失活。"),
      ] },
      { figure: "invocation" },
      { paragraphs: [
        copy("If a pipe reply arrives with a mismatched request ID—for instance, a stale response left after an interrupted call—the worker closes the pipe and terminates the child so the next call starts clean. Every response is also schema-validated and tagged with the serving replica’s actual build identity, and any late result must still pass the ledger’s lease check before publication.",
          "若管道回执携带不匹配的请求标识（例如上次中断调用残留的旧回复），工作进程立即关闭管道并终止子进程，确保下次调用从干净进程起步。工作进程还会校验响应结构并记录实际提供服务的副本版本，任何迟到结果在发布前仍须通过账本租约核验。"),
      ] },
    ),
    section(
      "lineage", copy("Media objects and artifact lineage",
          "媒体资产与文件溯源"),
      { paragraphs: [
        copy("Generated originals, thumbnails, protected PNGs, and signed downloads often look identical while serving different roles. OriginMark separates input Assets from execution Artifacts so reusing a file and producing a file remain distinct relationships in the database.",
          "生成原图、缩略图、保护后 PNG 与签名下载件在视觉上往往完全一致，却承担不同用途。OriginMark 将输入 Asset 与运行 Artifact 分开建模，使“复用某份媒体”与“产出某份文件”在数据库中保持清晰边界。"),
      ] },
      { figure: "om-lineage" },
      { paragraphs: [
        copy("Each Artifact records its role, SHA-256 digest, media type, dimensions, and originating Run; a follow-up protection step materializes or reuses an Asset for those bytes under a new Run capturing the chosen engine and policy, emitting its own output and report Artifacts. A Release then binds a publication identifier to the delivered byte digest, keeping file identity distinct from watermark detection and signature verification.",
          "每条 Artifact 记录用途、SHA-256 摘要、媒体类型、尺寸及来源 Run；后续保护操作为同一字节创建或复用 Asset，并在新 Run 中登记所选引擎与策略，产出各自的图像与核验报告 Artifact。Release 进而将发布编号绑定至交付字节摘要，明确区分文件字节身份、水印检测与签名核验三类证据。"),
      ] },
    ),
    section(
      "issuance", copy("From embedded pixels to a published file",
          "从带水印像素到发布文件"),
      { paragraphs: [
        copy("With C2PA signing enabled, Protect produces two PNGs in sequence: an embedded candidate holding the watermark payload, and a signed final PNG carrying the content credential for download.",
          "启用 C2PA 签名时，Protect 按序产出两份 PNG：先生成写入载荷的候选 PNG，再签发附带内容凭证的最终下载件。"),
      ] },
      { figure: "03-originmark-signed-release" },
      { paragraphs: [
        copy("After normalizing the input, embedding the payload, and encoding the candidate PNG, the worker decodes that serialized file back from bytes to confirm watermark readback and evaluate visual quality against the policy threshold—verifying the actual serialized artifact rather than an in-memory array.",
          "工作进程规范化输入、写入载荷并编码候选 PNG 后，会重新解码这份已序列化文件以回读水印并校验图像质量，确保检查作用于真实文件对象而非仅停留在内存数组。"),
        copy("The signing service then builds a C2PA manifest containing the creation action, an OriginMark release assertion, and any parent ingredient link, writing the credential into the output PNG. The worker verifies that active credential, confirms pixel parity between candidate and signed PNGs, and runs a final token readback (which also executes directly on the candidate when signing is disabled) before storing the result with the file digest.",
          "签发服务随后构造 C2PA 清单，写入创建动作、OriginMark 发行声明及父素材来源关系，并将内容凭证写入输出 PNG。工作进程接着核验有效凭证、比对候选件与签名件的 RGB 像素一致性，并再次从最终 PNG 回读标识（未启用签名时则直接对候选件回读），将结果与文件摘要一并归档。"),
        copy("Because object storage and PostgreSQL are separate persistence boundaries, the API reserves the release ID on admission while the worker uploads the final bytes first, then locks the release under its active claim and marks it published in one database transaction. If a crash occurs between upload and commit, an unreferenced object may remain in storage, but workspace visibility follows the database commit alone.",
          "由于对象存储与 PostgreSQL 分属不同持久化边界，API 在受理请求时预分配发布编号，工作进程先按摘要上传最终文件，再凭有效认领版本锁定记录，在单一数据库事务中标记发布、登记产物并写入事件。若进程在上传后、提交前中断，存储中可能残留未引用对象，而工作台是否正式发布始终以数据库提交为准。"),
      ] },
    ),
    section(
      "decisions", copy("Verification evidence and calibration",
          "核验证据与检测校准"),
      { paragraphs: [
        copy("Provenance verification separates watermark evidence, signature integrity, and issuer trust: watermark detection tests algorithm-specific pixel signals, credential checks validate signed claims against file bytes, and issuer trust depends on the verifier’s local policy. A valid signature neither establishes trust in its issuer nor proves the presence of a watermark.",
          "来源核验将水印证据、签名完整性与签发者信任严格拆开：水印检测针对算法信号，内容凭证核验校验文件与签名声明，签发者信任则取决于核验方本地策略。有效签名既不自动代表签发者受信任，也不能替代水印检测结论。"),
      ] },
      { figure: "om-evidence" },
      { paragraphs: [
        copy("The TIDE image below illustrates these distinctions: its TIDE signal was detected, it contained no C2PA credential, and a payload-watermark check had not been run. The report retains each finding alongside the overall verdict.",
          "下方工作台中的 TIDE 生成图直观展示了这种区分：该文件的 TIDE 信号已被检出，但不含 C2PA 凭证，且未运行载荷水印检测；核验报告在给出汇总结论的同时完整保留各项明细。"),
      ] },
      { figure: "originmark-teapot-report" },
      { paragraphs: [
        copy("Conversely, the TrustMark example in Studio carries a valid signature from an untrusted issuer—allowing recipients to confirm byte integrity independently of their own trust store.",
          "相反，工作台中的 TrustMark 发布样例带有有效签名，但签发者不在核验方信任列表中；分开记录两项结论，使收件人可先确认文件完整性，再按自身策略决定是否信任签发者。"),
        copy("Presence scores are meaningful only alongside their detector’s calibration context: smaller template distance indicates stronger evidence in full TIDE inversion, whereas higher classifier logits indicate stronger evidence in the centered deployment. Because model checkpoints, preprocessing, and codecs shift unmarked score distributions, OriginMark stores raw scores with their calibration metadata and leaves any uncalibrated or incomplete check explicitly unresolved.",
          "存在性分数必须结合检测器的校准上下文解读：完整反演版 TIDE 以更小的模板距离表示更强证据，而 centered 配置的分类器则以更高分数表示更强证据。由于模型权重、预处理及编码格式都会改变无水印样本的分数分布，OriginMark 将原始分数与校准元数据一并留存，缺少匹配校准或尚未完成的检查则显式记为未解决状态。"),
      ] },
    ),
    section(
      "execution", copy("Dispatch, leases and recovery",
          "任务派发、执行租约与恢复"),
      { paragraphs: [
        copy("Because generation and verification outlive browser requests, the API persists each Run, Job, and outbox dispatch record inside one database transaction before the dispatcher publishes the job ID to RabbitMQ—preventing accepted tasks from disappearing if the process crashes or the broker is briefly unreachable. Clients follow persisted events independently of the original HTTP connection.",
          "由于生成与核验往往超出单次浏览器请求的生命周期，API 在同一数据库事务中持久化 Run、Job 与待派发 outbox 记录，再由分发器将任务编号投递至 RabbitMQ，避免服务崩溃或消息队列短暂不可用导致任务悬空。客户端据此按持久化事件追踪进度，不依赖原始 HTTP 连接。"),
      ] },
      { figure: "om-recovery" },
      { paragraphs: [
        copy("Recovery accounts for the gap between a worker’s lease and a running model call. When worker A’s heartbeat lease expires, reconciliation bumps the claim version, closes the stale attempt, and requeues the job for worker B if retries remain and no cancellation is pending; if A’s inference later finishes, the commit guard rejects it on the stale claim version.",
          "任务恢复必须处理工作进程租约与底层模型调用生命周期不一致的问题。当 Worker A 的心跳租约过期时，恢复逻辑递增认领版本并关闭旧尝试；若仍有重试额度且未取消，任务重新入队由 Worker B 接管。即便 A 的推理随后返回，提交阶段也会因认领版本过期而拒绝其发布。"),
        copy("Explicit cancellation, retry exhaustion, and single-detector failure carry distinct semantics: a canceled task terminates cleanly, an exhausted job transitions to failed, and verification cases persist individual detector steps so retrying an unresolved detector preserves earlier credential findings.",
          "主动取消、重试耗尽与单步检测失败具有不同语义：已取消的任务正常终止，耗尽额度的任务转入失败，而核验 Case 按步骤分别保存结果，使重试未完成检测器时无需丢弃已取得的凭证核验结论。"),
      ] },
    ),
    section(
      "batch", copy("Batch processing and delivery",
          "批量处理与文件交付"),
      { paragraphs: [
        copy("Batch protection builds directly on single-file publication: a Batch aggregates overall status while each member keeps independent attempts and outputs, so one file’s failed readback or quality check never blocks other files from publishing. Transient errors can be retried in place, whereas failed readback or quality checks call for a new run with revised inputs or policy.",
          "批量保护直接复用单文件发布流程：Batch 汇总整体状态，各成员仍保有独立执行尝试与产物记录，单个文件的回读或质量检查失败不会阻断其余文件交付。暂时性故障可逐项重试，回读或质量未达标则需调整输入或策略后重新发起运行。"),
      ] },
      { figure: "om-batch" },
      { paragraphs: [
        copy("Exported archives contain only published outputs. Before writing each PNG under files/, the service verifies its stored SHA-256 digest and records the archive path alongside its source digest, output artifact, and release ID in manifest.json—letting recipients hash any extracted file and verify it offline.",
          "导出的归档仅收录已成功发布的输出。服务在将每张 PNG 写入 ZIP 的 files/ 目录前先校验其 SHA-256 摘要，并在 manifest.json 中将该路径与来源摘要、输出产物及发布编号对应记录，收件人离线解压后仍可按哈希逐项核对。"),
      ] },
    ),
  ],
  "epub-toolkit": [
    section(
      "architecture", copy("A collection that retains its source volumes",
          "保留分卷结构的合订本"),
      { paragraphs: [
        copy("EPUB Toolkit merges EPUB 2 and EPUB 3 books into a collection that any standard reader can page through normally, while preserving the reading order, navigation, and resource references needed to reconstruct each standalone volume later—even if ZIP compression, member order, and package serialization change.",
          "EPUB Toolkit 将 EPUB 2 与 EPUB 3 电子书合订为可连续翻页的标准出版物，同时完整保留各卷的阅读顺序、目录与资源引用以便日后重建独立分卷——即便重建后的 ZIP 压缩方式、成员顺序与包文档序列化形式有所不同。"),
        copy("Three entry points share the same archive format: a browser Web Worker handles File objects and returns a downloadable Blob, the Node CLI streams local files through the same TypeScript engine, and the Python CLI provides an independent implementation. Any saved collection can move cleanly across implementations.",
          "三个入口共用同一归档格式：浏览器工作线程接收 File 对象并返回可下载 Blob，Node 命令行通过同一套 TypeScript 引擎读写本地流，Python 命令行则提供独立实现；保存后的合订本可在两套引擎间无缝交接。"),
      ] },
      { figure: "07-epub-landscape" },
      { paragraphs: [
        copy("Standard reading apps consume only the merged publication files, while an embedded split record inside the archive maps every original volume and filename to its merged destination so either engine can reverse the merge without access to the originating process.",
          "普通阅读器仅需读取标准出版物文件，而归档内嵌的分卷记录将原卷与原文件名映射至合订后的目标路径，使任一引擎无需依赖原合并进程即可完成逆向拆分。"),
        copy("The downloadable Light and Shade sample illustrates this round trip: both source books name their sole chapter chapters/01.xhtml, yet the merged archive exposes one continuous reading order and still splits back into two books with identical internal paths.",
          "可下载的《光与影》样书完整演示了这一往返：两卷原书均将唯一正文命名为 chapters/01.xhtml，合并后既可连续翻页，又能无损拆回两本内部路径相同的独立书籍。"),
      ] },
    ),
    section(
      "preview", copy("Package, spine and navigation in Light and Shade",
          "《光与影》的包文档、书脊和目录"),
      { anchor: "book-structure", paragraphs: [
        copy("Archive resolution starts at META-INF/container.xml, which points to OEBPS/content.opf and shifts the relative base directory to OEBPS/; inside the package document, v1/chapters/01.xhtml therefore resolves to ZIP member OEBPS/v1/chapters/01.xhtml.",
          "归档解析从根目录的 META-INF/container.xml 出发，定位到 OEBPS/content.opf 后将相对路径基准切换至 OEBPS/ 目录；包文档中的 v1/chapters/01.xhtml 由此准确指向 ZIP 成员 OEBPS/v1/chapters/01.xhtml。"),
        copy("The parser indexes the manifest before resolving the spine so each itemref (such as s0_text) retrieves both a file path and an XHTML media type. Duplicate manifest IDs or dangling spine references are rejected as invalid package structures even when the chapter bytes remain intact in the ZIP.",
          "解析器先索引清单再解析书脊，确保每个 itemref（如 s0_text）都能取到文件路径与 XHTML 媒体类型。即使章节字节仍在包内，重复的清单标识或悬空书脊引用也会被直接报告为包结构错误。"),
      ] },
      { figure: "epub-pipeline" },
      { paragraphs: [
        copy("Navigation and linear reading stay decoupled: in the sample, both Light and its child heading At a window point to the first volume’s chapter, yet that document appears only once in the spine so paging forward never opens the same chapter twice.",
          "目录导航与线性书脊保持解耦：样书中《光》及其子标题《窗边》均指向第一卷正文，但该文档在书脊中仅占一项，连续翻页不会重复打开同一章。"),
        copy("Merged navigation groups chapters under volume headings—expressed via an XHTML navigation document in EPUB 3 or an NCX map in EPUB 2—preserving nested hierarchy independently of the flat spine.",
          "合订目录在各卷标题下分级组织章节（EPUB 3 采用 XHTML 导航文档，EPUB 2 采用 NCX 映射），在不干扰扁平书脊的前提下保留层次结构。"),
      ] },
      { figure: "merge-record" },
    ),
    section(
      "implementation", copy("Planning destinations and rewriting references",
          "规划合订路径与改写引用"),
      { paragraphs: [
        copy("Before rewriting any links, the merger builds a per-source resource plan that assigns collection paths to chapters, stylesheets, and retained XHTML navigation files (converting EPUB 2 NCX tables into structured entries) and scopes manifest IDs by volume so colliding text IDs become s0_text and s1_text.",
          "在改写任何链接前，合并器先为各卷建立资源计划：为章节、样式表及保留的 XHTML 导航文件分配目标路径（EPUB 2 的 NCX 目录则提取为结构化条目），并按来源卷隔离清单标识，将冲突的 text 分别编为 s0_text 与 s1_text。"),
        copy("The same plan handles both path collisions and asset pooling: two identically named chapters receive distinct destinations, whereas two differently named fonts with matching media type and content digest share one stored payload while retaining two ownership entries in the split map.",
          "同一份计划同时解决路径冲突与资源去重：同名章节被分配至独立目录，而文件名不同但媒体类型与内容摘要一致的字体则共享一份存储数据，同时在分卷映射中保留两条独立的归属记录。"),
      ] },
      { figure: "ownership" },
      { paragraphs: [
        copy("Stylesheets require directory-aware URL rewriting: the engine resolves each relative URL against the original stylesheet, looks up the target’s new archive path, preserves any document fragment, and emits a path relative to the moved stylesheet—as shown below when volume two’s stylesheet moves under v2 while referencing a pooled pixel.png stored under v1.",
          "样式表要求基于所在目录改写相对 URL：引擎先按原样式表位置解析引用，查找目标成员的新路径并保留文档片段，再相对迁移后的样式表写出新地址；下图展示了第二卷样式表移入 v2 后引用 v1 共享 pixel.png 的改写过程。"),
      ] },
      { figure: "08-epub-resource-roundtrip" },
      { paragraphs: [
        copy("Zooming from publication layout to one CSS declaration, the trace below restores the package directory omitted from the overview and follows a single URL across both merge and split.",
          "从全书布局聚焦至单条 CSS 声明，下图补全总览略去的包目录，追踪同一 URL 在合订与拆分两阶段的完整改写。"),
      ] },
      { figure: "epub-path-roundtrip" },
      { paragraphs: [
        copy("Because two different relative spellings can resolve to the same target, a simple reverse URL table would lose information. Instead, the merger records each rewritten occurrence’s ordinal position and original string under its source file, keeping reversal exact even when URL lengths change.",
          "由于两种不同写法可能指向同一目标，简单的反向 URL 表会丢失原始写法。合并器因此按文档遍历顺序记录每处改写的序号与原始字符串，即使新旧地址字符长度不同也能精确还原。"),
        copy("The collection writes EPUB 3 metadata using the first volume’s language, reading direction, and cover while aggregating creators and spine entries; the split record retains each volume’s title, identifier, original package path, and spine properties.",
          "合集采用 EPUB 3 格式，沿用首卷语言、翻页方向与封面并汇总各卷作者与书脊；分卷记录则保存每卷书名、标识、原包文档路径及书脊属性。"),
      ] },
    ),
    section(
      "split", copy("Reconstructing an independent volume",
          "重建可独立阅读的分卷"),
      { paragraphs: [
        copy("Inspect reads any standard EPUB directly, whereas Split relies on META-INF/epub-merge-tool.json, whose per-volume records store three linked maps: files (local href to merged href), spine (ordered local manifest IDs), and toc (target hrefs and nesting depths).",
          "检查视图可直接解析任意标准 EPUB，而拆分依赖 META-INF/epub-merge-tool.json 中的三组关联映射：files（本卷原路径与合订路径）、spine（按序排列的本卷清单标识）以及 toc（目录目标与层级深度）。"),
        copy("For each volume, restoring bytes to their original local path satisfies navigation links while restoring local manifest IDs satisfies spine lookup—letting both Light and Shade recover their original text item and internal chapter path into separate ZIP archives.",
          "还原单卷时，将文件字节写回原路径使目录链接重新生效，恢复本卷清单标识则使书脊准确指向正文，《光》与《影》因此得以在各自独立的 ZIP 中恢复原有的 text 条目与内部章节路径。"),
      ] },
      { figure: "epub-restore-map" },
      { paragraphs: [
        copy("Before emitting a volume, the reader verifies every manifest resource against the merged ZIP index and checks that each spine ID belongs to that volume, reporting both volume name and missing path on failure. Rewriting then replays the exact document-order traversal to restore original URL strings at each recorded ordinal, raising an error if edits outlast the document.",
          "输出分卷前，引擎对照合订 ZIP 索引校验全部清单资源，并核查每个书脊标识均归属本卷，缺失时直接报告卷名与路径。随后按相同文档顺序遍历引用，在记录的序号处写回原始 URL；若改写记录超出文档末尾则立即报错。"),
      ] },
      { figure: "archive-record" },
      { paragraphs: [
        copy("The splitter also supports legacy reverse-URL maps when present, regenerating a fresh OPF and navigation document from the stored package path, language, and chapter order while rejecting incomplete archives before returning a volume.",
          "若遇到旧版合集，拆分器亦可回退读取反向 URL 映射，并依据记录的原包路径、语言与章节顺序重新写出 OPF 与导航文档；归档成员缺失或编辑越界时绝不返回残缺结果。"),
      ] },
    ),
    section(
      "book-workspace", copy("Working with local books in the browser",
          "在浏览器里处理本地书籍"),
      { paragraphs: [
        copy("Merge, Split, and Inspect hold separate inputs and outputs over local File objects, routed through one active Web Worker tagged with per-operation request IDs. Readers can drag volumes into place or run automatic sorting (filename first, then title and opening TOC heading, surfacing ambiguous keys) against the single list shared by preview and export.",
          "合订、拆分与检查分别管理本地 File 输入与输出，并由单个活动工作线程按请求编号回传结果。读者可手动拖拽卷序，或按文件名、书名与目录首项自动排序（遇歧义键主动提示），预览与导出始终共享同一列表。"),
      ] },
      { figure: "workspace-preview" },
      { paragraphs: [
        copy("Because the worker reads the ZIP central directory first, initial inspection extracts only package metadata and navigation while leaving large images and fonts compressed; binary payloads are decompressed only when a merge deduplicates shared assets, letting readers confirm volume order before paying that I/O cost.",
          "工作线程优先读取 ZIP 中央目录，初步检查仅解压包元数据与导航，大图与字体保持压缩；直至正式合订对共享资源去重时才读取二进制载荷，让读者先确认卷序再承担解压开销。"),
      ] },
      { figure: "epub-worker-handoff" },
      { paragraphs: [
        copy("Merging emits a named Blob and splitting emits one per volume; opening any result in Inspect wraps those same bytes directly as a File without rewriting the archive, so readers can verify output and return to the original queue intact. Canceling terminates the active worker and invalidates its pending request before the next task spawns a fresh thread.",
          "合订返回单个带文件名 Blob，拆分则为每卷分别返回；将产物直接送入检查视图时界面复用同一字节缓冲创建 File，无需二次写包，且保留原选书队列。取消任务会立即终止当前工作线程并作废待处理请求，后续任务再启动新线程。"),
      ] },
    ),
    section(
      "decisions", copy("Cross-language round trips and format validation",
          "跨语言往返与格式校验"),
      { paragraphs: [
        copy("Exchanging archives between implementations tests the on-disk record directly: merging Light and Shade with the TypeScript CLI and splitting in Python—and running the reverse direction—both returned light.epub and shade.epub with identical spine entries and byte-exact chapter files.",
          "在两套实现之间交接文件可直接检验磁盘上的分卷记录：用 TypeScript 命令行合订《光与影》再由 Python 拆分，以及反向执行，均产出书脊条目完整且正文字节与原书完全一致的 light.epub 与 shade.epub。"),
        copy("EPUBCheck tests an orthogonal guarantee: strict conformance to EPUB package and reference rules, recorded across two passing checks in the toolkit’s v1.2 validation. Semantic comparison against each source volume remains necessary alongside it, because a format-valid EPUB can still reorder chapters or misdirect a stylesheet asset.",
          "EPUBCheck 检验的是另一维度的保证——产物是否严格符合 EPUB 包文档与引用规范（工具的 v1.2 校验记录保存了两项通过测试）。与之并行，仍须将还原卷与原书逐项核对，因为格式合法的 EPUB 仍可能出现章节错序或样式资源指错。"),
      ] },
      { figure: "epub-docs" },
    ),
  ],
  "personal-agent": [
    section(
      "architecture", copy("Personal workspace and project runtime",
          "个人工作台与项目运行时"),
      { paragraphs: [
        copy("A project application executes a published workflow under the invoking member’s identity: the coordinator selects the next eligible node from saved run state, a worker executes it and records the outcome, and model nodes configured with Pi delegate reasoning and authorized read tools to the Pi runtime. A single model turn, a workflow run, and a member conversation therefore maintain separate lifetimes.",
          "一次应用调用以当前成员身份执行已发布工作流：协调器依据持久化进度选出可执行节点，工作进程执行并登记结果，配置为 Pi 的模型节点则将单步推理与获准读取工具交给 Pi 运行时。单次模型回合、工作流运行与成员会话由此拥有各自独立的生命周期。"),
        copy("Alongside project applications, the personal workspace handles direct chat, subscriptions, and recurring tasks—either invoking a published application through a linked child run or completing a personal digest directly.",
          "项目应用之外，个人工作台还支持直接对话、信源订阅与周期任务，既可通过关联子运行调用已发布应用，也可在工作区内直接完成摘要整理。"),
      ] },
      { figure: "04-agent-landscape" },
      { paragraphs: [
        copy("The personal scheduler tracks task owner, due time, and permitted delivery targets, whereas a project deployment pins the workflow version, model, and resource grants for an application entry point. Both share member identities and SQLite storage while keeping separate execution tables so one recurring schedule can outlive any single run.",
          "个人调度器记录任务所有者、到期时间与允许的投递去向，项目部署则锁定应用入口使用的工作流版本、模型与资源权限。两部分共享成员身份与 SQLite 存储，但分表记录执行状态，使长期日程可以跨越多次独立运行。"),
        copy("Inbound channel messages carry sender, channel, and message identities; the adapter resolves the target application and passes a deterministic request key with member and conversation context so retries are deduplicated consistently across web and chat transports.",
          "渠道消息携带发送者、渠道与消息标识；应用适配器解析目标应用并向调用层传入确定性请求键与会话上下文，使网页与聊天渠道均可基于持久化身份一致识别重试。"),
      ] },
    ),
    section(
      "studio", copy("Published applications and their workflow definitions",
          "已发布应用与工作流定义"),
      { paragraphs: [
        copy("Publishing snapshots a project’s instructions, workflow graph, and resource references into an immutable version while deployments bind an entry point to a chosen version and policy—allowing authors to iterate on drafts without disrupting active users.",
          "发布操作将项目的指令、流程图与资源引用固化为不可变版本，部署再将应用入口指向选定版本与策略；作者继续修改草稿时，成员使用的线上应用不受干扰。"),
        copy("Deployments can narrow allowed collections and tools while preserving explicit workflow dependencies; rolling back appends a new deployment pointing to an earlier version and policy so historical access stays auditable.",
          "部署可收紧允许检索的资料集合与工具范围，同时保留工作流显式依赖；回滚则追加一条指向旧版本与旧策略的部署记录，完整保留任一时刻成员的权限历史。"),
      ] },
      { figure: "workspace-preview" },
      { paragraphs: [
        copy("After claiming a run, the worker dispatches each node by type—model call, connector action, artifact write, or project-inbox delivery—pausing external-effect connectors for approval and checking its lease before recording any step result.",
          "认领运行后，工作进程按节点类型分别执行模型推理、连接器操作、产物写入或收件箱投递；涉及外部副作用的连接器可挂起等待审批，记录任何步骤结果前均先核对当前租约。"),
        copy("Imported Markdown and text documents receive stable source IDs, deduplicating identical re-imports and creating revisions only on content changes; a line index preserves original line numbers so earlier runs still open the exact passages they cited after newer edits.",
          "导入的 Markdown 与纯文本文档获得稳定来源标识，相同内容重复导入复用原修订、内容变动才生成新修订；行索引保留原始行号，确保文档更新后早期运行中的引文仍能回溯至当时段落。"),
        copy("Retrieval stays scoped to collections granted to the deployment, attaching source citations alongside answers while isolating personal memories from project documents under separate ownership and access rules.",
          "检索范围受部署授权的资料集合严格限定，答案随附原文引用；个人记忆与项目文档则按各自归属与权限规则隔离。"),
      ] },
      { paragraphs: [
        copy("Graph evaluation activates a node once all incoming paths have completed or been skipped and at least one remains active. Condition nodes record their selected branch so skipped paths allow downstream joins to proceed, and each step gathers records and citations strictly from completed ancestors—taking the latest summary for its analysis field while keeping unrelated branches isolated.",
          "图调度在所有前驱均已完成或跳过且至少存在一条有效入边时激活节点。条件节点记录选定分支，使未选路径标记为跳过而不阻塞汇合；组装输入时仅沿已完成祖先回溯记录与引用，取最后一份带摘要的输出作为分析字段，确保无关分支互不串扰。"),
      ] },
    ),
    section(
      "context", copy("Model inputs, tools and source evidence",
          "模型输入、工具与来源证据"),
      { paragraphs: [
        copy("For a Pi model step, the worker resolves the agent version, intersects its collections and tools with deployment grants, resolves a permitted model alias, and merges retrieved excerpts with upstream citations—deduplicating by hash, locator, and line number up to eight entries—before instantiating a fresh Pi agent with step instructions, authorized read tools, and an empty message list.",
          "进入 Pi 模型步骤时，工作进程先解析智能体版本、将其声明的知识集合与工具同部署授权取交集并核对模型别名，再将检索摘录与上游引用按哈希、定位符和行号去重（最多保留八条），随后创建消息列表为空的全新 Pi 实例，注入步骤指令、获准读取工具与带行号的证据输入。"),
      ] },
      { figure: "agent-context-boundary" },
      { paragraphs: [
        copy("Each read tool binds to one configured resource. Before invoking the model, the adapter rechecks alias authorization and reserves member quota while leaving database commits solely to the worker—keeping tool outputs, model proposals, and committed artifacts distinct in the run log.",
          "每个读取工具均绑定至指定资源；发起模型请求前，适配器复核别名权限并预留成员额度，数据库提交权仍由工作进程独占，使运行日志清晰区分工具读回的数据、模型候选答复与正式提交产物。"),
      ] },
      { paragraphs: [
        copy("Allowed reads register as named Pi tools with empty argument schemas whose requests are assembled from workflow context. On every call, the worker re-verifies run ownership, access permissions, input validation, and timeouts, returning only schema-checked payloads while logging model routing separately from connector start, completion, and error events.",
          "获准读取操作以空参数表注册为命名 Pi 工具，实际请求由连接器依据工作流上下文构造。每次调用时，工作进程复核运行租约、访问权限、输入校验与超时限制，仅将通过输出校验的数据交回模型，并将模型路由用量与连接器生命周期事件分开记录。"),
      ], figure: "agent-read-call" },
      { paragraphs: [
        copy("Personal chat assembles context independently within the session’s access scope, reserving window headroom for instructions, tools, and reply. Confirmed account memories are available in authorized private chats but excluded from QQ group chats, while document answers attach page or section references only when a candidate quote matches a stored excerpt.",
          "个人聊天在会话访问范围内独立组装上下文，并为指令、工具与答复预留窗口余量：获准的私聊可调用已确认的账号记忆，QQ 群聊则不装载记忆工具；文档问答仅在候选引文成功匹配存储摘录时才附带页码或章节引用。"),
      ] },
      { figure: "05-agent-context-assembly" },
      { paragraphs: [
        copy("The personal context builder enforces both token estimates and serialized byte budgets: active session tasks come from the current conversation, confirmed memories rank by relevance, and the two most recent turns take priority before selected turns are re-ordered by ID for Pi—while retrieved notes travel separately with the current prompt.",
          "个人上下文构建器同时约束估算词元数与序列化字节预算：活动任务取自当前会话，已确认记忆按相关性筛选，会话历史优先保留最近两轮并按原始编号重排后交给 Pi，检索笔记则随当次请求单独传入。"),
      ] },
      { figure: "document-evidence" },
    ),
    section(
      "implementation", copy("Durable workflow execution",
          "工作流的持久化执行"),
      { paragraphs: [
        copy("Runs advance through committed step checkpoints bound to each step and attempt. Before an external write executes, the step records an approval request storing the prepared payload, connector contract fingerprint, and an idempotency key derived from run and node—invalidating stale approvals if the contract changes—and writes dispatch authorization immediately before calling the remote service.",
          "工作流经由绑定到步骤与尝试次数的检查点向前推进。执行外部写入前，节点先登记待审批请求，保存准备发送的参数、连接器契约指纹与由运行及节点生成的幂等键（等待期间若契约变更则原批准失效），审批通过后再先落盘派发授权、后调用远端服务。"),
      ] },
      { figure: "agent-pipeline" },
      { paragraphs: [
        copy("Because dispatch authorization is committed locally before the remote service acknowledges completion, a crash in that window leaves two plausible histories—the write may have landed remotely or never arrived—that a local checkpoint alone cannot separate.",
          "由于派发授权在收到远端完成回执前已写入本地，若在此窗口内重启，远端可能已完成写入也可能未收到请求，仅靠本地检查点无法区分两种历史。"),
        copy("When a run’s lease expires, recovery inspects the active node: an already dispatched, non-idempotent action moves both step and run to uncertain so an operator can reconcile the concrete record against the remote system, whereas a pending approval simply stays parked without holding a worker.",
          "租约过期时，恢复流程检查当前活动节点：对已派发且不宜重放的外部操作，将步骤与运行置为结果待核对，交由操作者按具体记录与远端对齐；而等待审批的步骤尚未授权，可直接静默驻留并释放工作进程。"),
      ] },
      { figure: "recovery" },
      { paragraphs: [
        copy("Artifact nodes and project-inbox notifications commit their local records inside the same SQLite transaction as the step checkpoint, linking every published deliverable directly back to its originating run and step.",
          "产物节点与项目收件箱通知均在与步骤检查点同一笔 SQLite 事务中写入本地记录，确保每份交付物均可直接追溯至生成它的运行与步骤。"),
      ] },
    ),
    section(
      "preview", copy("Personal automation and scheduled applications",
          "个人自动化与应用调度"),
      { paragraphs: [
        copy("Personal schedules either invoke a published application or execute a built-in task, recording due time and permitted destination for both while linking only the application path to a child workflow run.",
          "个人日程既可调用已发布项目应用，也可运行内置任务：两者均记录到期时间与允许的投递目的地，但仅前者拥有工作流图并关联项目子运行。"),
        copy("When an approved schedule invokes an application, one database transaction starts the child run, stores the parent–child pair in scheduled_app_runs, and marks the parent awaiting_app—letting the scheduler release its lease while the project worker executes independently. After a restart, the scheduler follows that link to re-attach active children, recheck permissions before fetching completed artifacts, or close the parent on failure, rejection, or cancellation.",
          "已批准日程调用应用时，单一数据库事务同步启动子运行、向 scheduled_app_runs 写入父子关联并将父任务置为 awaiting_app，调度器随即释放租约由项目工作进程独立执行。重启后，调度器沿该关联重新接续运行中的子任务，成功完成时复核权限再取回产物，失败、拒绝或取消则按对应原因结束父任务。"),
      ] },
      { figure: "06-agent-durable-execution" },
      { paragraphs: [
        copy("A reading watch saves its source IDs, endpoints, time zone, delivery time, and quiet hours as versioned revisions tied to owner approval; each due slot copies that specification into an occurrence with independent execution and delivery status.",
          "阅读订阅将信源标识、端点地址、时区、投递时间与免打扰时段保存为带审批记录的修订版本；每次到期均将该配置复制到独立任务实例中，分别跟踪执行与投递状态。"),
        copy("On each poll, the collector reads the latest snapshot per endpoint, deduplicates identical URLs across sources, and keys items persistently by task and URL using a fingerprint over title and summary (leaving body-only edits on the target page undetected).",
          "采集器按端点读取最近一次成功轮询快照，在单轮内对跨来源重复 URL 去重，并按“任务 + URL”持久索引，基于标题与摘要生成内容指纹（仅发生于正文页面的改动不触发重发）。"),
      ] },
      { figure: "watch-ledger" },
      { paragraphs: [
        copy("Items discovered during quiet hours stay pending with their original first-seen timestamp until morning delivery even if their title updates while waiting, whereas a new fingerprint after delivery starts a fresh pending cycle—preserving queue order while allowing revised stories to resurface.",
          "免打扰时段发现的条目在等待晨间投递期间保持待发状态并保留首次发现时间（即便期间标题修订）；而已投递条目若出现新指纹，则开启新一轮待发周期，兼顾排队顺序与修订重现。"),
        copy("Before delivery, selection rechecks stored source IDs, endpoints, and hidden URLs against the current watch definition: removed sources drop from pending immediately, whereas quiet-hour items stay queued—separating an empty inbox caused by scope changes from a deferred delivery.",
          "投递前，筛选步骤将待发条目的来源标识、端点与隐藏列表同当前订阅配置重新比对：移出范围的来源立即清出待发集，仅因免打扰延后的条目继续排队，从而区分“范围移除导致的空投递”与“静默期延后”。"),
      ] },
    ),
    section(
      "decisions", copy("Delivery and permissions",
          "投递记录与成员权限"),
      { paragraphs: [
        copy("Because a chat provider’s acknowledgment crosses process and network boundaries outside SQLite’s local transaction, delivery state is tracked separately from note generation—leaving a finished reading note available in the inbox while recovery retries or reconciles only the unresolved channel send.",
          "由于聊天服务的回执跨越进程与网络边界，不在本地 SQLite 事务覆盖范围内，渠道投递状态与笔记生成分开记录：即便渠道投递尚待确认，已生成的阅读笔记仍完好保留在收件箱中，恢复只需处理投递环节。"),
        copy("Before sending to chat, the runner verifies owner approval for the active task revision and re-resolves the channel binding, blocking sends if the account was unlinked. If a network drop leaves remote receipt ambiguous, the attempt is marked uncertain alongside its provider receipt while the prepared note remains accessible in the inbox.",
          "发送至聊天渠道前，执行器复核所有者对当前任务修订的批准并重新解析渠道绑定，解绑后即阻止发送。若网络中断导致远端接收情况不明，该次投递标记为结果待核对并保留服务方回执，收件箱内的成稿不受影响。"),
      ] },
      { figure: "agent-reading-note" },
      { paragraphs: [
        copy("Each delivered note carries two orthogonal links: its citation points outward to the source documentation (such as the SQLite manual), while its run link points back into the workspace to the exact task occurrence, poll, and delivery history that produced it.",
          "每份投递笔记包含两条方向不同的链接：引文向外指向原始资料（如 SQLite 手册），运行链接则向内回到工作台，直达组装并投递该笔记的那次任务实例、轮询与投递历史。"),
        copy("Copying a watch preserves its sources and keywords, whereas changing the schedule, recipient channel, or write scope requires fresh owner approval—allowing members to reuse curated source lists while authorizing new delivery targets explicitly.",
          "复制关注任务可沿用原信源与关键词，但修改排期、接收渠道或写入范围必须由本人重新授权，既便于复用整理好的信源列表，又为新投递目标保留明确权限边界。"),
        copy("Inside a project run, replay lets reviewers step a cursor across persisted events to inspect historical state without re-executing nodes. When a review requests revision on an API or recheck run, resubmission launches a linked run against the original workflow version with updated input, isolating new approvals and deliveries cleanly.",
          "在项目运行中，回放功能允许审阅者沿持久化事件移动游标查看历史状态而不重跑节点；若对 API 或复核运行的产物提出修改意见，修订重提会沿用原工作流版本并写入双向历史关联，使新的审批与投递归属清晰独立。"),
      ] },
    ),
    section(
      "deployment", copy("Web and worker processes",
          "网页服务与工作进程"),
      { paragraphs: [
        copy("The default Compose setup runs the web server and execution loop in one process, while the enterprise overlay splits out a dedicated worker container on the same host sharing the local state directory and SQLite database. Heartbeats track process liveness alone; claimed step records and external receipts determine ownership and whether an external action actually completed.",
          "默认 Compose 配置将网页服务与执行循环合驻同一进程，企业版叠加配置则在同一主机拆分出独立工作容器，两者共享本地数据目录与 SQLite 状态库。心跳仅反映进程是否存活，步骤认领记录与外部回执才决定执行归属以及外部动作是否真正完成。"),
      ] },
      { figure: "worker-deployment" },
      { paragraphs: [
        copy("Separating the worker lets it restart while the web tier continues accepting requests, though both still share the host and state volume as a failure boundary; on startup, each run resumes directly from its last committed step checkpoint.",
          "独立部署工作进程后，其重启期间网页服务仍可继续受理请求，不过两者仍共享主机与状态卷这一故障边界；恢复时，每条运行均直接从最后一次已提交的步骤检查点接续。"),
      ] },
    ),
  ],
};
