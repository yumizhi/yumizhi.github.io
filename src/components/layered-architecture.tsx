'use client';

import type { ReactNode } from 'react';
import { Localized, useLanguage } from './language';
import type { TechDiagramRef } from '@/lib/tech-posts';
import './editorial-diagrams.css';

function FigureShell({
  id,
  eyebrow,
  caption,
  children,
}: {
  id: string;
  eyebrow: { en: string; zh: string };
  caption: { en: string; zh: string };
  children: ReactNode;
}) {
  return (
    <figure className="ed-figure" id={id}>
      <div className="ed-stage">
        <div className="ed-toolbar">
          <p className="ed-eyebrow"><Localized {...eyebrow} /></p>
        </div>
        {children}
      </div>
      <figcaption><Localized {...caption} /></figcaption>
    </figure>
  );
}

/* 1. OriginMark Macro: Airy layered architectural blueprint (zero nested boxes) */
function OriginMarkTopology({ zh }: { zh: boolean }) {
  return (
    <svg className="ed-svg" viewBox="0 0 700 318" aria-label={zh ? 'OriginMark 三层平台拓扑图' : 'OriginMark platform architecture topology'}>
      {/* Plane 1: Ingress & Control Plane */}
      <rect x="24" y="10" width="652" height="66" rx="10" fill="var(--ed-blue-bg)" />
      <text x="44" y="34" fontSize="10.5" className="svg-mono" fill="var(--ed-blue-ink)">
        {zh ? 'CONTROL PLANE · 控制编排面' : 'CONTROL PLANE'}
      </text>
      <text x="44" y="56" fontSize="14.5" fontWeight="650">
        {zh ? 'Python FastAPI · TypeScript Studio' : 'Python FastAPI · TypeScript Studio'}
      </text>
      <text x="656" y="47" textAnchor="end" fontSize="11.5" className="svg-muted">
        {zh ? '不可变输入快照 · 事务性 Outbox · 版本路由' : 'Immutable Snapshots · Outbox · Version Routing'}
      </text>

      {/* Orthogonal distribution bus */}
      <line x1="350" y1="76" x2="350" y2="96" stroke="var(--ed-wire)" strokeWidth="1.4" />
      <path d="M 184 114 V 96 H 516 V 114" fill="none" stroke="var(--ed-wire)" strokeWidth="1.4" />
      <circle cx="184" cy="114" r="3" fill="var(--ed-warm-ink)" />
      <circle cx="516" cy="114" r="3" fill="var(--ed-sage-ink)" />

      {/* Plane 2 Left: Native Compute (Rust) — clean left accent bar + open typographic rows */}
      <rect x="24" y="118" width="314" height="122" rx="10" fill="var(--ed-warm-bg)" />
      <rect x="24" y="118" width="3.5" height="122" rx="1.75" fill="var(--ed-warm-ink)" />
      <text x="42" y="140" fontSize="10.5" className="svg-mono" fill="var(--ed-warm-ink)">
        {zh ? 'NATIVE COMPUTE · 原生媒体计算' : 'NATIVE COMPUTE · RUST'}
      </text>
      <text x="42" y="164" fontSize="12.5" fontWeight="600">Rust Media Pipeline</text>
      <text x="200" y="164" fontSize="11" className="svg-muted">{zh ? '有界内存解码' : 'Bounded decode'}</text>
      <line x1="42" y1="175" x2="318" y2="175" stroke="var(--ed-hairline)" strokeWidth="1" />
      <text x="42" y="194" fontSize="12.5" fontWeight="600">Classical Watermark</text>
      <text x="200" y="194" fontSize="11" className="svg-muted">{zh ? '传统频域水印' : 'DWT / DCT marks'}</text>
      <line x1="42" y1="205" x2="318" y2="205" stroke="var(--ed-hairline)" strokeWidth="1" />
      <text x="42" y="224" fontSize="12.5" fontWeight="600">SIMD Metrics · WASM SDK</text>
      <text x="218" y="224" fontSize="11" className="svg-muted">PSNR / SSIM</text>

      {/* Dashed peer contract link */}
      <line x1="338" y1="179" x2="362" y2="179" stroke="var(--ed-wire)" strokeWidth="1.2" strokeDasharray="3 3" />

      {/* Plane 2 Right: Neural Compute (PyTorch / CUDA) */}
      <rect x="362" y="118" width="314" height="122" rx="10" fill="var(--ed-sage-bg)" />
      <rect x="362" y="118" width="3.5" height="122" rx="1.75" fill="var(--ed-sage-ink)" />
      <text x="380" y="140" fontSize="10.5" className="svg-mono" fill="var(--ed-sage-ink)">
        {zh ? 'NEURAL COMPUTE · 神经推理面' : 'NEURAL COMPUTE · GPU / CPU'}
      </text>
      <text x="380" y="164" fontSize="12.5" fontWeight="600">TIDE / Diffusion</text>
      <text x="530" y="164" fontSize="11" className="svg-muted">{zh ? '固定环境生成与反演' : 'Pinned inversion'}</text>
      <line x1="380" y1="175" x2="656" y2="175" stroke="var(--ed-hairline)" strokeWidth="1" />
      <text x="380" y="194" fontSize="12.5" fontWeight="600">PixelSeal · Ray Serve</text>
      <text x="530" y="194" fontSize="11" className="svg-muted">{zh ? 'GPU 动态微批处理' : 'Dynamic batching'}</text>
      <line x1="380" y1="205" x2="656" y2="205" stroke="var(--ed-hairline)" strokeWidth="1" />
      <text x="380" y="224" fontSize="12.5" fontWeight="600">TrustMark Subprocess</text>
      <text x="530" y="224" fontSize="11" className="svg-muted">{zh ? '超时可强杀隔离' : 'Timeout-isolated'}</text>

      {/* Merge bus to durable state */}
      <path d="M 184 240 V 258 H 516 V 240" fill="none" stroke="var(--ed-wire)" strokeWidth="1.4" />
      <line x1="350" y1="258" x2="350" y2="274" stroke="var(--ed-wire)" strokeWidth="1.4" />

      {/* Plane 3: Durable Persistence */}
      <rect x="24" y="274" width="652" height="36" rx="8" fill="var(--ed-slate-bg)" />
      <text x="350" y="297" textAnchor="middle" fontSize="12" className="svg-mono">
        PostgreSQL (Fenced Leases &amp; Outbox)  ·  RabbitMQ  ·  Object Storage (Immutable Artifacts)
      </text>
    </svg>
  );
}

/* 2. OriginMark Micro: Horizontal Left-to-Right Dataflow Pipeline SVG */
function OriginMarkMediaFlow({ zh }: { zh: boolean }) {
  return (
    <svg className="ed-svg" viewBox="0 0 700 208" aria-label={zh ? 'OriginMark Rust 媒体核心数据流管线' : 'OriginMark Rust native media core horizontal dataflow pipeline'}>
      {/* Subtle Rust core backdrop zone */}
      <rect x="136" y="16" width="414" height="176" rx="12" fill="var(--ed-warm-bg)" />
      <text x="154" y="38" fontSize="10.5" className="svg-mono" fill="var(--ed-warm-ink)">
        RUST MEDIA CORE · BOUNDED MEMORY · RAYON PARALLELISM
      </text>

      {/* Input: Encoded Bytes */}
      <text x="64" y="96" textAnchor="middle" fontSize="12.5" fontWeight="640">
        {zh ? '原始字节' : 'Encoded'}
      </text>
      <text x="64" y="113" textAnchor="middle" fontSize="11" className="svg-muted">PNG / JPEG / WebP</text>
      <line x1="112" y1="104" x2="152" y2="104" stroke="var(--ed-wire)" strokeWidth="1.5" />
      <path d="M 147 100 L 154 104 L 147 108" fill="none" stroke="var(--ed-wire)" strokeWidth="1.4" />

      {/* Stage 1: Probe & Normalize */}
      <g transform="translate(158, 74)">
        <text x="0" y="18" fontSize="12.5" fontWeight="640">{zh ? '头校验与解码' : 'Probe & Decode'}</text>
        <text x="0" y="35" fontSize="10.5" className="svg-mono svg-muted">max_dim · sRGB</text>
        <text x="0" y="51" fontSize="10.5" className="svg-mono" fill="var(--ed-warm-ink)">&amp;[u8] ImageBuffer</text>
      </g>

      {/* Orthogonal 3-track fan-out */}
      <line x1="274" y1="104" x2="296" y2="104" stroke="var(--ed-warm-ink)" strokeWidth="1.4" />
      <path d="M 318 66 H 296 V 142 H 318" fill="none" stroke="var(--ed-warm-ink)" strokeWidth="1.3" />
      <line x1="296" y1="104" x2="318" y2="104" stroke="var(--ed-warm-ink)" strokeWidth="1.3" />

      {/* 3 Parallel Zero-Copy Slice Tracks */}
      <g transform="translate(324, 52)">
        <circle cx="4" cy="14" r="3" fill="var(--ed-warm-ink)" />
        <text x="15" y="18" fontSize="12" fontWeight="600">{zh ? '传统水印读写' : 'Watermark'}</text>

        <circle cx="4" cy="52" r="3" fill="var(--ed-warm-ink)" />
        <text x="15" y="56" fontSize="12" fontWeight="600">{zh ? '鲁棒性几何变换' : 'Transform'}</text>

        <circle cx="4" cy="90" r="3" fill="var(--ed-warm-ink)" />
        <text x="15" y="94" fontSize="12" fontWeight="600">{zh ? 'SIMD 质量指标' : 'SIMD Metrics'}</text>
      </g>

      {/* Orthogonal 3-track fan-in */}
      <path d="M 426 66 H 442 V 142 H 426" fill="none" stroke="var(--ed-warm-ink)" strokeWidth="1.3" />
      <line x1="426" y1="104" x2="454" y2="104" stroke="var(--ed-warm-ink)" strokeWidth="1.3" />

      {/* Stage 3: Integrity & Encode */}
      <g transform="translate(460, 74)">
        <text x="0" y="18" fontSize="12.5" fontWeight="640">{zh ? '封装与哈希' : 'Encode'}</text>
        <text x="0" y="35" fontSize="10.5" className="svg-mono svg-muted">BLAKE3</text>
        <text x="0" y="51" fontSize="10.5" className="svg-mono svg-muted">Metadata</text>
      </g>

      {/* Handoff to Python / C2PA */}
      <line x1="550" y1="104" x2="574" y2="104" stroke="var(--ed-blue-ink)" strokeWidth="1.5" />
      <path d="M 569 100 L 576 104 L 569 108" fill="none" stroke="var(--ed-blue-ink)" strokeWidth="1.4" />

      <rect x="580" y="64" width="106" height="80" rx="9" fill="var(--ed-blue-bg)" />
      <text x="633" y="92" textAnchor="middle" fontSize="11.5" fontWeight="640" fill="var(--ed-blue-ink)">Python / C2PA</text>
      <text x="633" y="110" textAnchor="middle" fontSize="10.5" className="svg-muted">{zh ? '签名后回读' : 'Sign & re-check'}</text>
      <text x="633" y="126" textAnchor="middle" fontSize="10.5" className="svg-muted">{zh ? '最终交付字节' : 'final bytes'}</text>
    </svg>
  );
}

/* 3. EPUB Macro: Bidirectional Split-Tree Compiler & Return Arc SVG */
function EpubCompilerGraph({ zh }: { zh: boolean }) {
  return (
    <svg className="ed-svg" viewBox="0 0 700 264" aria-label={zh ? 'EPUB 双向可逆归档编译与拆回拓扑' : 'EPUB bidirectional reversible archive compiler and volume restoration graph'}>
      {/* Left: Colliding Source Volume File Trees */}
      <g transform="translate(18, 22)">
        <text x="0" y="12" fontSize="10.5" className="svg-mono" fill="var(--ed-accent)">VOLUME 1 (.epub)</text>
        <path d="M 8 22 V 68 M 8 34 H 18 M 8 51 H 18 M 8 68 H 18" fill="none" stroke="var(--ed-wire)" strokeWidth="1.1" />
        <text x="24" y="38" fontSize="11" className="svg-mono">OEBPS/ch01.xhtml</text>
        <text x="24" y="55" fontSize="11" className="svg-mono">Styles/book.css</text>
        <text x="24" y="72" fontSize="11" className="svg-mono svg-muted">Fonts/serif.otf (14MB)</text>

        <text x="0" y="114" fontSize="10.5" className="svg-mono" fill="var(--ed-blue-ink)">VOLUME 2 (.epub)</text>
        <path d="M 8 124 V 170 M 8 136 H 18 M 8 153 H 18 M 8 170 H 18" fill="none" stroke="var(--ed-wire)" strokeWidth="1.1" />
        <text x="24" y="140" fontSize="11" className="svg-mono">OEBPS/ch01.xhtml</text>
        <text x="24" y="157" fontSize="11" className="svg-mono">Styles/book.css</text>
        <text x="24" y="174" fontSize="11" className="svg-mono svg-muted">Fonts/serif.otf (14MB)</text>
      </g>

      {/* Converging arrows into Compiler Spine */}
      <path d="M 192 72 C 220 72 222 108 244 108" fill="none" stroke="var(--ed-accent)" strokeWidth="1.4" />
      <path d="M 192 162 C 220 162 222 126 244 126" fill="none" stroke="var(--ed-blue-ink)" strokeWidth="1.4" />

      {/* Center: Deterministic Compiler Passes (Single clean tinted band, no inner boxes) */}
      <rect x="246" y="34" width="184" height="164" rx="10" fill="var(--ed-slate-bg)" />
      <text x="262" y="56" fontSize="10.5" className="svg-mono svg-muted">
        {zh ? 'TS / PYTHON 归档引擎' : 'ARCHIVE COMPILER'}
      </text>
      <text x="262" y="84" fontSize="12" fontWeight="640">1. {zh ? '按卷隔离路径' : 'Namespace Paths'}</text>
      <text x="262" y="100" fontSize="10.5" className="svg-muted">{zh ? '消除同名章节冲突' : 'Resolve collisions'}</text>
      <line x1="262" y1="112" x2="414" y2="112" stroke="var(--ed-hairline)" strokeWidth="1" />
      <text x="262" y="131" fontSize="12" fontWeight="640">2. {zh ? '哈希池化共享资源' : 'Hash-Pool Assets'}</text>
      <text x="262" y="147" fontSize="10.5" className="svg-muted">{zh ? '字体与插图仅存一份' : 'Deduplicate fonts/imgs'}</text>
      <line x1="262" y1="159" x2="414" y2="159" stroke="var(--ed-hairline)" strokeWidth="1" />
      <text x="262" y="178" fontSize="12" fontWeight="640">3. {zh ? '单遍相对 URI 重写' : 'Single-Pass URI Rewrite'}</text>

      {/* Forward arrow to Omnibus Tree */}
      <line x1="430" y1="116" x2="462" y2="116" stroke="var(--ed-wire)" strokeWidth="1.5" />
      <path d="M 457 112 L 464 116 L 457 120" fill="none" stroke="var(--ed-wire)" strokeWidth="1.4" />

      {/* Right: Unified EPUB 3 Omnibus Archive */}
      <g transform="translate(472, 26)">
        <text x="0" y="12" fontSize="10.5" className="svg-mono" fill="var(--ed-sage-ink)">OMNIBUS EPUB 3</text>
        <path d="M 8 22 V 162 M 8 38 H 18 M 8 60 H 18 M 8 82 H 18 M 8 104 H 18 M 8 140 H 18" fill="none" stroke="var(--ed-wire)" strokeWidth="1.1" />
        <text x="24" y="42" fontSize="11" className="svg-mono" fill="var(--ed-accent)">v1/OEBPS/ch01.xhtml</text>
        <text x="24" y="64" fontSize="11" className="svg-mono" fill="var(--ed-blue-ink)">v2/OEBPS/ch01.xhtml</text>
        <text x="24" y="86" fontSize="11" className="svg-mono" fill="var(--ed-sage-ink)">shared/serif.otf (1×)</text>
        <text x="24" y="108" fontSize="11" className="svg-mono svg-muted">package.opf · nav.xhtml</text>
        <rect x="20" y="122" width="194" height="34" rx="6" fill="var(--ed-plum-bg)" />
        <text x="30" y="138" fontSize="10.5" className="svg-mono" fill="var(--ed-accent)" fontWeight="650">META-INF/merge-record.json</text>
        <text x="30" y="151" fontSize="9.5" className="svg-muted">{zh ? '原 OPF 字面路径 + 双向映射' : 'Original OPF paths & split map'}</text>
      </g>

      {/* Bottom curved return arc: Lossless Split back to Source Volumes */}
      <path d="M 564 190 C 564 242 120 242 120 206" fill="none" stroke="var(--ed-accent)" strokeWidth="1.5" strokeDasharray="5 4" />
      <path d="M 116 212 L 120 204 L 124 212" fill="none" stroke="var(--ed-accent)" strokeWidth="1.5" />
      <text x="342" y="248" textAnchor="middle" fontSize="11.5" fill="var(--ed-accent)" fontWeight="580">
        {zh ? '可逆拆书（浏览器 Worker · Node CLI · Python CLI 共用同一契约 → 独立通过 EPUBCheck）' : 'Lossless Split (Web Worker · Node CLI · Python CLI share one contract → EPUBCheck-clean volumes)'}
      </text>
    </svg>
  );
}

/* 4. EPUB Micro: Two-Lane Web Worker Epoch-Fence Sequence SVG */
function EpubWorkerTimeline({ zh }: { zh: boolean }) {
  return (
    <svg className="ed-svg" viewBox="0 0 700 206" aria-label={zh ? '浏览器主线程与 Web Worker 请求围栏时序图' : 'Main thread and Web Worker request-fenced timeline'}>
      {/* Two clean horizontal swimlane rails */}
      <text x="16" y="46" fontSize="11.5" fontWeight="650">{zh ? '主线程 (60fps UI)' : 'Main Thread'}</text>
      <line x1="128" y1="42" x2="680" y2="42" stroke="var(--ed-blue-stroke)" strokeWidth="2" />

      <text x="16" y="154" fontSize="11.5" fontWeight="650">Web Worker</text>
      <line x1="128" y1="150" x2="680" y2="150" stroke="var(--ed-warm-stroke)" strokeWidth="2" />

      {/* Phase 1: Lightweight OPF index */}
      <rect x="148" y="28" width="152" height="28" rx="6" fill="var(--ed-blue-bg)" />
      <text x="224" y="46" textAnchor="middle" fontSize="11" fill="var(--ed-blue-ink)" fontWeight="600">
        {zh ? '阶段 1 · 入队拖拽排序' : 'Phase 1 · Queue & Reorder'}
      </text>
      <path d="M 186 56 V 134" stroke="var(--ed-wire)" strokeWidth="1.2" />
      <path d="M 264 134 V 56" stroke="var(--ed-wire)" strokeWidth="1.2" strokeDasharray="3 3" />
      <text x="225" y="100" textAnchor="middle" fontSize="10" className="svg-mono svg-muted">epoch #1 · KB XML</text>
      <rect x="160" y="136" width="132" height="28" rx="6" fill="var(--ed-warm-bg)" />
      <text x="226" y="154" textAnchor="middle" fontSize="10.5" fill="var(--ed-warm-ink)">
        {zh ? '仅读 OPF (零大图解压)' : 'OPF only (no media)'}
      </text>

      {/* Phase 2: Cancelled Export + Epoch Fencing */}
      <rect x="330" y="28" width="144" height="28" rx="6" fill="var(--ed-plum-bg)" />
      <text x="402" y="46" textAnchor="middle" fontSize="11" fill="var(--ed-accent)" fontWeight="620">
        {zh ? '取消 / 改配置 → epoch++' : 'Cancel / Edit → epoch++'}
      </text>
      <line x1="358" y1="56" x2="358" y2="134" stroke="var(--ed-wire)" strokeWidth="1.2" />
      <line x1="436" y1="134" x2="436" y2="76" stroke="var(--ed-warm-ink)" strokeWidth="1.3" strokeDasharray="3 3" />
      <g transform="translate(436, 74)">
        <line x1="-5" y1="-5" x2="5" y2="5" stroke="var(--ed-warm-ink)" strokeWidth="1.8" />
        <line x1="5" y1="-5" x2="-5" y2="5" stroke="var(--ed-warm-ink)" strokeWidth="1.8" />
      </g>
      <text x="400" y="102" textAnchor="middle" fontSize="10" className="svg-mono" fill="var(--ed-warm-ink)">
        {zh ? '旧消息丢弃' : 'stale reply dropped'}
      </text>
      <rect x="342" y="136" width="124" height="28" rx="6" fill="var(--ed-slate-bg)" />
      <text x="404" y="154" textAnchor="middle" fontSize="10.5" className="svg-mono svg-muted">worker.terminate()</text>

      {/* Phase 3: Fresh Lazy ZIP Export */}
      <rect x="504" y="28" width="164" height="28" rx="6" fill="var(--ed-sage-bg)" />
      <text x="586" y="46" textAnchor="middle" fontSize="11" fill="var(--ed-sage-ink)" fontWeight="620">
        {zh ? '阶段 2 · 导出校验 Blob' : 'Phase 2 · Validated Blob'}
      </text>
      <line x1="538" y1="56" x2="538" y2="134" stroke="var(--ed-sage-ink)" strokeWidth="1.3" />
      <line x1="630" y1="134" x2="630" y2="56" stroke="var(--ed-sage-ink)" strokeWidth="1.4" />
      <text x="584" y="100" textAnchor="middle" fontSize="10" className="svg-mono" fill="var(--ed-sage-ink)">epoch #3 ✓</text>
      <rect x="514" y="136" width="146" height="28" rx="6" fill="var(--ed-sage-bg)" />
      <text x="587" y="154" textAnchor="middle" fontSize="10.5" fill="var(--ed-sage-ink)">
        {zh ? '逐卷按需解压组装' : 'Sequential lazy inflate'}
      </text>
    </svg>
  );
}

/* 5. Personal Agent Macro: Capability & Memory Isolation Zone Map SVG */
function AgentBoundaryMap({ zh }: { zh: boolean }) {
  return (
    <svg className="ed-svg" viewBox="0 0 700 256" aria-label={zh ? 'Personal Agent 权限边界与个人/群聊记忆隔离架构图' : 'Personal Agent capability fence and personal vs group memory isolation architecture'}>
      {/* Left: Channels & Studio */}
      <g transform="translate(18, 28)">
        <text x="0" y="12" fontSize="10.5" className="svg-mono" fill="var(--ed-blue-ink)">
          {zh ? '多端入口与作者工坊' : 'CHANNELS & STUDIO'}
        </text>
        <rect x="0" y="24" width="166" height="58" rx="8" fill="var(--ed-blue-bg)" />
        <text x="14" y="47" fontSize="12.5" fontWeight="640">Web · QQ · WeChat</text>
        <text x="14" y="65" fontSize="10.5" className="svg-muted">{zh ? '绑定成员身份与排期' : 'Bound member identity'}</text>

        <rect x="0" y="96" width="166" height="58" rx="8" fill="var(--ed-slate-bg)" />
        <text x="14" y="119" fontSize="12.5" fontWeight="640">Authoring Studio</text>
        <text x="14" y="137" fontSize="10.5" className="svg-muted">{zh ? '发布不可变版本快照' : 'Pinned app snapshots'}</text>

        <rect x="0" y="168" width="166" height="44" rx="8" fill="var(--ed-slate-bg)" />
        <text x="14" y="188" fontSize="11.5" fontWeight="600">{zh ? '群聊渠道 (Group)' : 'Group Channels'}</text>
        <text x="14" y="203" fontSize="10" className="svg-muted">{zh ? '仅共享任务，无个人记忆' : 'Zero private memory'}</text>
      </g>

      {/* Vertical Dashed Capability & Auth Fence */}
      <line x1="212" y1="20" x2="212" y2="242" stroke="var(--ed-accent)" strokeWidth="1.5" strokeDasharray="5 4" />
      <text x="212" y="12" textAnchor="middle" fontSize="10" className="svg-mono" fill="var(--ed-accent)">
        {zh ? '权限校验边界' : 'CAPABILITY FENCE'}
      </text>

      {/* Connectors crossing the fence */}
      <line x1="184" y1="81" x2="244" y2="81" stroke="var(--ed-wire)" strokeWidth="1.4" />
      <line x1="184" y1="152" x2="244" y2="152" stroke="var(--ed-wire)" strokeWidth="1.4" />

      {/* Center: SQLite Durable Core + Stateless Pi Turn */}
      <rect x="248" y="28" width="234" height="198" rx="10" fill="var(--ed-warm-bg)" />
      <rect x="248" y="28" width="3.5" height="198" rx="1.75" fill="var(--ed-warm-ink)" />
      <text x="266" y="50" fontSize="10.5" className="svg-mono" fill="var(--ed-warm-ink)">
        {zh ? 'SQLITE 持久化执行核心' : 'DURABLE SQLITE ENGINE'}
      </text>
      <text x="266" y="76" fontSize="12.5" fontWeight="640">{zh ? '排期调度与父子关联' : 'Scheduler & Run Link'}</text>
      <text x="266" y="93" fontSize="10.5" className="svg-muted">{zh ? '幂等键防止重启重复触发' : 'Idempotent child_run_id'}</text>
      <line x1="266" y1="106" x2="464" y2="106" stroke="var(--ed-hairline)" strokeWidth="1" />
      <text x="266" y="128" fontSize="12.5" fontWeight="640">{zh ? '无状态 Pi 模型回合' : 'Stateless Pi Model Turn'}</text>
      <text x="266" y="145" fontSize="10.5" className="svg-muted">{zh ? '仅可调用快照授权的只读工具' : 'Snapshot-scoped read tools'}</text>
      <line x1="266" y1="158" x2="464" y2="158" stroke="var(--ed-hairline)" strokeWidth="1" />
      <text x="266" y="180" fontSize="12.5" fontWeight="640">{zh ? '外部写入审批门控' : 'Write Approval Gate'}</text>
      <text x="266" y="197" fontSize="10.5" className="svg-muted">{zh ? '落盘挂起，审批后生成新回执' : 'Persists digest until approved'}</text>

      {/* Right: Scoped Memory & Cited Delivery (Strict isolation wall) */}
      <line x1="482" y1="86" x2="514" y2="86" stroke="var(--ed-sage-ink)" strokeWidth="1.4" />
      <line x1="482" y1="176" x2="514" y2="176" stroke="var(--ed-wire)" strokeWidth="1.4" />

      <rect x="518" y="34" width="164" height="92" rx="10" fill="var(--ed-sage-bg)" />
      <text x="532" y="56" fontSize="10.5" className="svg-mono" fill="var(--ed-sage-ink)">
        {zh ? '可溯源成果' : 'CITED DELIVERY'}
      </text>
      <text x="532" y="78" fontSize="12" fontWeight="640">{zh ? '阅读笔记与回执' : 'Reports & Receipts'}</text>
      <text x="532" y="96" fontSize="10.5" className="svg-muted">{zh ? '绑定原文引证与运行号' : 'Source links + run trace'}</text>
      <text x="532" y="112" fontSize="10.5" className="svg-muted">{zh ? '投递前二次权限复核' : 'Fresh delivery auth check'}</text>

      <rect x="518" y="142" width="164" height="84" rx="10" fill="var(--ed-plum-bg)" />
      <text x="532" y="164" fontSize="10.5" className="svg-mono" fill="var(--ed-accent)">
        {zh ? '私有记忆隔离域' : 'PRIVATE MEMORY'}
      </text>
      <text x="532" y="186" fontSize="12" fontWeight="640">{zh ? '仅限个人单聊可见' : 'Direct Sessions Only'}</text>
      <text x="532" y="204" fontSize="10.5" className="svg-muted">{zh ? '可随时撤回 · 禁止进入群聊' : 'Revocable · Never in groups'}</text>
    </svg>
  );
}

/* 6. Personal Agent Micro: Durable Finite State Machine & Restart Recovery SVG */
function AgentStateMachine({ zh }: { zh: boolean }) {
  return (
    <svg className="ed-svg" viewBox="0 0 700 206" aria-label={zh ? 'SQLite 工作流步骤状态机与重启恢复路径' : 'SQLite workflow step finite state machine and crash recovery loop'}>
      {/* Node 1: Scheduled */}
      <rect x="18" y="64" width="128" height="58" rx="10" fill="var(--ed-slate-bg)" />
      <text x="82" y="89" textAnchor="middle" fontSize="12.5" fontWeight="640">Scheduled</text>
      <text x="82" y="107" textAnchor="middle" fontSize="10" className="svg-mono svg-muted">(task_id, due_at)</text>

      {/* Edge 1 -> 2 */}
      <line x1="146" y1="93" x2="188" y2="93" stroke="var(--ed-wire)" strokeWidth="1.5" />
      <path d="M 183 89 L 190 93 L 183 97" fill="none" stroke="var(--ed-wire)" strokeWidth="1.4" />

      {/* Node 2: Running (Lease held) */}
      <rect x="194" y="64" width="144" height="58" rx="10" fill="var(--ed-blue-bg)" />
      <text x="266" y="89" textAnchor="middle" fontSize="12.5" fontWeight="640" fill="var(--ed-blue-ink)">Running</text>
      <text x="266" y="107" textAnchor="middle" fontSize="10" className="svg-mono svg-muted">lease_token · Pi turn</text>

      {/* Branch A (Top): Direct commit -> Completed */}
      <path d="M 338 80 H 532" fill="none" stroke="var(--ed-sage-ink)" strokeWidth="1.5" />
      <path d="M 527 76 L 534 80 L 527 84" fill="none" stroke="var(--ed-sage-ink)" strokeWidth="1.4" />
      <text x="435" y="72" textAnchor="middle" fontSize="10.5" fill="var(--ed-sage-ink)">
        {zh ? '只读步骤 · 直接落盘检查点' : 'read-only · commit checkpoint'}
      </text>

      {/* Branch B (Bottom): External write -> Awaiting Approval */}
      <path d="M 338 108 H 362 V 146 H 382" fill="none" stroke="var(--ed-warm-ink)" strokeWidth="1.4" />
      <rect x="384" y="122" width="136" height="54" rx="10" fill="var(--ed-warm-bg)" />
      <text x="452" y="146" textAnchor="middle" fontSize="12" fontWeight="640" fill="var(--ed-warm-ink)">Awaiting Approval</text>
      <text x="452" y="163" textAnchor="middle" fontSize="10" className="svg-mono svg-muted">0 worker hold</text>

      <path d="M 520 148 H 566 V 124" fill="none" stroke="var(--ed-warm-ink)" strokeWidth="1.4" />
      <path d="M 562 129 L 566 122 L 570 129" fill="none" stroke="var(--ed-warm-ink)" strokeWidth="1.4" />
      <text x="586" y="156" fontSize="10" fill="var(--ed-warm-ink)">{zh ? '人工批准' : 'approved'}</text>

      {/* Node 3: Committed & Delivered */}
      <rect x="538" y="64" width="144" height="58" rx="10" fill="var(--ed-sage-bg)" />
      <text x="610" y="89" textAnchor="middle" fontSize="12.5" fontWeight="640" fill="var(--ed-sage-ink)">Committed</text>
      <text x="610" y="107" textAnchor="middle" fontSize="10" className="svg-mono svg-muted">citations + receipt</text>

      {/* Crash-Recovery dashed arc at top */}
      <path d="M 266 64 C 266 20 82 20 82 60" fill="none" stroke="var(--ed-accent)" strokeWidth="1.4" strokeDasharray="4 4" />
      <path d="M 78 54 L 82 62 L 86 54" fill="none" stroke="var(--ed-accent)" strokeWidth="1.4" />
      <text x="174" y="20" textAnchor="middle" fontSize="10.5" fill="var(--ed-accent)">
        {zh ? '进程重启 → 按 child_run_id 接续，不重复启动' : 'Daemon restart → re-attach child_run_id (idempotent)'}
      </text>
    </svg>
  );
}

const meta: Record<TechDiagramRef, { eyebrow: { en: string; zh: string }; caption: { en: string; zh: string } }> = {
  'originmark-macro': {
    eyebrow: { en: 'System Architecture · Three-Plane Separation', zh: '系统架构 · 三层职责解耦' },
    caption: {
      en: 'Control orchestration never decodes image bytes or holds model weights; Native Compute (Rust) and Neural Compute (GPU/CPU) coordinate strictly through fenced PostgreSQL leases and immutable object storage.',
      zh: '控制面不直接触碰像素缓冲或模型权重；左侧 Rust 原生媒体计算与右侧 GPU/CPU 神经推理通过 PostgreSQL 租约围栏与不可变对象存储协同。',
    },
  },
  'originmark-media-core': {
    eyebrow: { en: 'Native Media Pipeline · Bounded-Memory Rust Core', zh: '核心媒体管线 · 有界内存 Rust 引擎' },
    caption: {
      en: 'Header dimension checks run before allocation. One canonical sRGB ImageBuffer fans out zero-copy across classical watermarking, transforms, and SIMD quality metrics before C2PA signing and final-byte re-verification.',
      zh: '分配内存前先校验容器维度上界；解码后的单一标准 sRGB 缓冲区通过只读切片零拷贝并行驱动水印、变换与 SIMD 指标，并在 C2PA 签名后回读核验最终字节。',
    },
  },
  'epub-macro': {
    eyebrow: { en: 'Reversible Archive Compiler · Bidirectional Contract', zh: '可逆归档编译拓扑 · 双向无损契约' },
    caption: {
      en: 'Colliding volume paths are namespaced while identical fonts and illustrations pool once by content hash. META-INF/merge-record.json lets both TypeScript and Python CLIs reconstruct EPUBCheck-valid volumes.',
      zh: '同名章节路径按卷隔离，相同字体与插图按内容哈希去重共享；内嵌合并记录使 TypeScript 与 Python CLI 均可将合订本无损还原为独立合规原卷。',
    },
  },
  'epub-rewrite-core': {
    eyebrow: { en: 'Browser Worker Isolation · Two-Phase Lazy Inflation', zh: '浏览器 Worker 隔离 · 两阶段懒解压与围栏' },
    caption: {
      en: 'Queueing and drag-and-drop read only kilobyte OPF manifests. Heavy media inflates sequentially only on export, while monotonic request epochs discard late replies after cancellation.',
      zh: '入队与拖拽排序仅读取数 KB 的 OPF 清单，重型资源推迟到导出阶段逐卷解压；取消或改配置时递增请求 Epoch 并终止旧 Worker，杜绝脏状态回写。',
    },
  },
  'agent-macro': {
    eyebrow: { en: 'Execution & Memory Boundaries · Multi-Channel Runtime', zh: '运行与隐私边界 · 多端自托管架构' },
    caption: {
      en: 'All channels cross a strict capability fence into the SQLite durable core. Private member memories stay isolated from group channels, and model turns hold no durable workflow state.',
      zh: '多端请求均须经权限围栏进入 SQLite 持久化内核；个人记忆与群聊上下文严格隔离，模型单轮推理不持有跨步状态。',
    },
  },
  'agent-checkpoint-core': {
    eyebrow: { en: 'Durable State Machine · Checkpoints & Approval Gates', zh: '持久化状态机 · 检查点与审批门控' },
    caption: {
      en: 'Read-only turns commit checkpoints directly under a verified lease token. External writes suspend cleanly to SQLite with zero worker hold until approved; daemon restarts re-attach via idempotent child_run_id.',
      zh: '只读回合凭有效租约令牌直接提交检查点；外部写入落盘挂起且不占用工作线程，等待人工批准后恢复；进程重启按幂等 child_run_id 自动续接。',
    },
  },
};

export function LayeredDiagram({ kind }: { kind: TechDiagramRef }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const info = meta[kind];

  const graphic = (() => {
    switch (kind) {
      case 'originmark-macro':
        return <OriginMarkTopology zh={zh} />;
      case 'originmark-media-core':
        return <OriginMarkMediaFlow zh={zh} />;
      case 'epub-macro':
        return <EpubCompilerGraph zh={zh} />;
      case 'epub-rewrite-core':
        return <EpubWorkerTimeline zh={zh} />;
      case 'agent-macro':
        return <AgentBoundaryMap zh={zh} />;
      case 'agent-checkpoint-core':
        return <AgentStateMachine zh={zh} />;
    }
  })();

  return (
    <FigureShell id={kind} eyebrow={info.eyebrow} caption={info.caption}>
      {graphic}
    </FigureShell>
  );
}
