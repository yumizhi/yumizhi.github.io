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
  | 'compute-engines' | 'payload-frame' | 'agent-read-call' | 'tide-method'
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
      'OriginMark brings classical, neural and generation-time watermarking into an image provenance platform. A project links the signal recovered from an image to the algorithm that produced it, the file that was delivered and any signed content credentials.',
      'OriginMark 将经典水印、神经网络水印与生成式水印接入同一套图像溯源平台。从一份交付件出发，可以核对图中读出的水印、产生文件的算法配置，以及签名凭证中的来源声明。',
    ),
    specs: [
      copy('Image Provenance Platform', '图像溯源平台'),
      copy('Rust · Python / TS · PyTorch · C2PA · PostgreSQL', 'Rust · Python / TS · PyTorch · C2PA · PostgreSQL'),
      copy('Research & Systems', '研究与工程系统'),
    ],
  },
  'epub-toolkit': {
    overview: copy(
      'EPUB Toolkit joins books into a single readable collection and can split that collection back into volumes. It runs in a browser or from the command line.',
      'EPUB Toolkit 可以把多卷电子书整理成一本可连续阅读的合集，再按原卷拆开。读者可以在浏览器操作，也可以从命令行批量处理。',
    ),
    specs: [
      copy('Reversible EPUB 2/3 Engine', '可逆 EPUB 2/3 引擎'),
      copy('TypeScript · Web Worker · Python CLI', 'TypeScript · Web Worker · Python CLI'),
      copy('Open Source', '开源软件'),
    ],
  },
  'personal-agent': {
    overview: copy(
      'Personal Agent is a self-hosted system for running model-backed workflows and personal automations. Studio defines what an application can do, the workflow engine records its progress, and a model runtime handles individual reasoning and tool-use steps.',
      'Personal Agent 是一套自托管智能体系统。作者在 Studio 编排和发布工作流，成员通过网页、聊天渠道或个人日程调用应用。运行过程中，工作流引擎保存进度，模型运行时负责具体的推理和工具调用。',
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
        copy("A project in OriginMark can begin with a prompt or an existing image. Generation produces a file that can be protected, signed and delivered. Verification starts from the copy a recipient actually has. Those two files can have identical pixels and different bytes after signing. OriginMark therefore records which file each operation consumed, which bytes it produced and which checks were performed on the delivered copy.",
          "OriginMark 的一个项目可以从提示词开始，也可以从一张已有图像开始。生成得到的文件可以继续加上水印、签署凭证并交付。核验则从收件人手中的副本开始。签名前后两份文件可能具有完全相同的像素，文件字节却已经改变。因此系统要记录每次操作读入了什么、产生了哪份文件，以及最终交付件通过了哪些检查。"),
        copy("The logical architecture consists of application capabilities, domain records, a control plane, computational execution, and shared infrastructure. The application layer exposes generation, protection, verification, and experimentation. The control plane coordinates tasks, and specialized execution environments perform the underlying image operations. Media objects, executions, and verification evidence are associated through persistent records.",
          "OriginMark 的逻辑架构由应用能力、业务记录、控制平面、计算执行和共享基础设施构成。应用层提供图像生成、保护、核验与实验功能。控制平面负责登记和协调任务，具体的图像算法则通过工作进程和各自的运行环境执行。文件、任务和验证证据均具有可追溯的关联，使界面可以围绕同一份图像组织不同的操作。"),
      ] },
      { figure: "01-originmark-landscape" },
      { paragraphs: [
        copy("The domain model includes assets, artifacts, runs, jobs, releases, and verification cases. These represent input media, operation outputs, requested operations, execution units, and publication or verification outcomes. The associations allow a generated image to become the input of a protection operation, and its protected output to become the subject of another verification, while retaining the origin of each file.",
          "平台的核心业务对象包括 Asset、Artifact、Run、Job、Release 和验证 Case。它们分别描述输入媒体、运行产物、用户发起的操作、实际执行单元以及发布或验证的业务结果。通过这些对象，生成图像可以成为保护操作的输入，保护后的文件可以继续用于验证，独立操作之间仍然能够沿记录追溯来源。"),
        copy("The API service accepts a request, the dispatcher delivers it and a worker claims the work. PostgreSQL stores business and execution records. RabbitMQ distributes work, while object storage holds media and reports. Computational engines use runtime environments appropriate to their workloads. TrustMark executes in a resident CPU subprocess, PixelSeal can run in a resident process or use a configured GPU service through Ray Serve, and TIDE communicates with its research environment through a versioned runner. The worker coordinates these runtime differences within a common execution and result-registration process.",
          "控制平面以 API 服务、任务分发器与 Worker 为主要组成。PostgreSQL 保存业务及执行记录，RabbitMQ 负责向工作进程分发任务，对象存储承担媒体文件与相关产物的保存。执行层根据算法的资源与环境需求使用不同的运行方式。例如 TrustMark 通过常驻 CPU 子进程执行，PixelSeal 默认使用常驻进程，配置服务地址后可接入 Ray Serve 的 GPU 推理环境，TIDE 则通过版本化的 Runner 与研究环境交互。Worker 负责将这些差异收敛到统一的任务执行和结果登记流程中。"),
      ] },
    ),
    section(
      "preview", copy("Generation, protection and experiments in Studio",
          "工作台里的生成、保护与变换实验"),
      { anchor: "workspace", paragraphs: [
        copy("Studio organizes its application capabilities around the image canvas. A user can generate an image from a text prompt, protect an existing file, or submit it for verification. The operations share media objects and execution records, allowing the image on the current canvas to serve as input to another operation. Activity records the operations and their outputs. Library provides access to the associated files.",
          "Studio 以图像画布为中心组织应用功能。用户既可以从文本生成图像，也可以将已有文件送入保护或核验流程。不同操作共享媒体对象及运行记录，因此当前画布上的图像能够直接作为另一个操作的输入。Activity 记录每次操作及其产物，Library 提供相应文件的访问入口。"),
        copy("TIDE provides generation-time watermarking. The workspace can generate an unmarked reference and a marked image using the same prompt and seed, retaining the two outputs as distinct files. The pair provides a concrete basis for examining generation differences and conducting subsequent experiments. TIDE's trajectory-level watermarking mechanism is described in the research paper. OriginMark runs it as a generation engine with its own runtime and configuration.",
          "TIDE 提供生成式水印能力。工作台可以基于同一提示词与随机种子生成无水印参考图和带水印图，并将两份结果作为独立文件保留。这样的配对便于观察水印引入前后的生成差异，也为后续实验提供明确的对照。TIDE 的轨迹级水印机制详见论文。在工程平台中，它以具有固定运行环境和配置的生成引擎接入。"),
      ] },
      { figure: "workspace-preview" },
      { paragraphs: [
        copy("For an existing image, Protect invokes a selected watermarking engine and protection policy to produce a candidate file, followed by the applicable quality, watermark readback, and content credential checks. Verify examines a supplied file and records the findings of its individual checks. Experimental operations maintain their own execution configurations and results while using the platform's common run and artifact model.",
          "对于已有图像，Protect 操作使用选定的水印引擎及保护策略生成候选文件，并按发布流程完成质量检查、水印回读和内容凭证处理。Verify 则针对实际提供的文件执行检查，保留各项验证结果。实验功能将算法的执行配置和结果与普通应用操作区分开来，同时沿用平台的运行记录与产物管理机制。"),
        copy("Experiment retains the transformation recipe as well as the images. A comparison can therefore link a resized or re-encoded copy back to a specific marked output and detector configuration.",
          "变换实验将处理参数和图像一起保存。查看缩放或重新编码后的检测结果时，可以找到对应的带水印原图和检测器配置。"),
      ] },
    ),
    section(
      "algorithms", copy("Watermark families and the evidence they produce",
          "三类水印的写入与检测"),
      { paragraphs: [
        copy("Protect and Generate start with different material. Protect takes an existing image and a release token. A payload detector later attempts to recover that token from the pixels. Generate takes a prompt and a seed. TIDE introduces a known signal while sampling the image, and its detector tests for that signal. A presence score can accompany the file history. A decoded token also lets the verifier look up a release within the issuing project and watermark profile.",
          "保护已有图像时，输入是一张图和一个发布标识。接收方可以从像素中尝试解出这个标识，再查找对应的发布记录。生成式水印从提示词和随机种子开始，在采样途中写入约定的信号。检测器判断图中是否留有这个信号。存在性分数可以随文件保存。对于载荷水印，核验方还能用解出的标识，按项目和水印引擎查到相应的发布记录。"),
      ] },
      { figure: "compute-engines" },
      { title: copy("Transform-domain embedding",
          "变换域中的比特写入"), paragraphs: [
        copy("The classical engine carries a 96-bit release token. A 32-bit checksum forms the rest of its 128-bit frame. Each block contributes a luminance coefficient to one bit position. Embedding shifts that coefficient to the nearest allowed even or odd quantization level for the desired bit. The direction of the pixel change depends on the basis for the selected profile. For the combined profile, the DCT operates on the low-frequency Haar subband.",
          "经典引擎携带 96 位发布标识，再附上 32 位校验和，组成 128 位帧。每个图像块取一个亮度变换系数，对应帧中的一个比特。写入时，算子根据目标比特选择偶数或奇数量化级，把系数推到最近的合适位置。像素沿哪个方向调整，由配置选择的基函数决定。组合配置在 Haar 低频子带上计算 DCT 系数。"),
        copy("A larger image can contribute several blocks to the same bit. The decoder combines their votes, with smaller contributions near a decision boundary, then checks the reconstructed frame. The checksum detects inconsistent reads. The recovered token links to a release record, while the separate credential check supplies evidence about the signer.",
          "图像足够大时，多个块可为同一比特提供观测。解码器汇总这些投票，越接近判决边界的观测贡献越小，再对拼回的帧检查校验和。校验和能发现读数不一致。读出的标识用于关联发布记录，签名身份则由后续的凭据核验提供证据。"),
      ], figure: "09-originmark-classical-watermark" },
      { paragraphs: [
        copy("The implementation computes the change in one coefficient and distributes that change over the pixels using its basis. All other coefficients are held fixed in this update. For the example below, a single coefficient is enough to trace the choice of a quantization level.",
          "实现中只需求出目标系数与原系数的差，再沿该系数对应的基函数将差值分配到像素上，其余系数保持不变。下面的数值例子单独取一个系数，展示量化级的选择。"),
      ], figure: "coefficient" },
      { title: copy("Neural payload encoding",
          "神经网络水印的消息编码"), paragraphs: [
        copy("A neural payload engine learns how to distribute message bits across an image. Its embedding network receives pixels and a bit sequence and produces marked pixels. Its detector estimates the message from a received image. The platform supplies the framing and acceptance rules around the network. For TrustMark Q and P, the adapter checks that the model accepts 61 message bits, uses binary mode with BCH error correction, and accepts a read only when the detector reports success with the expected mode and length.",
          "神经网络水印把图像和比特序列一起送入嵌入网络，由网络生成带水印的像素。检测网络只看到收到的图像，需要从中估计各个比特。OriginMark 的适配器负责把发布标识转换成模型接受的消息。以 TrustMark 的 Q、P 配置为例，加载时会核对 61 位消息容量，写入时使用带 BCH 纠错的二进制模式。读回时，检测标志、模式和位数都要符合要求。"),
        copy("PixelSeal accepts a 256-bit message. OriginMark packs a three-byte header and a twelve-byte token, appends a four-byte CRC over both, then adds thirteen Reed–Solomon parity bytes. The distinction between the token and its on-image representation also matters on readback. The adapter expects 257 detector values and uses the signs of the last 256 to reconstruct the frame. If error correction, the header or the checksum fails, it can retain the raw bits without associating the image with a release.",
          "PixelSeal 接受的是 256 位消息。适配器在 12 字节发布标识前加上 3 字节帧头，计算两者的 CRC，附上 4 字节校验值，再加入 13 字节 Reed–Solomon 校验符号。检测端预期得到 257 个数值，取后 256 项的正负号拼回消息帧。即使读出了完整的比特串，也要通过纠错、帧头和校验和检查，才能用其中的标识关联发布记录。"),
      ], figure: "payload-frame" },
      { title: copy("Generation-time marking in TIDE",
          "扩散采样中的水印"), paragraphs: [
        copy("In the TIDE paper, the carrier is an intermediate latent in diffusion sampling. At a selected step the method writes a template into masked Fourier coefficients. The remaining denoising steps carry the modified latent into the image under adaptive guidance. At verification time the detector encodes the received pixels, partially inverts the trajectory and compares the recovered signal at the selected frequencies with the template. The comparison requires the registered configuration. It does not require the original prompt or seed.",
          "TIDE 论文把水印写入扩散采样的中间状态。采样到指定步时，算法在潜变量的频谱中选定一组系数并写入模板，再通过后续的引导与去噪生成图像。核验时，检测器将收到的像素编码为潜变量，沿轨迹反演至写入步，在相同频率位置与模板比较。这个过程需要登记的水印配置，无需知道生成时使用的提示词和随机种子。"),
      ], figure: "tide-method" },
      { paragraphs: [
        copy("Bringing the research code into Studio also requires a reproducible interpretation of its output. The historical full profile pins its sampler, intermediate write and inversion settings. The centered deployment uses a different readout. A frozen classifier evaluates the 5–30 frequency band of a submitted 512 × 512 RGB image. A higher logit indicates stronger evidence. The cutoff belongs to that detector and checkpoint. Its integration check used a fixed prompt and seed to compare the clean and marked outputs with independent calls to the research package. Both pairs matched after decoding to RGB. That check establishes agreement on the generated pixels for the fixture. A decision on a newly received file uses the detector and cutoff registered for its profile.",
          "研究代码接入工作台时，生成结果和检测判据需要分别核对。早期的完整配置固定了采样器、写入步和反演设置。工作台的 centered 配置采用另一种检测方法。它在提交的 512 × 512 RGB 图像上运行冻结的分类器，分析 5–30 频带。分类器输出的分数越高，表明水印信号越强。判定阈值与检测器版本及模型权重配套使用。该配置的接入验收使用固定提示词和种子，分别调用研究包和平台接口，比较无水印图与带水印图。两组对应图像解码为 RGB 后，像素摘要各自一致。这项检查核对的是样例生成结果；判断一张新图是否带水印，仍要使用该配置登记的检测器和阈值。"),
      ] },
      { figure: "tide-link" },
    ),
    section(
      "implementation", copy("Heterogeneous compute and runtime management",
          "异构计算与运行时管理"),
      { paragraphs: [
        copy("Each adapter receives work under the profile selected for the run. A classical watermark spends most of its computation on RGB samples. Neural engines also need model weights, a particular preprocessing configuration and, for some profiles, a GPU. The inputs to these two interfaces account for much of the structure of the compute plane.",
          "工作进程按本次运行选定的配置调用相应的适配器。传统水印的大部分计算直接作用于 RGB 像素。神经引擎还需要模型权重、匹配的预处理配置，部分配置还要使用 GPU。这两类输入决定了计算平面内两种不同的接口。"),
      ] },
      { paragraphs: [
        copy("An engine descriptor is the interface between an application operation and a numerical implementation. It declares a resource class, device, supported operations and an evidence type. Protect requires an embed call followed by decode. Verify maps to decode for a payload engine and to detect for a presence engine. A generation-only watermark cannot service a request to insert a token into an uploaded image. The operation check makes that distinction before a worker loads image data.",
          "应用操作通过引擎描述映射到具体计算。描述中列有设备、资源队列、支持的操作以及输出的证据类型。保护图片需要先嵌入再解码，核验载荷水印调用 decode，核验存在性水印则调用 detect。生成式引擎无法向一张上传的成品图补写发布标识，平台可以根据引擎声明在受理任务时识别这种不匹配。"),
      ] },
      { title: copy("Pixels and the Rust adapter",
          "像素与 Rust 适配器"), paragraphs: [
        copy("The compressed file size does not bound the memory needed to decode it. The Pillow decoder checks the format and pixel count before loading the image. This check belongs before conversion, watermarking and scoring, since all three need a decoded image.",
          "压缩文件的大小不能限定解码所需内存。Pillow 解码层先检查格式与像素总数，再载入图像。色彩转换、水印和评分都要用到解码图像，因此检查必须在它们之前。"),
        copy("After applying EXIF orientation, the codec returns RGB pixels. Transparent regions are composited onto white. Classical embedding, decoding and image comparison can then work against a common pixel representation.",
          "校正 EXIF 方向后，解码层输出 RGB 像素，透明区域合成到白色背景。经典水印的嵌入、解码和图像比较由此获得一致的像素表示。"),
      ], figure: "native" },
      { paragraphs: [
        copy("Consider a two-by-two image after orientation and conversion. Its first row occupies six bytes: red, green and blue for the first pixel, followed by the same three channels for the second. The next row begins at byte six. The Python binding passes this byte slice and two dimensions to Rust. The JPEG header, EXIF tags and filename have no place in this representation. They were useful to the decoder, but none identifies a channel in the numerical buffer.",
          "以一张完成方向校正的 2 × 2 小图为例。第一行占六个字节，先存左上像素的红、绿、蓝，再存右上像素的三个通道。下一行从偏移量 6 开始。Python 绑定把这段字节、宽和高传给 Rust。JPEG 文件头、EXIF 标签和文件名已经完成了解码阶段的职责，进入数值层后，一个通道由它在缓冲区里的位置确定。"),
        copy("The PyO3 binding releases the Python interpreter lock during these calculations. File decoding, metadata handling and final encoding remain in the Python media layer. That interface lets the classical profiles share a numerical core while retaining the NumPy implementation as a reference.",
          "PyO3 在执行这些数值计算时释放 Python 解释器锁。文件解码、元数据处理和最终编码仍归 Python 媒体层管理。经典水印的不同配置由此可以共用数值核心，同时保留 NumPy 版本作为对照。"),
      ] },
      { paragraphs: [
        copy("The computational engines have different operational characteristics. TrustMark's resident CPU subprocess can be terminated after a timed-out call while the worker continues to operate. PixelSeal's Ray Serve deployment batches compatible GPU requests and associates outputs with their request identifiers. TIDE uses a versioned file interface to run the research package independently and select the generator and detector associated with each profile. The adapters provide a common invocation interface. The worker manages execution claims, cancellation and publication.",
          "各计算引擎具有不同的执行特征。TrustMark 的常驻 CPU 子进程可以在调用超时时单独结束，避免影响 Worker 的生命周期。PixelSeal 的 Ray Serve 部署将兼容请求组织为 GPU 计算批次，并按请求标识对应输出。TIDE 通过版本化的文件接口使用独立研究环境，为每个配置调用配套的生成器和检测器。模型适配器提供统一的调用边界，任务领取、取消和正式发布条件仍由 Worker 管理。"),
      ], figure: "02-originmark-engine-runtimes" },
      { paragraphs: [
        copy("Inside the resident runtime, the worker spawns a child and waits for its startup manifest before sending image work. A request ID includes the job ID, the current attempt fence and a fresh identifier. This last field distinguishes two calls even when they belong to the same attempt. While waiting on the pipe the worker can send heartbeats, so model latency and job ownership are tracked independently.",
          "在常驻推理实现中，工作进程启动子进程，先等它返回启动清单，再发送图像计算请求。请求标识包含任务编号、当次认领版本和一个新生成的标识。即使同一次尝试调用两次模型，两份回执仍可区分。等待管道返回时，工作进程可以继续发送心跳，因此模型耗时和任务认领权可以独立跟踪。"),
      ] },
      { figure: "invocation" },
      { paragraphs: [
        copy("When a response comes back with another request ID, the worker closes the pipe and terminates that child. After an interrupted call, an unread response can still belong to the old request. Reusing the pipe would allow that response to be mistaken for the next one. The next call can start a fresh resident process. This check protects the process boundary. The lease check later protects the job record.",
          "若回执携带了别的请求标识，工作进程会关闭管道并结束这个子进程。一次调用被打断后，管道中尚未读取的回复可能仍属于旧请求。继续复用管道，就可能在下一次调用中读走它。下一次计算可以重新启动常驻进程。此处核对的是进程间的回复归属，稍后提交产物时核对的则是任务账本上的写入权。"),
        copy("A model response contains evidence for the requested operation. The worker validates its shape and records the identity of the implementation that actually served it. This distinction matters if a serving replica restarts between admission and execution. The later audit can compare what the job requested with what ran. A late response must pass the same lease check as a result from the native path before it can become a published artifact.",
          "工作进程先按请求的操作检查模型响应，再登记实际执行这次推理的实现身份。如果某个推理副本在任务受理后重启，事后仍可比对任务要求的环境和实际服务环境。迟到的响应与原生计算结果一样，必须通过租约检查才有资格成为已发布产物。"),
      ] },
    ),
    section(
      "lineage", copy("Media objects and artifact lineage",
          "媒体资产与文件溯源"),
      { paragraphs: [
        copy("An image can have several representations within the platform. The original generated output, a thumbnail used in the interface, a protected output, and a signed download may depict similar visual content while differing in their byte identity and purpose. OriginMark distinguishes input assets from execution artifacts so that the use of a file and the operation that produced it can be represented separately.",
          "图像在系统中存在多种表示形式。生成得到的原始文件、用于界面展示的缩略图、保护后的输出以及签名下载件，都可能指向视觉相似的内容，但它们在用途和字节身份上并不等价。OriginMark 通过输入 Asset 与运行 Artifact 的区分，将媒体的使用关系和产生关系分别记录。"),
      ] },
      { figure: "om-lineage" },
      { paragraphs: [
        copy("A generated output has an Artifact record describing its role, byte digest, media type, dimensions, and originating Run. A subsequent protection operation can materialize or reuse an Asset for the same bytes, while a new Run records the input snapshot and selected engine and policy. The protected output and report have their own Artifact records. This arrangement permits a delivered file to be traced to the corresponding operation and source, while distinguishing multiple operations performed on the same underlying media.",
          "一份生成结果作为 Artifact 保存其用途、字节哈希、媒体类型、尺寸以及产生它的 Run。后续保护操作可以为这份文件建立或复用 Asset，并在新的 Run 中保存输入快照以及引擎和策略配置。保护结果、验证报告等输出具有各自的 Artifact 记录。这样，从一个交付文件可以向上追踪操作及输入来源，也可以区分多次使用相同媒体文件所产生的不同结果。"),
        copy("A Release associates a publication identifier with the delivered byte sequence and its verification evidence. A content digest provides a way to distinguish files whose encoding or credentials differ, even when their visual content appears unchanged. The digest identifies the file for comparison. Watermark detection and signature verification provide separate forms of evidence about it.",
          "Release 将正式交付的字节序列与发布编号和对应检查记录联系起来。使用内容哈希的价值在于明确交付对象：即使两个文件视觉相同，编码或凭证处理引起的字节变化仍可以被区分。内容哈希本身不解释图像来源，也不能替代水印检测或签名验证。它提供的是文件身份及完整性比较所需的依据。"),
      ] },
    ),
    section(
      "issuance", copy("From embedded pixels to a published file",
          "从带水印像素到发布文件"),
      { paragraphs: [
        copy("Protect records a release against a specific file. With C2PA signing enabled, it handles two PNGs in succession. The first holds the embedded payload. The second carries the credential and is the file the recipient downloads.",
          "Protect 将发布记录关联到一份确定的文件。启用 C2PA 签名时，工作进程先后处理两份 PNG。第一份带有嵌入的载荷，第二份附带内容凭证，供收件人下载。"),
      ] },
      { figure: "03-originmark-signed-release" },
      { paragraphs: [
        copy("The worker normalizes the input, embeds the expected payload, and encodes a candidate PNG. It decodes the serialized candidate to read the watermark and evaluates image quality against the configured threshold. The checks therefore apply to a concrete file rather than only to an intermediate representation held in memory by the embedding operation.",
          "工作进程首先规范化输入，嵌入预期载荷并编码候选 PNG。候选文件随后被重新解码，以确认水印能否从已序列化的图像中读回，并根据配置检查图像质量。这一阶段的输入与输出是明确的文件对象，而非仅限于算法执行期间的内存表示。"),
        copy("After encoding the marked pixels, the signing service builds a C2PA manifest. It includes the creation action and an OriginMark release assertion. When a source is supplied as an ingredient, the manifest also records that parent relationship. The signer writes the credential into the output image.",
          "水印像素编码成文件后，签发服务构造 C2PA 清单。清单包含创建动作和 OriginMark 的发行声明。若提供了原始素材，还会记录它与当前文件的来源关系。签名器将这份凭据写入输出图像。"),
        copy("For a signed release, the worker verifies the active credential, compares the candidate and final RGB pixels, and reads the expected token from the signed PNG. With signing disabled the candidate is the final file. The final token check still runs, and its result is saved alongside the file digest.",
          "启用签名时，工作进程核验凭证，比较候选件与最终文件的 RGB 像素，再从签名 PNG 中读取预期标识。关闭签名时，候选件就是交付件，工作进程仍会从中回读标识，并将结果与文件摘要一起保存。"),
        copy("The API reserves a release ID when it accepts the request. After uploading the final file under its digest, the worker locks that release under its current claim. One transaction marks it published, registers the artifacts and records the publication event. Object storage and the database constitute distinct persistence boundaries: a process can stop after uploading a file but before committing the records. An unreferenced object may remain in storage in that case. The database commit determines whether the release is visible in the workspace.",
          "API 接受请求时已分配发布编号并创建记录。最终文件按内容摘要上传后，工作进程凭有效领取版本锁定这条记录，在一次事务里更新为已发布、登记产物并写入发布事件。对象上传与数据库事务分属不同的存储边界：进程可能在上传后、事务提交前停止，此时可以存在尚未被发布记录引用的对象。界面上的正式发布以数据库提交为准。"),
      ] },
    ),
    section(
      "decisions", copy("Verification evidence and calibration",
          "核验证据与检测校准"),
      { paragraphs: [
        copy("Provenance verification separates watermark evidence, signature integrity, and issuer trust. Watermark detection examines signals associated with an embedding algorithm. Credential verification checks the file and its signed claims. Issuer trust depends on the verifier's trust configuration. A valid signature does not automatically establish that the issuer is trusted, or that the file contains a particular watermark.",
          "来源核验需要分别处理水印信号、签名完整性与签发者信任。三类结果描述的属性不同：水印检测提供与嵌入算法相关的信号证据。内容凭证验证检查文件与签名声明的关系。签发者信任依赖核验方的信任配置。有效签名不自动说明签发者已经获得信任，也不能单独证明图像中存在某种水印。"),
      ] },
      { figure: "om-evidence" },
      { paragraphs: [
        copy("The TIDE image below illustrates these distinctions. Its TIDE signal was detected, it contained no C2PA credential, and a payload-watermark check had not been run. The report retains each finding alongside the overall verdict.",
          "在线演示中的 TIDE 生成图提供了一个直观例子：该文件的 TIDE 信号被检测到，但没有 C2PA 凭证。载荷水印并未在该案例中运行。报告同时保留各项检测状态与汇总结论。"),
      ] },
      { figure: "originmark-teapot-report" },
      { paragraphs: [
        copy("The TrustMark example in Studio has a valid signature from an issuer outside the verifier’s trust configuration. Keeping those findings separate lets a recipient check the file’s integrity and apply their own policy to its issuer.",
          "工作台里的 TrustMark 发布样例有一份有效签名，签发者却不在核验方的信任配置中。分开保存两项结果，收件人就可以先判断文件完整性，再按自己的策略判断是否信任签发者。"),
        copy("A presence score has meaning within the calibration of its detector. A smaller template distance supports detection in the reference TIDE method, while a larger classifier score supports detection in the centered deployment. Payload engines can also report the token they decoded. Changes in model versions, preprocessing, or codecs may affect the distribution of scores for unmarked samples and hence the false-positive behavior of a threshold. Retaining the score and its calibration context allows subsequent inspection of the decision. If a suitable calibration is unavailable or a check is incomplete, that check remains unresolved while available findings can still be reported.",
          "存在性检测的判据取决于检测器。TIDE 论文方法中，模板距离越小，水印证据越强。centered 配置使用分类器，分数越大，证据越强。载荷检测器还可以直接报告解出的标识。模型版本、预处理方式及编码格式都可能影响未标记样本的分数分布，进而影响给定阈值下的误报行为。保留原始检测结果及其校准配置，有利于后续回查当时判定的依据。缺少匹配校准或检测尚未完成时，该项结果需要作为未解决的检查保留。"),
      ] },
    ),
    section(
      "execution", copy("Dispatch, leases and recovery",
          "任务派发、执行租约与恢复"),
      { paragraphs: [
        copy("Generation and detection operations may continue beyond the browser request that initiated them. The Run describes the operation and its input. The Job tracks the work to execute it. The API registers the task and the pending dispatch in the database. The dispatcher delivers the work through RabbitMQ. A worker acquires an execution lease and invokes an engine through its adapter. Output files are uploaded to object storage, and their records are committed under a valid execution claim. The client can resume its display of persisted events independently of the lifetime of the original browser connection.",
          "图像生成与检测可能跨越一次浏览器请求的生命周期。平台将用户操作表示为持久化 Run，并为执行建立 Job 记录。任务和待投递消息由 API 在数据库中登记，随后分发器经 RabbitMQ 向 Worker 传递任务。工作进程领取执行租约，再通过算法适配器发起计算。完成后，结果文件进入对象存储，相关记录在有效领取状态下提交。客户端可以根据持久化事件继续显示进度，而不依赖原始浏览器连接持续存在。"),
        copy("Acceptance and dispatch cross a storage boundary. If the service saved a job and then crashed before posting its message, Studio would show an accepted task that no worker had heard of. The service writes the job and a pending dispatch entry, called an outbox entry, in one database transaction. A dispatcher can later read the committed entry and publish its job ID, including after a broker interruption.",
          "登记与派发跨越了数据库和消息队列。假如服务刚保存任务，还未来得及发消息就中断，工作台会显示任务已受理，但没有进程知道它需要执行。为此，系统在同一个数据库事务里写入任务和一条待发送记录，也称为 outbox。派发器读取已经提交的记录，将任务编号送到队列。队列短暂不可用时，待发送记录仍可用于继续派发。"),
      ] },
      { figure: "om-recovery" },
      { paragraphs: [
        copy("Recovery must account for the difference between the worker's lease and the lifetime of an underlying model call. If worker A's heartbeat lease expires, reconciliation advances the claim version and closes the old attempt. A job with remaining attempts and no pending cancellation can be returned to the queue for worker B. The original computation may finish later, but its execution claim is no longer valid. A check on the current claim version, lease, and running state prevents the stale attempt from registering a publication result.",
          "任务恢复中需要考虑工作进程与实际模型调用的生命周期差异。Worker A 的心跳租约过期时，恢复逻辑会更新领取版本并处理旧的执行尝试。如果任务仍有重试额度且未被取消，可以重新进入队列，由 Worker B 领取。原先已发出的模型计算即使在稍后返回，其领取也已经失效。结果提交阶段通过检查当前领取版本、租约及运行状态，阻止旧执行尝试登记发布结果。"),
        copy("Explicit cancellation, exhaustion of the attempt budget, and a failed verification step have different recovery semantics. A cancelled task is terminated, while an exhausted job becomes failed. Verification cases retain individual detector steps, so retrying an unresolved detector need not discard credential findings obtained earlier. These distinctions allow the workspace to communicate completed outputs, outstanding checks, and permissible subsequent operations accurately.",
          "主动取消、尝试次数耗尽与单个检测步骤失败具有不同的恢复语义。取消请求对应任务终止。达到尝试上限的任务进入失败状态。验证 Case 则可以分别保存各检测步骤已经得到的结果，使失败步骤的重试不必丢弃已经完成的凭证检查。通过区分这些状态，界面能够准确呈现已获得的产物、仍未解决的检查及后续允许的操作。"),
      ] },
    ),
    section(
      "batch", copy("Batch processing and delivery",
          "批量处理与文件交付"),
      { paragraphs: [
        copy("Batch protection builds on the individual-file publication process. A Batch groups the selected inputs and represents their aggregate status, while each member retains independent execution attempts and output records. A failed watermark readback or quality check for one file does not invalidate successful publications for the other inputs. A transient failure can be retried on its own. A failed readback or quality check calls for a new run with a revised input or protection policy.",
          "批量保护建立在单文件发布流程之上。一次 Batch 组织多份输入及其总体执行状态，每个成员仍保留独立的执行尝试和文件结果。因此，某一输入的水印回读或质量检查失败时，其他已经完成的文件仍然可以交付，暂时性故障可以逐项重试，回读或质量检查失败则需要调整输入或保护策略，再发起新的运行。"),
      ] },
      { figure: "om-batch" },
      { paragraphs: [
        copy("The archive includes successful, published outputs. The service verifies each stored file against its SHA-256 before writing it under files/. A manifest.json entry pairs that path with the source digest, output artifact and release ID. A recipient can hash one extracted PNG and match it to the corresponding record even after the original batch view has been closed.",
          "归档只收录已成功发布的输出。服务先按 SHA-256 核对存储中的文件，再把它写入 ZIP 的 files/ 目录。manifest.json 将每条归档路径与来源摘要、输出产物及发布编号对应起来。离开原来的批次页面之后，收件人仍可以对解压出的 PNG 计算摘要，并与清单中的相应记录核对。"),
      ] },
    ),
  ],
  "epub-toolkit": [
    section(
      "architecture", copy("A collection that retains its source volumes",
          "保留分卷结构的合订本"),
      { paragraphs: [
        copy("EPUB Toolkit merges EPUB 2 and EPUB 3 books into a collection that a reader can open and page through normally. It can later reconstruct a standalone publication for each volume. This requires preserving the reading order, navigation and resource references of each source. ZIP compression, member order and package serialization may change during reconstruction.",
          "EPUB Toolkit 将 EPUB 2 和 EPUB 3 电子书合订为一份可以在阅读器中连续翻页的出版物，也能从中重建各卷，使其可以独立阅读。为此需要保存各卷的阅读顺序、目录和资源引用。重建过程中，ZIP 压缩方式、成员顺序以及包文档的序列化形式都可能发生变化。"),
        copy("The three ways into the toolkit differ in how they receive and return files. A browser worker accepts File objects and returns a downloadable Blob. The Node CLI reads local inputs and supplies an output stream. Both call the TypeScript archive engine. The Python CLI implements the same operations independently. The point at which the two engines can exchange work is a saved collection.",
          "三个入口的差别首先在于如何读写文件。浏览器工作线程接收 File 对象，返回可供下载的 Blob。Node 命令行读取本地文件，并为输出提供写入流。这两个入口调用同一个 TypeScript 归档引擎。Python 命令行则独立实现同样的操作。两套引擎可以在保存后的合订本上交接工作。"),
      ] },
      { figure: "07-epub-landscape" },
      { paragraphs: [
        copy("An ordinary reading app needs only the publication files. For a round trip between engines, the splitter also needs the embedded record. It associates the original volume and filename with the resource’s destination in the collection. This is how one implementation can reverse work performed by the other without access to the process that created the book.",
          "普通阅读器只需使用标准出版物文件。若要在两套引擎之间完成合订与拆分，还需要内嵌记录，将原卷和原文件名对应到合订本中的资源位置。创建合订本的进程退出之后，另一套实现仍然能够从文件本身取得拆分依据。"),
        copy("The downloadable Light and Shade collection contains two chapters. Each source called its chapter chapters/01.xhtml. Following these two files through the collection shows how the reader obtains one continuous reading order and how a splitter later recovers two books with the same internal chapter name.",
          "文中的《光与影》合订本可直接下载。它包含两章，两卷原书都将正文命名为 chapters/01.xhtml。沿着这两份文件可以看到，阅读器如何得到一条连续的翻页顺序，拆分器又如何恢复两本内部章节同名的书。"),
      ] },
    ),
    section(
      "preview", copy("Package, spine and navigation in Light and Shade",
          "《光与影》的包文档、书脊和目录"),
      { anchor: "book-structure", paragraphs: [
        copy("The first lookup starts at the archive root. In Light and Shade, META-INF/container.xml gives OEBPS/content.opf as the rootfile. The base for the next lookup changes to the package document’s directory. Inside that OPF the href v1/chapters/01.xhtml therefore identifies the ZIP member OEBPS/v1/chapters/01.xhtml. Carrying the base directory through the lookup matters as soon as two books use the same relative filename.",
          "第一步从归档根目录定位包文档。《光与影》的 META-INF/container.xml 将 rootfile 指向 OEBPS/content.opf。之后解析相对路径的基准变成包文档所在目录。OPF 中的 v1/chapters/01.xhtml 因此对应 ZIP 中的 OEBPS/v1/chapters/01.xhtml。两卷书出现相同的相对文件名时，解析过程中保留基目录，才能找到正确的字节。"),
        copy("The parser builds the manifest index before resolving the spine. The string s0_text in an itemref names a manifest item. The item supplies a path and a media type that the reader needs to open the first chapter as XHTML. Duplicate manifest IDs make the lookup ambiguous, and a spine entry with a missing ID has no target. The TypeScript reader reports both as invalid package structures, while the original archive still contains the chapter bytes.",
          "解析器先为清单建立索引，再解释书脊。itemref 中的 s0_text 是清单标识，查到对应条目才能得到路径和媒体类型，阅读器据此按 XHTML 打开第一章。若两个条目共用同一标识，查找就有歧义。若书脊引用的标识不存在，这一页就没有目标。即使章节文件的字节还在包里，TypeScript 读取器也会将这两种情况报告为包结构错误。"),
      ] },
      { figure: "epub-pipeline" },
      { paragraphs: [
        copy("In the manifest, s0_text resolves to the first volume’s chapter and s1_text to the second. Both Light and its child heading At a window lead to the first chapter. Treating those two links as two spine entries would make the reader open the same chapter twice. Keeping contents and spine separate also allows a book to place several navigation targets inside a single document.",
          "在清单里，s0_text 指向第一卷的正文，s1_text 指向第二卷。《光》和它下面的《窗边》都链接到第一章。若把这两条目录链接当成两项书脊，连续翻页时就会把同一章打开两次。目录与书脊分开，也允许一本书在同一份章节文档内设置多个导航目标。"),
        copy("The merged navigation groups the two source books under their volume headings. A heading is a navigable label and can share a destination with its first child. In EPUB 3 this hierarchy is expressed in an XHTML navigation document. EPUB 2 books can supply an NCX navigation map. Both can describe nested contents independently of the linear spine.",
          "合订目录在两卷的标题下分别列出章节。卷标题本身可以点击，也可以与第一个子项共用目标。在 EPUB 3 中，XHTML 导航文档表达这种层级。EPUB 2 可以使用 NCX 导航映射。两种目录格式都能保存层次关系，书脊则始终承担连续翻页的职责。"),
      ] },
      { figure: "merge-record" },
    ),
    section(
      "implementation", copy("Planning destinations and rewriting references",
          "规划合订路径与改写引用"),
      { paragraphs: [
        copy("The merger first builds a resource plan for each source. Chapters, stylesheets and retained XHTML navigation resources receive destinations before any links are rewritten. EPUB 2 NCX navigation is handled separately. Its table of contents is recorded as structured entries so the writer can rebuild the navigation. An internal manifest ID can repeat across two volumes, so the plan scopes it to its source. When the combined spine is written, each entry uses the corresponding collection ID. In the sample these become s0_text and s1_text.",
          "合订器先为每卷建立资源计划，在改写链接前为章节、样式表及保留的 XHTML 导航资源确定目标路径。EPUB 2 的 NCX 目录另行处理。解析器提取其中的目录层级，写出时再据此重建导航。不同卷可以使用同一个清单标识，计划因此按来源卷区分它们。写出合集书脊时，再使用各自对应的合集标识。样书中的两个 text 最终分别成为 s0_text 和 s1_text。"),
        copy("Consider two volumes that use byte-identical fonts under different names. A key combining the media type and content digest lets the merger assign a single destination to the payload. The per-volume map still contains two source entries. Pooling changes the number of stored payloads, while the map preserves the two ownership relationships that splitting will need later.",
          "设两卷书分别用不同文件名保存相同字体。合并器将媒体类型与内容摘要作为键，为这份字节数据分配唯一的目标位置。逐卷映射中仍有两条来源记录。合并资源减少了实际存储份数，映射则保留下次拆分时需要的两份归属关系。"),
      ] },
      { paragraphs: [
        copy("The same plan resolves two different kinds of collision. Two chapter files with the same name need distinct destinations. Two fonts with different names may share a destination if their media types and bytes match. The diagram combines those cases in a small example with the OPF at the root of each source. Paths in the middle column are relative to the merged OPF. The downloadable Light and Shade example above uses the chapter case only.",
          "规划路径时要同时处理两件事：同名的两份章节必须分开存放，名称不同的两份字体却可能共用一份数据。下图把它们放在同一个示例中，两本来源书的 OPF 均位于根目录，中间一栏的路径相对于合集的 OPF。《光与影》样书实际包含的是其中的同名章节情形。"),
      ] },
      { figure: "ownership" },
      { paragraphs: [
        copy("A stylesheet has a different constraint. Its relative links take their meaning from its location. The engine resolves a URL against the original stylesheet, looks up the destination of the referenced member and computes a new URL relative to the moved stylesheet. A reference to a fragment inside a document also has a fragment component to preserve. Naming every target before rewriting the documents makes forward references possible.",
          "样式表有另一层约束：相对链接的含义依赖样式表所在的位置。引擎先相对来源样式表解析 URL，再查目标成员的新路径，最后相对迁移后的样式表写出新 URL。若引用指向文档中的片段，还要保留片段部分。先为资源确定目标位置，尚未写出的正文也就可以被其他文件正确引用。"),
        copy("The stylesheet example below is a separate two-volume case. The second stylesheet moves into the v2 directory, while its copy of pixel.png is pooled with the identical image stored under v1. Computing the relative URL from the new stylesheet location keeps the image reachable at render time.",
          "下面是另一个带样式表的双卷示例。第二卷的样式表移入 v2，使用的 pixel.png 则与第一卷的同内容图像共用 v1 下的一份数据。引擎从样式表的新位置计算相对 URL，阅读器加载样式时便能找到那张图。"),
      ] },
      { figure: "08-epub-resource-roundtrip" },
      { paragraphs: [
        copy("At publication scale the two stylesheets keep their own destinations. At the level of a single CSS declaration, the rewriter works from the directory containing that particular stylesheet. The following example includes the package directory omitted from the overview and traces one URL through both operations.",
          "两份样式表在合集中保留各自的目标路径。具体到一条 CSS 声明，改写器要从这份样式表所在的目录计算相对地址。下面补全总图中略去的包目录，以一个 URL 为例追踪合订和拆分时的两次改写。"),
      ] },
      { figure: "epub-path-roundtrip" },
      { paragraphs: [
        copy("A mapping from a merged URL back to one source spelling would lose information when two spellings resolve to the same target. The merge engine visits the references in document order. For each changed occurrence it stores its ordinal position and the original string under that source file’s href. The position counts references encountered by the rewriter. It stays meaningful when the new URL has a different number of characters.",
          "同一资源有时有两种写法。如果只做一张“合并后网址到原始网址”的反查表，两处写法指向同一目标时，就只能还原其中一种。合订引擎按文档顺序访问引用，对每一处改写保存它是第几个引用以及原字符串，再把这些记录归到来源文件的 href 下面。位置按引用出现次数计数，因此新旧网址的字符长度不同也能对应。"),
        copy("The merged publication uses EPUB 3, the first volume’s language and reading direction, and the first declared cover. Creators and reading-order entries are assembled across volumes. To split later, the record also keeps per-volume information such as title, identifier, original package location and spine properties. This preserves the book’s reading structure even when a reconstructed ZIP has a different binary layout.",
          "合集使用 EPUB 3，沿用首卷的语言与翻页方向，选择第一份声明的封面，并汇集各卷的作者与书脊条目。为支持日后拆分，记录还分别保存各卷的书名、标识、原包文档位置和书脊属性。拆出的 ZIP 二进制布局可以改变，读者看到的书籍结构仍有据可循。"),
      ] },
    ),
    section(
      "split", copy("Reconstructing an independent volume",
          "重建可独立阅读的分卷"),
      { paragraphs: [
        copy("Inspect can read the package and contents of an ordinary EPUB. Split also needs the volume record in META-INF/epub-merge-tool.json. Each entry supplies the original filename, its resource paths, the table of contents and the spine, which specifies the order of chapter documents.",
          "普通 EPUB 可以直接打开检查包文档与目录。按卷拆分还需要 META-INF/epub-merge-tool.json 里的记录。每项记录保存原卷文件名、资源路径、目录和书脊。书脊列出连续翻页时各份正文的顺序。"),
        copy("Splitting starts with the source record for the chosen volume. In Light, text names the original manifest item, chapters/01.xhtml is its local href, and v1/chapters/01.xhtml is the stored destination relative to the merged OPF. The second volume has its own record for text. These entries let the splitter restore the same local href into two different ZIP archives.",
          "拆分从所选卷的来源记录开始。《光》用 text 标识原清单条目，本卷路径是 chapters/01.xhtml，合订后的存放位置相对合集包文档为 v1/chapters/01.xhtml。《影》另有一条 text 记录。拆分器因此可以将两个不同文件写回各自的 ZIP，并在两卷中恢复相同的本地路径。"),
      ] },
      { figure: "epub-restore-map" },
      { paragraphs: [
        copy("The reader checks those fields against the ZIP index before rebuilding a volume. A manifest entry must identify a resource in the merged archive, and each spine entry must identify a file in the volume. The error for a missing resource includes the volume name and the missing path.",
          "恢复分卷之前，引擎先把记录与 ZIP 索引核对。清单中的资源必须在合订包里存在，书脊中的标识也必须属于本卷的文件。缺失资源的错误会带上卷名和路径，便于定位损坏的条目。"),
        copy("During splitting the same reference traversal advances a counter. At an edited position it writes back the stored string. If the document ends before all edits have been consumed, the splitter reports an inconsistent record. File ownership answers which bytes belong in the restored volume. Occurrence-level edits answer how that volume originally addressed them.",
          "拆分时，引擎用同样的遍历顺序重新计数，遇到记录中的位置便写回原来的字符串。若文档已经读完，仍有改写记录没能应用，拆分器会报告记录不一致。文件归属解决的是该把哪一份数据放回原卷，逐处保存的改写记录则解决该卷原来怎样引用它。"),
      ] },
      { paragraphs: [
        copy("In the record, files, spine and toc use different keys. Files links a local href to its merged href. The spine refers to that file by its local manifest ID, and a contents entry uses a target href and depth. On split, restoring the bytes at the old path satisfies the link from navigation. Restoring the manifest ID satisfies the spine lookup. Both are needed to recover the original reading structure.",
          "合订记录里有三种对应关系。files 保存原路径与合订路径；spine 按顺序保存本卷清单标识；toc 保存目录目标和深度。拆分时，把正文写回原路径，目录链接才有落点；恢复清单标识，书脊才指向正确的章节。两者一起决定读者打开目录和连续翻页时看到的内容。"),
      ] },
      { figure: "archive-record" },
      { paragraphs: [
        copy("The record also retains the original package location, navigation depth, language and chapter order. A legacy record may supply a reverse URL map. The splitter selects the reader for the fields present in the file and writes an OPF and navigation for the restored volume. A missing archive member or an edit position beyond the end of a document raises an error before that volume is returned as a successful result.",
          "记录还保留原包文档位置、目录深度、语言和章节顺序。旧记录可能使用反向 URL 映射。拆分器按当前文件里实际存在的字段选择恢复方式，为分卷写出包文档和导航。若归档成员缺失，或某条编辑的位置已经超出文档末尾，拆分器会报错，这一卷不会作为成功的产物返回。"),
      ] },
    ),
    section(
      "book-workspace", copy("Working with local books in the browser",
          "在浏览器里处理本地书籍"),
      { paragraphs: [
        copy("The browser workspace holds local File objects. Inspection reads the ZIP directory, package and navigation first, so selecting a book does not require decompressing every image and font. Merge, Split and Inspect keep their own inputs and results. One worker handles the active operation, and its request ID lets the interface route the reply back to the pane that started it.",
          "浏览器工作台持有本地 File 对象。检查文件时先读取 ZIP 索引、包文档和导航。选择一本书时无需把所有图片和字体解压。合订、拆分和检查分别保留输入及结果，当前操作由一个工作线程执行。界面通过请求编号将回执送回发起操作的面板。"),
        copy("Readers can drag books into order or use the ordering controls. Automatic sorting first examines the filename, with title and the first table-of-contents label as fallbacks. An ambiguous order key is reported to the user. The chosen list is shared by the preview and the merge writer, so moving a volume changes both.",
          "读者可以拖动分卷，也可以使用排序控件。自动排序先看文件名，再尝试书名和目录首项标题。若两卷得到相同排序键，工具会报告歧义。预览和合并写出使用同一份列表，因此调整卷序会同时改变两处的结果。"),
      ] },
      { figure: "workspace-preview" },
      { paragraphs: [
        copy("The ZIP central directory lets the worker find a member’s compressed byte range. An initial inspection can read the package metadata and navigation while leaving large images and fonts compressed. A merge must eventually read the binary resources it compares for sharing. Keeping these two operations distinct lets the user decide on volume order before paying that cost.",
          "工作线程可以利用 ZIP 中央目录找到各成员占用的压缩字节区间。初步检查只需读取包元数据和导航，大图、字体仍可保留压缩状态。合订时，准备参与去重的二进制资源才需要读出并比较。这使读者能够先决定卷序，再承担资源处理的成本。"),
      ] },
      { figure: "epub-worker-handoff" },
      { paragraphs: [
        copy("A merge returns a named Blob, while splitting can return one per volume. Opening a result in Inspect creates a File over those same bytes. A user can review the collection and return to the original queue without another archive write. Cancelling terminates the active worker and invalidates its pending request. A later task starts a fresh worker.",
          "合订返回一个带文件名的 Blob，拆分则可为每卷返回一个。把成品送到检查面板时，界面直接用这些字节创建 File。用户可以核对合集并回到原选书队列，期间无需再写一次归档。取消任务会终止活动线程并使待处理请求失效，下次启动任务时再创建新的线程。"),
      ] },
    ),
    section(
      "decisions", copy("Cross-language round trips and format validation",
          "跨语言往返与格式校验"),
      { paragraphs: [
        copy("The on-disk record can be tested by exchanging files between the two engines. For the downloadable sample, the TypeScript CLI merged the two volumes and Python split the result. The reverse run used Python to merge and TypeScript to split. Both directions returned light.epub and shade.epub. In all four restored books the spine contained the original text entry and the bytes of chapters/01.xhtml matched the input for that volume.",
          "可以用两套引擎交接文件来检验合订记录。对可下载的样书，先用 TypeScript 命令行合订两卷，再用 Python 拆开。反向测试则由 Python 合订、TypeScript 拆开。两个方向均得到 light.epub 和 shade.epub。四个恢复出的文件都有原来的书脊条目 text，chapters/01.xhtml 的字节也分别与输入卷一致。"),
        copy("EPUBCheck exercises a separate property. It checks the resulting publication against EPUB format rules, including the package and its references. The toolkit’s archived v1.2 validation records two passing EPUBCheck tests. A reader-facing check still needs to compare the restored volume with its source: a valid publication could have a different chapter order or point a stylesheet at a different image.",
          "EPUBCheck 检验另一项性质：产物是否遵循 EPUB 格式规则，包括包文档及其中的引用。工具的 v1.2 验证记录保存了两项通过的 EPUBCheck 测试。分卷还原仍需要单独与原书对照，因为格式有效的书也可能改变章节顺序，或把样式表的引用指向另一张图像。"),
      ] },
      { figure: "epub-docs" },
    ),
  ],
  "personal-agent": [
    section(
      "architecture", copy("Personal workspace and project runtime",
          "个人工作台与项目运行时"),
      { paragraphs: [
        copy("A project application runs a published workflow under the identity of the member who invoked it. A workflow defines the order of operations, including model calls, connector actions and artifact writes. The coordinator chooses the next eligible node from the saved run state. A project worker executes that node and records its outcome. For a model node configured to use Pi, the Pi runtime handles the conversation with the model and the read tools available to that step. A single model turn, a workflow run and a member conversation therefore have different lifetimes.",
          "一次应用调用会以当前成员的身份执行已发布的工作流。工作流定义模型推理、连接器操作和产物写入之间的依赖。协调器根据已保存的进度选出可执行节点，工作进程完成这一步并登记结果。如果模型节点配置了 Pi 运行时，Pi 会在这一步与模型交互，并向模型提供获准的读取工具。因此，一次模型回合、一次应用运行和一段成员会话各有自己的起止时刻。"),
        copy("Alongside project applications, the personal workspace supports chat, subscriptions and recurring tasks. A scheduled task can invoke an application through a linked project run or perform a personal task, such as collecting a digest, within the workspace. The architecture below separates these entry points from the runtime and storage they depend on.",
          "项目应用之外，成员还可以直接聊天、订阅来源或安排例行任务。日程可以调用应用，也可以在个人工作区内直接完成摘要采集。下图从这些入口向下展开，依次标出编排、模型执行、资源访问和持久化之间的关系。"),
      ] },
      { figure: "04-agent-landscape" },
      { paragraphs: [
        copy("The personal scheduler records who requested a task, when it is due and where the result may go. A project deployment selects the workflow version, model and resource permissions available at an application entry point. The two parts share member identities and SQLite storage. Their execution records stay separate so a recurring schedule can outlive any one invocation.",
          "个人调度器保存任务所有者、到期时间和获准的投递目的地。项目部署则确定应用入口使用的工作流版本、可调用模型和资源权限。两部分共用成员身份以及 SQLite 存储，分别记录自己的执行过程。因此，一项长期日程可以关联多次独立的应用运行。"),
        copy("A channel message arrives with a sender, channel and message identity. The application adapter resolves the application and passes a request key with the member and conversation context. The invocation record links the resulting run to its deployment and input. A retry can therefore be recognized independently of whether the user arrived through the web or a chat transport.",
          "一条渠道消息带有发送者、渠道和消息标识。应用适配器解析目标应用，将请求键、成员和会话上下文一起交给调用层。调用记录随后把运行绑定到部署版本与输入。这样，重试识别可以依据持久化身份进行，同时保留这次请求来自网页还是聊天渠道的信息。"),
      ] },
    ),
    section(
      "studio", copy("Published applications and their workflow definitions",
          "已发布应用与工作流定义"),
      { paragraphs: [
        copy("A project owns the definition that its authors edit in Studio. Publishing creates a version whose instructions, workflow and resource references can be inspected later. A deployment points an application at a version and sets the policy for that entry point. An author may continue editing a draft while members use the deployed application.",
          "项目保存作者在工作台编辑的定义。发布后产生一个版本，指令、工作流和资源引用都可在以后回看。部署把应用入口指向这个版本，并约定入口可使用哪些资源。作者继续编辑草稿时，成员仍能使用已经部署的应用。"),
        copy("Deployments can narrow the allowed knowledge collections and tools. Explicit dependencies of a workflow stay visible as required steps. Rolling back appends a deployment that restores an earlier version and policy, retaining the history of what members could call at each point.",
          "部署可以缩小准许检索的资料集合和可调用工具范围。流程中显式依赖的资源会标为步骤所需。回滚会追加一条部署，恢复较早的版本与策略，因此任一时刻成员用过哪个版本仍可追溯。"),
      ] },
      { figure: "workspace-preview" },
      { paragraphs: [
        copy("A worker claims the run and reads its workflow graph. The node type determines whether the runtime requests a model response, calls a connector, writes an artifact or delivers to the project inbox. A connector with an external effect can wait for approval. The engine checks its lease before recording the outcome of a step.",
          "工作进程认领运行并读取流程图。节点类型决定这一步是向模型请求响应、调用连接器、写入产物，还是投递到项目收件箱。会产生外部影响的连接器可以停在等待审批状态。引擎在记录步骤结果前核对当前租约。"),
        copy("Imported Markdown and text documents receive a stable source identity. A change to a document creates a revision. Unchanged content can be imported again without creating another revision. The line index preserves original line numbers. An earlier run can therefore open the passage it cited even after the current document has changed.",
          "导入的 Markdown 或纯文本文档获得稳定的来源标识。内容发生变化就形成新修订，相同内容再次导入可复用原修订。行索引保存原始行号，所以当前文档更新后，较早运行中的引文仍能定位到当时的段落。"),
        copy("Retrieval runs within the collections available to the deployment. The model receives selected passages with source references. The application can save those references with the answer, allowing a member to inspect the text used to produce it. A personal memory and a project document have different owners and access rules.",
          "检索范围由部署可用的资料集合限定。模型收到选出的段落及其来源引用，应用再把引用随答案保存。成员可以由此找到回答所用的原文。个人记忆与项目文档有不同的归属和读取规则。"),
      ] },
      { paragraphs: [
        copy("The worker evaluates the graph against the step records for this run. A node becomes eligible after all its incoming steps have finished or been skipped and at least one incoming path is active. A condition records which successor it selected. This lets an unselected branch settle as skipped and a later join proceed. To build the next input, the engine gathers records and citations from completed ancestors. For its analysis field it takes the last of those outputs that contains a summary. Outputs from unrelated branches stay outside that step’s input.",
          "工作进程把工作流图与本次运行的步骤记录对应起来。一个有前驱的节点，要等所有前驱完成或跳过，且至少有一条有效路径到达，才会执行。条件节点将选中的后继写入结果，未选分支随后标记为跳过，汇合处就能继续。组装下一步输入时，引擎沿图回溯，汇集已完成祖先节点的记录和引用。分析字段取自这些输出中最后一份带有摘要的结果。即使两个分支属于同一次运行，也不会自动共享彼此的输出。"),
      ] },
    ),
    section(
      "context", copy("Model inputs, tools and source evidence",
          "模型输入、工具与来源证据"),
      { paragraphs: [
        copy("The project worker can hand one model step to the Pi adapter. It first resolves a model alias within the member’s grants and the current deployment policy. For this call it constructs a fresh agent with the step instructions, authorized read tools and an empty message list. It passes the workflow input, selected excerpts with line locators, and records as the prompt. A later step obtains its own input from persisted workflow state.",
          "项目工作进程可以把一个模型步骤交给 Pi 适配器。适配器先按成员授权和部署策略解析模型别名，再为本次调用创建独立实例，装入步骤指令和获准的读取工具，初始消息列表为空。送入模型的是工作流输入、带行号定位的摘录和相关记录。后续步骤所需的数据仍从已保存的工作流状态中取得。"),
      ] },
      { paragraphs: [
        copy("The worker resolves the agent version named by the node. For an application invocation it intersects the agent’s collections and tools with the deployment grants, builds a search query from the input and combines retrieved excerpts with upstream evidence. A hash, locator and line identify duplicate passages. At most eight entries reach the adapter. Each carries a citation the model can return with its answer.",
          "工作进程先找到节点指定的智能体版本。应用调用还需将该版本声明的知识集合和工具与部署授权取交集，然后按输入检索文档。检索到的片段会与上游步骤留下的引用合并，以内容哈希、文档定位符和行号去重，最多送入八条。每条证据都带有可随答复返回的引用。"),
      ] },
      { figure: "agent-context-boundary" },
      { paragraphs: [
        copy("Each read tool is bound to one configured resource. Before making a model request, the adapter rechecks the alias and reserves usage against the member’s quota. The worker owns the later database commit. This separation keeps the model’s tool results, a proposed answer and a committed artifact distinguishable in the execution history.",
          "每个读取工具都绑定到指定资源。实际请求模型前，适配器还会复核别名权限，并为成员预留本次调用额度。随后向数据库提交产物的责任仍在工作进程。检查运行记录时，因而可以区分工具读到的数据、模型给出的候选答复，以及最后提交的产物。"),
      ] },
      { paragraphs: [
        copy("The adapter registers each allowed read as a named Pi tool with an empty argument schema. The connector prepares its actual request from the workflow context. At invocation the worker verifies that it still owns the run, rechecks access, validates the connector input and enforces its timeout. A schema-checked response becomes the tool result. The model can use it in a subsequent turn. Model routing and usage are recorded separately from the connector’s start, completion and error events.",
          "适配器为每个获准的读取操作注册一个 Pi 工具。工具的参数表为空，实际请求由连接器根据工作流上下文构造。调用时，工作进程重新检查租约和访问权限，校验输入并按连接器设置执行超时控制。返回值通过输出校验后才交给模型，供下一回合使用。模型路由和用量单独登记，工具调用另有开始、完成或出错事件。"),
      ], figure: "agent-read-call" },
      { paragraphs: [
        copy("Personal chat assembles context separately. It admits history and documents within the conversation’s access scope and reserves part of the model window for instructions, tools and the reply. Account memory and conversation history have different scopes. An authorized private chat can use the member’s confirmed memories. QQ group chat omits those memory tools, and conversation history is selected for the current session. In a document answer, matching a proposed quote to a stored excerpt yields a page or section reference that a member can open later.",
          "个人聊天有自己的上下文组装过程。系统按会话的访问范围选取历史和文档，并为指令、工具和答复预留模型窗口。账号记忆与会话历史分别管理。私聊可以在授权范围内读取该成员已确认的记忆。QQ群聊不装载这些记忆工具。聊天历史则按当前会话选取。回答文档问题时，系统将候选引文与保存的摘录匹配，匹配成功才记录页码或章节，供成员日后查阅。"),
      ] },
      { figure: "05-agent-context-assembly" },
      { paragraphs: [
        copy("The personal context builder budgets both estimated tokens and serialized bytes. Active tasks are selected for the session, confirmed memories by their relevance to the request. Among candidate conversation turns, the most recent two have priority. The builder orders the turns that fit by their original IDs before passing them to Pi. Retrieved notes travel with the current prompt, separately from those message pairs.",
          "个人工作台组装上下文时，同时限制估算的词元数和序列化后的字节数。任务取自本会话仍在进行的事项，已确认的记忆则按与当前请求的相关程度筛选。会话历史优先考虑最近两个轮次，其余轮次按相关程度补入。选中的对话按原始编号排序后交给 Pi。检索笔记另随本次请求传入。"),
      ] },
      { figure: "document-evidence" },
    ),
    section(
      "implementation", copy("Durable workflow execution",
          "工作流的持久化执行"),
      { paragraphs: [
        copy("A run advances through committed steps. For an external write the step first saves an approval request containing the prepared payload, the connector contract fingerprint and an idempotency key derived from the run and node. If the contract changes while the request is waiting, the old approval no longer covers the action. After approval, the worker records dispatch authorization before calling the service. This order explains both what is safe to resume and where an operator may have to reconcile an effect.",
          "工作流按已提交的步骤向前推进。对于会产生外部副作用的操作，节点先登记待审批请求，保存准备发送的参数、连接器契约指纹，以及由运行和节点标识组成的幂等键。等待期间若契约改变，原批准就不再适用。审批通过后，工作进程先登记派发授权，再调用外部服务。恢复执行时，这些记录决定哪些步骤可继续，哪些操作需要人工核对。"),
      ] },
      { paragraphs: [
        copy("A checkpoint binds a result to the step and its current attempt. On resume the coordinator can distinguish a pending action from a completed step. It checks the current lease before accepting results from a worker that may have outlived its claim.",
          "检查点把结果绑定到步骤和当前执行尝试。恢复时，编排层能够区分尚待审批的动作与已经完成的步骤。接收工作进程的结果前还需核对租约，因为该进程的认领权可能已经过期。"),
      ] },
      { figure: "agent-pipeline" },
      { paragraphs: [
        copy("A workflow worker acquires a lease before handling a node. For an external write, the store can record that dispatch was authorized before the remote service has acknowledged its effect. A restart in that interval leaves two plausible histories: the service may have applied the write, or the request may never have reached it. The local checkpoint alone cannot distinguish them.",
          "工作进程先取得租约，再处理节点。涉及外部写入时，本地可以先记录已经授权派发，但远端的执行回执还没有到。若此时重启，远端可能已经实施写入，也可能根本没有收到请求。只读本地检查点，无法区分这两段历史。"),
        copy("Recovery inspects the expired run and its active node. For an already dispatched operation whose effect is unsafe to replay, the engine can move the step and run to uncertain. An operator then has a concrete action and run record to reconcile. A pending approval is a different state: the decision has not yet been granted, so the workflow can wait without retaining an executing worker.",
          "恢复流程检查租约过期的运行和活动节点。若操作已经派发，且重复执行可能再次产生外部影响，引擎可以把步骤和运行标记为结果待核对。操作者据此找到具体动作和执行记录，与远端结果对照。等待审批则是另一种状态：授权尚未给出，可以保存现场并释放工作进程。"),
      ] },
      { figure: "recovery" },
      { paragraphs: [
        copy("An artifact node can prepare a commit function that writes a record containing the subject, summary, evidence and source records. The engine runs the local write alongside the step checkpoint in one SQLite transaction. The project inbox uses the same principle for its local notification. A reader can follow the artifact back to its run and the step that created it.",
          "产物节点准备一个提交函数，用于写入主题、摘要、证据与来源记录。引擎在同一笔 SQLite 事务中写入本地产物与步骤检查点。项目收件箱的本地通知也使用这一原则。读者因此能从交付物回查所属运行以及生成它的步骤。"),
      ] },
    ),
    section(
      "preview", copy("Personal automation and scheduled applications",
          "个人自动化与应用调度"),
      { paragraphs: [
        copy("A personal schedule can start a project application or execute a built-in task. Both record when work was due and where its result may be delivered. Their execution records differ because only the application path has a workflow graph and a child project run.",
          "个人日程有两种执行方式：调用项目应用，或者运行内置任务。两者都会记录本次到期时间和投递目的地。只有前者需要执行工作流图，并将日程实例关联到项目子运行。"),
      ] },
      { paragraphs: [
        copy("When an approved schedule invokes an application, the personal runner starts a project run, stores the pair of identifiers in scheduled_app_runs and marks the parent awaiting_app. The invocation, link and parent update are enclosed in the same database transaction. The scheduler releases its lease while the project worker executes the child.",
          "已批准的日程调用应用时，个人任务执行器启动项目运行，在 scheduled_app_runs 中保存父、子标识，将父任务置为 awaiting_app。这三项写入在同一个数据库事务内完成。父任务随后释放租约，项目工作进程可以独立执行子运行。"),
      ] },
      { figure: "06-agent-durable-execution" },
      { paragraphs: [
        copy("After a restart the scheduler resumes unfinished occurrences by looking up their linked project runs. An active child remains attached to the same occurrence. A completed child can supply its answer or artifact after access is checked again. Failure, rejection or cancellation closes the parent with the corresponding reason. The stored link also gives the member a route from a calendar occurrence to the project’s step history.",
          "重启后，调度器通过已保存的关联找到项目运行，恢复尚未完成的日程实例。子运行尚在执行时，父任务继续等待同一个实例。成功完成后，调度器重新核验访问权，再取得答复或产物。失败、拒绝和取消分别对应不同的结束原因。成员也可以沿这条关联，从一次日程触发找到项目侧的步骤记录。"),
      ] },
      { paragraphs: [
        copy("A reading watch stores the selected subscription IDs and their endpoints, a time zone, a delivery time and quiet hours. Saving the definition creates a revision. Approval records that revision together with its scope and destination. When a scheduled slot becomes due, the scheduler copies the specification into an occurrence with its own execution and delivery status.",
          "一项阅读订阅保存来源标识和对应地址，以及时区、投递时间和免打扰时段。保存任务会产生一个修订版本，审批把该版本与执行范围、收件地址一同记录下来。日程到期后，调度器把配置复制到本次任务实例。每次到期都有独立的执行和投递状态。"),
        copy("For each source the collector reads the snapshot from the last successful poll at that endpoint. Several sources may carry the same link, so a poll visits each URL once. Across polls, the persistent key is the pair of task and URL. The fingerprint covers the title and summary. A change confined to the linked page’s body will therefore escape this comparison.",
          "采集器按来源地址读取最近一次成功轮询留下的快照。不同来源可能收录同一链接，所以一轮采集中每个 URL 只处理一次。跨轮次保存时，条目以任务和 URL 为联合标识。指纹根据标题和摘要生成。如果只有链接指向的网页正文发生变化，这次比较便无法发现。"),
      ] },
      { figure: "watch-ledger" },
      { paragraphs: [
        copy("Suppose an item first appears at night. Its row remains pending through a second poll with the same title and summary. The morning run can therefore deliver what the night run already found. If the title changes again while the item is waiting, the row keeps its original first-seen time. If the previous revision has already been delivered, a new fingerprint starts a fresh pending period. This distinction preserves waiting order while allowing revisions to reappear.",
          "假设夜间首次发现一条消息。第二次轮询得到相同的标题与摘要，原记录仍是待投递，早间任务便能读到夜间发现的内容。若等待期间标题又有修改，记录保留最早的发现时间。若上一版已经投递，新指纹则开始新一轮等待。这两种情况的区别，使排队中的更新可以保留先后次序，也让已投递条目在修订后再次入选。"),
        copy("The source list can also change between collection and delivery. Selection checks the stored source ID and endpoint against the current list, along with any hidden URLs. Items removed from scope are cleared from the pending set. Items that are still in scope during quiet hours stay pending. The two cases can both leave the inbox empty today, but only the second should produce a later delivery.",
          "从采集到投递，用户也可能调整来源。筛选时，系统把记录里的来源标识与端点一起和当前清单比对，再检查已隐藏的网址。离开范围的条目会清除待投递标记。仍在范围内、仅因免打扰而延后的条目会继续等待。两种情况下今天的收件箱都可能为空，只有后者应当在稍后送达。"),
      ] },
    ),
    section(
      "decisions", copy("Delivery and permissions",
          "投递记录与成员权限"),
      { paragraphs: [
        copy("The local transaction covers records in that database. A chat provider’s acknowledgement crosses a process and network boundary and needs its own delivery state. A note can be ready for inspection in the inbox while a channel delivery is still unresolved. Showing the two states separately gives recovery a smaller unit of work and preserves the note already produced.",
          "本地事务的范围是这个数据库中的记录。聊天服务的回执跨越进程和网络，需要独立记录投递状态。一份笔记可以已经出现在收件箱中，而渠道投递仍待确认。将两者分别显示后，恢复只需处理尚未完成的投递，已经生成的笔记可以原样保留。"),
        copy("Before sending into chat, the runner checks the owner’s approval for this task revision and resolves the destination again. A removed binding prevents the send. If the provider may already have received a request when a connection fails, the delivery remains uncertain. Its status and provider receipt belong to the delivery attempt, while the prepared note stays available in the inbox.",
          "发送到聊天渠道前，执行器会核对所有者对本次任务修订的批准，并重新解析投递地址。账号已解绑时，发送会被阻止。若连接中断时服务方可能已经接到请求，投递就标为结果待核对。投递状态和服务方回执属于这次发送，已生成的笔记仍保存在收件箱。"),
      ] },
      { figure: "agent-reading-note" },
      { paragraphs: [
        copy("The two links in the note lead in different directions. Its citation leads out to the SQLite manual. Its run link leads back into the workspace, to the particular execution that assembled and delivered the note. For this subscription, the second link opens the personal task occurrence that collected the sources. Its history identifies the poll and the delivery.",
          "笔记里的两条链接通向不同的地方。引文指向 SQLite 手册，运行链接则回到工作台，找到整理并投递这份笔记的那一次执行。本例中的运行链接指向个人订阅任务。其历史记录标明了哪次轮询采集到来源，以及摘要后来如何投递。"),
        copy("Copying a watch preserves its sources and keywords. A change to the schedule, recipient channel or write scope requires fresh owner approval. The stored source list can still be reused when a member chooses a different delivery destination.",
          "复制一项关注任务时可以沿用原来的来源和关键词。排期、接收渠道和写入范围的变更需要本人重新授权。因此成员可以复用一份整理好的信源，同时为新的投递对象单独设置权限。"),
        copy("In a project run, replay lets a reviewer move a cursor through the saved events and examine the state at a particular step. This does not execute the step again. For a project artifact whose latest review requests revision, a reviewer can resubmit an API or recheck run with changed input. The engine uses the original workflow version and records links in both histories. Subsequent approvals and deliveries belong to the new execution.",
          "审阅项目运行时，可以移动回放游标，查看截至选中事件已记录的步骤，其中包括该事件本身。移动游标不会重新执行工作流。对于由 API 或复核入口发起的运行，如果产物的最新审阅意见要求修改，审阅者可以用修订后的输入重新提交。引擎沿用原工作流版本，在两次运行的历史中写入相互关联的事件。后续审批与投递取决于新运行的实际执行。"),
      ] },
    ),
    section(
      "deployment", copy("Web and worker processes",
          "网页服务与工作进程"),
      { paragraphs: [
        copy("The default Compose setup runs the server and its execution loop together. The enterprise overlay starts a separate worker container on the same host. They share the local state directory and SQLite database. A heartbeat shows which processes are alive. A claimed step also records which worker owns it. A heartbeat alone cannot establish whether an external action completed.",
          "默认 Compose 配置将网页服务和执行循环放在一起。企业版叠加配置在同一主机另起一个工作容器，两者共用本地数据目录和 SQLite 状态库。心跳用来观察进程是否在线。被领取的步骤另行记录负责的进程。判断某个外部动作是否完成，还需要读取该步骤的回执。"),
      ] },
      { figure: "worker-deployment" },
      { paragraphs: [
        copy("A separate worker can restart while the web service continues to accept requests. The host and state volume are still shared failure boundaries. On recovery the run and its last committed step provide the information needed to resume. The worker heartbeat only indicates process liveness.",
          "工作进程独立部署后，重启期间网页服务仍可受理请求。两者仍共享主机和状态卷。恢复时，运行记录和最后一次已提交步骤决定从何处继续。工作进程心跳提供的则是进程存活信息。"),
      ] },
    ),
  ],
};
