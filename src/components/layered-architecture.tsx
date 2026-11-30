'use client';

import { useState } from 'react';
import { GrainGradient } from '@paper-design/shaders-react';
import { useTheme } from 'next-themes';
import { Localized, useLanguage } from './language';
import './apple-canvas.css';

export type ProjectVisualKind = 'originmark' | 'epub-toolkit' | 'personal-agent';
export type SubsystemPipelineKind = 'originmark-pipeline' | 'epub-pipeline' | 'agent-pipeline';

type Copy = { en: string; zh: string };

type ArchitectureSpec = {
  id: string;
  caption: Copy;
  platform: Copy;
  control: {
    title: Copy;
    tags: Copy;
    note: Copy;
  };
  leftCore: {
    title: Copy;
    pills: readonly [Copy, Copy, Copy, Copy];
    note: Copy;
  };
  rightCore: {
    title: Copy;
    pills: readonly [Copy, Copy, Copy, Copy];
    note: Copy;
  };
  foundation: {
    tags: Copy;
    note: Copy;
  };
};

type PipelineSpec = {
  id: string;
  eyebrow: Copy;
  caption: Copy;
  inputBar: Copy;
  coreTitle: Copy;
  entryStage: Copy;
  lanes: readonly [Copy, Copy, Copy];
  exitStage: Copy;
  traits: Copy;
  outputBar: Copy;
};

const ARCHITECTURES: Record<ProjectVisualKind, ArchitectureSpec> = {
  originmark: {
    id: 'originmark-architecture',
    caption: {
      en: 'Layered platform topology: Python/TypeScript orchestrates state and routing, Rust executes bounded-memory media pipelines, isolated GPU workers run neural inference, and PostgreSQL/RabbitMQ/Object Storage anchor durable state.',
      zh: '平台分层拓扑：顶层控制面负责状态编排与版本路由，中层拆分为确定性有界内存的原生计算核心与隔离 GPU 的神经推理核心，底层由 PostgreSQL、RabbitMQ 与对象存储提供持久化闭环。',
    },
    platform: { en: 'OriginMark Platform', zh: 'OriginMark 内容溯源平台' },
    control: {
      title: { en: 'Control Plane · Python / TypeScript', zh: '控制平面 · Python / TypeScript' },
      tags: {
        en: 'Business Services · Durable Execution · Version Routing',
        zh: '业务编排服务 · 持久化执行状态 · 校准版本路由',
      },
      note: {
        en: 'Validates requests, pins detector calibration profiles, and streams SSE progress without allocating raw pixel buffers.',
        zh: '校验身份与请求快照、锁定检测器校准配置并推送实时进度，控制面进程内永不直接解码像素或驻留模型权重。',
      },
    },
    leftCore: {
      title: { en: 'Native Compute', zh: '原生计算核心' },
      pills: [
        { en: 'Rust Media Pipeline', zh: 'Rust 有界内存媒体管线' },
        { en: 'Classical Watermark', zh: '传统频域水印 (DWT / DCT)' },
        { en: 'Metrics / SIMD', zh: 'SIMD 质量度量 (PSNR / SSIM)' },
        { en: 'WASM / Native SDK', zh: 'WASM 与原生跨端 SDK' },
      ],
      note: {
        en: 'Enforces header dimension caps before heap allocation and shares read-only sRGB slices across codecs and C2PA signing.',
        zh: '在分配像素内存前拦截超限容器头，并通过零拷贝只读切片并发运行传统水印、SIMD 画质计算与 C2PA 字节核验。',
      },
    },
    rightCore: {
      title: { en: 'Neural Compute', zh: '神经推理核心' },
      pills: [
        { en: 'PyTorch / CUDA', zh: 'PyTorch / CUDA 张量环境' },
        { en: 'TrustMark / PixelSeal', zh: 'TrustMark / PixelSeal 核验器' },
        { en: 'TIDE / Diffusion', zh: 'TIDE 扩散水印生成与反演' },
        { en: 'Ray Serve / Batching', zh: 'Ray Serve 动态微批推理' },
      ],
      note: {
        en: 'Isolates GPU diffusion trajectories, dynamically batched detectors, and timeout-killable CPU subprocesses.',
        zh: '按计算画像隔离扩散采样反演、Ray Serve 动态 GPU 微批聚合与可超时强杀的独立子进程检测器。',
      },
    },
    foundation: {
      tags: {
        en: 'PostgreSQL · RabbitMQ · Object Storage',
        zh: 'PostgreSQL · RabbitMQ · 内容寻址对象存储',
      },
      note: {
        en: 'Transactional outbox and monotonic claim_version leases guarantee split-brain-free artifact publication.',
        zh: '基于事务性 Outbox 与单调递增的 claim_version 租约围栏，彻底杜绝双写孤儿任务与慢节点过期回写。',
      },
    },
  },
  'epub-toolkit': {
    id: 'epub-toolkit-architecture',
    caption: {
      en: 'Cross-runtime compiler topology: browser Web Workers, Node.js, and Python CLIs share one deterministic archive contract that isolates namespaces, deduplicates binary assets, and guarantees lossless volume splitting.',
      zh: '跨运行时归档编译器拓扑：浏览器离线 PWA、Node.js 与 Python 命令行围绕同一套双向归档契约协同工作，兼顾命名空间隔离、重型字体池化与逐字节分卷还原。',
    },
    platform: { en: 'EPUB Toolkit Compiler Platform', zh: 'EPUB Toolkit 可逆归档引擎' },
    control: {
      title: { en: 'Interactive & CLI Surfaces · PWA / Node.js / Python', zh: '交互与命令行入口 · 离线 PWA / Node.js / Python' },
      tags: {
        en: 'Volume Queue · Live TOC Preview · Epoch-Fenced Worker',
        zh: '拖拽分卷编排 · 实时目录树预览 · Epoch 围栏异步 Worker',
      },
      note: {
        en: 'Parses kilobyte-scale central directory summaries on drop and terminates superseded Worker epochs instantaneously.',
        zh: '拖入文件时仅解析数 KB 级目录摘要，切换模式或取消任务时通过单调 Epoch 围栏立即终止过期 Worker。',
      },
    },
    leftCore: {
      title: { en: 'Package & Asset Core', zh: '包解析与资源池核心' },
      pills: [
        { en: 'Lazy ZIP Central Reader', zh: 'ZIP 中央目录按需索引' },
        { en: 'OPF 2/3 & TOC Parser', zh: 'OPF 2/3 清单与导航树解析' },
        { en: 'Per-Volume Namespacing', zh: '分卷目录命名空间隔离' },
        { en: 'Hash-Pooled Font/Media', zh: '内容哈希字体与插图池化' },
      ],
      note: {
        en: 'Eliminates duplicate 15 MB CJK font payloads across volumes while isolating colliding chapter01.xhtml paths.',
        zh: '隔离各卷同名的章节与样式文件路径，同时将跨卷完全一致的大体积中文字体与插画按哈希合并为单份存储。',
      },
    },
    rightCore: {
      title: { en: 'Reference & Guard Core', zh: '引用重写与校验核心' },
      pills: [
        { en: 'Single-Pass URI Codec', zh: '单遍 RFC 3986 URI 编解码' },
        { en: 'CSS & SVG Depth Rewriter', zh: 'CSS url() 与 SVG 深度重算' },
        { en: 'Dangling Reference Guard', zh: '缺失引用前置快速阻断' },
        { en: 'Dual-Engine EPUBCheck', zh: 'TS / Python 双端规范校验' },
      ],
      note: {
        en: 'Rewrites relocated XHTML, NCX, SVG, and CSS links in one pass without corrupting literal %25 or CJK paths.',
        zh: '单遍完成全部跨目录相对链接与锚点重写，严格避免二次百分号解码破坏含 %25 或中文命名的内嵌资源。',
      },
    },
    foundation: {
      tags: {
        en: 'Omnibus EPUB 3 · META-INF/epub-toolkit-merge.json · Restored Volumes',
        zh: 'EPUB 3 标准合订本 · META-INF/merge.json 内嵌契约 · 无损还原独立分卷',
      },
      note: {
        en: 'Self-contained manifest embedded inside META-INF lets any CLI or browser restore standalone volumes years later.',
        zh: '往返映射记录随书内嵌于标准 META-INF 目录，无需外部缓存即可在任意端无损拆回独立通过校验的原卷。',
      },
    },
  },
  'personal-agent': {
    id: 'personal-agent-architecture',
    caption: {
      en: 'Self-hosted agent runtime topology: multi-channel member surfaces connect to a transactional SQLite checkpoint engine and capability-scoped stateless model turns with strict group-chat memory isolation.',
      zh: '自托管个人智能体拓扑：网页、QQ 与微信统一映射至成员身份层，由 SQLite 步骤检查点内核驱动无状态受限模型回合，并在架构底层硬隔离单聊与群聊记忆。',
    },
    platform: { en: 'Personal Agent Self-Hosted Platform', zh: 'Personal Agent 自托管工作台' },
    control: {
      title: { en: 'Channels & Authoring Studio · Web / QQ / WeChat', zh: '多端接入与可视化工作台 · 网页 / QQ / 微信 / Studio' },
      tags: {
        en: 'Member Identity · Quiet-Hour Routing · Pinned App Snapshots',
        zh: '统一成员身份 · 免打扰投递路由 · 不可变发布快照',
      },
      note: {
        en: 'Separates mutable Studio workflow drafts from version-pinned live schedules bound to explicit member identities.',
        zh: '将正在编辑调试的草稿与线上排期引用的已发布不可变快照彻底隔离，统一管理跨渠道投递偏好与免打扰窗口。',
      },
    },
    leftCore: {
      title: { en: 'Durable Workflow Core', zh: '持久化编排核心' },
      pills: [
        { en: 'Idempotent Schedule Link', zh: '排期与子运行幂等重挂' },
        { en: 'Step Lease Fencing', zh: 'SQLite 步骤租约令牌锁' },
        { en: 'Zero-Hold Write Gate', zh: '零线程占用外部写入审批门' },
        { en: 'Audited Step Re-Runs', zh: '保留前序证据的单步重跑' },
      ],
      note: {
        en: 'Persists step checkpoints transactionally in SQLite and releases workers immediately while awaiting human write approval.',
        zh: '每个步骤输出均带租约围栏原子落盘；遇到外部写入审批时立即序列化摘要并释放工作线程，支持数小时后安全唤醒。',
      },
    },
    rightCore: {
      title: { en: 'Scoped Agent Runtime', zh: '受限智能体运行时' },
      pills: [
        { en: 'Deterministic Feed Diff', zh: '确定性信源增量指纹去重' },
        { en: 'Stateless Pi Model Turn', zh: '无状态受限 Pi 模型回合' },
        { en: 'Snapshot Capability Gate', zh: '快照级读写工具权限门控' },
        { en: 'Group Memory Isolation', zh: '单聊与群聊上下文硬隔离' },
      ],
      note: {
        en: 'Deduplicates arXiv/RSS upstream first, runs bounded stateless LLM turns, and blocks private memory in group chats.',
        zh: '先由确定性轮询器过滤重复信源，再启动局部无状态模型回合；群聊会话在入口处物理阻断一切个人私有记忆检索。',
      },
    },
    foundation: {
      tags: {
        en: 'SQLite WAL Store · Cited Delivery Receipts · Revocable Personal Memory',
        zh: 'SQLite WAL 事务存储 · 带原文出处投递回执 · 可随时撤销的个人记忆库',
      },
      note: {
        en: 'Re-verifies member access before channel delivery and links every reading note back to upstream sources and run steps.',
        zh: '每次投递前二次重验成员访问权限，确保收件箱与聊天渠道收到的每份笔记均可回溯至原始网页链接与具体运行记录。',
      },
    },
  },
};

const PIPELINES: Record<SubsystemPipelineKind, PipelineSpec> = {
  'originmark-pipeline': {
    id: 'originmark-media-pipeline',
    eyebrow: { en: 'Subsystem Pipeline · Native Media & Release Closure', zh: '核心子系统管线 · 有界内存媒体处理与签后闭环' },
    caption: {
      en: 'Inside the Rust Media Core, container headers are validated before pixel allocation, normalized once into a canonical sRGB buffer, fanned out zero-copy across watermark/transform/SIMD lanes, and re-audited byte-for-byte after C2PA signing.',
      zh: 'Rust 媒体核心先校验容器头尺寸上限再分配唯一 sRGB 像素缓冲，零拷贝并行驱动频域水印、变换与 SIMD 度量，并在 C2PA 封装签名后对最终交付字节执行闭环回读。',
    },
    inputBar: { en: 'Encoded Image Bytes (Untrusted Container Stream)', zh: '输入编码图像字节流（不可信外部容器）' },
    coreTitle: { en: 'Rust Media Core', zh: 'Rust 有界内存媒体核心' },
    entryStage: {
      en: 'Header Dimension Guard · Decode · EXIF / ICC Normalize · Single sRGB Buffer',
      zh: '容器头预算守卫 · 流式解码 · EXIF / ICC 标准归一化 · 唯一所有权像素缓冲',
    },
    lanes: [
      { en: 'Watermark (DWT / DCT)', zh: '频域水印嵌入与检测' },
      { en: 'Transform & Crop', zh: '几何与色彩空间变换' },
      { en: 'SIMD Metrics (PSNR / SSIM)', zh: 'SIMD 加速画质度量' },
    ],
    exitStage: {
      en: 'Deterministic Encode · BLAKE3 Pixel Digest · Media Metadata',
      zh: '确定性重编码 · BLAKE3 像素完整性摘要 · 结构化媒体元数据',
    },
    traits: {
      en: 'Bounded memory ceiling · Batch execution · Zero-copy Rayon slice parallelism',
      zh: '严格内存上限保护 · 批量流式吞吐 · 基于只读切片的零拷贝并发',
    },
    outputBar: {
      en: 'Python Orchestration / C2PA Post-Signing Byte Re-Verification / Fenced Commit',
      zh: 'Python 编排调度 · C2PA 签后最终字节回读复核 · PostgreSQL 租约围栏发布',
    },
  },
  'epub-pipeline': {
    id: 'epub-compiler-pipeline',
    eyebrow: { en: 'Subsystem Pipeline · Reversible Archive Compilation', zh: '核心子系统管线 · 两阶段可逆归档编译流' },
    caption: {
      en: 'Two-phase archive compilation keeps UI queuing at kilobyte scale while fanning merge work across namespace isolation, cryptographic asset pooling, and single-pass RFC 3986 link rewriting.',
      zh: '两阶段归档编译在入队阶段仅解析轻量目录结构，在导出阶段并行完成分卷路径隔离、同哈希重型资源池化与单遍相对路径重写，并内嵌完整还原契约。',
    },
    inputBar: { en: 'Multi-Volume Source EPUB Archives (File[] / Byte Streams)', zh: '多卷原始 EPUB 归档输入（本地文件队列 / 字节流）' },
    coreTitle: { en: 'Zero-DOM Archive Compiler Core', zh: '零 DOM 依赖可逆归档编译核心' },
    entryStage: {
      en: 'Phase 1 Lazy Index · ZIP Central Directory · container.xml & OPF Manifest AST',
      zh: '阶段一按需轻量索引 · ZIP 中央目录解析 · OPF 清单与目录树抽象语法树',
    },
    lanes: [
      { en: 'Volume Prefix Isolation', zh: '分卷章节命名空间隔离' },
      { en: 'SHA-256 Font & Image Pool', zh: '内容哈希字体与插图去重' },
      { en: 'Single-Pass URI Rewriter', zh: '单遍 RFC 3986 相对路径重写' },
    ],
    exitStage: {
      en: 'Unified EPUB 3 Nav & Spine · Embedded META-INF/epub-toolkit-merge.json',
      zh: '合成统一 EPUB 3 导航与阅读序列 · 写入 META-INF 双向合并记录',
    },
    traits: {
      en: 'No double percent-decoding · Epoch-fenced Worker cancellation · Deterministic bytes',
      zh: '杜绝二次百分号解码损坏 · 单调 Epoch 围栏秒级取消 · 跨语言确定性字节输出',
    },
    outputBar: {
      en: 'EPUBCheck Validation · Browser / Node.js / Python Lossless Volume Split',
      zh: 'EPUBCheck 严格规范门禁 · 浏览器 / Node.js / Python 跨端无损拆回原卷',
    },
  },
  'agent-pipeline': {
    id: 'agent-checkpoint-pipeline',
    eyebrow: { en: 'Subsystem Pipeline · Checkpoint State Machine & Approval Gate', zh: '核心子系统管线 · 事务检查点与人工审批状态流' },
    caption: {
      en: 'Every scheduled or interactive delegation runs through SQLite lease-fenced step transitions: read-only tools execute inline, external writes suspend cleanly to disk with zero worker hold, and group sessions structurally block personal memory.',
      zh: '每次排期或交互委派均由 SQLite 租约状态机驱动：只读检索直通执行，外部写入持久化摘要后立即释放线程挂起等待确认，且群聊入口硬阻断私有记忆。',
    },
    inputBar: { en: 'Scheduled Occurrence / Upstream Feed Diff / Channel Trigger', zh: '定时排期触发 · 确定性信源增量更新 · 跨渠道消息指令' },
    coreTitle: { en: 'SQLite Checkpoint & Scoped Turn Engine', zh: 'SQLite 步骤检查点与受限回合引擎' },
    entryStage: {
      en: 'Idempotent Run Attachment · Claim Step Lease Token · Channel Scope Guard',
      zh: '父子运行幂等绑定 · 签发单调步骤租约令牌 · 单聊 / 群聊记忆边界守卫',
    },
    lanes: [
      { en: 'Read-Only Source Fetch', zh: '只读信源抓取与解析' },
      { en: 'Stateless Pi Model Turn', zh: '无状态受限模型推理回合' },
      { en: 'Zero-Hold Write Approval', zh: '外部写入零占用挂起审批' },
    ],
    exitStage: {
      en: 'Atomic SQLite Step Commit · Source Citations · Action Digest Verification',
      zh: '原子提交步骤检查点 · 绑定原文引文锚点 · 核对写入参数防篡改摘要',
    },
    traits: {
      en: 'Crash-safe restart recovery · Zero leaked group memories · Verifiable audit trail',
      zh: '进程重启无缝续跑 · 群聊零私有记忆泄露 · 全链路可追溯执行证据',
    },
    outputBar: {
      en: 'Fresh Access Re-Check · Quiet-Hour Filter · Web Inbox / QQ / WeChat Delivery',
      zh: '投递前二次权限复核 · 免打扰时段过滤 · 网页收件箱 / QQ / 微信多端送达',
    },
  },
};

export function LayeredDiagram({ kind }: { kind: ProjectVisualKind }) {
  const spec = ARCHITECTURES[kind];
  const dark = useTheme().resolvedTheme === 'dark';
  const { language } = useLanguage();
  const zh = language === 'zh';
  const [focusZone, setFocusZone] = useState<'control' | 'left' | 'right' | 'foundation'>('control');

  const activeNote =
    focusZone === 'control'
      ? spec.control.note
      : focusZone === 'left'
        ? spec.leftCore.note
        : focusZone === 'right'
          ? spec.rightCore.note
          : spec.foundation.note;

  return (
    <figure id={spec.id} className="apple-visual struct-arch-figure">
      <div className="struct-arch-frame">
        <div className="struct-arch-shader" aria-hidden="true">
          <GrainGradient
            style={{ width: '100%', height: '100%' }}
            colorBack={dark ? '#14131b' : '#fcfbfd'}
            colors={dark ? ['#261a2e', '#1c1b24', '#221829', '#16151d'] : ['#f6f2f8', '#f3f1f6', '#f7f4f9', '#f2f0f5']}
            softness={0.92}
            intensity={0.22}
            noise={0.06}
            speed={0.25}
          />
        </div>

        <div className="struct-arch-canvas">
          {/* Top System Banner */}
          <div className="struct-banner struct-banner--top">
            <strong><Localized {...spec.platform} /></strong>
          </div>

          {/* Bus 1: Top -> Control */}
          <div className="struct-bus struct-bus--single" aria-hidden="true">
            <svg viewBox="0 0 120 26" preserveAspectRatio="none">
              <line x1="60" y1="0" x2="60" y2="26" className="struct-bus-rail" />
              <line x1="60" y1="0" x2="60" y2="26" className="struct-bus-beam" />
            </svg>
          </div>

          {/* Control Plane Zone */}
          <div
            className="struct-zone struct-zone--control"
            data-focused={focusZone === 'control' || undefined}
            onMouseEnter={() => setFocusZone('control')}
            onFocus={() => setFocusZone('control')}
            tabIndex={0}
          >
            <h4><Localized {...spec.control.title} /></h4>
            <p><Localized {...spec.control.tags} /></p>
          </div>

          {/* Bus 2: Orthogonal Split (Control -> Left & Right Compute) */}
          <div className="struct-bus struct-bus--split" aria-hidden="true">
            <svg viewBox="0 0 800 38" preserveAspectRatio="none">
              <path d="M 400 0 L 400 18 M 192 18 L 608 18 M 192 18 L 192 38 M 608 18 L 608 38" className="struct-bus-rail" />
              <path d="M 400 0 L 400 18 L 192 18 L 192 38" className="struct-bus-beam" />
              <path d="M 400 0 L 400 18 L 608 18 L 608 38" className="struct-bus-beam struct-bus-beam--delay" />
            </svg>
          </div>

          {/* Dual Compute Cores + Peer Bridge */}
          <div className="struct-dual-cores">
            <div
              className="struct-core struct-core--native"
              data-focused={focusZone === 'left' || undefined}
              onMouseEnter={() => setFocusZone('left')}
              onFocus={() => setFocusZone('left')}
              tabIndex={0}
            >
              <h4><Localized {...spec.leftCore.title} /></h4>
              <ul className="struct-pill-list">
                {spec.leftCore.pills.map(pill => (
                  <li key={pill.en}><Localized {...pill} /></li>
                ))}
              </ul>
            </div>

            <div className="struct-peer-bridge" aria-hidden="true">
              <span />
            </div>

            <div
              className="struct-core struct-core--neural"
              data-focused={focusZone === 'right' || undefined}
              onMouseEnter={() => setFocusZone('right')}
              onFocus={() => setFocusZone('right')}
              tabIndex={0}
            >
              <h4><Localized {...spec.rightCore.title} /></h4>
              <ul className="struct-pill-list">
                {spec.rightCore.pills.map(pill => (
                  <li key={pill.en}><Localized {...pill} /></li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bus 3: Orthogonal Merge (Left & Right Compute -> Foundation) */}
          <div className="struct-bus struct-bus--split" aria-hidden="true">
            <svg viewBox="0 0 800 38" preserveAspectRatio="none">
              <path d="M 192 0 L 192 20 M 608 0 L 608 20 M 192 20 L 608 20 M 400 20 L 400 38" className="struct-bus-rail" />
              <path d="M 192 0 L 192 20 L 400 20 L 400 38" className="struct-bus-beam" />
              <path d="M 608 0 L 608 20 L 400 20 L 400 38" className="struct-bus-beam struct-bus-beam--delay" />
            </svg>
          </div>

          {/* Foundation Bar */}
          <div
            className="struct-banner struct-banner--foundation"
            data-focused={focusZone === 'foundation' || undefined}
            onMouseEnter={() => setFocusZone('foundation')}
            onFocus={() => setFocusZone('foundation')}
            tabIndex={0}
          >
            <strong><Localized {...spec.foundation.tags} /></strong>
          </div>

          {/* Subtle Synchronized Architectural Inspector Strip */}
          <div className="struct-inspector-bar">
            <span className="struct-inspector-dot" aria-hidden="true" />
            <p aria-live="polite"><Localized {...activeNote} /></p>
            <div className="struct-inspector-tabs" role="group" aria-label={zh ? '切换架构分区说明' : 'Inspect architecture layer'}>
              {(['control', 'left', 'right', 'foundation'] as const).map((zone, idx) => (
                <button
                  key={zone}
                  type="button"
                  className="struct-inspector-pill"
                  data-active={focusZone === zone || undefined}
                  aria-pressed={focusZone === zone}
                  aria-label={zh ? `查看第 ${idx + 1} 区说明` : `Inspect zone ${idx + 1}`}
                  onClick={() => setFocusZone(zone)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <figcaption><Localized {...spec.caption} /></figcaption>
    </figure>
  );
}

export function SubsystemPipelineDiagram({ kind }: { kind: SubsystemPipelineKind }) {
  const spec = PIPELINES[kind];

  return (
    <figure id={spec.id} className="apple-visual struct-pipeline-figure">
      <div className="struct-arch-frame struct-pipeline-frame">
        <div className="struct-pipeline-eyebrow">
          <span><Localized {...spec.eyebrow} /></span>
        </div>

        <div className="struct-arch-canvas">
          {/* Input Bar */}
          <div className="struct-banner struct-banner--top">
            <strong><Localized {...spec.inputBar} /></strong>
          </div>

          {/* Bus In */}
          <div className="struct-bus struct-bus--single" aria-hidden="true">
            <svg viewBox="0 0 120 26" preserveAspectRatio="none">
              <line x1="60" y1="0" x2="60" y2="26" className="struct-bus-rail" />
              <line x1="60" y1="0" x2="60" y2="26" className="struct-bus-beam" />
            </svg>
          </div>

          {/* Main Subsystem Core Container */}
          <div className="struct-pipeline-core">
            <h4><Localized {...spec.coreTitle} /></h4>

            <div className="struct-pipeline-bar">
              <Localized {...spec.entryStage} />
            </div>

            {/* 3-Way Fan-Out Bus */}
            <div className="struct-bus struct-bus--tri" aria-hidden="true">
              <svg viewBox="0 0 760 34" preserveAspectRatio="none">
                <path d="M 380 0 L 380 16 M 126 16 L 634 16 M 126 16 L 126 34 M 380 16 L 380 34 M 634 16 L 634 34" className="struct-bus-rail" />
                <path d="M 380 0 L 380 34" className="struct-bus-beam" />
                <path d="M 380 0 L 380 16 L 126 16 L 126 34" className="struct-bus-beam struct-bus-beam--delay" />
                <path d="M 380 0 L 380 16 L 634 16 L 634 34" className="struct-bus-beam struct-bus-beam--delay" />
              </svg>
            </div>

            {/* 3 Parallel Execution Lanes */}
            <ul className="struct-pipeline-lanes">
              {spec.lanes.map(lane => (
                <li key={lane.en}><Localized {...lane} /></li>
              ))}
            </ul>

            {/* 3-Way Fan-In Bus */}
            <div className="struct-bus struct-bus--tri" aria-hidden="true">
              <svg viewBox="0 0 760 34" preserveAspectRatio="none">
                <path d="M 126 0 L 126 18 M 380 0 L 380 18 M 634 0 L 634 18 M 126 18 L 634 18 M 380 18 L 380 34" className="struct-bus-rail" />
                <path d="M 380 0 L 380 34" className="struct-bus-beam" />
              </svg>
            </div>

            <div className="struct-pipeline-bar">
              <Localized {...spec.exitStage} />
            </div>

            <p className="struct-pipeline-traits">
              <Localized {...spec.traits} />
            </p>
          </div>

          {/* Bus Out */}
          <div className="struct-bus struct-bus--single" aria-hidden="true">
            <svg viewBox="0 0 120 26" preserveAspectRatio="none">
              <line x1="60" y1="0" x2="60" y2="26" className="struct-bus-rail" />
              <line x1="60" y1="0" x2="60" y2="26" className="struct-bus-beam" />
            </svg>
          </div>

          {/* Output Handoff Bar */}
          <div className="struct-zone struct-zone--control struct-zone--compact">
            <strong><Localized {...spec.outputBar} /></strong>
          </div>
        </div>
      </div>

      <figcaption><Localized {...spec.caption} /></figcaption>
    </figure>
  );
}
