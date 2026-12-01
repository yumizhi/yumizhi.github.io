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
    title: t('The engines behind an EPUB collection', '合订本的处理引擎与文件结构'),
    description: t('The browser worker and Node CLI call the same TypeScript engine. The Python CLI has its own implementation. They exchange books through the EPUB package and the ownership record stored inside it.', '浏览器工作线程和 Node 命令行共用 TypeScript 引擎，Python 命令行有独立实现。两端通过 EPUB 文件包及内嵌的来源记录交换合订本。'),
    rows: [
      { name: t('Entry points', '入口'), tone: 'neutral', groups: [
        { name: t('TypeScript', 'TypeScript'), tone: 'control', section: 'runtimes', cells: [t('Browser worker', '浏览器工作线程'), t('Node CLI')] },
        { name: t('Python', 'Python'), tone: 'model', section: 'runtimes', cells: [t('Python CLI')] },
      ] },
      { name: t('Book structure', '书籍结构'), tone: 'control', section: 'inventory', cells: [t('Package manifest', '资源清单'), t('Spine order', '阅读顺序'), t('Navigation', '目录导航')] },
      { name: t('Operations', '归档操作'), tone: 'neutral', groups: [
        { name: t('Merge', '合订'), tone: 'native', section: 'merge', cells: [t('Volume paths', '分卷路径'), t('Resource pool', '资源池')] },
        { name: t('Split', '拆分'), tone: 'model', section: 'split', cells: [t('File ownership', '文件归属'), t('Link restoration', '引用还原')] },
      ] },
      { name: t('On disk', '文件产物'), tone: 'store', section: 'record', cells: [t('EPUB package', 'EPUB 文件包'), t('Embedded merge record', '内嵌合订记录')] },
    ],
    pillar: { name: t('Volume identity', '来源卷身份'), scope: t('Across book structure and operations', '贯穿书籍结构与归档操作'), cells: [t('Source path', '来源路径'), t('Reading order', '卷内顺序')], start: 2, end: 3, section: 'record' },
  },
  'personal-agent': {
    title: t('From a published application to a member’s workspace', '从应用发布到成员工作区'),
    description: t('Authors publish an application in Studio. A deployment binds that version to its resources and channels. Member requests and scheduled watches start runs against the deployment. Notes retain a path back to the run and its sources.', '作者在工作台发布应用，部署将该版本与可用资源及渠道绑定。成员请求和定时订阅都可触发运行。成员收到笔记后，可以追溯到本次执行及其引用来源。'),
    rows: [
      { name: t('Surfaces', '使用入口'), tone: 'neutral', cells: [t('Author Studio', '创作工作台'), t('Member web', '成员网页'), t('QQ / WeChat', 'QQ / 微信')], section: 'release' },
      { name: t('Application', '应用层'), tone: 'control', groups: [
        { name: t('Release', '发布'), tone: 'control', section: 'release', cells: [t('Draft', '草稿'), t('Published version', '已发布版本')] },
        { name: t('Deployment', '部署'), tone: 'model', section: 'release', cells: [t('Bound channels', '绑定渠道'), t('Resource grants', '资源授权')] },
      ] },
      { name: t('Execution', '执行层'), tone: 'native', section: 'request', cells: [t('Run admission', '运行登记'), t('Worker lease', '执行租约'), t('Step checkpoint', '步骤检查点')] },
      { name: t('Workspace', '成员工作区'), tone: 'model', section: 'delivery', cells: [t('Source references', '来源引用'), t('Notes', '笔记'), t('Inbox delivery', '收件箱投递')] },
      { name: t('Persistence', '持久化'), tone: 'store', section: 'records', cells: [t('SQLite'), t('Run history', '运行历史'), t('Delivery records', '投递记录')] },
    ],
    pillar: { name: t('Access scope', '访问范围'), scope: t('Deployment through delivery', '贯穿部署、执行与投递'), cells: [t('Owner', '所有者'), t('Member', '成员'), t('Resource', '资源'), t('Channel', '渠道')], start: 2, end: 4, section: 'delivery' },
  },
};
