'use client';

import { useState } from 'react';
import { Localized, useLanguage } from './language';
import './pedagogical-schematics.css';

export function SasboArmIntervalSchematic() {
  const [prob, setProb] = useState<'low' | 'mid' | 'high'>('low');
  const { language } = useLanguage();
  const zh = language === 'zh';

  const pVal = prob === 'low' ? 0.22 : prob === 'mid' ? 0.5 : 0.82;
  const leftEnd = pVal * 100;
  const rightStart = (1 - pVal) * 100;

  return (
    <figure className="ped-figure" id="sasbo-arm-intervals">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Variance Reduction · Antithetic Interval Symmetry" zh="零基线方差削减 · 单位区间上的对偶重叠抵消" />
          </span>
          <h4>
            <Localized
              en="Coupling M⁻ = 1[u < p] and M⁺ = 1[u > 1 − p] on a single uniform draw u ∈ [0, 1]"
              zh="共享均匀随机数 u ∈ [0, 1] 时对偶掩码 M⁻ 与 M⁺ 的对称抵消机制"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换伯努利概率区间' : 'Select probability regime'}>
          <button type="button" className="ped-tab" data-active={prob === 'low' || undefined} aria-pressed={prob === 'low'} onClick={() => setProb('low')}>
            <strong>p &lt; ½ (p → 0)</strong>
            <small><Localized en="Central zero-gate zone" zh="中部同为关闭，两侧对称激活" /></small>
          </button>
          <button type="button" className="ped-tab" data-active={prob === 'mid' || undefined} aria-pressed={prob === 'mid'} onClick={() => setProb('mid')}>
            <strong>p = ½</strong>
            <small><Localized en="Complementary partition" zh="全区间互补，集中裁决边界" /></small>
          </button>
          <button type="button" className="ped-tab" data-active={prob === 'high' || undefined} aria-pressed={prob === 'high'} onClick={() => setProb('high')}>
            <strong>p &gt; ½ (p → 1)</strong>
            <small><Localized en="Central active-overlap zone" zh="中部重叠同开，损失差归零" /></small>
          </button>
        </div>

        <div className="ped-interval-box">
          <div className="ped-interval-row">
            <span>M⁻ = 1[u &lt; p]</span>
            <div className="ped-unit-bar">
              <div className="ped-bar-active ped-bar-active--ink" style={{ left: 0, width: `${leftEnd}%` }}>
                <b>M⁻ = 1</b>
              </div>
            </div>
          </div>

          <div className="ped-interval-row">
            <span>M⁺ = 1[u &gt; 1−p]</span>
            <div className="ped-unit-bar">
              <div className="ped-bar-active ped-bar-active--plum" style={{ left: `${rightStart}%`, width: `${leftEnd}%` }}>
                <b>M⁺ = 1</b>
              </div>
            </div>
          </div>

          <div className="ped-interval-axis">
            <span>u = 0</span>
            <span>u = ½ (u − ½ = 0)</span>
            <span>u = 1</span>
          </div>

          <p className="ped-interval-caption" aria-live="polite">
            {prob === 'low' && (
              <Localized
                en="When p < ½, the central interval [p, 1 − p] yields M⁻ = M⁺ = 0, so F(M⁺) − F(M⁻) vanishes identically. Only the two symmetric outer tails [0, p) and (1 − p, 1] contribute nonzero differences."
                zh="当 p < ½ 时，中部区间 [p, 1 − p] 上两张掩码同时取 0，分类损失差恒等于零；仅有左右两端各宽为 p 的对称尾部产生有效差分信号。"
              />
            )}
            {prob === 'mid' && (
              <Localized
                en="When p = ½, the two active intervals meet at u = ½ without overlap or gap: every random draw flips exactly one mask, focusing gradient estimation entirely on undecided boundary gates."
                zh="当 p = ½ 时，左端 [0, ½) 与右端 (½, 1] 在中心点精准衔接，每次抽样都恰好只打开其中一个开关，将梯度估计全部聚焦于尚未定型的边界坐标。"
              />
            )}
            {prob === 'high' && (
              <Localized
                en="When p > ½, the two intervals overlap across [1 − p, p] where M⁻ = M⁺ = 1. The loss difference F(M⁺) − F(M⁻) vanishes across the entire overlap, silencing already-selected coordinates."
                zh="当 p > ½ 时，两区间在中部 [1 − p, p] 发生大面积重叠且同时取 1，重叠区内的损失差再次恒等于零——已经高度确定保留的坐标自动停止向外注入梯度方差。"
              />
            )}
          </p>
        </div>
      </div>
      <figcaption>
        <Localized
          en="Antithetic coupling silences coordinates whose probabilities have already approached 0 or 1, concentrating gradient signal strictly on uncertain candidate gates."
          zh="对偶耦合使概率已趋近 0 或 1 的确定性坐标在绝大多数抽样下自动抵消损失差，无需任何额外基线网络即可消除高维离散搜索的梯度方差。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   4. SAM Worked Pixel-Projection Geometry (Pure Symbolic 2aε − ε² vs 3ε²)
   ============================================================================ */
export function SamPixelSavingsSchematic() {
  const [ratio, setRatio] = useState(1.5);
  const scoreA = 2 * ratio - 1;
  const winner = scoreA === 3 ? '=' : scoreA > 3 ? '>' : '<';
  return <figure className="ped-figure pixel-example" id="sam-pixel-paradox">
    <figcaption><Localized en="Which pixel earns the last slot?" zh="最后一个位置该留给哪个像素？"/></figcaption>
    <p><Localized en="Assume both pixels have room to move by ε in each channel. At A the proposed displacement is (a, 0, 0). At B it is (ε, ε, ε). Keeping a pixel earns the squared error saved relative to discarding its entire update." zh="假设两个像素的每个通道都有 ε 的可调空间。A 的候选位移是 (a, 0, 0)，B 的是 (ε, ε, ε)。保留某个像素的收益，是相对于丢弃其全部更新所减少的平方误差。"/></p>
    <label className="pixel-slider"><span><Localized en="Amplitude at A" zh="A 的候选幅度"/> · a = {ratio.toFixed(1)}ε</span>
      <input type="range" min="1" max="3" step=".1" value={ratio} onChange={e=>setRatio(Number(e.target.value))} />
    </label>
    <div className="pixel-scores">
      {[['A', 'S_A = 2aε − ε²', scoreA], ['B', 'S_B = 3ε²', 3]].map(([name, formula, value]) =>
        <div key={name}><span>{formula}</span><i><b style={{width: (Number(value) / 5 * 100) + '%'}}/></i><strong>{Number(value).toFixed(1)}ε²</strong></div>)}
    </div>
    <p aria-live="polite"><strong>A {winner} B. </strong><Localized
      en={scoreA === 3 ? 'Either pixel saves the same squared error at a = 2ε.' : scoreA > 3 ? 'A wins. Clipping still removes part of its spike, but keeping ε of that spike saves more error.' : 'B wins. Three channels each contribute ε², exceeding the savings from the clipped spike at A.'}
      zh={scoreA === 3 ? '当 a = 2ε 时，两个位置减少的平方误差相同。' : scoreA > 3 ? '应保留 A。尖峰仍需截断，但保留其中的 ε 足以带来更高收益。' : '应保留 B。三个通道各贡献 ε²，总和超过了 A 的尖峰截断后能带来的收益。'}/>
    </p>
  </figure>;
}

const OM_SCENARIOS = [
  {
    id: 'official',
    label: { en: 'Signed Watermarked Release', zh: '完成闭环签发的受保护图像' },
    desc: {
      en: 'Both signal-domain frequencies and container-level JUMBF manifests survive intact.',
      zh: '容器级 C2PA 签名清单与像素级频域水印均完好无损。',
    },
    channels: [
      { name: { en: 'Zero-Bit Spectral Channel', zh: '零比特频谱水印通道' }, val: { en: 'Matched within calibrated cutoff', zh: '命中同分布校准阈值内' }, active: true },
      { name: { en: 'Multi-Bit Payload Channel', zh: '多比特载荷解码通道' }, val: { en: 'Decoded run identifier', zh: '解析出有效签发标识' }, active: true },
      { name: { en: 'C2PA Manifest Integrity', zh: 'C2PA 容器哈希完整性' }, val: { en: 'JUMBF asset digest matches bytes', zh: '清单资产摘要与字节一致' }, active: true },
      { name: { en: 'X.509 Certificate Trust', zh: 'X.509 签发机构信任链' }, val: { en: 'Anchored to trusted root CA', zh: '验证通过受信任根证书链' }, active: true },
    ],
  },
  {
    id: 'social',
    label: { en: 'Metadata-Stripped Social Image', zh: '经历平台清洗转发的图像' },
    desc: {
      en: 'Social transcoding strips all JUMBF container boxes while mid-frequency spectral energy survives.',
      zh: '社交平台重编码剥离了全部容器元数据块，但潜空间中频环带信号得以留存。',
    },
    channels: [
      { name: { en: 'Zero-Bit Spectral Channel', zh: '零比特频谱水印通道' }, val: { en: 'Matched via partial inversion', zh: '经空提示词部分反演检出' }, active: true },
      { name: { en: 'Multi-Bit Payload Channel', zh: '多比特载荷解码通道' }, val: { en: 'Optional / mode-dependent', zh: '按任务模式独立评估' }, active: false },
      { name: { en: 'C2PA Manifest Integrity', zh: 'C2PA 容器哈希完整性' }, val: { en: 'No manifest present in file', zh: '容器内无凭证（非篡改报错）' }, active: false },
      { name: { en: 'X.509 Certificate Trust', zh: 'X.509 签发机构信任链' }, val: { en: 'Not applicable without manifest', zh: '无签名载体，跳过证书评估' }, active: false },
    ],
  },
  {
    id: 'spoof',
    label: { en: 'Self-Signed External Image', zh: '第三方自签名封装的无水印图' },
    desc: {
      en: 'An unmarked image wrapped in a syntactically valid C2PA manifest signed by an unverified key.',
      zh: '一张外部无水印图片被未知私钥重新封装了结构合法的 C2PA 清单。',
    },
    channels: [
      { name: { en: 'Zero-Bit Spectral Channel', zh: '零比特频谱水印通道' }, val: { en: 'No spectral ring detected', zh: '频谱距离位于无水印分布区' }, active: false },
      { name: { en: 'Multi-Bit Payload Channel', zh: '多比特载荷解码通道' }, val: { en: 'No payload signal', zh: '未检出有效载荷' }, active: false },
      { name: { en: 'C2PA Manifest Integrity', zh: 'C2PA 容器哈希完整性' }, val: { en: 'Cryptographic hash intact', zh: '当前字节与该自签名哈希一致' }, active: true },
      { name: { en: 'X.509 Certificate Trust', zh: 'X.509 签发机构信任链' }, val: { en: 'Signer not in trust store', zh: '签发证书不在受信锚点列表内' }, active: false },
    ],
  },
] as const;

export function OriginMarkEvidenceMatrix() {
  const [active, setActive] = useState(0);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const cur = OM_SCENARIOS[active];

  return (
    <figure className="ped-figure" id="originmark-evidence-matrix">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Forensic Semantics · Orthogonal Four-Channel Evidence Model" zh="取证语义 · 四维正交证据通道的状态解耦" />
          </span>
          <h4>
            <Localized
              en="Why separating signal detection, payload decoding, manifest integrity, and PKI trust prevents false attribution"
              zh="为什么将频谱检测、载荷解码、容器签名完整性与证书信任链正交呈现能够避免误判"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换流通场景' : 'Select distribution scenario'}>
          {OM_SCENARIOS.map((sc, i) => (
            <button
              key={sc.id}
              type="button"
              className="ped-tab"
              data-active={i === active || undefined}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              <strong><Localized {...sc.label} /></strong>
            </button>
          ))}
        </div>

        <p className="ped-scenario-desc"><Localized {...cur.desc} /></p>

        <div className="ped-matrix-grid" aria-live="polite">
          {cur.channels.map(ch => (
            <div className="ped-matrix-cell" data-active={ch.active || undefined} key={ch.name.en}>
              <span><Localized {...ch.name} /></span>
              <strong><Localized {...ch.val} /></strong>
            </div>
          ))}
        </div>
      </div>
      <figcaption>
        <Localized
          en="Each channel reports only the invariant its underlying math can verify—never conflating missing container metadata with pixel forgery."
          zh="每个证据维度只陈述其底层数学机制能够证实的客观事实，绝不把容器元数据丢失与像素伪造混为一谈。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   6. EPUB Toolkit Bidirectional Archive Mapping (Pure Structural Invariants)
   ============================================================================ */
const EPUB_INVARIANTS = [
  {
    id: 'namespace',
    title: { en: 'Document Namespace Isolation', zh: '文档命名空间前缀隔离' },
    sub: { en: 'Preventing chapter & stylesheet collisions', zh: '消除跨卷同名文件互相覆盖' },
    left: {
      head: { en: 'Source Volumes (Colliding Paths)', zh: '合并前各分卷（存在同名冲突）' },
      body: {
        en: 'Volume A and Volume B both place chapters at OEBPS/Text/chapter01.xhtml and styles at OEBPS/Styles/book.css with identical XML manifest IDs.',
        zh: '分卷 A 与分卷 B 均包含 OEBPS/Text/chapter01.xhtml 与 OEBPS/Styles/book.css，且 OPF 清单内的 item id 完全重名。',
      },
    },
    right: {
      head: { en: 'Omnibus & Split Restoration', zh: '合订本隔离槽位与逆向还原' },
      body: {
        en: 'Documents relocate under v1/ and v2/ prefixes with deterministic ID namespaces while META-INF/epub-merge-tool.json records their literal origin paths for exact split restoration.',
        zh: '合订本按 v1/、v2/ 目录与命名空间前缀隔离所有文档节点，同时在 META-INF 合并清单中记录原始字面路径，拆书时原样剥离前缀。',
      },
    },
  },
  {
    id: 'pool',
    title: { en: 'Content-Hash Binary Pooling', zh: '内容哈希二进制资源池化' },
    sub: { en: 'Many-to-one merge, one-to-many split', zh: '合并多对一折叠，拆分一对多扇出' },
    left: {
      head: { en: 'Many-to-One Deduplication', zh: '合并期：多对一哈希去重' },
      body: {
        en: 'Embedded CJK fonts and recurring illustrations are hashed by uncompressed SHA-256 content; byte-identical assets across N volumes collapse into one canonical archive entry.',
        zh: '对各卷内嵌字体与重复插图计算未压缩字节的 SHA-256 摘要；跨卷字节完全一致的重型资源在合订本内仅存储唯一一份物理实体。',
      },
    },
    right: {
      head: { en: 'One-to-Many Rehydration', zh: '拆分期：一对多路径回填' },
      body: {
        en: 'During splitting, the single pooled binary stream is copied back to every volume’s historical path (even if Volume 1 called it Fonts/a.otf and Volume 2 called it assets/b.otf).',
        zh: '拆分引擎读取双向资源映射表，将共享池中的单份字节流分别复制回各卷最初引用的原始路径（即使各卷当初的文件名与目录深度完全不同）。',
      },
    },
  },
  {
    id: 'uri',
    title: { en: 'Single-Pass RFC 3986 URI Codec', zh: '单遍 RFC 3986 相对路径编解码' },
    sub: { en: 'Zero double-decoding on %25 & CJK names', zh: '杜绝二次百分号解码与相对层级错位' },
    left: {
      head: { en: 'Directory Depth Re-computation', zh: '跨层级 POSIX 相对深度重算' },
      body: {
        en: 'When Volume 2’s stylesheet moves deeper into v2/ while its font pools into v1/, relative url(../Fonts/serif.otf) is recomputed across the exact POSIX tree delta.',
        zh: '当第二卷样式表迁入深层子目录而其引用的字体被池化至公共槽位时，解析器按源宿目录的 POSIX 树深度差精确重算 ../ 相对层级。',
      },
    },
    right: {
      head: { en: 'Fragment & Literal %25 Preservation', zh: '锚点保留与单次转义守卫' },
      body: {
        en: 'Query strings and #fragment anchors are detached before a single percent-decode lookup against literal ZIP entry keys, then re-encoded once.',
        zh: '先剥离 #章节锚点，对路径分段严格执行单次百分号解码以匹配 ZIP 字面键名，重写后再单次编码拼回锚点，彻底免疫 %25 二次解码损坏。',
      },
    },
  },
] as const;

export function EpubPoolSavingsSchematic() {
  const [idx, setIdx] = useState(0);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const cur = EPUB_INVARIANTS[idx];

  return (
    <figure className="ped-figure" id="epub-pool-calculator">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Reversible Compiler Invariants · Algebraic Round-Trip Contract" zh="可逆归档编译不变量 · 合并与拆分的代数逆运算契约" />
          </span>
          <h4>
            <Localized
              en="What split needs to reconstruct a volume"
              zh="重新生成一本分卷需要保留什么？"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换编译器不变量' : 'Select compiler invariant'}>
          {EPUB_INVARIANTS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="ped-tab"
              data-active={i === idx || undefined}
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
            >
              <strong><Localized {...item.title} /></strong>
              <small><Localized {...item.sub} /></small>
            </button>
          ))}
        </div>

        <div className="ped-dual-cards" aria-live="polite">
          <div className="ped-subcard">
            <div className="ped-subcard-head">
              <strong><Localized {...cur.left.head} /></strong>
              <span className="ped-badge"><Localized en="Forward Pass" zh="正向编译" /></span>
            </div>
            <p><Localized {...cur.left.body} /></p>
          </div>

          <div className="ped-subcard ped-subcard--highlight">
            <div className="ped-subcard-head">
              <strong><Localized {...cur.right.head} /></strong>
              <span className="ped-badge ped-badge--accent"><Localized en="Inverse Pass" zh="逆向还原" /></span>
            </div>
            <p><Localized {...cur.right.body} /></p>
          </div>
        </div>
      </div>
      <figcaption>
        <Localized
          en="The merge record identifies the original packages, resources and reading order. Split can rebuild supported reflowable volumes even when their ZIP compression differs from the source."
          zh="合并记录保留各卷的包路径、资源归属和阅读顺序。拆分据此重建受支持的可重排分卷，输出 ZIP 的压缩字节可以与原卷不同。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   7. Personal Agent Context Scope & Write-Gate State Machine Explorer
   ============================================================================ */
const AGENT_BOUNDARIES = [
  {
    id: 'direct',
    label: { en: 'Direct Owner Session (1-on-1)', zh: '成员本人一对一私密会话' },
    sub: { en: 'Full memory & citation assembly', zh: '装载个人长期记忆与引文回执' },
    cards: [
      { title: { en: 'Identity & Snapshot Binding', zh: '身份核实与不可变快照绑定' }, body: { en: 'Verifies authenticated member binding and loads the published workflow snapshot.', zh: '核实当前渠道归属成员本人，加载已发布的不可变工作流版本快照。' }, active: false },
      { title: { en: 'Personal Memory Retrieval', zh: '可撤销个人记忆检索注入' }, body: { en: 'Queries confirmed personal memories after reserving primary space for recent dialogue turns.', zh: '在优先保障近期对话上下文后，按相关性检索已确认的个人记忆填入窗口。' }, active: true },
    ],
  },
  {
    id: 'group',
    label: { en: 'Multi-Member Group Channel', zh: '多人共享 QQ 群 / 微信群会话' },
    sub: { en: 'Physical entry-point memory firewall', zh: '装配入口物理短路私人记忆表' },
    cards: [
      { title: { en: 'Hard SQL Short-Circuit', zh: '数据库查询层硬性短路' }, body: { en: 'When channelKind !== "direct", the context assembler skips personal memory tables before prompt construction.', zh: '一旦识别为群聊上下文，装配器在构造提示词前直接跳过个人记忆表查询。' }, active: true },
      { title: { en: 'Context sent to the model', zh: '送入模型的上下文' }, body: { en: 'The group turn receives the selected conversation context. Personal memories retrieved for direct conversations are excluded from this assembly path.', zh: '群聊回合接收本次选用的对话上下文。为成员私聊检索的个人记忆不参与这条组装路径。' }, active: true },
    ],
  },
  {
    id: 'write',
    label: { en: 'External Write Approval Gate', zh: '触及外部写入的工具调用' },
    sub: { en: 'Zero-worker-hold SQLite suspension', zh: '序列化动作摘要并立即释放线程' },
    cards: [
      { title: { en: 'Action Digest Persistence', zh: '规范化参数 SHA-256 摘要落盘' }, body: { en: 'Atomically records awaiting_approval status and the exact canonical tool-argument hash in SQLite, then exits the worker.', zh: '在单个 SQLite 事务内记录等待审批状态与规范化参数哈希，随即释放工作线程（零驻留占用）。' }, active: true },
      { title: { en: 'TOCTOU-Safe Resume', zh: '防篡改摘要核对后单次放行' }, body: { en: 'Upon owner approval hours later, verifies the stored digest matches current arguments before executing the external write.', zh: '数小时后收到主人确认时，重新比对参数摘要分毫不差后方才唤醒执行单次外部写入。' }, active: false },
    ],
  },
] as const;

export function AgentContextFirewallSchematic() {
  const [idx, setIdx] = useState(0);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const cur = AGENT_BOUNDARIES[idx];

  return (
    <figure className="ped-figure" id="agent-context-firewall">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Deterministic Isolation · Code Firewalls Over Prompt Wishes" zh="确定性安全边界 · 用装配层代码短路替代脆弱的提示词叮嘱" />
          </span>
          <h4>
            <Localized
              en="How memory visibility and side-effect execution are gated by SQLite state rather than model discretion"
              zh="如何通过 SQLite 状态机与渠道类型守卫在物理层管控记忆可见性与外部副作用"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换运行时边界场景' : 'Select runtime boundary scenario'}>
          {AGENT_BOUNDARIES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="ped-tab"
              data-active={i === idx || undefined}
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
            >
              <strong><Localized {...item.label} /></strong>
              <small><Localized {...item.sub} /></small>
            </button>
          ))}
        </div>

        <div className="ped-dual-cards" aria-live="polite">
          {cur.cards.map(card => (
            <div className={card.active ? 'ped-subcard ped-subcard--highlight' : 'ped-subcard'} key={card.title.en}>
              <div className="ped-subcard-head">
                <strong><Localized {...card.title} /></strong>
              </div>
              <p><Localized {...card.body} /></p>
            </div>
          ))}
        </div>
      </div>
      <figcaption>
        <Localized
          en="Channel scope determines the eligible context before a model turn. A separate approval record ties an external action to its owner and requested parameters."
          zh="渠道范围决定模型回合能使用哪些上下文。外部动作另有审批记录，关联请求参数与审批人。"
        />
      </figcaption>
    </figure>
  );
}
