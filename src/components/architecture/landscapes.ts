export type Project = 'originmark' | 'epub-toolkit' | 'personal-agent';
export type Language = 'en' | 'zh';
export type Label = { en: string; zh: string };
export const t = (en: string, zh = en): Label => ({ en, zh });
export type Tone = 'control' | 'native' | 'model' | 'store' | 'neutral';
export interface Group { name: Label; cells: Label[]; tone: Tone; section: string }
export interface Band { name: Label; tone: Tone; cells?: Label[]; groups?: Group[]; section?: string }
export interface Pillar { name: Label; scope: Label; cells: Label[]; start: number; end: number; section: string }
export interface Landscape { title: Label; description: Label; rows: Band[]; pillar: Pillar }
export const landscapes: Record<Project, Landscape> = {
  originmark: {
    title: t('OriginMark’s control and compute planes', 'OriginMark 的控制平面与计算平面'),
    description: t('Studio submits a job to the control plane. The chosen engine determines which worker can execute it. Both compute paths leave the execution record and its artifacts in shared storage.', '工作台将任务提交给控制平面，所选引擎决定哪些工作进程可以接单。两条计算路径都将执行记录和产物写入共用的存储设施。'),
    rows: [
      { name: t('Access', '接入层'), tone: 'neutral', section: 'studio', cells: [t('Web Studio', '网页工作台'), t('Python client', 'Python 客户端'), t('CLI', '命令行')] },
      { name: t('Applications', '应用层'), tone: 'control', section: 'studio', cells: [t('Generate', '生成'), t('Protect', '保护'), t('Verify', '验证'), t('Experiment', '实验')] },
      { name: t('Control plane', '控制平面'), tone: 'control', section: 'control', cells: [t('Job admission', '任务登记'), t('Engine selection', '引擎选择'), t('Dispatch', '派发')] },
      { name: t('Compute plane', '计算平面'), tone: 'neutral', groups: [
        { name: t('Native compute', '原生计算'), section: 'native', tone: 'native', cells: [t('Pillow · RGB8'), t('PyO3 · Rust'), t('Haar / DCT')] },
        { name: t('Model inference', '模型推理'), section: 'engines', tone: 'model', cells: [t('Model worker', '模型工作进程'), t('TIDE'), t('Neural payload engines', '神经载荷引擎')] },
      ] },
      { name: t('Publication', '发布'), tone: 'control', section: 'publication', cells: [t('Encode artifact', '编码产物'), t('Sign credential', '签署凭据'), t('Read back', '回读核验')] },
      { name: t('Infrastructure', '基础设施'), tone: 'store', section: 'storage', cells: [t('PostgreSQL'), t('RabbitMQ'), t('Object storage', '对象存储')] },
    ],
    pillar: { name: t('Execution identity', '执行身份'), scope: t('Control through publication', '贯穿登记、计算与发布'), cells: [t('Engine profile', '引擎配置'), t('Build identity', '构建标识'), t('Attempt fence', '尝试版本')], start: 3, end: 5, section: 'control' },
  },
  'epub-toolkit': {
    title: t('EPUB processing architecture', 'EPUB 处理架构'),
    description: t('Browser and Node share one implementation. The Python engine reads and writes the same archive format. Readers use the OPF and navigation, while splitters also consume the source records.', '浏览器和 Node 共用一套实现，Python 引擎可以读写相同的归档格式。阅读器通过包文档和目录打开合集，拆分器还要读取各卷的来源记录。'),
    rows: [
      { name: t('Entry points', '使用入口'), tone: 'neutral', section: 'runtimes', cells: [t('Browser workspace', '浏览器工作台'), t('Node CLI'), t('Python CLI')] },
      { name: t('Engines', '处理引擎'), tone: 'control', groups: [
        { name: t('TypeScript'), tone: 'control', section: 'runtimes', cells: [t('Worker · File / Blob', '工作线程 · File / Blob'), t('CLI · file streams', '命令行 · 文件流')] },
        { name: t('Python'), tone: 'model', section: 'runtimes', cells: [t('ZIP members', 'ZIP 成员'), t('File I/O', '文件读写')] },
      ] },
      { name: t('Publication', '出版物模型'), tone: 'neutral', section: 'inventory', cells: [t('Manifest IDs', '清单标识'), t('Ordered spine', '书脊顺序'), t('Contents tree', '目录层次')] },
      { name: t('Archive operations', '归档操作'), tone: 'native', groups: [
        { name: t('Merge', '合订'), tone: 'native', section: 'merge', cells: [t('Assign paths', '分配路径'), t('Pool binaries', '共享二进制资源'), t('Rewrite URLs', '改写引用')] },
        { name: t('Split', '拆分'), tone: 'model', section: 'split', cells: [t('Validate source', '校验来源记录'), t('Restore members', '恢复卷内文件'), t('Restore links', '还原引用')] },
      ] },
      { name: t('Archive', '归档文件'), tone: 'store', section: 'record', cells: [t('EPUB package and resources', '包文档与资源'), t('META-INF/epub-merge-tool.json')] },
    ],
    pillar: { name: t('Source identity', '来源卷身份'), scope: t('Preserved across engines', '跨引擎保存'), cells: [t('Original href', '原路径'), t('Merged href', '合订路径'), t('Edit position', '引用序号')], start: 2, end: 4, section: 'record' },
  },
  'personal-agent': {
    title: t('Agent applications and execution', '智能体系统总体架构'),
    description: t('Personal tasks can invoke a published application. Inside a project run, the worker advances the graph, the model runtime owns individual calls and the engine checkpoints completed steps in SQLite.', '个人日程可以调用已发布的应用。进入项目运行后，工作进程推进工作流，模型运行时承担具体调用，引擎把已完成的步骤写入 SQLite。'),
    rows: [
      { name: t('Access', '访问入口'), tone: 'neutral', cells: [t('Member workspace', '成员工作台'), t('Project Studio', '项目 Studio'), t('QQ / WeChat', 'QQ / 微信')], section: 'release' },
      { name: t('Domains', '业务域'), tone: 'control', groups: [
        { name: t('Personal workspace', '个人空间'), tone: 'model', section: 'delivery', cells: [t('Chat and sources', '对话与来源'), t('Schedules and watches', '日程与订阅')] },
        { name: t('Project applications', '项目应用'), tone: 'control', section: 'release', cells: [t('Agents and workflows', '智能体与工作流'), t('Versions and deployments', '版本与部署')] },
      ] },
      { name: t('Orchestration', '执行编排'), tone: 'control', section: 'request', cells: [t('Scheduler', '个人调度器'), t('Run coordination', '运行协调'), t('Workflow worker', '工作流执行器')] },
      { name: t('Execution', '运行环境'), tone: 'neutral', groups: [
        { name: t('Pi runtime', 'Pi 运行时'), tone: 'model', section: 'request', cells: [t('Model alias', '模型别名'), t('Step context', '步骤上下文'), t('Read tools', '读取工具')] },
        { name: t('Resources', '资源与连接器'), tone: 'native', section: 'records', cells: [t('Documents', '项目文档'), t('Connectors', '外部连接器'), t('Artifacts', '运行产物')] },
      ] },
      { name: t('Persistence', '持久化'), tone: 'store', section: 'records', cells: [t('SQLite'), t('Run history', '运行历史'), t('Checkpoints', '检查点'), t('Delivery receipts', '投递回执')] },
    ],
    pillar: { name: t('Access control', '权限与控制'), scope: t('Deployment to execution', '从部署到执行'), cells: [t('Resource grants', '资源授权'), t('Approvals', '操作审批'), t('Usage quotas', '调用配额')], start: 2, end: 4, section: 'delivery' },
  },
};
