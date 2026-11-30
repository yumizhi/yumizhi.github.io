'use client';

import { useEffect, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { useReducedMotionPreference } from './use-reduced-motion-preference';
import { Pause, Play } from 'lucide-react';
import { StaticMeshGradient } from '@paper-design/shaders-react';
import { useTheme } from 'next-themes';
import { Localized, useLanguage } from './language';
import './apple-canvas.css';

export type ProjectVisualKind = 'originmark' | 'epub-toolkit' | 'personal-agent';

type Bi = { en: string; zh: string };
type ModuleItem = { name: Bi; detail: Bi };
type LayerSpec = {
  id: string;
  tag: Bi;
  title: Bi;
  summary: Bi;
  modules?: ModuleItem[];
  note: Bi;
};

type ArchSpec = {
  kicker: Bi;
  title: Bi;
  caption: Bi;
  top: LayerSpec;
  left: LayerSpec;
  right: LayerSpec;
  bottom: LayerSpec;
};

const lightMesh = ['#fbfbfd', '#ede8f3', '#f7f6fa', '#f1edf5'];
const darkMesh = ['#16161c', '#261d2e', '#1b1a23', '#17161e'];

const specs: Record<ProjectVisualKind, ArchSpec> = {
  originmark: {
    kicker: { en: 'OriginMark · Layered Architecture', zh: 'OriginMark · 分层系统架构' },
    title: {
      en: 'Control orchestration, native media core & neural compute',
      zh: '业务控制层、Rust 原生媒体层与神经推理层',
    },
    caption: {
      en: 'Each layer isolates a distinct workload profile: Python/TypeScript coordinates state, Rust handles bounded-memory byte pipelines, GPU workers batch neural inference, and PostgreSQL claim-version leases fence publication.',
      zh: '各层严格隔离不同形态的负载：控制层编排事务与版本路由，Rust 层执行有界内存字节管线，GPU 层承载神经生成与检测，底层以 PostgreSQL 租约围栏收口状态一致性。',
    },
    top: {
      id: 'control',
      tag: { en: 'LAYER 01 · CONTROL PLANE', zh: '第一层 · 业务控制与编排层' },
      title: { en: 'Python FastAPI · TypeScript Studio', zh: 'Python FastAPI 服务与 TypeScript 工作台' },
      summary: {
        en: 'Authentication, immutable input snapshots, version routing, and real-time event streaming—never decodes pixels or holds model weights.',
        zh: '统一管理身份鉴权、不可变输入快照、检测配置版本路由与断线可恢复的事件流，不直接解码像素或持有模型权重。',
      },
      note: {
        en: 'Control Plane: records immutable Run, Job, and Outbox entries atomically before dispatching compute.',
        zh: '控制编排层：在单事务内原子写入运行记录、输入哈希与 Outbox 消息，再异步派发底层计算。',
      },
    },
    left: {
      id: 'native',
      tag: { en: 'LAYER 02A · NATIVE COMPUTE', zh: '第二层（左） · Rust 原生媒体核心' },
      title: { en: 'Bounded-Memory Rust Media Pipeline', zh: '有界内存 Rust 媒体管线与 SDK' },
      summary: {
        en: 'Deterministic container decoding, canonical sRGB normalization, and post-signing C2PA byte re-verification.',
        zh: '执行严格的容器尺寸上限守卫、标准 sRGB 归一化与 C2PA 签名后的最终交付字节复核。',
      },
      modules: [
        { name: { en: 'Decode & Guard', zh: '头校验与归一化' }, detail: { en: 'Dimension caps & sRGB buffer', zh: '拦截解压炸弹 · 标准像素缓冲' } },
        { name: { en: 'Classical Marks', zh: '传统频域水印' }, detail: { en: 'Zero-copy DWT / DCT slice', zh: '共享只读切片 · 零拷贝读写' } },
        { name: { en: 'SIMD Metrics', zh: 'SIMD 质量度量' }, detail: { en: 'Parallel PSNR & SSIM', zh: 'Rayon 多核并行指标计算' } },
        { name: { en: 'C2PA & WASM', zh: 'C2PA 验签与跨端复用' }, detail: { en: 'BLAKE3 digest & native SDK', zh: '像素摘要比对 · WASM 绑定' } },
      ],
      note: {
        en: 'Native Compute: shares one normalized sRGB buffer zero-copy across watermark, transform, and SIMD stages.',
        zh: '原生媒体层：单次解码后在水印、几何变换与 SIMD 指标间零拷贝共享标准像素切片，消除跨语言拷贝。',
      },
    },
    right: {
      id: 'neural',
      tag: { en: 'LAYER 02B · NEURAL COMPUTE', zh: '第二层（右） · 神经计算推理层' },
      title: { en: 'Isolated GPU & Subprocess Runtimes', zh: '隔离的 PyTorch / CUDA 推理运行时' },
      summary: {
        en: 'Runs in-generation diffusion watermarking and calibrated neural detectors in isolated tensor environments.',
        zh: '在相互隔离的受控张量环境中运行扩散生成时水印、动态微批检测与常驻子进程适配器。',
      },
      modules: [
        { name: { en: 'TIDE Engine', zh: 'TIDE 生成与反演' }, detail: { en: 'Pinned trajectory & inversion', zh: '锁定采样超参 · 空提示词反演' } },
        { name: { en: 'PixelSeal · Ray', zh: 'PixelSeal 微批服务' }, detail: { en: 'Dynamic GPU micro-batching', zh: 'Ray Serve 动态请求凑批' } },
        { name: { en: 'TrustMark Worker', zh: 'TrustMark 隔离进程' }, detail: { en: 'Timeout-killable subprocess', zh: '常驻 CPU 子进程 · 超时可控' } },
        { name: { en: '1% FPR Profiles', zh: '分布校准配置库' }, detail: { en: 'Cohort-pinned cutoffs', zh: '按编码分布绑定判定阈值' } },
      ],
      note: {
        en: 'Neural Compute: micro-batches GPU detector requests and evaluates TIDE against calibrated 1% FPR profiles.',
        zh: '神经计算层：通过 Ray Serve 凑批提升 GPU 利用率，并按显式校准配置输出独立的频谱与载荷证据。',
      },
    },
    bottom: {
      id: 'storage',
      tag: { en: 'LAYER 03 · DURABLE INFRASTRUCTURE', zh: '第三层 · 持久化存储与租约基础设施' },
      title: {
        en: 'PostgreSQL (Fenced Leases & Outbox) · RabbitMQ · Object Storage',
        zh: 'PostgreSQL（租约围栏与 Outbox） · RabbitMQ · 内容寻址对象存储',
      },
      summary: {
        en: 'Artifacts upload first; conditional SQL updates verify claim_version and active lease before exposing release records.',
        zh: '产物先写入不可变对象存储，再凭有效 claim_version 与租约条件提交数据库，彻底拦截过期慢节点的脏写覆盖。',
      },
      note: {
        en: 'Durable Layer: conditional lease-fenced commits prevent late GPU workers from overwriting retried jobs.',
        zh: '持久化底座：以 PostgreSQL 条件更新作为写围栏，确保超时重排场景下发布记录与产物哈希严格一致。',
      },
    },
  },

  'epub-toolkit': {
    kicker: { en: 'EPUB Toolkit · Layered Compiler Architecture', zh: 'EPUB Toolkit · 分层可逆归档架构' },
    title: {
      en: 'Unified client/CLI surfaces, archive compiler & round-trip contract',
      zh: '跨端交互层、确定性归档编译核心与双向契约底座',
    },
    caption: {
      en: 'Browser Web Workers, Node.js, and the independent Python CLI all compile against the same reversible EPUB 3 archive specification without blocking UI threads or losing volume boundaries.',
      zh: '离线浏览器工作台、Node.js 与独立 Python 命令行共用同一套可逆 EPUB 3 归档规范，在保持界面零卡顿的同时实现多卷无损往返。',
    },
    top: {
      id: 'surface',
      tag: { en: 'LAYER 01 · UNIFIED WORKSPACE & CLI', zh: '第一层 · 跨端工作台与命令行入口' },
      title: { en: 'Offline Browser PWA · Node.js CLI · Python CLI', zh: '离线浏览器工作台 · Node.js CLI · Python CLI' },
      summary: {
        en: 'Drag-and-drop volume ordering, grouped or continuous TOC preview, and epoch-fenced Web Worker task cancellation.',
        zh: '提供分卷拖拽排序、按卷分组或连续目录即时预览，并通过单调递增的 Epoch 围栏管理工作线程取消与重启。',
      },
      note: {
        en: 'Workspace Layer: queues parse only kilobyte XML summaries on drop so reordering stays smooth at 60 fps.',
        zh: '交互与调度层：入队阶段仅解析数 KB 的包结构摘要，维持 60fps 流畅排序，取消任务时立即终止旧 Worker。',
      },
    },
    left: {
      id: 'package',
      tag: { en: 'LAYER 02A · PACKAGE & ASSET CORE', zh: '第二层（左） · 包结构与资源池化核心' },
      title: { en: 'Lazy ZIP Reader & Content-Hash Asset Pool', zh: '按需解压归档器与内容寻址资源池' },
      summary: {
        en: 'Isolates colliding chapter paths per volume while deduplicating identical fonts and illustrations across volumes.',
        zh: '为各卷分配独立命名空间以消除同名章节覆盖，并对同媒体类型的相同二进制资源做哈希池化共享。',
      },
      modules: [
        { name: { en: 'Central Directory', zh: '中央目录懒加载' }, detail: { en: 'Sequential export inflation', zh: '导出时才逐卷按需解压大图' } },
        { name: { en: 'OPF 2/3 & Nav', zh: 'OPF 2/3 与导航解析' }, detail: { en: 'NCX & XHTML TOC AST', zh: '兼容 NCX 与 EPUB 3 目录树' } },
        { name: { en: 'Namespace Isolation', zh: '分卷路径空间隔离' }, detail: { en: 'v1/ & v2/ collision guard', zh: '彻底消除 chapter01 同名冲突' } },
        { name: { en: 'Binary Deduplication', zh: '重型字体插图池化' }, detail: { en: 'Byte-identical asset sharing', zh: '多卷共享字体仅存储一份' } },
      ],
      note: {
        en: 'Package Core: namespaces per-volume documents while storing byte-identical CJK fonts and shared images once.',
        zh: '包与资源核心：隔离各卷文档路径，同时按内容哈希合并重复的十几 MB 中文字体与公共插画。',
      },
    },
    right: {
      id: 'rewriter',
      tag: { en: 'LAYER 02B · REFERENCE & GUARD CORE', zh: '第二层（右） · 引用重写与合规校验核心' },
      title: { en: 'Single-Pass Relative URI Rewriter & Validator', zh: '单遍相对引用重写器与快速失败守卫' },
      summary: {
        en: 'Rewrites relocated XHTML, SVG, NCX, and CSS url() links cleanly without double percent-decoding bugs.',
        zh: '统一重写跨目录层级的 XHTML、SVG、NCX 与 CSS url() 引用，严格执行单次 URI 编解码契约。',
      },
      modules: [
        { name: { en: 'Single-Pass Codec', zh: '单进单出 URI 编解码' }, detail: { en: 'Preserves %25, CJK & #hash', zh: '保留百分号、中文与页内锚点' } },
        { name: { en: 'CSS Depth Resolver', zh: '样式表跨层级寻址' }, detail: { en: 'Recomputes ../ relative urls', zh: '精确重算池化资源的相对路径' } },
        { name: { en: 'Dangling Link Guard', zh: '缺失引用快速失败' }, detail: { en: 'Halts broken archives early', zh: '导出前拦截损坏 XML 与空引用' } },
        { name: { en: 'Format Boundary', zh: '版式支持边界校验' }, detail: { en: 'Reflowable EPUB 2/3 check', zh: '识别并拦截不支持的固定版式' } },
      ],
      note: {
        en: 'Rewriter Core: resolves percent-encoded links against literal POSIX ZIP entries in a single lossless pass.',
        zh: '引用重写核心：剥离查询与锚点后仅做单次解码寻址，彻底根治重复解码导致的文件名损坏。',
      },
    },
    bottom: {
      id: 'contract',
      tag: { en: 'LAYER 03 · BIDIRECTIONAL ARCHIVE CONTRACT', zh: '第三层 · 可逆合订本与跨语言拆书契约' },
      title: {
        en: 'Omnibus EPUB 3 + META-INF/epub-toolkit-merge.json ⇄ Restored Volumes',
        zh: 'EPUB 3 合订本 + 内嵌 merge-record.json ⇄ 无损还原独立分卷',
      },
      summary: {
        en: 'Stores literal source OPF paths, spine sequences, and asset maps inside the book so both TS and Python CLIs split cleanly.',
        zh: '随书内嵌各卷原始字面 OPF 路径、阅读顺序与双向资源映射，合订本与拆回原卷均独立通过 EPUBCheck 校验。',
      },
      note: {
        en: 'Archive Contract: embedded merge metadata enables byte-accurate volume recovery years later without sidecar files.',
        zh: '双向归档底座：无需任何外部辅助文件，浏览器端与 Python 命令行均可按内嵌记录精确拆回独立原卷。',
      },
    },
  },

  'personal-agent': {
    kicker: { en: 'Personal Agent · Layered Runtime Architecture', zh: 'Personal Agent · 分层持久化运行时架构' },
    title: {
      en: 'Multi-channel identity, SQLite checkpoint engine & scoped agent turns',
      zh: '多端身份编排层、SQLite 检查点内核与受限智能体运行时',
    },
    caption: {
      en: 'Workflow state lives in transactional SQLite checkpoints rather than ephemeral model context windows, guaranteeing crash-safe resume, human write gates, and group-chat privacy.',
      zh: '将工作流状态沉淀在事务性 SQLite 检查点而非易失的模型上下文中，在单机自托管环境下同时保障断点续跑、外部写入审批与群聊隐私隔离。',
    },
    top: {
      id: 'ingress',
      tag: { en: 'LAYER 01 · CHANNELS & AUTHORING STUDIO', zh: '第一层 · 多端渠道接入与 Studio 编排层' },
      title: { en: 'Web Inbox · QQ · WeChat · Visual Workflow Studio', zh: '网页收件箱 · QQ · 微信 · Studio 可视化编排器' },
      summary: {
        en: 'Resolves bound member identities, quiet-hour schedules, and immutable published application snapshots.',
        zh: '统一解析绑定成员身份、排期与免打扰规则；作者发布不可变应用快照后，草稿修改绝不影响线上定时运行。',
      },
      note: {
        en: 'Ingress & Studio: separates live version-pinned schedules from mutable workflow drafts under explicit member identity.',
        zh: '接入与编排层：将成员个人排期与锁定版本的应用快照绑定，确保日常草稿迭代与生产执行互不干扰。',
      },
    },
    left: {
      id: 'durable',
      tag: { en: 'LAYER 02A · DURABLE WORKFLOW CORE', zh: '第二层（左） · SQLite 持久化工作流核心' },
      title: { en: 'Lease-Fenced Scheduler & Step Checkpoints', zh: '租约调度器与事务性步骤检查点引擎' },
      summary: {
        en: 'Links scheduled occurrences idempotently to child runs and suspends external writes cleanly to disk.',
        zh: '通过唯一幂等键关联父排期与子运行，并在遇到外部写入时零线程占用落盘挂起，等待人工确认。',
      },
      modules: [
        { name: { en: 'Idempotent Run Link', zh: '父子运行幂等绑定' }, detail: { en: 'Re-attaches after restart', zh: '进程重启自动续接既有子运行' } },
        { name: { en: 'Step Lease Token', zh: '步骤租约令牌校验' }, detail: { en: 'Prevents stale worker commits', zh: '事务内核验令牌防并发脏写' } },
        { name: { en: 'Write Approval Gate', zh: '外部写入审批门控' }, detail: { en: 'Zero worker hold while paused', zh: '挂起期间释放全部工作线程' } },
        { name: { en: 'Audited Re-runs', zh: '纠错重跑与双份留档' }, detail: { en: 'Preserves prior report & receipt', zh: '修正重跑保留历史报告与新回执' } },
      ],
      note: {
        en: 'Durable Core: checkpoints every step in SQLite so restarts and four-hour human approval pauses never lose progress.',
        zh: '持久化内核：每步结果原子写入 SQLite，即便服务中途重启或人工数小时后才点批准，也能从下一节点无缝续跑。',
      },
    },
    right: {
      id: 'runtime',
      tag: { en: 'LAYER 02B · SCOPED AGENT RUNTIME', zh: '第二层（右） · 权限受限的智能体运行时' },
      title: { en: 'Stateless Pi Turn Adapter & Feed Diff Poller', zh: '无状态 Pi 模型回合与确定性增量抓取器' },
      summary: {
        en: 'Deduplicates upstream sources deterministically first, then runs bounded model turns with snapshot-scoped tools.',
        zh: '先对订阅源执行确定性指纹去重，再在当前部署快照授权的只读工具集与上下文预算内执行单轮推理。',
      },
      modules: [
        { name: { en: 'Feed Fingerprinting', zh: '订阅源指纹去重' }, detail: { en: 'arXiv / RSS / Release diffs', zh: '无模型解读亦保留原始增量' } },
        { name: { en: 'Capability Gate', zh: '快照级工具权限门' }, detail: { en: 'Validates every read/write call', zh: '拦截未授权数据源与越权调用' } },
        { name: { en: 'Stateless Model Turn', zh: '有界无状态模型回合' }, detail: { en: 'Ends once checkpoint saves', zh: '检查点落盘即释放模型上下文' } },
        { name: { en: 'Context Budgeting', zh: '确定性上下文装配' }, detail: { en: 'Recent turns → relevant memory', zh: '近期对话优先 · 按预算补入记忆' } },
      ],
      note: {
        en: 'Scoped Runtime: treats each LLM call as a bounded step whose authority ends as soon as its output validates.',
        zh: '受限运行时：模型回合仅作为受权限约束的单步算子，原始抓取条目与证据独立落盘，不因模型超时而丢失。',
      },
    },
    bottom: {
      id: 'delivery',
      tag: { en: 'LAYER 03 · CITED DELIVERY & MEMORY ISOLATION', zh: '第三层 · 引证交付与私有记忆隔离底座' },
      title: {
        en: 'SQLite Evidence Store · Delivery Receipts · Isolated Direct-Session Memory',
        zh: 'SQLite 引证存储 · 多渠道投递回执 · 个人单聊专属记忆隔离域',
      },
      summary: {
        en: 'Re-verifies member access before channel delivery; private memories remain revocable and never enter QQ/WeChat groups.',
        zh: '投递前二次复核成员权限，附带原文链接与运行追溯号；个人确认记忆支持随时撤回，且绝不向群聊上下文继承。',
      },
      note: {
        en: 'Isolation & Delivery: enforces a hard wall between private member memory and multi-member group channels.',
        zh: '隔离与交付层：严格划清个人单聊与多人协作群聊的数据边界，确保每份投递报告均有据可查、有回执可循。',
      },
    },
  },
};

const order = [0, 1, 2, 3] as const;

export function LayeredDiagram({ kind }: { kind: ProjectVisualKind }) {
  const figureRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number>(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [hasShader, setHasShader] = useState(false);

  const reduced = useReducedMotionPreference();
  const dark = useTheme().resolvedTheme === 'dark';
  const { language } = useLanguage();
  const spec = specs[kind];

  useEffect(() => {
    const probe = document.createElement('canvas').getContext('webgl2');
    setHasShader(Boolean(probe));
    probe?.getExtension('WEBGL_lose_context')?.loseContext();
  }, []);

  useEffect(() => {
    if (reduced || paused || hovering) return;
    let visible = true;
    const node = figureRef.current;
    const observer = node
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
        })
      : null;
    if (node && observer) observer.observe(node);

    const id = window.setInterval(() => {
      if (visible) setActive(prev => (prev + 1) % 4);
    }, 3200);

    return () => {
      window.clearInterval(id);
      observer?.disconnect();
    };
  }, [reduced, paused, hovering]);

  const layers = [spec.top, spec.left, spec.right, spec.bottom];
  const currentNote = layers[active].note;

  function renderCard(layer: LayerSpec, index: number) {
    const isSelected = active === index;
    return (
      <button
        key={layer.id}
        type="button"
        className="arch-layer"
        data-active={isSelected}
        aria-pressed={isSelected}
        onMouseEnter={() => {
          setHovering(true);
          setActive(index);
        }}
        onMouseLeave={() => setHovering(false)}
        onFocus={() => setActive(index)}
        onClick={() => setActive(index)}
      >
        {isSelected && (
          <motion.span
            layoutId={`${kind}-arch-glow`}
            className="arch-layer-glow"
            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 30 }}
            aria-hidden="true"
          />
        )}
        <div className="arch-layer-head">
          <span className="arch-layer-tag"><Localized {...layer.tag} /></span>
        </div>
        <strong className="arch-layer-title"><Localized {...layer.title} /></strong>
        <span className="arch-layer-summary"><Localized {...layer.summary} /></span>
        {layer.modules && (
          <div className="arch-modules">
            {layer.modules.map(mod => (
              <div className="arch-module" key={mod.name.en}>
                <b><Localized {...mod.name} /></b>
                <small><Localized {...mod.detail} /></small>
              </div>
            ))}
          </div>
        )}
      </button>
    );
  }

  return (
    <figure ref={figureRef} className="apple-visual" id={`${kind}-architecture`}>
      <div className="apple-visual-stage">
        {hasShader && (
          <StaticMeshGradient
            className="apple-visual-shader"
            colors={dark ? darkMesh : lightMesh}
            positions={19}
            mixing={0.72}
            waveX={0.2}
            grainOverlay={0.05}
            maxPixelCount={400000}
            aria-hidden="true"
          />
        )}
        <div className="apple-visual-header apple-visual-header--static">
          <div className="apple-visual-title">
            <span><Localized {...spec.kicker} /></span>
            <strong><Localized {...spec.title} /></strong>
          </div>
          {!reduced && (
            <div className="apple-visual-controls">
              <button
                type="button"
                className="apple-visual-btn"
                onClick={() => setPaused(p => !p)}
                aria-label={paused ? (language === 'zh' ? '继续轮播架构层' : 'Resume layer walkthrough') : (language === 'zh' ? '暂停轮播架构层' : 'Pause layer walkthrough')}
              >
                {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                <span>{paused ? <Localized en="Play" zh="播放" /> : <Localized en="Pause" zh="暂停" />}</span>
              </button>
            </div>
          )}
        </div>

        <LayoutGroup id={`${kind}-layers`}>
          <div className="arch-stack">
            {renderCard(spec.top, 0)}

            <div className="arch-connector arch-connector--split" data-lit={active === 0 || active === 1 || active === 2} aria-hidden="true" />

            <div className="arch-split-grid">
              {renderCard(spec.left, 1)}
              {renderCard(spec.right, 2)}
            </div>

            <div className="arch-connector arch-connector--merge" data-lit={active === 1 || active === 2 || active === 3} aria-hidden="true" />

            {renderCard(spec.bottom, 3)}

            <div className="arch-status-bar" aria-live="polite">
              <span><Localized {...currentNote} /></span>
              <div className="arch-dots" role="group" aria-label={language === 'zh' ? '切换架构层说明' : 'Select architecture layer'}>
                {order.map(idx => (
                  <button
                    key={idx}
                    type="button"
                    className="arch-dot"
                    data-active={active === idx}
                    aria-label={`${language === 'zh' ? '第' : 'Layer'} ${idx + 1}`}
                    onClick={() => setActive(idx)}
                  />
                ))}
              </div>
            </div>
          </div>
        </LayoutGroup>
      </div>
      <figcaption><Localized {...spec.caption} /></figcaption>
    </figure>
  );
}
