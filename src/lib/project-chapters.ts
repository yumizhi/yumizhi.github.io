export type Bilingual = { en: string; zh: string };

export type ArticleFigure =
  | 'epub-worker-handoff'
  | 'epub-path-roundtrip'
  | 'originmark-teapot-report'
  | 'agent-run-link'
  | 'agent-runtime-trace'
  | 'agent-reading-note';

export type CaseCheck = { title: Bilingual; body: Bilingual };
export type ProjectStep = { id: string; label: Bilingual; body: Bilingual; output: Bilingual };
export type CaseFigure =
  | ArticleFigure
  | 'coefficient' | 'book-structure'
  | 'native' | 'invocation' | 'ownership' | 'recovery'
  | 'architecture'
  | 'originmark-pipeline'
  | 'epub-pipeline'
  | 'agent-pipeline'
  | 'originmark-matrix'
  | 'epub-calculator'
  | 'agent-firewall'
  | 'merge-record'
  | 'workspace-preview'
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
  'workspace': copy("Projects, files and runs", "项目、文件与运行"),
  'issuance': copy("Signing, publication and batch delivery", "凭据签发、发布与批量交付"),
  'book-workspace': copy("Selecting, ordering and inspecting books", "选书、排序与检查"),
  'book-structure': copy("Reading order, navigation and metadata", "阅读顺序、目录与书籍元数据"),
  'studio': copy("Authoring, knowledge and deployment", "编排应用、整理资料与部署"),
  'delivery': copy("Channels, operations and release checks", "渠道投递、运行维护与发布检查"),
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
      'OriginMark is a workspace for making, protecting and verifying images. A project keeps the source files, processing history, published copies and evidence a recipient can check.',
      'OriginMark 提供制作、保护和核验图像的工作台。每个项目保存来源文件、操作记录、发布版本，以及收件人可以复核的证据。',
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
      'Personal Agent is a self-hosted workspace for building assistants and using them from the web or chat. It brings together project documents, published applications, background tasks and a personal inbox.',
      'Personal Agent 是一套自托管工作台，用来编排助手，并从网页或聊天应用调用。项目资料、已发布的应用、后台任务和个人收件箱在这里各有归属。',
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
        copy("The control plane records jobs and policies. A Rust extension handles classical watermark kernels, while separate model workers handle neural inference. Their outputs meet at the release boundary: the system reads the final file back and records watermark presence, payload recovery, credential integrity and signer trust as distinct observations.", "控制面记录任务与策略，Rust 扩展执行经典水印算子，独立模型进程负责神经网络推理。这些结果在文件交付时汇合：系统回读最终文件，分别记录水印是否存在、载荷能否恢复、凭据是否完整以及签名者是否受信。"),
      ] },
      { figure: 'workspace-preview' },
      {
        title: copy('Generate, protect and verify', '生成、保护与核验'),
        steps: [
          step(
            'generate',
            copy('Generate from a prompt', '从提示词生成图像'),
            copy('Synthesize matched clean and TIDE-watermarked images under identical prompts and seeds to inspect visual fidelity alongside spectral distance.', '使用相同提示词与随机种子并行生成无水印参照图与 TIDE 带水印样本，直观比对构图保真度与频谱可分性。'),
            copy('Matched clean & marked pair', '同源无水印对照与带水印成图'),
          ),
          step(
            'protect',
            copy('Protect an existing file', '保护已有文件'),
            copy('Normalize pixels with Pillow, embed the watermark, inject C2PA manifest, and re-decode the exact downloadable file bytes before release.', '用 Pillow 规范化像素，按策略嵌入水印，注入 C2PA 清单后对最终交付字节重新解码验签与回读。'),
            copy('Signed artifact + release receipt', '签发文件与核验回执'),
          ),
          step(
            'verify',
            copy('Read the evidence', '分别读取各项核验证据'),
            copy('Evaluate zero-bit spectral match, multi-bit payload token, C2PA signature integrity, and certificate trust as four separate verdicts.', '独立评估零比特频谱匹配、多比特载荷检索、签名完整性与签发者信任链，四项结论互不掩盖。'),
            copy('Typed audit report', '结构化可复现核验报告'),
          ),
        ],
      },
    ),
    section(
      'workspace',
      copy("Projects, files and runs", "项目、文件与运行"),
      {
        title: copy("Picking a file in Studio", "工作台里选中的究竟是哪一份文件"),
        paragraphs: [
          copy("A project is the boundary for the image library. The library groups related versions into a file family. Selecting a family opens its available versions; selecting a version supplies a particular file to Studio. This distinction matters when a source, a protected copy and a later export all have the same visible subject.", "项目是图库的范围。同一张图的相关版本组成一个文件家族。先选家族可以看到各个版本，再选版本才确定交给工作台的具体文件。原图、带水印副本和导出图看起来可能一模一样；处理哪一份，取决于所选文件。"),
          copy("Studio keeps the input and the images produced by the current run together. Equal-size images can be overlaid or compared pixel by pixel; images of different dimensions can be inspected side by side at their own proportions. Following a run link retrieves its inputs and outputs again after a refresh.", "工作台把本次输入与这次运行产出的图像放在一起。两图尺寸一致时可以叠加查看，也可以查看逐像素差异；尺寸不同时则按各自比例并排展示。刷新页面后，运行链接仍能取回同一组输入和输出。"),
        ],
      },
      {
        title: copy("Keeping the bytes and their history together", "图像文件与操作记录怎样关联"),
        paragraphs: [
          copy("The object store holds the file contents. A database record carries the project, object key and digest. The key tells the worker where to read; the digest is the expected fingerprint of the bytes it should find there. The thumbnail is a viewing aid. The full object is the input to protection and verification.", "对象存储保存文件内容，数据库记录文件所属项目、存储键和摘要。存储键回答“到哪里读取”，摘要相当于这份文件的指纹，用来核对实际读到的内容。图库缩略图用于浏览，保护和核验读取的是完整对象。"),
          copy("A run records an operation on those files. A release records the published output and its evidence. An inspection can begin independently with a file supplied by a recipient. Keeping these records separate lets someone inspect a file before they know whether it belongs to a release.", "运行记录描述对文件执行过的操作；发行记录保存已经发布的文件及其证据。收件人拿到一份外部图片时，也可以单独发起核验。即使还不知道图片能否关联某次发行，核验仍然有明确的输入。"),
        ],
      },
    ),
    section(
      'architecture',
      copy("Request handling and compute ownership", "从请求接入到计算执行"),
      { paragraphs: [
        copy("A verification request crosses three process boundaries. FastAPI accepts the request and records a run. The dispatcher publishes its job ID to a resource queue. The worker claims the job, verifies the input hash against object storage and invokes the engine selected for that job. This is why the queue can carry an identifier while large image files stay in storage.", "一份核验请求经过三个进程边界。FastAPI 接收请求并登记运行，派发器把任务编号送到资源队列，工作进程认领任务后按哈希校验对象存储中的输入，再调用该任务指定的引擎。因此队列只传编号，大图像始终由存储层交付。"),
        copy("The native path begins with decoded RGB pixels. Pillow handles decoding and orientation. The configured Rust backend receives the RGB buffer through PyO3 for classical watermark embedding or decoding. A TIDE job instead invokes an isolated model process. Both paths report to the same execution ledger, so a result can be traced back to the job and input that produced it.", "原生计算从已经解码的 RGB 像素开始。Pillow 负责解码与方向校正。选择 Rust 后端时，Python 经 PyO3 将 RGB 缓冲区交给经典水印算子嵌入或解码。TIDE 任务则调用独立模型进程。两条路径汇入同一执行账本，可以从结果追溯到产生它的任务与输入。"),
      ] },
      { figure: 'architecture' },
      {
        title: copy("Routing by execution identity", "用执行身份决定任务路由"),
        paragraphs: [
          copy("A release policy can name an engine long before a worker is ready to load it. At acceptance, the service freezes an execution specification with the job. It includes the engine and profile IDs, model lock digest, implementation identity, runtime protocol and preprocessing profile. These fields matter together. Two workers advertising the same algorithm can still produce incompatible evidence if they use different model weights or interpret the input pixels differently.", "发布策略选定引擎时，工作进程可能还没有加载模型。服务在受理任务时就把执行规格随任务保存下来，其中包括引擎与配置标识、模型锁文件摘要、实现身份、运行时协议和预处理配置。这些字段要合在一起看。两个进程即使用同名算法，只要权重版本不同，或对输入像素有不同解释，它们生成的核验证据就不能直接互换。"),
          copy("For jobs with a frozen specification, the queue name combines the resource class with a digest of the numerical identity and any required build. The outbox stores that destination alongside the job ID. Compatibility also checks that the worker implements the required operations. A worker capable of decoding a payload may still be unsuitable for a job that embeds one. Older jobs without a frozen specification use the resource queue directly.", "对已经固定规格的任务，队列名由资源类别、数值执行身份及指定构建的摘要共同决定。待发表同时保存目标队列和任务编号。兼容性检查还要核对进程支持的操作，因此只能解码载荷的进程不能承接嵌入任务。较早的任务可能没有固定规格，仍可直接使用按资源类别划分的队列。"),
        ],
      },
      {
        title: copy("Inside the compute plane", "计算平面内部的一次调用"),
        paragraphs: [
          copy("A claimed verification job identifies a project and a stored input. The worker loads the target and asset records, checks their project ownership, then reads the object using its key and expected hash. This keeps large media off the broker and gives a retry a precise input to retrieve. A digest mismatch stops the attempt before the engine can attach a result to the wrong bytes.", "认领一份核验任务后，工作进程先加载核验对象与媒体记录，核对它们所属的项目，再凭对象键和预期哈希读取文件。这样，消息队列不必搬运大图像，重试也有了确定的输入。若实际字节与记录中的摘要不符，执行就在调用引擎之前停止，避免把一份有效的核验结果记到错误文件上。"),
          copy("For a classical watermark the adapter passes normalized RGB bytes, dimensions and the selected profile across the PyO3 boundary. The Rust core chooses the Haar, DCT or combined kernel corresponding to that profile. For resident model inference a parent process instead owns a pipe to a child that has loaded an engine. Keeping the model resident amortizes initialization across jobs. Keeping the pipe inside the adapter gives the parent a concrete resource it can discard after an interrupted call.", "经典水印适配器经 PyO3 传递规范化 RGB 字节、图像尺寸和选定配置。Rust 核心据此选择 Haar、DCT 或组合算子。常驻模型推理走另一条边界：父进程持有管道，子进程负责加载引擎。连续任务可复用已加载模型；而管道归适配器所有，一次调用中断时，父进程也有明确的资源可以关闭。"),
          copy("During a resident call the parent polls for a reply and services the heartbeat while waiting. The request carries an invocation ID derived for the claim. A reply carrying another ID is rejected. A failed exchange closes the process and pipe so an unread reply cannot be mistaken for the next job’s result. The isolated TIDE adapter also has its own interpreter and exchange lifecycle. This separation lets each runtime control how it starts, times out and recovers.", "常驻推理期间，父进程轮询回复，并在等待时续租。请求携带与本次认领关联的调用标识；收到其他标识的回复会被拒绝。通信失败后关闭子进程和管道，可以防止积压的旧回复被下一任务读走。隔离的 TIDE 适配器则管理自己的解释器和交换目录。各运行时分别定义启动、超时与恢复方式。"),
        ],
        figure: 'invocation',
      },
      {
        title: copy("Validating the result at the boundary", "结果返回时重新核对执行环境"),
        paragraphs: [
          copy("The invocation wrapper records the manifest before execution, validates the result for the requested engine operation and records the observed identity after execution. Where a serving replica is used, the response supplies the manifest of the replica that actually served the request. A replica can restart between admission and inference. Recording the observed identity preserves that distinction for a later audit.", "调用封装在执行前记录清单，返回后按引擎和操作检验结果结构，再记录实际观测到的执行身份。使用独立推理副本时，响应须带回真正处理请求的副本清单。副本可能在任务受理和推理之间重启，因此保留执行后的观测值，才能在复核时判断究竟由哪个环境产出了结果。"),
          copy("A well-formed response can still arrive too late. Ownership is checked against the ledger when work is published. This separates two questions that often get conflated during recovery: whether a process finished the computation and whether its claim still authorizes a state change. The lease-recovery example below follows the latter decision.", "格式正确的响应也可能到达得太晚。结果发布时，系统还要回到账本核对认领权。恢复过程中有两件事需要分别处理：一个进程完成了计算，以及它此刻仍有权修改任务状态。下文的租约接管示例追踪的就是后一项判断。"),
        ],
      },
    ),
    section(
      'implementation',
      copy("From input bytes to a release", "从输入字节到发布记录"),
      {
        title: copy("Reading and normalizing input images", "读取与规范化图像"),
        paragraphs: [
          copy(
            "The compressed file size does not bound the memory needed to decode it. The Pillow decoder checks the format and pixel count before loading the image. This check belongs before conversion, watermarking and scoring, since all three need a decoded image.",
            "压缩文件的大小不能限定解码所需内存。Pillow 解码层先检查格式与像素总数，再载入图像。色彩转换、水印和评分都要用到解码图像，因此检查必须在它们之前。",
          ),
          copy(
            "After applying EXIF orientation, the codec returns RGB pixels. Transparent regions are composited onto white. Classical embedding, decoding and image comparison can then work against a common pixel representation.",
            "校正 EXIF 方向后，解码层输出 RGB 像素，透明区域合成到白色背景。经典水印的嵌入、解码和图像比较由此获得一致的像素表示。",
          ),
        ],
        figure: 'native',
      },
      {
        title: copy("Reading the token from transform blocks", "从变换块里读回标识"),
        paragraphs: [
          copy("The classical engine carries a 96-bit release token. A 32-bit checksum forms the rest of its 128-bit frame. Each block contributes a luminance coefficient to one bit position. Embedding shifts that coefficient to the nearest allowed even or odd quantization level for the desired bit. The direction of the pixel change depends on the basis for the selected profile. For the combined profile, the DCT operates on the low-frequency Haar subband.", "经典引擎携带 96 位发布标识，再附上 32 位校验和，组成 128 位帧。每个图像块取一个亮度变换系数，对应帧中的一个比特。写入时，算子根据目标比特选择偶数或奇数量化级，把系数推到最近的合适位置。像素沿哪个方向调整，由配置选择的基函数决定。组合配置在 Haar 低频子带上计算 DCT 系数。"),
          copy("A larger image can contribute several blocks to the same bit. The decoder combines their votes, with smaller contributions near a decision boundary, then checks the reconstructed frame. The checksum detects inconsistent reads. The recovered token links to a release record, while the separate credential check supplies evidence about the signer.", "图像足够大时，多个块可为同一比特提供观测。解码器汇总这些投票，越接近判决边界的观测贡献越小，再对拼回的帧检查校验和。校验和能发现读数不一致；读出的标识用于关联发布记录，签名身份则由后续的凭据核验提供证据。"),
        ],
        figure: 'coefficient',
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
        figure: 'originmark-pipeline',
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
      'issuance',
      copy("Signing, publication and batch delivery", "凭据签发、发布与批量交付"),
      {
        title: copy("What the signature covers", "签名绑定的内容"),
        paragraphs: [
          copy("After encoding the marked pixels, the signing service builds a C2PA manifest. It includes the creation action and an OriginMark release assertion. When a source is supplied as an ingredient, the manifest also records that parent relationship. The signer writes the credential into the output image.", "水印像素编码成文件后，签发服务构造 C2PA 清单。清单包含创建动作和 OriginMark 的发行声明；若提供了原始素材，还会记录它与当前文件的来源关系。签名器将这份凭据写入输出图像。"),
          copy("The verifier opens the resulting bytes and reads the active manifest. An absent manifest, a broken signature and a valid signature from an untrusted signer have different meanings. Publication records the object key, digest, evidence and publication time together. An audit event connects the published release to the worker that committed it.", "核验器重新打开签名后的字节并读取有效清单。找不到清单、签名已损坏、签名有效但签发者未受信任，是三种不同情况。发布时，对象键、文件摘要、证据和发布时间一并登记，审计事件还记录负责提交的工作进程。"),
        ],
      },
      {
        title: copy("Delivering a selection of files", "交付一批文件"),
        paragraphs: [
          copy("For a batch, a selection fixes which inputs the operator chose. The plan describes work on that selection; per-file results retain their own identities. A batch manifest can be inspected without downloading the pictures. This allows a reviewer to reconcile a particular source with the corresponding output.", "批量处理先固定操作者选择的输入，再为这次选择生成计划。每个文件的处理结果保留独立标识。审阅者可以先读批次清单，再沿其中一条记录找到来源文件和对应输出。"),
          copy("For a downloadable archive the service reads the stored outputs, verifies their digests and writes a ZIP containing the files and a manifest. The manifest preserves the association between archive path, source, release and output digest. That association survives when the archive is unpacked away from Studio.", "打包下载时，服务读取已保存的输出，复核摘要，再把文件和清单写入 ZIP。清单保留压缩包内路径、来源文件、发行编号与输出摘要的对应关系。收件人离开工作台解包后，仍能按这份清单核对交付物。"),
        ],
      },
    ),
    section(
      'decisions',
      copy("Reading a verification report", "解读核验报告"),
      {
        paragraphs: [
          copy(
            'The spectral detector measures how closely the recovered signal matches a template. Its threshold belongs to a particular calibration profile. A payload check attempts to recover an identifier. A credential check verifies the signed claims, and the trust policy evaluates the signer. Each result answers a different question about the same file.',
            '频谱检测测量所读信号与模板的接近程度，再按相应校准配置的阈值判断是否检出。载荷检测尝试读出标识。凭据核验检查签署的声明，信任策略另外判断是否认可签发者。同一份文件可以得到不同的结果：例如，水印可以读出，文件中却没有签名清单。',
          ),
        ],
      },
      {
        decisions: [
          decision(
            'verification',
            copy('Read back the published file', '重新读取最终交付文件'),
            copy(
              'Every release artifact passes pre-signing quality checks and post-signing C2PA + watermark readback on the exact bytes uploaded to object storage.',
              '签名前检查候选图像的质量，签名后重新读取交付文件，检查凭据并回读水印。',
            ),
          ),
          decision(
            'boundary',
            copy('Separate provenance evidence from ownership claims', '区分客观溯源证据与版权归属推断'),
            copy(
            'A spectral match is statistical evidence whose meaning depends on the reference template and threshold. The signed manifest identifies the claims bound to the file. Authorship requires additional evidence about the people and circumstances involved.',
            '频谱匹配的含义取决于参考模板和判定阈值，签名清单则说明哪些声明与文件绑定。作者身份还需要结合创作过程及其他来源材料判断。',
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
        copy("Open the two-volume collection below and read past the end of Light. The next page belongs to Shade. Inside the archive, both chapters originally had the name 01.xhtml. Keeping both pages reachable requires two things: a separate path for each chapter and a reading order that passes from one volume to the next.", "打开下面的两卷合订本，翻过《光》的最后一页，下一页就属于《影》。在原来的两本书里，这两章恰好都叫 01.xhtml。要让两页都能读到，每份正文都需要独立的路径，还需要一份从上一卷延伸到下一卷的阅读顺序。"),
      ] },
      { figure: 'merge-record' },
      {
        title: copy('Merging and restoring a collection', '从来源分卷到合订本，再拆回原卷'),
        steps: [
          step(
            'collect',
            copy('Index each volume', '读取分卷索引'),
            copy('Parse only ZIP central directories, container.xml, OPF manifests, and navigation trees inside a Worker—leaving heavy media compressed.', '入队仅在 Worker 中读取中央目录、OPF 清单与导航树，不提前解压大体积插图与字体。'),
            copy('Kilobyte package ASTs', '数 KB 级各卷包结构摘要'),
          ),
          step(
            'merge',
            copy('Write the collection', '写出合订本'),
            copy('Isolate XHTML/CSS paths per volume, deduplicate identical fonts/images, rewrite relative links, and emit META-INF/epub-merge-tool.json.', '按卷隔离章节样式路径、按哈希池化共享资源、单遍重写相对 URI 并写入内嵌合并清单。'),
            copy('EPUB 3 + merge-record.json', 'EPUB 3 合订本与合并记录'),
          ),
          step(
            'restore',
            copy('Restore each volume', '按记录还原分卷'),
            copy('Rehydrate pooled assets back to each volume’s literal archive paths and rebuild standalone OPF and TOC documents.', '将共享资源还原回各卷原始字面路径，精确重建各卷独立 OPF 清单与导航目录。'),
            copy('EPUBCheck-clean volumes', 'EPUBCheck-clean volumes'),
          ),
        ],
      },
    ),
    section(
      'book-workspace',
      copy("Selecting, ordering and inspecting books", "选书、排序与检查"),
      {
        title: copy("One queue for preview and output", "预览和合并沿用同一卷序"),
        paragraphs: [
          copy("Readers can drag books into order or use the ordering controls. Automatic sorting first examines the filename, with title and the first table-of-contents label as fallbacks. An ambiguous order key is reported to the user. The chosen list is shared by the preview and the merge writer, so moving a volume changes both.", "读者可以拖动分卷，也可以使用排序控件。自动排序先看文件名，再尝试书名和目录首项标题。若两卷得到相同排序键，工具会报告歧义。预览和合并写出使用同一份列表，因此调整卷序会同时改变两处的结果。"),
        ],
      },
      { figure: 'workspace-preview' },
      {
        title: copy("Three workspaces and one worker", "三个工作区如何共享一个后台线程"),
        paragraphs: [
          copy("Merge, Split and Inspect keep separate selections and results. A reader can inspect a finished collection while keeping the original merge queue. Passing the result to another tool creates a file backed by the existing Blob, the browser’s immutable byte container. That avoids a second ZIP write just to inspect the output.", "合并、拆分和检查各自保存选书状态与输出。读者可以保留合并队列，同时打开成品检查。切换工具时，新文件直接引用已有的 Blob，也就是浏览器保存不可修改字节的一种容器，因此检查成品不必再写一次 ZIP。"),
          copy("There is one active processing task. Its messages carry the request identity and the workspace it belongs to. Switching views can leave a task running; cancellation terminates its worker. A fresh page opens with an empty book session, while the application can remember the reader’s language and theme preferences.", "同一时间只有一项后台处理任务，消息携带请求标识，界面据此把结果交回发起任务的工作区。切换视图时处理可继续；取消则终止对应线程。重新载入页面会清空书籍会话，语言与外观偏好可以保留。"),
        ],
      },
    ),
    section(
      'architecture',
      copy("Entry points, engines and the archive contract", "操作入口、归档引擎与文件协议"),
      { figure: 'architecture' },
      { paragraphs: [
        copy("The browser sends a File to a Web Worker. Node opens an input file and supplies an output sink. Their adapters handle progress and I/O differently, but import their merge and split operations from the same TypeScript modules. The Python command line calls the Python package’s own implementation.", "浏览器把 File 交给 Web Worker；Node 打开本地输入，并为写出操作提供输出流。两个入口各自处理进度与 I/O，合并和拆分则导入同一组 TypeScript 模块。Python 命令行调用 Python 包自己的实现。"),
        copy("The boundary between engines is an EPUB file. Its merge record associates each source resource with a path inside the combined book. A later split reads those associations to reconstruct volume ownership, even when the two operations run in different processes or languages.", "两个引擎在 EPUB 文件这一层互通。书内合并记录保存每项来源资源与合订包路径的对应关系。后续拆分读取这份映射来恢复资源归属，因此合并与拆分可以在不同进程、不同语言中完成。"),
      ] },
      {
        title: copy("A common engine with different I/O adapters", "同一套引擎的两种输入输出边界"),
        paragraphs: [
          copy("In a browser the worker receives a File, opens the ZIP index and can read the byte range for a member as needed. Its messages report progress to the interface, and completion hands back a Blob. On Node the caller opens the input as a Blob and supplies a sink for output. The engine can produce the same book while the adapter decides whether the resulting bytes become a browser download or a file on disk.", "浏览器里的 Worker 接收 File，读取 ZIP 索引，需要某个成员时再取相应的字节区间。界面通过消息接收进度，完成时拿到 Blob。Node 入口则把输入文件以 Blob 打开，并为输出提供写入端。引擎处理相同的书籍结构，适配器负责决定这些字节最终成为浏览器下载，还是直接写入磁盘。"),
          copy("Inspection, merge and split consume different parts of the archive. Reading package metadata and navigation can establish volume order before the user commits to a merge. Merging also needs the resource payloads and their references. A split starts at the embedded record because it must recover the source books that owned those payloads. Treating each operation as a separate reader avoids paying the cost of building an entire collection just to inspect it.", "检查、合并和拆分对归档的读取范围不同。只读包文档与导航，就能在正式合并前整理卷序；合并还需访问资源字节及其引用；拆分则从书内记录出发，因为必须找回每项资源的来源卷。三种操作拥有各自的读取路径，检查一本书无需先做一遍完整合并。"),
        ],
      },
      {
        title: copy("Planning names before writing references", "先规划资源身份，再改写引用"),
        paragraphs: [
          copy("Consider two volumes that use byte-identical fonts under different names. A key combining the media type and content digest lets the merger assign a single destination to the payload. The per-volume map still contains two source entries. Pooling changes the number of stored payloads, while the map preserves the two ownership relationships that splitting will need later.", "设两卷书分别用不同文件名保存相同字体。合并器将媒体类型与内容摘要作为键，为这份字节数据分配唯一的目标位置。逐卷映射中仍有两条来源记录。合并资源减少了实际存储份数，映射则保留下次拆分时需要的两份归属关系。"),
          copy("A stylesheet has a different constraint. Its relative links take their meaning from its location. The engine resolves a URL against the original stylesheet, looks up the destination of the referenced member and computes a new URL relative to the moved stylesheet. A reference to a fragment inside a document also has a fragment component to preserve. Naming every target before rewriting the documents makes forward references possible.", "样式表有另一层约束：相对链接的含义依赖样式表所在的位置。引擎先相对来源样式表解析 URL，再查目标成员的新路径，最后相对迁移后的样式表写出新 URL。若引用指向文档中的片段，还要保留片段部分。先为资源确定目标位置，尚未写出的正文也就可以被其他文件正确引用。"),
        ],
        figure: 'ownership',
      },
      {
        title: copy("Reversing an edit at a specific occurrence", "按引用出现的位置逆向还原"),
        paragraphs: [
          copy("Suppose two different references in a stylesheet now point at one pooled font. A global search for the merged URL cannot tell which original spelling belongs at which occurrence. The merge record can retain a position and its original reference. During split the reference parser visits the document again in order, restoring only the recorded positions.", "假设同一样式表里原本不同的两条引用，合并后都指向共享字体。全局搜索这个新 URL，已经分不出每一处原来用了哪种写法。因此合并记录可以按出现位置保存原引用。拆分时，引用解析器按顺序再走一次文档，只在记录指明的位置还原。"),
          copy("The reader checks that the recorded edits were consumed. If a merged resource is missing or a recorded position cannot be reached, restoration fails instead of silently yielding a book with missing links. The reader also understands earlier records that stored rewrite maps. Format compatibility lives here, at the point where persistent data becomes a standalone volume again.", "读取器会核对整组编辑是否被完整消费。若合订包中缺失资源，或遍历结束仍未遇到应恢复的位置，拆分会报错，避免悄悄输出一本引用残缺的书。较早版本按改写映射保存记录，读取器也保留了对应分支。兼容性正落在这个边界上：磁盘中旧格式的数据仍需还原成可以独立阅读的分卷。"),
        ],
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
        title: copy("Resource identity and volume ownership", "资源身份与分卷归属"),
        paragraphs: [
          copy("Two byte-identical resources can share storage in the collection while belonging to different volumes. The merge record preserves both source paths. A chapter title cannot reconstruct that relationship, or indicate which volume owned a font never listed in the table of contents.", "两个字节完全相同的资源可以在合订本内共用一份存储，却分别属于不同分卷。合并记录保存两个来源路径。只看章节标题，无法还原这种归属，也无法判断一款从未列入可视目录的字体属于哪卷。"),
        ],
      },
    ),
    section(
      'book-structure',
      copy("Reading order, navigation and metadata", "阅读顺序、目录与书籍元数据"),
      {
        title: copy("Two structures a reader experiences differently", "翻页顺序与目录树"),
        paragraphs: [
          copy("The spine is the ordered list of content documents a reader follows when turning pages. The table of contents is a separate navigation tree: two entries can lead to different positions in one chapter, and a grouping heading may have no destination. Preserving only filenames would lose both the intended order and these distinctions.", "书脊是阅读器连续翻页时依次打开的正文文档列表。目录是另一棵导航树：两项目录可以指向同一章里的不同位置，一个分组标题也可以没有链接。只保存文件名，会同时丢掉连续阅读的顺序和目录项之间的关系。"),
          copy("The engine resolves EPUB 2 NCX and EPUB 3 navigation links relative to their own documents. Volume mode wraps each tree in a book heading. Flat mode promotes linked entries and omits group-only labels. In either mode the package writer can preserve the spine’s order and attributes independently of how the TOC is presented.", "引擎分别相对 EPUB 2 的 NCX 文件和 EPUB 3 的导航文档解析链接。分卷目录模式在每棵树外增加书名；扁平模式展开有链接的条目，略过纯分组标签。无论目录怎样呈现，包文档都可独立保存书脊顺序及条目属性。"),
        ],
        figure: 'book-structure',
      },
      {
        title: copy("What belongs to the collection and what belongs to a volume", "合集信息与分卷信息"),
        paragraphs: [
          copy("The merged publication uses EPUB 3, the first volume’s language and reading direction, and the first declared cover. Contributors and reading-order entries are assembled across volumes. To split later, the record also keeps per-volume information such as title, identifier, original package location and spine properties. This preserves the book’s reading structure even when a reconstructed ZIP has a different binary layout.", "合集使用 EPUB 3，沿用首卷的语言与翻页方向，选择第一份声明的封面，并汇集各卷的作者与书脊条目。为支持日后拆分，记录还分别保存各卷的书名、标识、原包文档位置和书脊属性。拆出的 ZIP 二进制布局可以改变，读者看到的书籍结构仍有据可循。"),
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
            copy('Inspect any EPUB, split only recorded omnibuses', '检查书籍结构与按记录拆分'),
            copy(
              'Inspect parses any valid EPUB 2/3, whereas Split requires an embedded merge record rather than guessing volume cuts heuristics from chapter titles.',
              '结构检查器兼容任意标准 EPUB 2/3；而拆分功能拒绝靠章节标题启发式猜测卷界，严格依据内嵌合并记录以保证 100% 结构准确。',
            ),
          ),
          decision(
            'verification',
            copy('Fail fast before streaming broken downloads', '导出前检查结构与引用'),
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
      { figure: 'agent-reading-note' },
      { paragraphs: [
        copy("The two links in the note lead in different directions. Its citation leads out to the SQLite manual. Its run link leads back into the workspace, to the particular execution that assembled and delivered the note. Following that second link connects a member’s inbox to the author’s published workflow.", "笔记里的两条链接通向不同的地方。引文指向 SQLite 手册，运行链接则回到工作台，找到整理并投递这份笔记的那一次执行。沿着第二条链接往回看，就能从成员的收件箱走到作者发布的工作流。"),
      ] },
      {
        title: copy('A recurring reading task', '一项定期阅读任务的执行过程'),
        steps: [
          step(
            'bind',
            copy('Schedule a published version', '为已发布的版本设置排期'),
            copy('Bind a recurring watch to an immutable published app snapshot, explicit member identity, and quiet-hour delivery policy.', '将周期性关注任务绑定至不可变的已发布应用快照、明确成员身份与免打扰投递策略。'),
            copy('Pinned watch configuration', '版本锁定的排期配置'),
          ),
          step(
            'checkpoint',
            copy('Save progress at each step', '保存每一步的执行进度'),
            copy('Persist each step checkpoint in SQLite with lease fencing; suspend external writes cleanly to disk until approved.', '带租约保护将每步节点产物写入 SQLite 检查点，遇到外部写入立即落盘挂起并释放工作线程。'),
            copy('Crash-resumable run state', '崩溃可续跑的执行轨迹'),
          ),
          step(
            'deliver',
            copy('Deliver the note', '把笔记送到成员手中'),
            copy('Re-verify channel access at delivery time and dispatch reading notes with traceable upstream source links and run receipts.', '投递前二次核验成员与渠道权限，发送附带原文出处链接与运行回溯入口的阅读笔记。'),
            copy('Source-cited inbox & chat note', '带出处收件箱与聊天回执'),
          ),
        ],
      },
    ),
    section(
      'studio',
      copy("Authoring, knowledge and deployment", "编排应用、整理资料与部署"),
      {
        title: copy("From a Studio draft to a published application", "从工作台草稿到可调用的应用"),
        paragraphs: [
          copy("A project owns the definition that its authors edit in Studio. Publishing creates a version whose instructions, workflow and resource references can be inspected later. A deployment points an application at a version and sets the policy for that entry point. An author may continue editing a draft while members use the deployed application.", "项目保存作者在工作台编辑的定义。发布后产生一个版本，指令、工作流和资源引用都可在以后回看。部署把应用入口指向这个版本，并约定入口可使用哪些资源。作者继续编辑草稿时，成员仍能使用已经部署的应用。"),
          copy("Deployments can narrow the allowed knowledge collections and tools. Explicit dependencies of a workflow stay visible as required steps. Rolling back appends a deployment that restores an earlier version and policy, retaining the history of what members could call at each point.", "部署可以缩小准许检索的资料集合和可调用工具范围。流程中显式依赖的资源会标为步骤所需。回滚会追加一条部署，恢复较早的版本与策略，因此任一时刻成员用过哪个版本仍可追溯。"),
        ],
      },
      { figure: 'workspace-preview' },
      {
        title: copy("Giving a citation an address", "给引文留下可以回访的位置"),
        paragraphs: [
          copy("Imported Markdown and text documents receive a stable source identity. A change to a document creates a revision; unchanged content can be imported again without creating another revision. The line index preserves original line numbers. An earlier run can therefore open the passage it cited even after the current document has changed.", "导入的 Markdown 或纯文本文档获得稳定的来源标识。内容发生变化就形成新修订，相同内容再次导入可复用原修订。行索引保存原始行号，所以当前文档更新后，较早运行中的引文仍能定位到当时的段落。"),
          copy("Retrieval runs within the collections available to the deployment. The model receives selected passages with source references. The application can save those references with the answer, allowing a member to inspect the text used to produce it. A personal memory and a project document have different owners and access rules.", "检索范围由部署可用的资料集合限定。模型收到选出的段落及其来源引用，应用再把引用随答案保存。成员可以由此找到回答所用的原文。个人记忆与项目文档有不同的归属和读取规则。"),
        ],
      },
    ),
    section(
      'architecture',
      copy("Application releases and workflow execution", "应用发布与工作流执行"),
      { figure: 'architecture' },
      { paragraphs: [
        copy("Studio publishes a workflow version. A web request or chat message invokes a deployment of that version under a member identity. The application layer records the invocation and its run, giving the caller a stable reference even if a newer draft is published later.", "Studio 发布工作流版本。网页请求或聊天消息以成员身份调用已部署的版本，应用层记录这次调用及其运行。此后即使作者发布新草稿，调用方仍能沿原记录找到当时执行的版本。"),
        copy("A worker claims the run and reads its workflow graph. The node type determines whether the runtime requests a model response, calls a connector, writes an artifact or delivers to the project inbox. A connector with an external effect can wait for approval. The engine checks its lease before recording the outcome of a step.", "工作进程认领运行并读取流程图。节点类型决定这一步是向模型请求响应、调用连接器、写入产物，还是投递到项目收件箱。会产生外部影响的连接器可以停在等待审批状态。引擎在记录步骤结果前核对当前租约。"),
      ] },
      {
        title: copy("Binding an invocation to its reader and release", "把一次调用绑定到成员与发布版本"),
        paragraphs: [
          copy("A channel message arrives with a sender, channel and message identity. The application adapter resolves the application and passes a request key with the member and conversation context. The invocation record links the resulting run to its deployment and input. A retry can therefore be recognized independently of whether the user arrived through the web or a chat transport.", "一条渠道消息带有发送者、渠道和消息标识。应用适配器解析目标应用，将请求键、成员和会话上下文一起交给调用层。调用记录随后把运行绑定到部署版本与输入。这样，重试识别可以依据持久化身份进行，同时保留这次请求来自网页还是聊天渠道的信息。"),
          copy("The release supplies a workflow definition whose nodes can refer to versioned capabilities. A conversation may span several invocations, while each run has its own steps and state. Keeping conversation history separate from execution state allows a later answer to cite prior context without inheriting a previous step’s permission to write.", "发布版本提供工作流定义，流程节点可以引用有版本的能力。一次会话可以包含多次调用，但每次运行都有自己的步骤和状态。会话历史与执行状态分开后，后续回答能利用此前的上下文，却不会因此继承上一步的写入权限。"),
        ],
      },
      {
        title: copy("Dispatch, acknowledgement and an uncertain outcome", "派发、确认与结果待核对"),
        paragraphs: [
          copy("A workflow worker acquires a lease before handling a node. For an external write, the store can record that dispatch was authorized before the remote service has acknowledged its effect. A restart in that interval leaves two plausible histories: the service may have applied the write, or the request may never have reached it. The local checkpoint alone cannot distinguish them.", "工作进程先取得租约，再处理节点。涉及外部写入时，本地可以先记录已经授权派发，但远端的执行回执还没有到。若此时重启，远端可能已经实施写入，也可能根本没有收到请求。只读本地检查点，无法区分这两段历史。"),
          copy("Recovery inspects the expired run and its active node. For an already dispatched operation whose effect is unsafe to replay, the engine can move the step and run to uncertain. An operator then has a concrete action and run record to reconcile. A pending approval is a different state: the decision has not yet been granted, so the workflow can wait without retaining an executing worker.", "恢复流程检查租约过期的运行和活动节点。若操作已经派发，且重复执行可能再次产生外部影响，引擎可以把步骤和运行标记为结果待核对。操作者据此找到具体动作和执行记录，与远端结果对照。等待审批则是另一种状态：授权尚未给出，可以保存现场并释放工作进程。"),
        ],
        figure: 'recovery',
      },
      {
        title: copy("Local effects and their checkpoint", "本地产物如何与检查点一起提交"),
        paragraphs: [
          copy("An artifact node can prepare a commit function that writes a record containing the subject, summary, evidence and source records. The engine runs the local write alongside the step checkpoint in one SQLite transaction. The project inbox uses the same principle for its local notification. A reader can follow the artifact back to its run and the step that created it.", "产物节点准备一个提交函数，用于写入主题、摘要、证据与来源记录。引擎在同一笔 SQLite 事务中写入本地产物与步骤检查点。项目收件箱的本地通知也使用这一原则。读者因此能从交付物回查所属运行以及生成它的步骤。"),
          copy("The local transaction covers records in that database. A chat provider’s acknowledgement crosses a process and network boundary and needs its own delivery state. A note can be ready for inspection in the inbox while a channel delivery is still unresolved. Showing the two states separately gives recovery a smaller unit of work and preserves the note already produced.", "本地事务的范围是这个数据库中的记录。聊天服务的回执跨越进程和网络，需要独立记录投递状态。一份笔记可以已经出现在收件箱中，而渠道投递仍待确认。将两者分别显示后，恢复只需处理尚未完成的投递，已经生成的笔记可以原样保留。"),
        ],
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
      'delivery',
      copy("Channels, operations and release checks", "渠道投递、运行维护与发布检查"),
      {
        title: copy("The same application through different channels", "同一应用的不同入口"),
        paragraphs: [
          copy("A member can invoke an application through the web or a bound private chat. The gateway resolves the member, application and conversation, then returns a run reference. A later status request can use the same reference. Before sending an answer into a channel, the platform checks whether the member and destination still have access.", "成员可以通过网页或已绑定的私聊调用应用。网关识别成员、应用和会话，返回一次运行的编号。稍后查询状态可以沿用这个编号。真正把回答投递到渠道前，平台会再次检查成员和目标会话当时的访问权限。"),
          copy("The inbox keeps the delivered note and its link back to the run. The inspector exposes the steps, tool calls and source references behind it. These are different views of the same work: the member needs the answer and its citations, while a maintainer investigating a missing note needs the run state and delivery record.", "收件箱保存已投递的笔记和运行链接，检查器则展示背后的步骤、工具调用与引用。成员阅读答案时主要关心内容和出处；维护者追查未送达的笔记时，则沿运行状态和投递记录逐步定位。"),
        ],
      },
      {
        title: copy("Running workers and promoting a version", "执行进程与版本准入"),
        paragraphs: [
          copy("The platform can separate its web process from workers on the same host. They share the local state directory and SQLite database. A heartbeat shows which processes are alive. A claimed step also records which worker owns it; a heartbeat alone cannot establish whether an external action completed.", "网页进程与执行进程可以在同一主机分开运行，共用本地数据目录和 SQLite 状态库。心跳用来观察进程是否在线；被领取的步骤另行记录负责的进程。判断某个外部动作是否完成，还需要读取该步骤的回执。"),
          copy("For a protected production deployment, the owner can require a matching evaluation before promotion. The check ties the evaluated version, benchmark and knowledge revision to the deployment decision. A report on an older revision remains readable as history, while updating the application evaluates the currently required evidence.", "项目所有者可以为受保护的生产部署设置评测门槛。发布检查把评测版本、基准用例和知识修订与这次部署关联起来。旧修订的报告仍可查阅；更新应用时，准入检查读取当前要求的评测证据。"),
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
            copy('Clone watch templates, never clone authorizations', '复制关注规则后重新确认权限'),
            copy(
              'Reusing a successful watch copies its sources and keyword rules, while any change to schedule cadence, recipient channel, or write scope requires fresh owner approval.',
              '复制成熟关注任务仅沿用来源与关键词过滤规则；任何排期频率、接收渠道或外部写入权限的变更均须成员重新确认。',
            ),
          ),
          decision(
            'boundary',
            copy('Revocable personal memory, zero group inheritance', '个人记忆的可见范围与撤回'),
            copy(
              'Members can inspect and withdraw confirmed personal memories at any time, and multi-member QQ/WeChat groups are structurally barred from reading personal memory tables.',
              '成员可以查看并撤回已确认的个人记忆。为多人 QQ 群或微信群组装上下文时，系统会排除个人记忆。',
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
