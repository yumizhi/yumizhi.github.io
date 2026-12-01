export type Bilingual = { en: string; zh: string };

export type ArticleFigure =
  | 'epub-worker-handoff'
  | 'epub-path-roundtrip'
  | 'originmark-teapot-report'
  | 'agent-run-link'
  | 'agent-runtime-trace'
  | 'agent-reading-note';

export type CaseCheck = { title: Bilingual; body: Bilingual };
export type CaseFigure =
  | ArticleFigure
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
      copy('Vue · Node.js · SQLite · Pi Runtime', 'Vue · Node.js · SQLite · Pi 运行时'),
      copy('Self-Hosted', '自托管系统'),
    ],
  },
};

export const projectArticles: Record<string, CaseSection[]> = {
  "originmark": [
    section(
      'preview', copy('The image workspace', '图像工作台'),
      { paragraphs: [copy(
        "Studio keeps the input, processing settings and resulting file in one workspace. Protection starts with an existing image and a publication policy. Generation starts with a text prompt. Verification accepts a file from a recipient. A fourth mode, Experiment, applies image transformations and measures what can still be recovered.",
        "工作台把输入、处理配置和输出文件放在一起。保护已有图像时，需要选定文件与发布策略；生成图像时，输入是一段提示词；核验时，可以直接打开收件人拿到的文件。工作台还提供变换实验，用来观察图像经过编辑后还能读出哪些水印信息。",
      )] },
      { figure: 'workspace-preview' },
      { anchor: 'workspace', paragraphs: [copy(
        "The library groups versions of an image within a project. Selecting the original JPEG or the signed PNG opens that particular file. A run records the operation that produced it; the publication record identifies the copy released to a recipient. Two images can look identical on the canvas and still have different file digests.",
        "图片库按项目组织素材，把同一图像的多个版本放在一起。选择最初上传的 JPEG 或签名后的 PNG，打开的是各自的文件。运行记录保存产生该版本的操作，发布记录则标明交到收件人手中的那一份。两张图在画布上看起来相同，文件摘要仍可能不同。",
      )] },
    ),
    section(
      'architecture', copy('System architecture', '系统架构'),
      {
        paragraphs: [
          copy(
            "A protection request has two lifetimes. The HTTP request ends when Studio receives the job identifier. The work can continue after the browser closes. FastAPI records what the operator asked for, including the source asset and protection policy. A worker later retrieves that source, runs the selected engine and submits a candidate for publication. Generate, Verify and Experiment share this division of responsibility, although their inputs and outputs differ.",
            "保护一张图片涉及两个时间尺度。工作台拿到任务编号时，这次 HTTP 请求就已结束。用户随后关闭页面，也不影响后台处理。FastAPI 登记来源素材和保护策略，工作进程稍后取回图片，调用选定的引擎，再提交待发布的文件。生成、核验和变换实验也采用这套分工，各自接收的输入和交付的产物有所不同。",
          ),
        ],
      },
      { figure: 'architecture' },
      {
        paragraphs: [
          copy(
            "A job identifier gives every participant a way to refer to the same request. It also lets the system move three kinds of data independently. PostgreSQL holds the job state and the specification of the engine that should execute it. RabbitMQ carries the job identifier to eligible consumers. Object storage holds the media bytes. Redelivering a message therefore does not require copying an image or deciding which profile to use a second time.",
            "控制平面给任务分配编号，工作台、队列和工作进程凭这个编号找到同一次请求。三处分别保存不同的数据。PostgreSQL 记录任务状态和执行规格，RabbitMQ 把任务编号投递给能接单的进程，对象存储保存图像字节。消息重新投递时，既无需再复制一遍图片，也无需重新选择处理配置。",
          ),
          copy(
            "The execution specification fixes the engine, its profile and the required implementation or model build at admission. This matters for a verification job. A detector using a different set of weights or preprocessing rule can return a plausible score with a different calibration. The dispatch route narrows the pool by resource and numerical identity. A worker also has to support the requested operation, such as embedding or reading.",
            "任务受理时，执行规格就固定了引擎、配置以及所需的实现或模型版本。以核验为例，换一组权重或一种预处理方式，检测器仍可能返回一个看似合理的分数，但原先的校准阈值可能已经不适用。派发路由先按资源类型和数值实现筛选进程，进程还须支持本次要求的具体操作，例如嵌入或读取。",
          ),
        ],
      },
      {
        paragraphs: [
          copy(
            "Acceptance and dispatch cross a storage boundary. If the service saved a job and then crashed before posting its message, Studio would show an accepted task that no worker had heard of. The service writes the job and a pending dispatch entry, called an outbox entry, in one database transaction. A dispatcher can later read the committed entry and publish its job ID, including after a broker interruption.",
            "登记与派发跨越了数据库和消息队列。假如服务刚保存任务，还未来得及发消息就中断，工作台会显示任务已受理，但没有进程知道它需要执行。为此，系统在同一个数据库事务里写入任务和一条待发送记录，也称为 outbox。派发器读取已经提交的记录，将任务编号送到队列。队列短暂不可用时，待发送记录仍可用于继续派发。",
          ),
          copy(
            "A worker that claims the job receives a lease, a time-limited right to act on that attempt. Its heartbeat can renew the lease. After expiry another worker can claim the same job under a newer version. For a short interval both processes may still be computing from the same input.",
            "进程认领任务时会取得租约，即在一段时间内代表这次尝试执行任务的资格。心跳可以为租约续期。租约到期后，另一个进程可以用新的版本号接手。此时，两个进程可能短暂地对同一输入做计算。",
          ),
        ],
        figure: "originmark-pipeline",
      },
      {
        paragraphs: [
          copy(
            "In the overlap shown above, A still has a perfectly usable image in memory. Its claim carries version 4, while the database already names B as the owner of version 5. Comparing the two at commit time prevents A from replacing B’s result. The system can tolerate repeated computation because publication has a single current owner.",
            "图中重叠的那段时间里，A 仍可能算出一幅完整图像。但它提交时带的是版本 4，数据库登记的已是 B 持有的版本 5。提交事务核对这两个值，A 就不能覆盖 B 的结果。这里允许重复的是计算，最终产物的发布权始终属于当前认领者。",
          ),
        ],
      },
    ),
    section(
      'implementation', copy('Native computation and model inference', '原生计算与模型推理'),
      {
        title: copy('Pixels and the Rust adapter', '像素与 Rust 适配器'),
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
      { paragraphs: [
        copy("Consider a two-by-two image after orientation and conversion. Its first row occupies six bytes: red, green and blue for the first pixel, followed by the same three channels for the second. The next row begins at byte six. The Python binding passes this byte slice and two dimensions to Rust. The JPEG header, EXIF tags and filename have no place in this representation. They were useful to the decoder, but none identifies a channel in the numerical buffer.", "以一张完成方向校正的 2 × 2 小图为例。第一行占六个字节，先存左上像素的红、绿、蓝，再存右上像素的三个通道。下一行从偏移量 6 开始。Python 绑定把这段字节、宽和高传给 Rust。JPEG 文件头、EXIF 标签和文件名已经完成了解码阶段的职责，进入数值层后，一个通道由它在缓冲区里的位置确定。"),
        copy("The first Rust operation is to construct a borrowed RgbView. Its constructor rejects zero dimensions, checks the pixel product for overflow, enforces the pixel limit and requires exactly three bytes per pixel. A four-channel buffer with the same width and height fails that last check. The contract lets each kernel address a sample by row, column and channel without guessing a stride or dropping an alpha channel on its own.", "Rust 首先在收到的切片上建立借用视图 RgbView。构造函数检查宽高非零、乘积没有溢出、像素数在上限以内，最后要求缓冲区长度恰好等于像素数的三倍。相同尺寸的四通道缓冲区会在长度检查处被拒绝。通过检查后，每个算子都能按行、列和通道定位样本，无需各自猜测步幅，也无需自行决定怎样处理透明通道。"),
      ] },
      {
        paragraphs: [
          copy(
            "The four Rust calls return different kinds of data. Embedding returns a new pixel buffer that Python can encode. Reading yields a validity flag and frame bytes. Given a pair of images of equal dimensions, comparison accumulates squared error and maximum channel error, whereas the difference operation returns a buffer that can itself be displayed. Both measurements must see the same orientation and channel order or they will compare different samples.",
            "四个 Rust 调用返回的对象不同。嵌入算子返回新的像素缓冲区，Python 随后可以将它编码成文件。读取算子返回有效性标志和水印帧字节。对两张同尺寸图像，比较算子累计平方误差和最大通道误差，差异图算子则返回可显示的像素缓冲区。这两种比较都要求对齐方向和通道顺序，否则同一索引取到的是不同位置的采样值。",
          ),
          copy(
            "The PyO3 binding releases the Python interpreter lock during these calculations. File decoding, metadata handling and final encoding remain in the Python media layer. That interface lets the classical profiles share a numerical core while retaining the NumPy implementation as a reference.",
            "PyO3 在执行这些数值计算时释放 Python 解释器锁。文件解码、元数据处理和最终编码仍归 Python 媒体层管理。经典水印的不同配置由此可以共用数值核心，同时保留 NumPy 版本作为对照。",
          ),
        ],
      },
      {
        paragraphs: [
          copy("The classical engine carries a 96-bit release token. A 32-bit checksum forms the rest of its 128-bit frame. Each block contributes a luminance coefficient to one bit position. Embedding shifts that coefficient to the nearest allowed even or odd quantization level for the desired bit. The direction of the pixel change depends on the basis for the selected profile. For the combined profile, the DCT operates on the low-frequency Haar subband.", "经典引擎携带 96 位发布标识，再附上 32 位校验和，组成 128 位帧。每个图像块取一个亮度变换系数，对应帧中的一个比特。写入时，算子根据目标比特选择偶数或奇数量化级，把系数推到最近的合适位置。像素沿哪个方向调整，由配置选择的基函数决定。组合配置在 Haar 低频子带上计算 DCT 系数。"),
          copy("A larger image can contribute several blocks to the same bit. The decoder combines their votes, with smaller contributions near a decision boundary, then checks the reconstructed frame. The checksum detects inconsistent reads. The recovered token links to a release record, while the separate credential check supplies evidence about the signer.", "图像足够大时，多个块可为同一比特提供观测。解码器汇总这些投票，越接近判决边界的观测贡献越小，再对拼回的帧检查校验和。校验和能发现读数不一致；读出的标识用于关联发布记录，签名身份则由后续的凭据核验提供证据。"),
        ],
        figure: 'coefficient',
      },
      {
        title: copy("Model inference and response ownership", "模型推理与响应归属"),
        paragraphs: [
          copy(
            "The model path accepts a different kind of input. TIDE starts with a prompt and introduces its watermark during diffusion sampling. Its verifier partially inverts a received image and measures how closely the recovered signal matches the template. A payload engine such as TrustMark starts from existing pixels and embeds a message that its reader can attempt to recover. A report can therefore contain a presence decision for one engine and a recovered token for another.",
            "模型引擎所处理的输入也有区别。TIDE 从提示词生成图像，在扩散采样中加入水印。核验时，它对收到的图像做部分反演，度量恢复信号与模板的接近程度。TrustMark 这类载荷引擎则接收已有像素，嵌入一条可尝试读出的消息。因此，同样是核验任务，前者可报告模板是否存在，后者还可以报告恢复的标识。",
          ),
          copy(
            "Loading a diffusion model for each request would repeat the same initialization. The TIDE worker can keep a research process resident with the selected profile and send it individual invocations. The call identifier pairs a response with the request that produced it.",
            "若每次请求都重新加载扩散模型，就要重复相同的初始化。TIDE 的工作进程可以让选定配置的模型常驻在独立的研究运行环境中，再逐次发送请求。每次调用的标识用于将响应归回发起它的那次尝试。",
          ),
        ],
      },
      { figure: 'invocation' },
      { paragraphs: [
        copy("Inside the resident runtime, the worker spawns a child and waits for its startup manifest before sending image work. A request ID includes the job ID, the current attempt fence and a fresh identifier. This last field distinguishes two calls even when they belong to the same attempt. While waiting on the pipe the worker can send heartbeats, so model latency and job ownership are tracked independently.", "在常驻推理实现中，工作进程启动子进程，先等它返回启动清单，再发送图像计算请求。请求标识包含任务编号、当次认领版本和一个新生成的标识。即使同一次尝试调用两次模型，两份回执仍可区分。等待管道返回时，工作进程可以继续发送心跳，因此模型耗时和任务认领权可以独立跟踪。"),
        copy("When a response comes back with another request ID, the worker closes the pipe and terminates that child. After an interrupted call, an unread response can still belong to the old request. Reusing the pipe would allow that response to be mistaken for the next one. The next call can start a fresh resident process. This check protects the process boundary; the lease check later protects the job record.", "若回执携带了别的请求标识，工作进程会关闭管道并结束这个子进程。一次调用被打断后，管道中尚未读取的回复可能仍属于旧请求；继续复用管道，就可能在下一次调用中读走它。下一次计算可以重新启动常驻进程。此处核对的是进程间的回复归属，稍后提交产物时核对的则是任务账本上的写入权。"),
      ] },

      {
        paragraphs: [
          copy(
            "A model response contains evidence for the requested operation. The worker validates its shape and records the identity of the implementation that actually served it. This distinction matters if a serving replica restarts between admission and execution. The later audit can compare what the job requested with what ran. A late response must pass the same lease check as a result from the native path before it can become a published artifact.",
            "工作进程先按请求的操作检查模型响应，再登记实际执行这次推理的实现身份。如果某个推理副本在任务受理后重启，事后仍可比对任务要求的环境和实际服务环境。迟到的响应与原生计算结果一样，必须通过租约检查才有资格成为已发布产物。",
          ),
        ],
      },
      { figure: 'tide-link' },
    ),
    section(
      'decisions', copy('Publication and verification', '文件发布与核验'),
      {
        anchor: "issuance",
        paragraphs: [
          copy(
            "The file to verify is the one a recipient can download. Embedding changes the pixels, encoding changes their byte representation, and adding a signature changes the file again. OriginMark signs the encoded candidate and then reopens the signed file. Its publication digest and verification report consequently refer to the same sequence of bytes.",
            "核验的对象是收件人实际下载的文件。嵌入改变像素，编码改变像素的字节表示，写入签名还会再改变一次文件。OriginMark 对编码后的候选文件签名，再重新打开成品核验。因此，发布摘要和核验报告对应的是同一份字节。",
          ),
        ],
      },
      {
        paragraphs: [
          copy("After encoding the marked pixels, the signing service builds a C2PA manifest. It includes the creation action and an OriginMark release assertion. When a source is supplied as an ingredient, the manifest also records that parent relationship. The signer writes the credential into the output image.", "水印像素编码成文件后，签发服务构造 C2PA 清单。清单包含创建动作和 OriginMark 的发行声明；若提供了原始素材，还会记录它与当前文件的来源关系。签名器将这份凭据写入输出图像。"),
          copy("The verifier opens the resulting bytes and reads the active manifest. An absent manifest, a broken signature and a valid signature from an untrusted signer have different meanings. Publication records the object key, digest, evidence and publication time together. An audit event connects the published release to the worker that committed it.", "核验器重新打开签名后的字节并读取有效清单。找不到清单、签名已损坏、签名有效但签发者未受信任，是三种不同情况。发布时，对象键、文件摘要、证据和发布时间一并登记，审计事件还记录负责提交的工作进程。"),
        ],
      },
      { figure: 'originmark-teapot-report' },
      { paragraphs: [copy(
        "The TIDE example above and the TrustMark publication at the start of the article produce different reports. The TIDE file carries a detectable watermark and no credential. The TrustMark file has a valid signature, but its issuer is outside the verifier’s trust configuration. The checks refer to different properties of each file.",
        "这里的 TIDE 文件与开篇的 TrustMark 发布样本有两份不同的报告。前者可以检出水印，文件中没有内容凭据。后者的签名有效，签发者却不在核验方的信任配置内。水印是否存在、签名是否完整、签发者是否受信，分别描述一份文件的不同属性。",
      )] },
      {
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
        paragraphs: [
          copy("For a batch, a selection fixes which inputs the operator chose. The plan describes work on that selection; per-file results retain their own identities. A batch manifest can be inspected without downloading the pictures. This allows a reviewer to reconcile a particular source with the corresponding output.", "批量处理先固定操作者选择的输入，再为这次选择生成计划。每个文件的处理结果保留独立标识。审阅者可以先读批次清单，再沿其中一条记录找到来源文件和对应输出。"),
          copy("For a downloadable archive the service reads the stored outputs, verifies their digests and writes a ZIP containing the files and a manifest. The manifest preserves the association between archive path, source, release and output digest. That association survives when the archive is unpacked away from Studio.", "打包下载时，服务读取已保存的输出，复核摘要，再把文件和清单写入 ZIP。清单保留压缩包内路径、来源文件、发行编号与输出摘要的对应关系。收件人离开工作台解包后，仍能按这份清单核对交付物。"),
        ],
      },
    ),
  ],
  "epub-toolkit": [
    section(
      'preview', copy("A reversible EPUB collection", "可拆回分卷的 EPUB 合订本"),
      {
        paragraphs: [
          copy(
            "An EPUB collection has two readers. A reading app follows its chapters as one publication. A splitter must find the books those chapters came from, including files that never appear in the contents, such as stylesheets and fonts. EPUB Toolkit writes a standard publication for the first reader and a source record inside the same ZIP for the second.",
            "一本可拆分的 EPUB 合订本要满足两种读取方式。阅读器需要把它当作一本书连续翻页。拆分器则要找回每章所属的原卷，包括目录里看不见的样式表和字体。EPUB Toolkit 将标准的出版物结构和一份分卷来源记录一起写入同一个 ZIP 文件，使两种读取方式可以共存。",
          ),
          copy(
            "In the downloadable sample, Light and Shade each had a chapter called 01.xhtml. The collection gives those documents separate destinations. Their position in the ZIP only locates the bytes. Their position in the spine determines which chapter opens when the reader turns the page.",
            "可下载的《光与影》样本由两卷组成，两卷原本都含有名为 01.xhtml 的章节。合订本给它们分配了不同的目标路径。ZIP 中的位置用于找到文件字节，书脊中的位置才决定翻页时打开哪一章。",
          ),
        ],
      },
      { figure: 'merge-record' },
    ),
    section(
      'architecture', copy("Entry points, engines and the archive contract", "操作入口、归档引擎与文件协议"),
      {
        paragraphs: [
          copy(
            "The three ways into the toolkit differ in how they receive and return files. A browser worker accepts File objects and returns a downloadable Blob. The Node CLI reads local inputs and supplies an output stream. Both call the TypeScript archive engine. The Python CLI implements the same operations independently. The point at which the two engines can exchange work is a saved collection.",
            "三个入口的差别首先在于如何读写文件。浏览器工作线程接收 File 对象，返回可供下载的 Blob。Node 命令行读取本地文件，并为输出提供写入流。这两个入口调用同一个 TypeScript 归档引擎。Python 命令行则独立实现同样的操作。两套引擎可以在保存后的合订本上交接工作。",
          ),
        ],
      },
      { figure: 'architecture' },
      {
        paragraphs: [
          copy(
            "An ordinary reading app needs only the publication files. For a round trip between engines, the splitter also needs the embedded record. It associates the original volume and filename with the resource’s destination in the collection. This is how one implementation can reverse work performed by the other without access to the process that created the book.",
            "普通阅读器只需使用标准出版物文件。若要在两套引擎之间完成合订与拆分，还需要内嵌记录，将原卷和原文件名对应到合订本中的资源位置。创建合订本的进程退出之后，另一套实现仍然能够从文件本身取得拆分依据。",
          ),
        ],
      },
      {
        anchor: "book-structure",
        paragraphs: [
          copy(
            "The package document contains a manifest, an inventory in which each resource has an identifier and a path. The spine lists the identifiers of the documents to read in sequence. A separate navigation document supplies the headings shown in the contents pane. In the sample below, the package and the navigation document describe the same two chapters from different perspectives.",
            "包文档中的清单给每项资源分配标识和路径，书脊依次列出正文的标识。另一份导航文档提供阅读器目录面板里的标题。下图取自样书的包文档和导航文档，两者用各自的方式描述同样的两章。",
          ),
        ],
        figure: "epub-pipeline",
      },
      { paragraphs: [
        copy("The first lookup starts at the archive root. In Light and Shade, META-INF/container.xml gives OEBPS/content.opf as the rootfile. The base for the next lookup changes to the package document’s directory. Inside that OPF the href v1/chapters/01.xhtml therefore identifies the ZIP member OEBPS/v1/chapters/01.xhtml. Carrying the base directory through the lookup matters as soon as two books use the same relative filename.", "第一步从归档根目录定位包文档。《光与影》的 META-INF/container.xml 将 rootfile 指向 OEBPS/content.opf。之后解析相对路径的基准变成包文档所在目录。OPF 中的 v1/chapters/01.xhtml 因此对应 ZIP 中的 OEBPS/v1/chapters/01.xhtml。两卷书出现相同的相对文件名时，解析过程中保留基目录，才能找到正确的字节。"),
        copy("The parser builds the manifest index before resolving the spine. The string s0_text in an itemref names a manifest item. The item supplies a path and a media type; only then can the reader open the first chapter as XHTML. Duplicate manifest IDs make the lookup ambiguous, and a spine entry with a missing ID has no target. The TypeScript reader reports both as invalid package structures, while the original archive still contains the chapter bytes.", "解析器先为清单建立索引，再解释书脊。itemref 中的 s0_text 是清单标识，查到对应条目才能得到路径和媒体类型，阅读器据此按 XHTML 打开第一章。若两个条目共用同一标识，查找就有歧义；若书脊引用的标识不存在，这一页就没有目标。即使章节文件的字节还在包里，TypeScript 读取器也会将这两种情况报告为包结构错误。"),
      ] },
      {
        paragraphs: [
          copy(
            "In the manifest, s0_text resolves to the first volume’s chapter and s1_text to the second. Both Light and its child heading At a window lead to the first chapter. Treating those two links as two spine entries would make the reader open the same chapter twice. Keeping contents and spine separate also allows a book to place several navigation targets inside a single document.",
            "在清单里，s0_text 指向第一卷的正文，s1_text 指向第二卷。《光》和它下面的《窗边》都链接到第一章。若把这两条目录链接当成两项书脊，连续翻页时就会把同一章打开两次。目录与书脊分开，也允许一本书在同一份章节文档内设置多个导航目标。",
          ),
        ],
      },
    ),
    section(
      'book-workspace', copy("Selecting, ordering and inspecting books", "选书、排序与检查"),
      {
        paragraphs: [
          copy("Readers can drag books into order or use the ordering controls. Automatic sorting first examines the filename, with title and the first table-of-contents label as fallbacks. An ambiguous order key is reported to the user. The chosen list is shared by the preview and the merge writer, so moving a volume changes both.", "读者可以拖动分卷，也可以使用排序控件。自动排序先看文件名，再尝试书名和目录首项标题。若两卷得到相同排序键，工具会报告歧义。预览和合并写出使用同一份列表，因此调整卷序会同时改变两处的结果。"),
        ],
      },
      { figure: 'workspace-preview' },
      {
        paragraphs: [
          copy("Merge, Split and Inspect keep separate selections and results. A reader can inspect a finished collection while keeping the original merge queue. Passing the result to another tool creates a file backed by the existing Blob, the browser’s immutable byte container. That avoids a second ZIP write just to inspect the output.", "合并、拆分和检查各自保存选书状态与输出。读者可以保留合并队列，同时打开成品检查。切换工具时，新文件直接引用已有的 Blob，也就是浏览器保存不可修改字节的一种容器，因此检查成品不必再写一次 ZIP。"),
          copy("There is one active processing task. Its messages carry the request identity and the workspace it belongs to. Switching views can leave a task running; cancellation terminates its worker. A fresh page opens with an empty book session, while the application can remember the reader’s language and theme preferences.", "同一时间只有一项后台处理任务，消息携带请求标识，界面据此把结果交回发起任务的工作区。切换视图时处理可继续；取消则终止对应线程。重新载入页面会清空书籍会话，语言与外观偏好可以保留。"),
        ],
      },
      {
        paragraphs: [
          copy(
            "The ZIP central directory lets the worker find a member’s compressed byte range. An initial inspection can read the package metadata and navigation while leaving large images and fonts compressed. A merge must eventually read the binary resources it compares for sharing. Keeping these two operations distinct lets the user decide on volume order before paying that cost.",
            "工作线程可以利用 ZIP 中央目录找到各成员占用的压缩字节区间。初步检查只需读取包元数据和导航，大图、字体仍可保留压缩状态。合订时，准备参与去重的二进制资源才需要读出并比较。这使读者能够先决定卷序，再承担资源处理的成本。",
          ),
        ],
        figure: "epub-worker-handoff",
      },
      {
        paragraphs: [
          copy(
            "The request ID on the return message identifies the operation that owns a result. An inspection returns a report. A merge returns one named Blob and a split returns several. Switching panes preserves these outputs. Cancelling terminates the active worker, so a later request cannot inherit the cancelled operation’s output.",
            "回执中的请求编号将结果归给发起操作。检查返回报告，合订返回一个带文件名的 Blob，拆分返回多个。切换面板时，这些输出可以保留。取消会终止当前工作线程，随后启动的请求也就不会把已取消操作的产物当作自己的结果。",
          ),
        ],
      },
    ),
    section(
      'implementation', copy("Inside the archive engine", "归档引擎内部"),
      {
        title: copy("Planning names before writing references", "先规划资源身份，再改写引用"),
        paragraphs: [
          copy("Consider two volumes that use byte-identical fonts under different names. A key combining the media type and content digest lets the merger assign a single destination to the payload. The per-volume map still contains two source entries. Pooling changes the number of stored payloads, while the map preserves the two ownership relationships that splitting will need later.", "设两卷书分别用不同文件名保存相同字体。合并器将媒体类型与内容摘要作为键，为这份字节数据分配唯一的目标位置。逐卷映射中仍有两条来源记录。合并资源减少了实际存储份数，映射则保留下次拆分时需要的两份归属关系。"),
          copy("A stylesheet has a different constraint. Its relative links take their meaning from its location. The engine resolves a URL against the original stylesheet, looks up the destination of the referenced member and computes a new URL relative to the moved stylesheet. A reference to a fragment inside a document also has a fragment component to preserve. Naming every target before rewriting the documents makes forward references possible.", "样式表有另一层约束：相对链接的含义依赖样式表所在的位置。引擎先相对来源样式表解析 URL，再查目标成员的新路径，最后相对迁移后的样式表写出新 URL。若引用指向文档中的片段，还要保留片段部分。先为资源确定目标位置，尚未写出的正文也就可以被其他文件正确引用。"),
        ],
        figure: 'ownership',
      },
      {
        paragraphs: [
          copy(
            "The same distinction applies to URLs. A ZIP member name is a literal path. A URL in a stylesheet is interpreted relative to that stylesheet. If two books both refer to ../Images/pixel.png, the original book and the location of each stylesheet determine which image the reference denotes. The merger resolves the old reference first and writes a relative URL from the stylesheet’s new location.",
            "ZIP 成员名是一条字面路径，样式表中的 URL 则相对这份样式表解释。即使两卷都写着 ../Images/pixel.png，也要结合原卷和样式表所在的目录，才能确定它指向哪张图。合并器先在原位置解析引用，再从样式表的新位置计算相对 URL。",
          ),
        ],
        figure: "epub-path-roundtrip",
      },
      { paragraphs: [
        copy("A mapping from a merged URL back to one source spelling would lose information when two spellings resolve to the same target. The merge engine visits the references in document order. For each changed occurrence it stores its ordinal position and the original string under that source file’s href. The position counts references encountered by the rewriter. It stays meaningful when the new URL has a different number of characters.", "同一资源有时有两种写法。如果只做一张“合并后网址到原始网址”的反查表，两处写法指向同一目标时，就只能还原其中一种。合订引擎按文档顺序访问引用，对每一处改写保存它是第几个引用以及原字符串，再把这些记录归到来源文件的 href 下面。位置按引用出现次数计数，因此新旧网址的字符长度不同也能对应。"),
        copy("During splitting the same reference traversal advances a counter. At an edited position it writes back the stored string. If the document ends before all edits have been consumed, the splitter reports an inconsistent record. File ownership answers which bytes belong in the restored volume. Occurrence-level edits answer how that volume originally addressed them.", "拆分时，引擎用同样的遍历顺序重新计数，遇到记录中的位置便写回原来的字符串。若文档已经读完，仍有改写记录没能应用，拆分器会报告记录不一致。文件归属解决的是该把哪一份数据放回原卷，逐处保存的改写记录则解决该卷原来怎样引用它。"),
      ] },
      {
        paragraphs: [
          copy("Suppose two different references in a stylesheet now point at one pooled font. A global search for the merged URL cannot tell which original spelling belongs at which occurrence. The merge record can retain a position and its original reference. During split the reference parser visits the document again in order, restoring only the recorded positions.", "假设同一样式表里原本不同的两条引用，合并后都指向共享字体。全局搜索这个新 URL，已经分不出每一处原来用了哪种写法。因此合并记录可以按出现位置保存原引用。拆分时，引用解析器按顺序再走一次文档，只在记录指明的位置还原。"),
          copy("The reader checks that the recorded edits were consumed. If a merged resource is missing or a recorded position cannot be reached, restoration fails instead of silently yielding a book with missing links. The reader also understands earlier records that stored rewrite maps. Format compatibility lives here, at the point where persistent data becomes a standalone volume again.", "读取器会核对整组编辑是否被完整消费。若合订包中缺失资源，或遍历结束仍未遇到应恢复的位置，拆分会报错，避免悄悄输出一本引用残缺的书。较早版本按改写映射保存记录，读取器也保留了对应分支。兼容性正落在这个边界上：磁盘中旧格式的数据仍需还原成可以独立阅读的分卷。"),
        ],
      },
      {
        paragraphs: [
          copy("The merged publication uses EPUB 3, the first volume’s language and reading direction, and the first declared cover. Contributors and reading-order entries are assembled across volumes. To split later, the record also keeps per-volume information such as title, identifier, original package location and spine properties. This preserves the book’s reading structure even when a reconstructed ZIP has a different binary layout.", "合集使用 EPUB 3，沿用首卷的语言与翻页方向，选择第一份声明的封面，并汇集各卷的作者与书脊条目。为支持日后拆分，记录还分别保存各卷的书名、标识、原包文档位置和书脊属性。拆出的 ZIP 二进制布局可以改变，读者看到的书籍结构仍有据可循。"),
        ],
      },
    ),
    section(
      'decisions', copy('Reading and validating a collection', '合订本的读取与校验'),
      { paragraphs: [
        copy("Inspect can read the package and contents of an ordinary EPUB. Split also needs the volume record in META-INF/epub-merge-tool.json. Each entry supplies the original filename, its resource paths, the table of contents and the spine, which specifies the order of chapter documents.", "普通 EPUB 可以直接打开检查包文档与目录。按卷拆分还需要 META-INF/epub-merge-tool.json 里的记录。每项记录保存原卷文件名、资源路径、目录和书脊；书脊列出连续翻页时各份正文的顺序。"),
      ], figure: 'archive-record' },
      { paragraphs: [
        copy("The reader checks those fields against the ZIP index before rebuilding a volume. A manifest entry must identify a resource in the merged archive, and each spine entry must identify a file in the volume. The error for a missing resource includes the volume name and the missing path.", "恢复分卷之前，引擎先把记录与 ZIP 索引核对。清单中的资源必须在合订包里存在，书脊中的标识也必须属于本卷的文件。缺失资源的错误会带上卷名和路径，便于定位损坏的条目。"),
        copy("The two implementations can exchange a book at this boundary. A round-trip check merges in one engine, splits in the other, then opens the restored packages and checks them with EPUBCheck. Chapter order, restored references and format validity cover different parts of that check.", "两种语言实现可以在合订文件处交接。往返校验用一端合并、用另一端拆分，再打开恢复的分卷并运行 EPUBCheck。翻页顺序、引用还原和格式有效性分别检验这一过程的不同部分。"),
      ] },
      { figure: 'epub-docs' },
    ),
  ],
  "personal-agent": [
    section(
      'preview', copy("A personal workspace for recurring work", "个人工作台中的持续任务"),
      {
        paragraphs: [
          copy(
            "Personal Agent is a self-hosted workspace where an author publishes a workflow and members use it from the web or a bound chat account. An application version describes the work. A deployment selects where it can be called and which resources it may use. Each request then creates its own execution record. A scheduled reading watch uses the same separation to produce notes over time.",
            "Personal Agent 是一套自托管工作台。作者在其中发布工作流，成员通过网页或绑定的聊天账号使用它。应用版本定义要做的工作，部署决定从哪些入口可以调用它、允许读取哪些资源。每次请求都有独立的执行记录。周期性阅读任务沿用这套分工，可以持续整理资料并向成员投递笔记。",
          ),
        ],
      },
      { figure: 'agent-reading-note' },
      { paragraphs: [
        copy("The two links in the note lead in different directions. Its citation leads out to the SQLite manual. Its run link leads back into the workspace, to the particular execution that assembled and delivered the note. Following that second link connects a member’s inbox to the author’s published workflow.", "笔记里的两条链接通向不同的地方。引文指向 SQLite 手册，运行链接则回到工作台，找到整理并投递这份笔记的那一次执行。沿着第二条链接往回看，就能从成员的收件箱走到作者发布的工作流。"),
      ] },
    ),
    section(
      'architecture', copy("Application releases and workflow execution", "应用发布与工作流执行"),
      {
        paragraphs: [
          copy(
            "A conversation, a run and a delivery have different lifetimes. A member can make several requests in one conversation. Each run belongs to a particular application version and records its own steps. Delivery can still be pending after the run has produced a note. The architecture keeps these records separate so that retrying a delivery does not require collecting the sources again.",
            "会话、运行和投递分别有自己的生命周期。成员可以在同一会话中提出多次请求，每次运行绑定一个应用版本，保存自己的执行步骤。即使笔记已经生成，投递仍有可能等待重试。分别保存这些记录，才能只补投一份已有笔记，无需重新采集来源。",
          ),
        ],
      },
      { figure: 'architecture' },
      {
        paragraphs: [
          copy("A channel message arrives with a sender, channel and message identity. The application adapter resolves the application and passes a request key with the member and conversation context. The invocation record links the resulting run to its deployment and input. A retry can therefore be recognized independently of whether the user arrived through the web or a chat transport.", "一条渠道消息带有发送者、渠道和消息标识。应用适配器解析目标应用，将请求键、成员和会话上下文一起交给调用层。调用记录随后把运行绑定到部署版本与输入。这样，重试识别可以依据持久化身份进行，同时保留这次请求来自网页还是聊天渠道的信息。"),
          copy("The release supplies a workflow definition whose nodes can refer to versioned capabilities. A conversation may span several invocations, while each run has its own steps and state. Keeping conversation history separate from execution state allows a later answer to cite prior context without inheriting a previous step’s permission to write.", "发布版本提供工作流定义，流程节点可以引用有版本的能力。一次会话可以包含多次调用，但每次运行都有自己的步骤和状态。会话历史与执行状态分开后，后续回答能利用此前的上下文，却不会因此继承上一步的写入权限。"),
        ],
      },
      { paragraphs: [
        copy("Studio publishes a workflow version. A web request or chat message invokes a deployment of that version under a member identity. The application layer records the invocation and its run, giving the caller a stable reference even if a newer draft is published later.", "Studio 发布工作流版本。网页请求或聊天消息以成员身份调用已部署的版本，应用层记录这次调用及其运行。此后即使作者发布新草稿，调用方仍能沿原记录找到当时执行的版本。"),
        copy("A worker claims the run and reads its workflow graph. The node type determines whether the runtime requests a model response, calls a connector, writes an artifact or delivers to the project inbox. A connector with an external effect can wait for approval. The engine checks its lease before recording the outcome of a step.", "工作进程认领运行并读取流程图。节点类型决定这一步是向模型请求响应、调用连接器、写入产物，还是投递到项目收件箱。会产生外部影响的连接器可以停在等待审批状态。引擎在记录步骤结果前核对当前租约。"),
      ] },
    ),
    section(
      'studio', copy("Authoring, knowledge and deployment", "编排应用、整理资料与部署"),
      {
        paragraphs: [
          copy("A project owns the definition that its authors edit in Studio. Publishing creates a version whose instructions, workflow and resource references can be inspected later. A deployment points an application at a version and sets the policy for that entry point. An author may continue editing a draft while members use the deployed application.", "项目保存作者在工作台编辑的定义。发布后产生一个版本，指令、工作流和资源引用都可在以后回看。部署把应用入口指向这个版本，并约定入口可使用哪些资源。作者继续编辑草稿时，成员仍能使用已经部署的应用。"),
          copy("Deployments can narrow the allowed knowledge collections and tools. Explicit dependencies of a workflow stay visible as required steps. Rolling back appends a deployment that restores an earlier version and policy, retaining the history of what members could call at each point.", "部署可以缩小准许检索的资料集合和可调用工具范围。流程中显式依赖的资源会标为步骤所需。回滚会追加一条部署，恢复较早的版本与策略，因此任一时刻成员用过哪个版本仍可追溯。"),
        ],
      },
      { figure: 'workspace-preview' },
      {
        paragraphs: [
          copy("Imported Markdown and text documents receive a stable source identity. A change to a document creates a revision; unchanged content can be imported again without creating another revision. The line index preserves original line numbers. An earlier run can therefore open the passage it cited even after the current document has changed.", "导入的 Markdown 或纯文本文档获得稳定的来源标识。内容发生变化就形成新修订，相同内容再次导入可复用原修订。行索引保存原始行号，所以当前文档更新后，较早运行中的引文仍能定位到当时的段落。"),
          copy("Retrieval runs within the collections available to the deployment. The model receives selected passages with source references. The application can save those references with the answer, allowing a member to inspect the text used to produce it. A personal memory and a project document have different owners and access rules.", "检索范围由部署可用的资料集合限定。模型收到选出的段落及其来源引用，应用再把引用随答案保存。成员可以由此找到回答所用的原文。个人记忆与项目文档有不同的归属和读取规则。"),
        ],
      },
    ),
    section(
      'implementation', copy("Following a run across retries", "追踪一次运行如何经历重试"),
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
        title: copy("Dispatch, acknowledgement and an uncertain outcome", "派发、确认与结果待核对"),
        paragraphs: [
          copy("A workflow worker acquires a lease before handling a node. For an external write, the store can record that dispatch was authorized before the remote service has acknowledged its effect. A restart in that interval leaves two plausible histories: the service may have applied the write, or the request may never have reached it. The local checkpoint alone cannot distinguish them.", "工作进程先取得租约，再处理节点。涉及外部写入时，本地可以先记录已经授权派发，但远端的执行回执还没有到。若此时重启，远端可能已经实施写入，也可能根本没有收到请求。只读本地检查点，无法区分这两段历史。"),
          copy("Recovery inspects the expired run and its active node. For an already dispatched operation whose effect is unsafe to replay, the engine can move the step and run to uncertain. An operator then has a concrete action and run record to reconcile. A pending approval is a different state: the decision has not yet been granted, so the workflow can wait without retaining an executing worker.", "恢复流程检查租约过期的运行和活动节点。若操作已经派发，且重复执行可能再次产生外部影响，引擎可以把步骤和运行标记为结果待核对。操作者据此找到具体动作和执行记录，与远端结果对照。等待审批则是另一种状态：授权尚未给出，可以保存现场并释放工作进程。"),
        ],
        figure: 'recovery',
      },
      {
        paragraphs: [
          copy("An artifact node can prepare a commit function that writes a record containing the subject, summary, evidence and source records. The engine runs the local write alongside the step checkpoint in one SQLite transaction. The project inbox uses the same principle for its local notification. A reader can follow the artifact back to its run and the step that created it.", "产物节点准备一个提交函数，用于写入主题、摘要、证据与来源记录。引擎在同一笔 SQLite 事务中写入本地产物与步骤检查点。项目收件箱的本地通知也使用这一原则。读者因此能从交付物回查所属运行以及生成它的步骤。"),
          copy("The local transaction covers records in that database. A chat provider’s acknowledgement crosses a process and network boundary and needs its own delivery state. A note can be ready for inspection in the inbox while a channel delivery is still unresolved. Showing the two states separately gives recovery a smaller unit of work and preserves the note already produced.", "本地事务的范围是这个数据库中的记录。聊天服务的回执跨越进程和网络，需要独立记录投递状态。一份笔记可以已经出现在收件箱中，而渠道投递仍待确认。将两者分别显示后，恢复只需处理尚未完成的投递，已经生成的笔记可以原样保留。"),
        ],
      },
      {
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
        title: copy("Collecting updates for a reading watch", "关注条目的修订与投递"),
        paragraphs: [
          copy(
            "A scheduled watch may see the same URL across many polls. Its stored item is keyed by task and URL. The collector fingerprints the title and summary. An unchanged fingerprint preserves the existing pending state. A changed fingerprint makes the item pending again, so an update to a familiar page can enter a later note.",
            "同一关注任务可能连续几次读到同一个网址。系统按任务和网址定位已有条目，再用标题与摘要计算内容指纹。指纹相同时沿用原来的待处理状态，文字变化时则重新标记为待处理。因此，已收录网页的一次更新仍有机会进入后续笔记。",
          ),
          copy(
            "Selection happens after the poll. During quiet hours an eligible item can stay pending across runs. At delivery time the watch checks the current source scope and previously hidden items. This separates a change to the source from a decision about when the member should receive it. The fingerprint covers the polled title and summary, so a change confined to the linked page’s body may go unnoticed.",
            "条目是否入选，在轮询之后另行决定。免打扰时段读到的内容可以留到下一次运行。筛选时还要核对当前来源范围和成员已经隐藏的条目。网页是否更新、成员何时收到它，由此成为两个独立条件。指纹只覆盖轮询取得的标题和摘要，如果变化仅出现在链接页面的正文中，这次比对就可能察觉不到。",
          ),
        ],
        figure: 'watch-ledger',
      },
      { paragraphs: [
        copy("Suppose an item first appears at night. Its row remains pending through a second poll with the same title and summary. The morning run can therefore deliver what the night run already found. If the title changes again while the item is waiting, the row keeps its original first-seen time. If the previous revision has already been delivered, a new fingerprint starts a fresh pending period. This distinction preserves waiting order while allowing revisions to reappear.", "假设夜间首次发现一条消息。第二次轮询得到相同的标题与摘要，原记录仍是待投递，早间任务便能读到夜间发现的内容。若等待期间标题又有修改，记录保留最早的发现时间。若上一版已经投递，新指纹则开始新一轮等待。这两种情况的区别，使排队中的更新可以保留先后次序，也让已投递条目在修订后再次入选。"),
        copy("The source list can also change between collection and delivery. Selection checks the stored source ID and endpoint against the current list, along with any hidden URLs. Items removed from scope are cleared from the pending set. Items that are still in scope during quiet hours stay pending. The two cases can both leave the inbox empty today, but only the second should produce a later delivery.", "从采集到投递，用户也可能调整来源。筛选时，系统把记录里的来源标识与端点一起和当前清单比对，再检查已隐藏的网址。离开范围的条目会清除待投递标记；仍在范围内、仅因免打扰而延后的条目会继续等待。两种情况下今天的收件箱都可能为空，只有后者应当在稍后送达。"),
      ] },
      {
        paragraphs: [
          copy("For a self-hosted instance, SQLite can keep the step checkpoint and its lease in one transaction. Channel privacy needs a separate decision earlier in the request: the context builder determines which stores it may read before it assembles the model input. A group conversation therefore need not receive material retrieved from private memory.", "在自托管实例中，SQLite 可以在一个事务里核对租约并更新步骤检查点。渠道隐私则要更早处理：上下文构建器先按渠道决定可以读取哪些存储，再组装模型输入。这样，群聊回合无需取出成员的私有记忆。"),
        ],
      },
    ),
    section(
      'decisions', copy("Delivery and permissions", "投递记录与成员权限"),
      { anchor: 'delivery',
        paragraphs: [
          copy("A member can invoke an application through the web or a bound private chat. The gateway resolves the member, application and conversation, then returns a run reference. A later status request can use the same reference. Before sending an answer into a channel, the platform checks whether the member and destination still have access.", "成员可以通过网页或已绑定的私聊调用应用。网关识别成员、应用和会话，返回一次运行的编号。稍后查询状态可以沿用这个编号。真正把回答投递到渠道前，平台会再次检查成员和目标会话当时的访问权限。"),
          copy("The inbox keeps the delivered note and its link back to the run. The inspector exposes the steps, tool calls and source references behind it. These are different views of the same work: the member needs the answer and its citations, while a maintainer investigating a missing note needs the run state and delivery record.", "收件箱保存已投递的笔记和运行链接，检查器则展示背后的步骤、工具调用与引用。成员阅读答案时主要关心内容和出处；维护者追查未送达的笔记时，则沿运行状态和投递记录逐步定位。"),
        ],
      },
      {
        paragraphs: [
          copy(
            "Before assembling model context, the runtime determines which material this member and channel may read. It then selects passages within the token budget from that eligible set. Additional space in a prompt does not extend the channel’s access. Saving the selected source references with the note allows a later reader to locate the same revision even if the live document has changed.",
            "组装模型上下文前，运行时先确定当前成员和渠道可以读取哪些资料，再从获准集合中按词元预算选择段落。提示词仍有空间，不会扩大渠道的访问范围。将入选段落的来源引用与笔记一并存档后，即使文档再次更新，读者仍能找到当时使用的修订版本。",
          ),
        ],
      },
      {
        figure: 'document-evidence',
      },
      { paragraphs: [
        copy("For example, a generated note may describe a source in different words. To include a quotation, the verifier looks for the proposed wording inside the source excerpt after normalizing whitespace. It saves a matching passage with its page and section. A reader can then check exactly which words support the note.", "例如，一份笔记可以用自己的话概括文献。要附上一段引文，验证器会先统一空白字符，再回到来源摘录中查找候选文字。匹配成功后，引文连同页码和小节一起保存，读者便能核对支撑这条笔记的具体原句。"),
      ] },
      {
        paragraphs: [
          copy("The default Compose setup runs the server and its execution loop together. The enterprise overlay starts a separate worker container on the same host. They share the local state directory and SQLite database. A heartbeat shows which processes are alive. A claimed step also records which worker owns it; a heartbeat alone cannot establish whether an external action completed.", "默认 Compose 配置将网页服务和执行循环放在一起。企业版叠加配置在同一主机另起一个工作容器，两者共用本地数据目录和 SQLite 状态库。心跳用来观察进程是否在线；被领取的步骤另行记录负责的进程。判断某个外部动作是否完成，还需要读取该步骤的回执。"),
        ],
        figure: 'worker-deployment',
      },
      {
        paragraphs: [
          copy("Separating processes allows a worker to restart while the web service remains available. Both containers still depend on the same host and data volume. Separately, for a protected production deployment the owner can require a matching evaluation before promotion. The check ties the evaluated version, benchmark and knowledge revision to the deployment decision. A report on an older revision remains readable as history, while updating the application evaluates the currently required evidence.", "拆开进程后，执行端可以单独重启，网页端继续提供服务。两个容器仍依赖同一台主机和同一份数据卷。部署本身还有另一道检查，项目所有者可以为受保护的生产环境设置评测门槛。发布检查把评测版本、基准用例和知识修订与这次部署关联起来。旧修订的报告仍可查阅；更新应用时，准入检查读取当前要求的评测证据。"),
        ],
      },
      { paragraphs: [
        copy("Copying a watch preserves its sources and keywords. A change to the schedule, recipient channel or write scope requires fresh owner approval. The stored source list can still be reused when a member chooses a different delivery destination.", "复制一项关注任务时可以沿用原来的来源和关键词。排期、接收渠道和写入范围的变更需要本人重新授权。因此成员可以复用一份整理好的信源，同时为新的投递对象单独设置权限。"),
        copy("A correction starts a related run. The earlier note retains its original citations and delivery receipt; the new run records the revised input, resulting note and its own receipt. Both records remain available from the history.", "更正已投递的笔记会产生一次关联运行。原笔记保留当时的引用和回执，新运行分别保存修订后的输入、笔记和投递回执。之后仍可以在历史记录里找到两个版本。"),
      ] },
    ),
  ],
};
