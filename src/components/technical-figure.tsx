'use client';

import Link from 'next/link';
import { useLanguage } from './language';
import { PaperFeature } from './paper-feature';

const figures = {
  '01-originmark-landscape': {
    id: 'originmark-architecture', height: 591, overview: true,
    en: ['OriginMark system architecture', 'Studio and FastAPI share operation services, compute adapters and file storage.', 'A run records the requested operation and profile. Its artifacts identify the bytes processed by the selected engine, so a verification report can refer back to a particular file.'],
    zh: ['OriginMark 系统架构', 'Studio 与 FastAPI 共用操作服务、计算适配器和文件存储。', '运行记录保存请求的操作与算法配置，产物记录标明引擎处理的文件。核验报告可以沿着这两层关联查到具体文件及其处理过程。'],
  },
  '02-originmark-engine-runtimes': {
    id: 'engine-runtimes', height: 436,
    en: ['Engine execution environments', 'Classical CPU operators, a resident TrustMark process, a PixelSeal GPU batch and a file-based TIDE runner.', 'A timeout can end a TrustMark child process. PixelSeal keeps a request identity across a batch. TIDE exchanges files with its pinned research environment. The worker checks the execution claim before publishing results from any of these paths.'],
    zh: ['水印引擎的执行环境', '经典 CPU 算子、TrustMark 常驻进程、PixelSeal 的 GPU 批次与 TIDE 文件接口并列。', 'TrustMark 超时后可以单独终止子进程。PixelSeal 合批后仍按请求编号返回结果。TIDE 通过文件调用固定版本的研究环境。各条路径的结果都要由工作进程核对执行权后才能发布。'],
  },
  '03-originmark-signed-release': {
    id: 'originmark-signed-release', height: 435,
    en: ['Publishing a signed image', 'A candidate PNG and its signed copy go through separate checks before a release is committed.', 'The illustrated PNG stands for a file at two stages. The worker reads the watermark again from the signed bytes. The database commit binds the release to the digest of those bytes after checking the worker’s lease.'],
    zh: ['签名图像的发布校验', '候选 PNG 与签名副本分别接受检查，发布记录在事务提交后生效。', '图像图标示意同一文件的两个阶段。工作进程从签名件重新读出水印，随后在事务内核对租约，将发布记录绑定到这份文件的摘要。'],
  },
  '04-agent-landscape': {
    id: 'personal-agent-architecture', height: 558, overview: true,
    en: ['Personal Agent system architecture', 'Personal conversations and scheduled tasks sit alongside versioned project applications, above orchestration, runtime and storage.', 'A member can invoke a published application directly or through a personal schedule. The deployment scopes its resources, the workflow advances by saved steps, and Pi handles a model turn within that execution.'],
    zh: ['Personal Agent 系统架构', '个人会话和日程与项目应用并列，下方是编排、运行时和持久化层。', '成员可直接调用已发布的应用，也可通过个人日程调用。部署限定应用可用的资源，工作流按已保存的步骤推进，Pi 在其中承担一次模型调用。'],
  },
  '05-agent-context-assembly': {
    id: 'personal-context-assembly', height: 421,
    en: ['Context for a personal conversation', 'The runtime selects eligible tasks, memories and conversation turns under a shared budget, then restores the order of selected turns.', 'The two most recent turns have priority among history candidates. Selected history initializes Pi’s messages. Task and memory notes accompany the current request. Segment lengths are illustrative.'],
    zh: ['个人会话的上下文组装', '运行时按预算筛选任务、记忆和历史轮次，再按时间还原选中的对话。', '筛选会话历史时，最近两个轮次优先。选中的历史消息用于初始化 Pi，任务与记忆则作为资料随本次请求传入。图中条带长度为示意。'],
  },
  '06-agent-durable-execution': {
    id: 'agent-run-link', height: 363,
    en: ['A scheduled application across a restart', 'A persisted link connects the same schedule occurrence and application run before and after the scheduler restarts.', 'The parent waits while the project worker commits its steps. On restart the scheduler follows the stored link, checks the child’s outcome, then rechecks access before delivery. Intervals show event order.'],
    zh: ['跨重启的应用调度', '调度器重启前后，同一条持久化记录关联日程实例与应用运行。', '父任务等待期间，项目工作进程逐步提交结果。调度器重启后沿已保存的关联读取子运行状态，投递前再次检查访问权。横向间隔表示事件先后。'],
  },
  '07-epub-landscape': {
    id: 'epub-toolkit-architecture', height: 459, overview: true,
    en: ['EPUB Toolkit system architecture', 'The web worker and Node CLI share a TypeScript engine. The Python CLI implements the same exchange format independently.', 'The implementations exchange a readable EPUB 3 containing its merge record. Another engine can open the collection and recover the source volumes after the producing process exits.'],
    zh: ['EPUB Toolkit 系统架构', '浏览器工作线程和 Node 命令行共用 TypeScript 引擎，Python 命令行独立实现相同的交换格式。', '两套实现以一份内嵌合订记录的 EPUB 3 文件交接。生成文件的进程退出后，另一套引擎仍能打开合集，从中恢复来源卷。'],
  },
  '08-epub-resource-roundtrip': {
    id: 'epub-resource-roundtrip', height: 488,
    en: ['Resource paths through merge and split', 'Two chapter paths remain distinct, two stylesheets reference one shared image, and both source volumes recover their own paths.', 'Paths are abbreviated. Both volumes contribute a mapping for pixel.png even though the archive stores its bytes once. Each stylesheet’s reference edits belong to its own source volume.'],
    zh: ['合订与拆分中的资源路径', '两份同名章节分开存储，两份样式表引用同一张图像，拆分后各卷恢复自己的路径。', '图中路径已缩写。两卷各自保留 pixel.png 的来源映射，因此只存一份图像字节也能还原两个文件。样式表的逐处引用改写记录归各自的来源卷所有。'],
  },
  '09-originmark-classical-watermark': {
    id: 'classical-dct', height: 433,
    en: ['Embedding and reading a DCT watermark', 'An eight-by-eight luminance block supplies coefficient (2, 1). Even and odd quantization levels encode bits of a repeated frame.', 'The block and quantization positions are schematic. Repetitions let the reader pool several observations per bit before checking the CRC of the recovered 96-bit token.'],
    zh: ['DCT 水印的嵌入与读取', '每个 8 × 8 亮度块提供一个 (2, 1) 系数，用偶数或奇数量化级表示重复帧中的一位。', '像素块与量化位置为示意。图像中重复写入消息帧，使解码器能为每个比特汇集多次观测，再用 CRC 检查恢复出的 96 位载荷标识。'],
  },
} as const;

export type TechnicalFigureName = keyof typeof figures;

export function TechnicalFigure({ name }: { name: TechnicalFigureName }) {
  const { language } = useLanguage();
  const spec = figures[name];
  const project = 'overview' in spec ? spec.id.replace(/-architecture$/, '') : null;
  return <PaperFeature id={spec.id} illustration={'overview' in spec ? 'overview' : 'detail'}
    image={'/images/technical-figures/' + name + '.' + language + '.svg'} width={1080} height={spec.height}
    title={{ en: spec.en[0], zh: spec.zh[0] }} alt={spec[language][1]} caption={<>{spec[language][2]}{project && <> <Link className="architecture-reference" href={'/projects/' + project + '/architecture/'}>{language === 'zh' ? '架构详解' : 'Architecture details'}</Link></>}</>} />;
}
