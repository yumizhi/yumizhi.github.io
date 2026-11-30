'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { useReducedMotionPreference } from './use-reduced-motion-preference';
import { StaticMeshGradient } from '@paper-design/shaders-react';
import { useTheme } from 'next-themes';
import { Localized, useLanguage } from './language';
import './apple-canvas.css';

export type ProjectVisualKind = 'originmark' | 'epub-toolkit' | 'personal-agent';

const lightMesh = ['#f8f8fa', '#e7e2ec', '#f5f4f7', '#eeebf2'];
const darkMesh = ['#17161c', '#2b2231', '#1e1d25', '#191820'];

function AmbientPulse({
  d,
  duration,
  delay = 0,
  plum = true,
  reduced,
}: {
  d: string;
  duration: number;
  delay?: number;
  plum?: boolean;
  reduced: boolean | null;
}) {
  if (reduced) return null;
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={plum ? 'var(--av-plum)' : 'var(--av-ink)'}
      strokeWidth={plum ? 2.2 : 1.7}
      strokeLinecap="round"
      strokeDasharray="18 260"
      initial={{ strokeDashoffset: 278, opacity: 0.9 }}
      animate={{ strokeDashoffset: 0, opacity: [0.25, 0.95, 0.25] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'linear' }}
    />
  );
}

function VisualFrame({
  id,
  kicker,
  title,
  caption,
  children,
}: {
  id: string;
  kicker: { en: string; zh: string };
  title: { en: string; zh: string };
  caption: { en: string; zh: string };
  children: ReactNode;
}) {
  const [hasShader, setHasShader] = useState(false);
  const dark = useTheme().resolvedTheme === 'dark';

  useEffect(() => {
    const probe = document.createElement('canvas').getContext('webgl2');
    setHasShader(Boolean(probe));
    probe?.getExtension('WEBGL_lose_context')?.loseContext();
  }, []);

  return (
    <figure className="apple-visual" id={id}>
      <div className="apple-visual-stage">
        {hasShader && (
          <StaticMeshGradient
            className="apple-visual-shader"
            colors={dark ? darkMesh : lightMesh}
            positions={19}
            mixing={0.72}
            waveX={0.2}
            grainOverlay={0.06}
            maxPixelCount={400000}
            aria-hidden="true"
          />
        )}
        <div className="apple-visual-header">
          <div className="apple-visual-title">
            <span><Localized {...kicker} /></span>
            <strong><Localized {...title} /></strong>
          </div>
        </div>
        <div className="apple-visual-svg-wrap">{children}</div>
      </div>
      <figcaption><Localized {...caption} /></figcaption>
    </figure>
  );
}

/* OriginMark: Unified Monochrome + Plum Living Architecture (Control -> Rust Core + Neural -> Durable Store + Final-Byte Loop) */
function OriginMarkFlow({ zh, reduced }: { zh: boolean; reduced: boolean | null }) {
  const busLeft = 'M 360 72 V 96 H 188 V 122';
  const busRight = 'M 360 72 V 96 H 532 V 122';
  const mergeLeft = 'M 188 232 V 256 H 360 V 274';
  const mergeRight = 'M 532 232 V 256 H 360 V 274';
  const auditLoop = 'M 52 292 H 16 V 176 H 34';

  return (
    <svg className="apple-visual-svg" viewBox="0 0 720 320" aria-label={zh ? 'OriginMark 三层解耦与字节复核动态架构图' : 'OriginMark animated three-plane provenance architecture'}>
      {/* Plane 1: Control Plane */}
      <rect x="36" y="10" width="648" height="62" rx="12" fill="var(--av-node-bg)" />
      <text x="58" y="34" fontSize="10.5" className="av-mono av-muted">CONTROL PLANE</text>
      <text x="58" y="55" fontSize="14.5" fontWeight="640">Python FastAPI · TypeScript Studio</text>
      <text x="662" y="46" textAnchor="end" fontSize="11.5" className="av-muted">
        {zh ? '不可变快照 · Outbox 分发 · 事件流' : 'Immutable Snapshots · Outbox · Event Stream'}
      </text>

      {/* Orthogonal distribution paths + smooth moving light pulses */}
      <path d={busLeft} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" />
      <path d={busRight} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" />
      <AmbientPulse d={busLeft} duration={2.8} plum={false} reduced={reduced} />
      <AmbientPulse d={busRight} duration={2.8} delay={0.6} plum reduced={reduced} />

      {/* Plane 2 Left: Rust Native Media Core */}
      <rect x="36" y="122" width="308" height="110" rx="12" fill="var(--av-node-bg)" />
      <text x="56" y="145" fontSize="10.5" className="av-mono av-plum">NATIVE COMPUTE · RUST</text>
      <text x="56" y="169" fontSize="13.5" fontWeight="630">Rust Media Core</text>
      <text x="56" y="191" fontSize="11.5" className="av-muted">
        {zh ? '有界解码 → 水印 · 变换 · SIMD 指标' : 'Bounded Decode → Watermark · Transform · SIMD'}
      </text>
      <text x="56" y="212" fontSize="11" className="av-mono av-muted">BLAKE3 · C2PA Byte Re-verify · WASM SDK</text>

      {/* Subtle horizontal peer handoff */}
      <line x1="344" y1="177" x2="376" y2="177" stroke="var(--av-hairline)" strokeWidth="1.3" strokeDasharray="3 4" />

      {/* Plane 2 Right: Neural Compute */}
      <rect x="376" y="122" width="308" height="110" rx="12" fill="var(--av-node-bg)" />
      <text x="396" y="145" fontSize="10.5" className="av-mono av-plum">NEURAL COMPUTE · GPU / CPU</text>
      <text x="396" y="169" fontSize="13.5" fontWeight="630">TIDE · PixelSeal · TrustMark</text>
      <text x="396" y="191" fontSize="11.5" className="av-muted">
        {zh ? '固定反演环境 · Ray Serve 批处理 · 超时隔离' : 'Pinned Inversion · Ray Serve Batching · Isolated'}
      </text>
      <text x="396" y="212" fontSize="11" className="av-mono av-muted">PyTorch / CUDA · Calibrated 1% FPR Profiles</text>

      {/* Merge to Durable Storage */}
      <path d={mergeLeft} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" />
      <path d={mergeRight} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" />
      <AmbientPulse d={mergeLeft} duration={2.8} delay={1.2} plum={false} reduced={reduced} />
      <AmbientPulse d={mergeRight} duration={2.8} delay={1.7} plum reduced={reduced} />

      {/* Plane 3: Durable Persistence */}
      <rect x="36" y="274" width="648" height="38" rx="10" fill="var(--av-node-bg)" />
      <text x="360" y="298" textAnchor="middle" fontSize="11.5" className="av-mono">
        PostgreSQL (claim_version Leases &amp; Outbox) · RabbitMQ · Object Storage
      </text>

      {/* Quiet final-byte audit pulse looping back to Rust core */}
      <path d={auditLoop} fill="none" stroke="var(--av-hairline)" strokeWidth="1.2" strokeDasharray="3 4" />
      <AmbientPulse d={auditLoop} duration={3.6} delay={0.9} plum reduced={reduced} />
    </svg>
  );
}

/* EPUB Toolkit: Unified Monochrome + Plum Bidirectional Split-Tree Animation */
function EpubFlow({ zh, reduced }: { zh: boolean; reduced: boolean | null }) {
  const topIn = 'M 196 66 C 232 66 232 108 264 108';
  const botIn = 'M 196 168 C 232 168 232 126 264 126';
  const outPath = 'M 454 117 H 494';
  const splitArc = 'M 588 196 C 588 250 116 250 116 206';

  return (
    <svg className="apple-visual-svg" viewBox="0 0 720 268" aria-label={zh ? 'EPUB Toolkit 双向无损合并与拆回动画架构图' : 'EPUB Toolkit animated reversible merge and split compiler'}>
      {/* Left: Colliding Source Volumes */}
      <rect x="18" y="20" width="178" height="84" rx="11" fill="var(--av-node-bg)" />
      <text x="34" y="42" fontSize="10.5" className="av-mono av-plum">VOLUME 1</text>
      <text x="34" y="64" fontSize="11.5" className="av-mono">OEBPS/ch01.xhtml</text>
      <text x="34" y="84" fontSize="11" className="av-mono av-muted">Fonts/serif.otf</text>

      <rect x="18" y="122" width="178" height="84" rx="11" fill="var(--av-node-bg)" />
      <text x="34" y="144" fontSize="10.5" className="av-mono av-muted">VOLUME 2</text>
      <text x="34" y="166" fontSize="11.5" className="av-mono">OEBPS/ch01.xhtml</text>
      <text x="34" y="186" fontSize="11" className="av-mono av-muted">Fonts/serif.otf</text>

      {/* Animated merge curves */}
      <path d={topIn} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" />
      <path d={botIn} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" />
      <AmbientPulse d={topIn} duration={2.6} plum reduced={reduced} />
      <AmbientPulse d={botIn} duration={2.6} delay={0.4} plum={false} reduced={reduced} />

      {/* Center: Reversible Compiler + Fenced Worker */}
      <rect x="264" y="34" width="190" height="162" rx="12" fill="var(--av-node-bg)" />
      <text x="282" y="58" fontSize="10.5" className="av-mono av-muted">ARCHIVE COMPILER</text>
      <text x="282" y="86" fontSize="12.5" fontWeight="620">{zh ? '1. 按卷隔离路径' : '1. Namespace Paths'}</text>
      <text x="282" y="114" fontSize="12.5" fontWeight="620">{zh ? '2. 内容哈希池化' : '2. Hash-Pool Assets'}</text>
      <text x="282" y="142" fontSize="12.5" fontWeight="620">{zh ? '3. 单遍 URI 重写' : '3. Single-Pass URI'}</text>
      <text x="282" y="174" fontSize="10.5" className="av-mono av-plum">Epoch-fenced Worker</text>

      {/* Output edge */}
      <path d={outPath} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" />
      <AmbientPulse d={outPath} duration={1.8} delay={0.9} plum reduced={reduced} />

      {/* Right: Unified Omnibus EPUB 3 */}
      <rect x="494" y="26" width="208" height="170" rx="12" fill="var(--av-node-bg)" />
      <text x="512" y="50" fontSize="10.5" className="av-mono av-plum">OMNIBUS EPUB 3</text>
      <text x="512" y="76" fontSize="11.5" className="av-mono">v1/OEBPS/ch01.xhtml</text>
      <text x="512" y="98" fontSize="11.5" className="av-mono">v2/OEBPS/ch01.xhtml</text>
      <text x="512" y="120" fontSize="11.5" className="av-mono av-muted">shared/serif.otf (1×)</text>
      <line x1="512" y1="138" x2="682" y2="138" stroke="var(--av-hairline)" strokeWidth="1" />
      <text x="512" y="160" fontSize="11" className="av-mono av-plum" fontWeight="620">merge-record.json</text>
      <text x="512" y="178" fontSize="10.5" className="av-muted">{zh ? '保留字面 OPF 路径与分卷映射' : 'Literal OPF & split map'}</text>

      {/* Animated reversible split return arc */}
      <path d={splitArc} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" strokeDasharray="4 5" />
      <AmbientPulse d={splitArc} duration={4.4} delay={1.3} plum reduced={reduced} />
      <text x="352" y="256" textAnchor="middle" fontSize="11.5" className="av-plum" fontWeight="560">
        {zh ? '可逆拆书 · 浏览器 Worker、Node 与 Python CLI 共用同一契约' : 'Lossless Split · Shared contract across Web Worker, Node & Python CLI'}
      </text>
    </svg>
  );
}

/* Personal Agent: Unified Monochrome + Plum Durable Checkpoint & Capability Flow */
function AgentFlow({ zh, reduced }: { zh: boolean; reduced: boolean | null }) {
  const ingress = 'M 176 116 H 254';
  const toApproval = 'M 474 98 H 532';
  const toDeliver = 'M 474 166 H 532';
  const restartLoop = 'M 364 56 C 364 14 276 14 276 54';

  return (
    <svg className="apple-visual-svg" viewBox="0 0 720 262" aria-label={zh ? 'Personal Agent 权限边界、SQLite 检查点与记忆隔离动态架构图' : 'Personal Agent animated capability fence, SQLite checkpoint runtime, and memory isolation'}>
      {/* Left: Channels & Studio */}
      <rect x="18" y="44" width="158" height="142" rx="12" fill="var(--av-node-bg)" />
      <text x="34" y="68" fontSize="10.5" className="av-mono av-muted">INGRESS</text>
      <text x="34" y="96" fontSize="13" fontWeight="630">Web · QQ · WeChat</text>
      <text x="34" y="116" fontSize="11" className="av-muted">{zh ? '绑定身份与排期' : 'Bound identity'}</text>
      <line x1="34" y1="132" x2="158" y2="132" stroke="var(--av-hairline)" strokeWidth="1" />
      <text x="34" y="154" fontSize="12.5" fontWeight="600">Authoring Studio</text>
      <text x="34" y="172" fontSize="11" className="av-muted">{zh ? '锁定版本快照' : 'Pinned snapshots'}</text>

      {/* Capability Fence */}
      <line x1="214" y1="30" x2="214" y2="236" stroke="var(--av-plum)" strokeWidth="1.2" strokeDasharray="4 5" opacity="0.55" />
      <text x="214" y="250" textAnchor="middle" fontSize="10" className="av-mono av-plum">
        {zh ? '权限围栏' : 'CAPABILITY FENCE'}
      </text>

      <path d={ingress} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" />
      <AmbientPulse d={ingress} duration={2.2} plum reduced={reduced} />

      {/* Center: SQLite Durable Checkpoint Core */}
      <rect x="254" y="56" width="220" height="156" rx="12" fill="var(--av-node-bg)" />
      <text x="272" y="80" fontSize="10.5" className="av-mono av-plum">SQLITE CHECKPOINT CORE</text>
      <text x="272" y="106" fontSize="13" fontWeight="630">{zh ? '租约校验与步骤状态机' : 'Lease & Step Machine'}</text>
      <text x="272" y="128" fontSize="11.5" className="av-muted">{zh ? '无状态 Pi 模型回合 · 仅读授权工具' : 'Stateless Pi Turn · Scoped Tools'}</text>
      <line x1="272" y1="146" x2="454" y2="146" stroke="var(--av-hairline)" strokeWidth="1" />
      <text x="272" y="170" fontSize="12" fontWeight="600">{zh ? '外部写入落盘挂起审批' : 'Write Approval Suspension'}</text>
      <text x="272" y="190" fontSize="10.5" className="av-mono av-muted">0 worker hold · idempotent run</text>

      {/* Crash-recovery arc */}
      <path d={restartLoop} fill="none" stroke="var(--av-hairline)" strokeWidth="1.2" strokeDasharray="3 4" />
      <AmbientPulse d={restartLoop} duration={3.4} delay={0.8} plum reduced={reduced} />
      <text x="320" y="18" textAnchor="middle" fontSize="10.5" className="av-mono av-muted">
        {zh ? '重启自动续接 child_run_id' : 'restart → re-attach child_run_id'}
      </text>

      {/* Outbound edges */}
      <path d={toApproval} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" />
      <path d={toDeliver} fill="none" stroke="var(--av-hairline)" strokeWidth="1.4" />
      <AmbientPulse d={toApproval} duration={2.4} delay={0.5} plum reduced={reduced} />
      <AmbientPulse d={toDeliver} duration={2.4} delay={1.2} plum={false} reduced={reduced} />

      {/* Right Top: Cited Reports */}
      <rect x="532" y="44" width="170" height="86" rx="12" fill="var(--av-node-bg)" />
      <text x="548" y="68" fontSize="10.5" className="av-mono av-plum">DELIVERY</text>
      <text x="548" y="92" fontSize="12.5" fontWeight="630">{zh ? '带引证报告与回执' : 'Cited Notes & Receipts'}</text>
      <text x="548" y="112" fontSize="11" className="av-muted">{zh ? '投递前二次权限校验' : 'Re-checked before send'}</text>

      {/* Right Bottom: Isolated Private Memory */}
      <rect x="532" y="144" width="170" height="82" rx="12" fill="var(--av-plum-soft)" />
      <text x="548" y="168" fontSize="10.5" className="av-mono av-plum">PRIVATE MEMORY</text>
      <text x="548" y="191" fontSize="12" fontWeight="620">{zh ? '个人单聊专属隔离' : 'Direct Sessions Only'}</text>
      <text x="548" y="210" fontSize="10.5" className="av-muted">{zh ? '绝不进入群聊上下文' : 'Never enters group chats'}</text>
    </svg>
  );
}

const config: Record<ProjectVisualKind, { kicker: { en: string; zh: string }; title: { en: string; zh: string }; caption: { en: string; zh: string } }> = {
  originmark: {
    kicker: { en: 'OriginMark · System Architecture', zh: 'OriginMark · 系统架构' },
    title: { en: 'Control plane, Rust media core & neural runtimes', zh: '控制面、Rust 媒体核心与神经计算解耦' },
    caption: {
      en: 'Control orchestration stays isolated from pixel decoding and GPU inference. PostgreSQL claim-version leases fence every publication, while Rust re-verifies the exact downloadable bytes after C2PA signing.',
      zh: '控制编排与像素解码、GPU 推理彻底解耦：PostgreSQL 租约围栏保证并发发布一致，Rust 媒体核心在 C2PA 签名后对最终交付字节执行闭环回读。',
    },
  },
  'epub-toolkit': {
    kicker: { en: 'EPUB Toolkit · Reversible Compiler', zh: 'EPUB Toolkit · 可逆归档引擎' },
    title: { en: 'Namespace, hash-pool & lossless split round-trip', zh: '路径隔离、资源池化与无损拆书闭环' },
    caption: {
      en: 'Colliding chapter paths are isolated per volume while identical fonts pool once by hash. Both browser Web Workers (epoch-fenced) and the Python CLI share the embedded merge-record contract.',
      zh: '同名章节按卷隔离、重复字体按哈希池化，并由内嵌合并记录支持浏览器 Worker、Node 与 Python CLI 跨端无损拆回独立原卷。',
    },
  },
  'personal-agent': {
    kicker: { en: 'Personal Agent · Durable Runtime', zh: 'Personal Agent · 持久化运行时' },
    title: { en: 'SQLite step checkpoints, approvals & memory isolation', zh: 'SQLite 检查点、写入审批与隐私隔离' },
    caption: {
      en: 'Stateless Pi model turns commit results under verified SQLite step leases, suspend external writes cleanly without holding workers, and keep private member memory strictly outside group channels.',
      zh: '无状态模型回合在租约校验下提交 SQLite 检查点，外部写入零占用挂起等待审批，个人记忆与群聊渠道严格隔离。',
    },
  },
};

export function LayeredDiagram({ kind }: { kind: ProjectVisualKind }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const reduced = useReducedMotionPreference();
  const info = config[kind];

  return (
    <VisualFrame id={`${kind}-architecture`} kicker={info.kicker} title={info.title} caption={info.caption}>
      {kind === 'originmark' && <OriginMarkFlow zh={zh} reduced={reduced} />}
      {kind === 'epub-toolkit' && <EpubFlow zh={zh} reduced={reduced} />}
      {kind === 'personal-agent' && <AgentFlow zh={zh} reduced={reduced} />}
    </VisualFrame>
  );
}
