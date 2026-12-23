import { t, type Label, type Project, type Tone } from './landscapes';

type Entry = readonly [Label, Label];
type Boundary = { name: Label; tone: Tone; entries: Entry[] };
type Diagram =
  | { type: 'components'; boundaries: Boundary[] }
  | { type: 'plate'; asset: 'lease' | 'book' }
  | { type: 'records'; columns: [Label, Label]; entries: Entry[] }
  | { type: 'native-interface' }
  | { type: 'volume-model' }
  | { type: 'deployment' }
  | { type: 'vector'; asset: 'ownership' | 'personal-agent' };
export interface Subject { id: string; title: Label; body: Label; detail?: Label; diagram: Diagram }
export const subjects: Record<Project, Subject[]> = {
  originmark: [
    { id: 'studio', title: t('The four Studio modes', '工作台的四种模式'),
      body: t('Each mode starts with a different input and asks for a different artifact. The mode describes the user’s intention. The engine and profile attached to the job describe the implementation that will carry it out.', '四个入口各自接收不同输入，交付不同产物。模式描述用户要完成的事；登记在任务中的引擎和配置则确定由哪种实现来完成。'),
      diagram: { type: 'components', boundaries: [
        { name: t('Create an artifact', '制作产物'), tone:'native', entries: [
          [t('Generate', '生成'),t('Use a prompt and a generation profile to produce an image.', '依据提示词与生成配置输出图像。')],
          [t('Protect', '保护'),t('Apply the selected protection profile to an existing file.', '按选定配置为已有文件加入保护。')]] },
        { name: t('Examine an artifact', '检查产物'), tone:'model', entries: [
          [t('Verify', '验证'),t('Read the uploaded artifact and report the evidence available in it.', '读取上传的产物，分别报告其中可核验的证据。')],
          [t('Experiment', '实验'),t('Compare verification behavior under selected image transformations.', '观察选定图像变换对核验结果的影响。')]] },
      ] } },
    { id: 'control', title: t('Job admission and durable dispatch', '任务登记与可靠派发'),
      body: t('The request fixes the engine, profile and build used for the job. PostgreSQL records the job and the message to be dispatched in one transaction. This leaves a recoverable instruction to publish even if the broker is briefly unavailable.', '请求确定本次任务采用的引擎、配置及构建版本。PostgreSQL 在同一事务中写入任务和待发送消息。即使消息队列短暂不可用，库中仍保留可继续派发的指令。'),
      detail: t("A broker message can be delivered twice. It carries the job identifier, so both consumers consult the same durable record. If an old owner finishes late, the attempt fence in that record determines whether its output can become the published result.", "消息可能重复送达。两名消费者拿到的是同一个任务编号，因此最终都要查到同一条持久记录。旧进程若在接管之后才返回，能否把输出登记为本次结果，取决于记录中的尝试版本。"),
      diagram: {type:'plate', asset:'lease'} },
    { id: 'native', title: t('From encoded image to native kernel', '从图像文件到原生算子'),
      body: t('A JPEG or PNG arrives as encoded bytes. Pillow decodes the image, applies its orientation and normalizes it to RGB8. Across the Python–Rust boundary the unit of work is now a buffer of pixels with explicit dimensions. Separate kernels embed or read the watermark and compute pixel errors.', '上传的 JPEG 或 PNG 是编码后的字节。Pillow 解码图像，按方向信息校正并统一为 RGB8。跨过 Python 与 Rust 的接口后，算子处理的是有明确宽高的像素缓冲区。嵌入、读取和像素误差计算分别由相应算子完成。'),
      detail: t("The first six bytes in the example represent two adjacent RGB pixels. The second row begins six bytes later. The constructor checks the supplied dimensions and length before any numerical kernel receives the borrowed view. Embedding returns pixels for encoding, while reading returns a validity flag and frame bytes.", "示例中，前六字节是横向相邻的两个 RGB 像素，第二行从偏移量 6 开始。构造函数先核对尺寸与长度，再把借用视图交给数值算子。嵌入操作返回待编码的像素，读取操作则返回有效性标记与帧字节。"),
      diagram: { type: 'native-interface' } },
    { id:'engines', title:t('Model inference and engine profiles','模型推理与引擎配置'),
      body:t('TIDE places a learned watermark during diffusion sampling. Its verifier partially inverts an image to measure the recovered signal. A payload engine has a different interface. It protects an existing image with a recoverable message. Routing by engine and profile keeps these two kinds of evidence interpretable.', 'TIDE 在扩散采样中加入学习得到的水印条件，核验时对图像进行部分反演，测量恢复信号。载荷引擎采用另一种接口，在已有图像中嵌入可读取的消息。任务记录具体引擎与配置，后续才能正确解释各自的核验结果。'),
      detail: t("Model identity matters at both ends of the job. Admission fixes the requested engine and configuration. The worker also records the implementation that answered. A score can then be interpreted with the preprocessing and calibration used for that model.", "任务的两端都涉及模型身份。登记时固定需要使用的引擎与配置，执行时还要记录实际应答的实现。这样，复核分数时才能找回该模型对应的预处理与标定条件。"),
      diagram:{type:'components',boundaries:[
        {name:t('TIDE · diffusion','TIDE · 扩散生成'),tone:'model',entries:[
          [t('Model process','模型进程'),t('Keeps one profile resident and owns the CUDA model.', '常驻进程持有 CUDA 模型，一次加载一个配置。')],
          [t('Scoring','计分'),t('Partial inversion yields a score. An external-image presence verdict needs matching calibration.', '部分反演产生分值。判断外来图像的水印存在性需要匹配的校准配置。')]]},
        {name:t('Neural payload engines','神经载荷引擎'),tone:'model',entries:[
          [t('Protection','保护'),t('A configured engine such as TrustMark embeds a payload in source pixels.', '由已配置的引擎（如 TrustMark）将载荷嵌入来源像素。')],
          [t('Verification','验证'),t('The corresponding reader attempts to recover the payload from the artifact.', '对应的读取器尝试从产物中恢复载荷。')]]},
      ]} },
    { id:'invocation', title:t('One model call across process boundaries', '跨进程的一次模型调用'),
      body:t('The worker routes a model job to the selected engine. A persistent model process can keep the model loaded across invocations. The invocation ID ties a returned response to a particular attempt. The worker must still hold the lease when it commits that response.', '工作进程将模型任务路由到选定引擎。常驻模型进程可在多次调用之间保留已加载的模型。调用标识将返回值对应到具体尝试，提交该返回值时，工作进程仍须持有有效租约。'),
      detail: t("While the resident child is computing, the parent waits on its pipe and can heartbeat the job. A timeout or mismatched response closes that transport. Restarting the child gives the next request a fresh pipe, so a buffered reply from the interrupted call cannot be consumed as the next result.", "常驻子进程计算时，父进程等待管道回信，并可继续为任务发送心跳。超时或标识不匹配会关闭这条通信通道。下一次调用重新启动子进程并建立管道，避免读取上次中断时积压的回执。"),
      diagram:{type:'records',columns:[t('Boundary','检查边界'),t('Guarantee enforced','保障的约束')],entries:[
        [t('Queue routing','队列路由'),t('Dispatches the job only to workers hosting the requested engine, profile and device class.', '仅将任务投递给具备对应引擎、配置与设备类型的工作进程。')],
        [t('Invocation ID','调用标识'),t('Pairs each pipe reply with one model call; any mismatch or timeout closes the pipe and restarts the child.', '将每次管道回执配对至单次模型调用；超时或标识不匹配即关闭管道并重启子进程。')],
        [t('Attempt lease','认领租约'),t('Only the worker holding the active claim version in PostgreSQL may commit the returned output.', '仅持有 PostgreSQL 中当前有效认领版本的工作进程可将返回结果提交为正式产物。')]]} },
    { id:'publication', title:t('Publication and verification evidence', '发布与核验证据'),
      body:t('Publication encodes the output, signs it when the profile calls for credentials, then reopens the final bytes. Verification reports each kind of evidence separately. A readable payload identifies a recovered message. It cannot establish who signed a credential.', '发布时先编码产物，按配置签署凭据，再重新打开最终文件核验。报告分别给出各类证据。可读取的载荷能说明恢复出了哪条消息；签署方的身份还需要凭据和信任信息。'),
      detail: t("The verifier reopens the signed output. A release digest taken before signing would describe different bytes from the file a recipient downloads. The manifest, signature and trust decision are therefore checked against the file actually delivered.", "核验器会重新打开签名后的文件。若在签名前计算发行摘要，摘要就会描述另一串字节，与收件人下载的文件不符。因此，清单读取、签名检查和信任判断都以实际交付文件为依据。"),
      diagram:{type:'records',columns:[t('Evidence','证据'),t('What the reader can establish','核验含义')],entries:[
        [t('Presence', '水印存在性'),t('The selected detector finds a watermark signal.', '所选检测器是否发现水印信号。')],
        [t('Payload', '水印载荷'),t('The reader recovers a token or message from the media.', '能否从媒体中恢复标识或消息。')],
        [t('Credential integrity', '凭据完整性'),t('The signed credential verifies against the artifact.', '签名凭据能否通过针对该文件的完整性验证。')],
        [t('Issuer trust', '签发方信任'),t('The issuer satisfies the configured trust policy.', '签发方是否符合配置的信任策略。')]]} },
    {id:'storage',title:t('Job records, messages and artifact bytes','任务记录、消息与产物字节'),
      body:t('A large image stays in object storage while the queue carries a small job identifier. Reading the database record gives the worker the selected execution identity and the references it needs. A retried delivery can therefore resolve the same job and input.', '大体积图像保存在对象存储，消息队列只需传递任务编号。工作进程根据数据库记录取出执行身份以及输入引用。重新派发时仍可找到同一任务与输入。'),
      diagram:{type:'records',columns:[t('Service','服务'),t('Responsibility','存储或传递的内容')],entries:[
        [t('PostgreSQL'),t('Job state, engine selection, attempts and pending dispatch records.', '任务状态、引擎选择、执行尝试以及待派发记录。')],
        [t('RabbitMQ'),t('Delivers a job identifier to an eligible consumer.', '向匹配的消费者投递任务编号。')],
        [t('Object storage','对象存储'),t('Holds the input and generated files referenced by the execution record.', '保存执行记录引用的输入文件与输出产物。')]]} },
  ],
  'epub-toolkit': [
    { id:'runtimes', title:t('Three entry points, two engines', '三个入口与两套引擎'),
      body:t('In the browser, a worker runs archive operations away from the interface. The Node CLI imports the same TypeScript engine. The Python command has a separate implementation. A saved collection carries the information the other engine needs to open and split it.', '浏览器将归档工作交给独立工作线程，界面仍可响应操作。Node 命令行直接调用同一套 TypeScript 引擎。Python 命令行有独立实现。保存后的合订本包含另一套引擎打开和拆分它所需的信息。'),
      diagram:{type:'components',boundaries:[
        {name:t('TypeScript'),tone:'control',entries:[
          [t('Browser worker','浏览器工作线程'),t('Receives a file job and returns output to the requesting pane.', '接收文件任务，再将产物交回发起请求的面板。')],
          [t('Node CLI'),t('Reads local inputs, invokes the engine and writes the resulting files.', '读取本地输入，调用引擎并写出结果文件。')]]},
        {name:t('Python'),tone:'model',entries:[
          [t('Python CLI'),t('Reads and writes the same EPUB and merge-record format on disk.', '在磁盘上读写同一格式的 EPUB 和合订记录。')]]},
      ]} },
    {id:'worker',title:t('The browser worker protocol','浏览器工作线程协议'),
      body:t('The interface passes a Blob and a request ID to the worker. Progress and final replies carry that same ID. An inspection returns a structured book report, a merge returns one named Blob and a split returns a list of named Blobs. The interface can associate each result with the operation that produced it.', '界面向工作线程传入 Blob 文件对象及请求编号。进度消息和最终回执都携带同一编号。检查操作返回结构化书籍报告，合订返回一个带文件名的 Blob，拆分则返回一组带文件名的 Blob。界面据此将结果归入发起操作。'),
      detail: t("The same filename may occur across selections. The request ID associates progress, errors and results with an individual operation. A merged Blob can become the input to a later split even though the two operations have different request IDs.", "不同操作可能涉及同名文件，线程回执用请求编号把进度、错误与结果归回一次具体操作。合订产生的 Blob 可以继续作为拆分输入，两次操作仍分别持有自己的请求编号。"),
      diagram:{type:'records',columns:[t('Message','消息'),t('Value across the worker boundary','跨线程传递的值')],entries:[
        [t('analyze'),t('One source file in. Book report and optional ordering key out.', '接收一个来源文件，返回书籍报告及可选排序键。')],
        [t('merge'),t('Ordered input files, options and output name in. One collection out.', '接收有序文件、选项与输出名，返回合订本。')],
        [t('split'),t('One recorded collection in. A list of named volume files out.', '接收含记录的合订本，返回带文件名的分卷列表。')]]} },
    {id:'inventory',title:t('Reading the source package','读取来源书包'),
      body:t('An EPUB is a ZIP package. Its central directory lists available entries, but their order in the ZIP does not define reading order. The package document identifies resources and the spine orders the chapters. Navigation adds the hierarchy shown in a reader’s contents pane.', 'EPUB 是 ZIP 文件包。中央目录列出了归档条目，条目在 ZIP 中的位置不能决定章节顺序。包文档标识各项资源，书脊给出阅读顺序，导航文档则补充阅读器目录所呈现的层级。'),
      diagram:{type:'records',columns:[t('Package structure','包内结构'),t('Information used by the engine','引擎读取的信息')],entries:[
        [t('Manifest','资源清单'),t('Resource identifier, path and declared media type.', '资源标识、路径以及声明的媒体类型。')],
        [t('Spine','书脊'),t('An ordered sequence of references to manifest items.', '按阅读顺序排列的清单项目引用。')],
        [t('Navigation','导航'),t('Nested labels and targets, including fragments inside chapters.', '嵌套的目录标题与目标，包括章节内部的锚点。')]]} },
    {id:'merge',title:t('Building the collection','编排合订本'),
      body:t('Two source books can both contain Text/chapter.xhtml. Their documents need distinct destinations before any relative links can be rewritten. Eligible binary resources can share one destination when both their media type and their byte digest match.', '两卷书都可能含有 Text/chapter.xhtml。引擎先为来源文档安排不同的目标位置，随后才能重新计算相对链接。对于可共用的二进制资源，媒体类型和内容摘要都相同时，可以写入同一目标。'),
      detail: t("In the sample both chapters begin with the same relative filename. Their distinct volume directories preserve the binding from each manifest ID to its document. Two navigation labels can subsequently resolve to one document without adding a second spine entry.", "样书的两份章节原本有相同的相对文件名，分卷目录保留清单标识与相应文档的关系。两个目录标题随后可以指向同一文档，书脊无需因此多放一项。"),
      diagram:{type:'plate', asset:'book'} },
    {id:'record',title:t('The embedded ownership record','内嵌的来源与归属记录'),
      body:t('The file META-INF/epub-merge-tool.json travels with the collection. Each volume has its own record. The record preserves relationships that a flat list of the merged files could no longer express.', 'META-INF/epub-merge-tool.json 随合订本一起保存，每个来源卷都有独立记录。多卷文件合并后，仅靠合订本的文件列表已经无法推回原有的归属关系。'),
      detail: t("File IDs are local to a source. Validation checks for duplicate IDs and for spine entries that do not resolve within that source. For split, each merged resource named by the record must also exist in the collection. A file list without these relationships would not be sufficient to reconstruct reading order.", "文件标识属于具体来源卷。记录校验会检查重复标识，也会检查书脊项能否在本卷找到对应文件。拆分时，记录指向的合订资源还必须确实存在。只保留一串路径，就会丢失恢复卷内阅读次序所需的关系。"),
      diagram:{type:'volume-model'} },
    {id:'split',title:t('Restoring a volume from shared bytes','从共享数据恢复分卷'),
      body:t('The splitter reads the embedded record and selects the files owned by the requested volume. It restores local names, references and reading order. The example follows one shared font back to two original names. An unrelated EPUB without this record does not describe an original collection to reconstruct.', '拆分器读取内嵌记录，取出目标卷拥有的文件，恢复本地名称、引用与阅读顺序。下图追踪同一份共享字体如何恢复为两个卷内名称。没有合订记录的普通 EPUB 不包含重建原始分卷所需的关系。'),
      detail: t("An eligible font can occupy one archive member while belonging to two source inventories. During splitting each inventory supplies its own output path. Original relative link spellings in CSS and XHTML are restored separately at their recorded occurrences.", "可共享的字体能够只占一个归档成员，同时归属两份原卷清单。拆分时，两份清单分别给出各自的输出路径。CSS 和 XHTML 中的原始相对引用另按出现位置还原。"),
      diagram:{type:'vector',asset:'ownership'} },
  ],
  'personal-agent': [
    {id:'release',title:t('Release and deployment','应用发布与部署'),
      body:t('Studio keeps the editable application draft apart from its published versions. A deployment selects a published version and binds the channels and resources available to it. A run records the version it resolved at admission, so later edits do not change a task already in progress.', '工作台将可编辑草稿与已发布版本分开保存。部署选择一个已发布版本，并绑定渠道和可用资源。运行登记时记下所解析到的版本，之后修改草稿不会改变进行中的任务。'),
      diagram:{type:'components',boundaries:[
        {name:t('Application definition','应用定义'),tone:'control',entries:[
          [t('Draft','草稿'),t('Editable instructions and workflow configuration.', '可编辑的指令与工作流配置。')],
          [t('Published version','已发布版本'),t('A fixed definition that a deployment can select.', '可供部署选择的一份固定定义。')]]},
        {name:t('Deployment','部署'),tone:'model',entries:[
          [t('Channel bindings','渠道绑定'),t('Connect member-facing entry points to the application.', '将成员可用入口连接到应用。')],
          [t('Resource grants','资源授权'),t('Specify which resources the deployed application may use.', '确定已部署应用可以使用的资源。')]]},
      ]} },
    {id:'request',title:t('A member request across the runtime','成员请求的运行时序'),
      body:t('A request enters through a bound application. The worker claims the run and follows the pinned workflow. Each committed checkpoint saves the result of one step. When the workflow includes delivery, the member receives a note tied to the same run.', '请求从已绑定的应用进入。工作进程认领运行，按固定版本的流程执行。每个已提交的检查点保存一个步骤的结果。如果流程包含投递，成员会收到与这次运行对应的笔记。'),
      diagram:{type:'vector',asset:'personal-agent'} },
    {id:'recovery',title:t('Checkpoints, approval and reconciliation','检查点、审批与结果核对'),
      body:t('A checkpoint gives a replacement worker a durable place to resume. Approval suspends progress until a decision arrives. If an external action has already been sent and its response is lost, repeating the action could duplicate its effect. The run enters reconciliation so the outcome can be checked.', '检查点为接手的工作进程提供持久恢复位置。需要审批时，流程等待决定。若外部动作已经发出但回执丢失，重复操作可能产生第二次副作用。此时运行进入核对状态，以确认原动作的实际结果。'),
      detail: t("Consider an external write dispatched just before the worker stops. A missing acknowledgement leaves two possible histories at the receiver. The stored dispatch record is sufficient to identify the action for reconciliation. A committed local checkpoint, by contrast, can be read directly when execution resumes.", "设工作进程在派发外部写入后立即停止。缺少回执时，外部接收方可能已经执行，也可能尚未接收。持久化的派发记录能定位该核对哪次操作；已经提交到本地的检查点则可以在恢复时直接读取。"),
      diagram:{type:'records',columns:[t('Step outcome','步骤状态'),t('Recovery behavior','恢复行为')],entries:[
        [t('Committed checkpoint','已提交检查点'),t('A replacement worker reads the saved step result directly and advances to the next eligible node.', '接手的工作进程直接读取已保存的步骤结果，并推进至下一可执行节点。')],
        [t('Pending approval','等待审批'),t('No external side effect has been sent; the step remains parked without holding a worker lease.', '尚未发出外部副作用，步骤静默挂起等待决定，不占用工作进程租约。')],
        [t('Dispatched external write','已派发外部写入'),t('A missing receipt moves both step and run to uncertain so an operator reconciles against the remote record instead of replaying.', '回执丢失时将步骤与运行置为结果待核对，交由人工按派发记录与远端对齐而不盲目重放。')]]} },
    {id:'watch',title:t('Scheduled watches and pending items','定时关注任务与待投递条目'),
      body:t('A watch remembers the URLs already seen for that task. It fingerprints the title and summary of each item. If the same URL returns with changed text, the item becomes pending again. Pending items remain available across polling cycles, including a poll during quiet hours.', '每个关注任务记录自己见过的网址，并为标题与摘要计算内容指纹。同一网址的文字变化时，该项会再次进入待投递集合。待投递项可以跨轮询周期保留，因此免打扰时段读到的材料也能延后处理。'),
      detail: t("An unchanged item that was deferred overnight can still be selected the next morning. The pending flag survives the poll. If the owner removes that source in the meantime, selection clears the pending flag after checking the source and endpoint again.", "夜间延后的条目即使内容没有变化，次日仍可能被选中，因为轮询会保留待投递标记。若这期间所有者移除了来源，筛选阶段重新核对来源和端点后，会清除等待标记。"),
      diagram:{type:'records',columns:[t('Poll event','轮询事件'),t('Item state & fingerprint rule','条目状态与指纹规则')],entries:[
        [t('First seen (quiet hours)','首次发现（免打扰时段）'),t('Records URL, first-seen time and title/summary fingerprint A; stays pending until the delivery window opens.', '记录网址、首次发现时间及标题/摘要指纹 A，保持待投递直至进入投递窗口。')],
        [t('Unchanged repeat poll','内容未变的重复轮询'),t('Fingerprint A matches; delivered items stay delivered while deferred items keep their pending flag.', '指纹 A 未变；已投递条目不再重发，静默期延后的条目则保留待投递标记。')],
        [t('Revised title or summary','标题或摘要修订'),t('New fingerprint B marks a delivered URL pending again while preserving queue order for items still waiting.', '新指纹 B 使已投递网址重新进入待投递；仍在队列中的条目更新指纹并保留原排队顺序。')],
        [t('Source removed before send','投递前移除来源'),t('Pre-delivery recheck clears the pending flag for removed or hidden sources before assembling the digest.', '投递前复核来源与隐藏列表，移出范围的条目直接清除待发标记。')]]} },
    {id:'delivery',title:t('From a source to the member’s inbox','从资料来源到成员收件箱'),
      body:t('A connector reads within its resource grant. The resulting note keeps references to the material used. Delivery resolves the intended recipient and checks channel access again, because a binding that admitted an earlier request may have changed.', '连接器在授权范围内读取资源，生成的笔记保留所用材料的来源引用。投递时再次解析接收者并核验渠道权限，因为先前接收请求的绑定关系可能已经变化。'),
      detail: t("A citation identifies the source passage. The run reference identifies the execution that selected it. The delivery record identifies the recipient and the attempted handoff. Keeping these links separately lets a maintainer trace a missing message without regenerating a finished note.", "引文标识来源段落，运行引用标识挑选它的执行过程，投递记录则标识接收者与交付尝试。分开保留这三项关系，维护者便能追查消息为何没有送达，而不必重新生成已经完成的笔记。"),
      diagram:{type:'records',columns:[t('Record','记录'),t('Retained relationship','保留的关系')],entries:[
        [t('Source excerpt','原文摘录'),t('Page and section locate the passage used by the run.', '页码和小节标识本次运行采用的原文。')],
        [t('Member artifact','成员产物'),t('The note retains its citations and a reference to the producing run.', '笔记保存引文与生成它的运行引用。')],
        [t('Delivery record','投递记录'),t('The destination and outcome belong to this delivery of that artifact.', '目标与回执描述该产物的这一次投递。')]]} },
    {id:'deployment',title:t('Running the worker on a host','主机上的工作进程'),
      body:t('The default Compose setup runs the web service and its execution loop in one container. The enterprise Compose overlay sets the web process to external-worker mode and starts a second container from the same image. Both mount the same data volume. A claim in the database determines which worker owns the run.', '默认 Compose 配置在同一容器内运行网页服务和执行循环。企业版叠加配置将网页服务切换为外部工作进程模式，并用同一镜像启动第二个容器。两个容器挂载同一数据卷，数据库中的认领记录决定运行归属。'),
      diagram:{type:'deployment'} },
    {id:'records',title:t('The persistent execution record','持久化的执行记录'),
      body:t('SQLite holds the application and execution records. Several kinds of identity survive beyond a worker’s lifetime. Together they let a member follow a delivered note back to its inputs, and let an operator determine where execution stopped.', 'SQLite 保存应用与运行记录。若干种身份在工作进程退出后仍然存在，成员可从已投递笔记追溯到输入，维护者也可定位执行停下的位置。'),
      diagram:{type:'records',columns:[t('Record','记录'),t('Relationship','关联对象')],entries:[
        [t('Deployment','部署'),t('Selects a published application version and its resource bindings.', '关联已发布的应用版本及资源绑定。')],
        [t('Run','运行'),t('Pins the version and records the requesting context.', '固定执行版本，保存发起请求的上下文。')],
        [t('Checkpoint','检查点'),t('Belongs to a run and captures a completed step.', '属于某次运行，保存已完成步骤的结果。')],
        [t('Delivery','投递'),t('Associates the delivered artifact and recipient with the originating run.', '将产物和接收者与发起此次投递的运行关联。')]]} },
  ],
};
