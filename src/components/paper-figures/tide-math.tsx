import { Localized } from '../language';
import { PaperEquation } from './paper-equation';
import './evidence-figure.css';
import './worked-figures.css';

const tex = String.raw;

export function TideInjectionMath() {
  return <>
    <PaperEquation number="1" math={tex`\begin{aligned}
      Z_\tau &= \mathcal F(z_\tau) \\
      \widetilde z_\tau &= \mathcal F^{-1}\!\big((1-M)\odot Z_\tau + M\odot W\big)
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Here ℱ denotes the centered 2D discrete Fourier transform applied across spatial latent dimensions, M ∈ {0, 1}^{C × H × W} is an annular mid-frequency binary ring mask, and W is the learned complex spectral template. For frequencies outside M, the transformed latent retains its original spectrum Z_τ(ω); inside M, the learned coefficient W(ω) replaces it. To guarantee that the inverse transform ℱ⁻¹ yields a strictly real-valued spatial latent z̃_τ without imaginary leakage, W is parameterized under exact Hermitian conjugate symmetry W(−ω_x, −ω_y) = W*(ω_x, ω_y) across every opposite frequency pair on the annulus."
      zh="式中 ℱ 表示在潜变量空间维度上施加的中心化二维离散傅里叶变换，M ∈ {0, 1}^{C × H × W} 为选定中频频带的二值同心圆环掩码，W 则是待优化的复数频谱水印模板。在掩码 M 以外的频率坐标上，潜变量完整保留原始频谱分量 Z_τ(ω)；在掩码覆盖的环形通带内，则以习得的水印谱系数 W(ω) 精确替换。为了在数学上严格保证逆傅里叶变换 ℱ⁻¹ 映射回的空域潜变量 z̃_τ 为纯实数张量而不产生虚部截断误差，模板 W 在参数化时被显式约束在圆环关于原点对称的每对频率上满足厄米共轭对称性 W(−ω_x, −ω_y) = W*(ω_x, ω_y)。"
    /></p>
    <p className="tide-prose"><Localized
      en="By the convolution-multiplication duality of the Fourier transform, localized replacement inside a mid-frequency ring M spreads smoothly across the entire spatial plane under ℱ⁻¹, acting as a structured band-limited wave packet rather than a localized pixel patch. Subsequent reverse-ODE updates start from this modified latent z̃_τ while pairing the original text prompt with a learned continuous watermark condition c_wm, anchored against the matched clean trajectory both immediately at step τ and at final convergence t = 0."
      zh="根据傅里叶变换的空频对偶性质，频域中频圆环 M 内的局部谱替换经逆变换 ℱ⁻¹ 后，会平滑展布为贯穿整个潜空间平面的带限结构化波包，而非生硬的空域局部补丁。后续逆向常微分方程去噪步从该注入态潜变量 z̃_τ 出发，在保持原始文本条件不变的同时引入习得的连续辅助条件嵌入 c_wm，并以同源无水印采样轨迹作为双重参照系，同时约束第 τ 步注入瞬间的单步预测保真度与第 0 步终态成图的全局一致性。"
    /></p>
  </>;
}

export function TideTrainingMath() {
  return <>
    <PaperEquation number="3–4" math={tex`\begin{aligned}
      \widehat z_{0,\tau}^{\mathrm{wm}}
        &=\frac{\widetilde z_\tau
        -\sqrt{1-\bar\alpha_\tau}\,\widehat\epsilon_\tau^{\mathrm{wm}}}
        {\sqrt{\bar\alpha_\tau}} \\
      \widehat x_{0,\tau}^{\mathrm{wm}}
        &=\operatorname{Dec}(\widehat z_{0,\tau}^{\mathrm{wm}})
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Evaluating the full 35-step reverse trajectory inside every training inner loop would require backpropagating through dozens of U-Net evaluations, causing prohibitive memory consumption and gradient vanishing. Equation 3–4 leverages Tweedie’s posterior expectation formula: at the injection step τ, subtracting the scaled noise prediction √(1 − ᾱ_τ) ε̂_τ^wm from z̃_τ and dividing by √ᾱ_τ yields the closed-form one-step minimum-mean-square-error (MMSE) estimate ẑ_{0,τ}^wm of the clean terminal latent, which the VAE decoder Dec(·) maps into pixel space x̂_{0,τ}^wm. Applying the exact same Tweedie projection to the unmarked latent z_τ gives the matched immediate clean estimate x̂_{0,τ}^clean."
      zh="若在每次训练迭代中都对剩余数十步完整的逆向采样轨迹做端到端反向传播，不仅显存开销难以承受，深层时间步连乘还会引发严重的梯度消失或爆炸。公式（3–4）巧妙借助扩散模型的 Tweedie 后验期望公式：在第 τ 步注入瞬间，从修改后潜变量 z̃_τ 中扣除按噪声尺度缩放的预测噪声 √(1 − ᾱ_τ) ε̂_τ^wm，再除以信号衰减因子 √ᾱ_τ，即可一步闭式求出终态干净潜变量的最小均方误差（MMSE）单步点估计 ẑ_{0,τ}^wm，并经由 VAE 解码器 Dec(·) 映射回像素空间得到 x̂_{0,τ}^wm。对同一步未写入水印的原始潜变量 z_τ 施加完全相同的单步映射，便得到配对的即时无水印预测图 x̂_{0,τ}^clean。"
    /></p>
    <PaperEquation number="5–7" math={tex`\begin{gathered}
      \begin{aligned}
      d(x,y)&=\lambda_{\mathrm{pix}}\Vert x-y\Vert_2^2 \\
        &\quad+\lambda_{\mathrm{str}}(1-\operatorname{SSIM}(x,y))
      \end{aligned} \\[5pt]
      \begin{aligned}
      \mathcal L_{\mathrm{short}} &= d(\widehat x^{\mathrm{wm}}_{0,\tau},\widehat x^{\mathrm{clean}}_{0,\tau}) \\
      \mathcal L_{\mathrm{long}} &= d(\widehat x^{\mathrm{wm}}_{0,\tau},x_{\mathrm{ref}})
      \end{aligned}
    \end{gathered}`} />
    <p className="tide-prose"><Localized
      en="Why do we need both a short-horizon loss ℒ_short and a long-horizon loss ℒ_long? The composite metric d(x, y) pairs pixelwise Euclidean fidelity ‖x − y‖₂² with structural luminance-contrast-phase alignment 1 − SSIM(x, y). Minimizing ℒ_short = d(x̂_{0,τ}^wm, x̂_{0,τ}^clean) forces the injected ring W and condition c_wm to leave the immediate tangent direction of the trajectory undisturbed at t = τ. However, because the one-step Tweedie estimate at an intermediate noise level τ is slightly blurred compared to a fully denoised image, anchoring solely to x̂_{0,τ}^clean allows high-frequency drift. Adding the long-horizon anchor ℒ_long = d(x̂_{0,τ}^wm, x_ref) against the finished full-rollout clean generation x_ref pulls the auxiliary guidance toward sharp terminal manifold textures."
      zh="为什么训练目标中必须同时设立短程损失 ℒ_short 与长程损失 ℒ_long 两道锚点？底层距离函数 d(x, y) 结合了逐像素欧氏平方误差 ‖x − y‖₂² 与刻画局部亮度、对比度和结构相似性的 1 − SSIM(x, y)。最小化短程损失 ℒ_short = d(x̂_{0,τ}^wm, x̂_{0,τ}^clean) 能够强迫频域模板 W 与辅助条件 c_wm 在第 τ 步介入的瞬间不破坏潜轨迹当下的局部切方向；然而，处于中段噪声水平 τ 的单步 Tweedie 预测本身仍带有一定的高频平滑偏差，若仅以 x̂_{0,τ}^clean 为锚，容易纵容高频纹理漂移。引入以完整无水印终态成图 x_ref 为基准的长程损失 ℒ_long = d(x̂_{0,τ}^wm, x_ref)，相当于为单步预测提供了终态清晰流形的远端拉引力，双管齐下锁死局部结构与全局画质。"
    /></p>
    <PaperEquation number="9" math={tex`\begin{aligned}
      D^+ &= D_{\mathrm{wm}}(\widehat z^{\mathrm{wm}}_{0,\tau}; W,M) \\
      D^- &= D_{\mathrm{wm}}(\widehat z^{\mathrm{clean}}_{0,\tau}; W,M) \\
      \mathcal L_{\mathrm{det}} &= \max(0, m + D^+ - D^-)
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="To prevent the visual losses ℒ_short + ℒ_long from trivially driving the watermark template W toward the unmodified background spectrum, Equation 9 imposes a contrastive hinge margin ℒ_det. Here D⁺ measures the normalized ℓ₁ spectral mismatch inside mask M for the watermarked estimate, while D⁻ measures the same distance on the paired clean estimate at step τ. The hinge penalty max(0, m + D⁺ − D⁻) remains active until the marked spectrum lies at least a strict margin m closer to W than the natural unmarked distribution—carving out a statistically separable spectral basin while keeping visual distortion bounded."
      zh="为了防止画质保真损失 ℒ_short + ℒ_long 将水印模板 W 退化拉平为与普通自然图像无异的背景频谱，公式（9）引入了对比式合页间隔损失（Hinge Margin Loss）ℒ_det。其中 D⁺ 度量带水印潜变量估计在掩码圆环 M 内与目标模板 W 的归一化 ℓ₁ 频谱残差，D⁻ 则度量同一步无水印潜变量估计在同一频带内的自然背景残差。合页函数 max(0, m + D⁺ − D⁻) 迫使带水印样本与模板的频谱距离比同源无水印样本至少拉开一个严格正间隔 m——从而在视觉失真受控的前提下，在二维中频圆环上雕刻出统计可分的特征间距。"
    /></p>
  </>;
}

export function TideGuidanceMath() {
  return <>
    <PaperEquation number="13, 15" math={tex`\begin{aligned}
      \Delta_t^{\mathrm{txt}} &= \epsilon_t-\epsilon_u \\
      \Delta_t^{\mathrm{wm}} &= \epsilon_w-\epsilon_u \\
      \Delta_{t,\mathrm{null}}^{\mathrm{wm}} &=
      \Delta_t^{\mathrm{wm}}-\Pi_{B_t}\!\left(\Delta_t^{\mathrm{wm}}\right)
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="During the remaining reverse steps τ → 0, let ε_u = ε_θ(z_t, t, ∅) be the unconditional noise prediction, ε_t = ε_θ(z_t, t, c_txt) the text-conditioned prediction, and ε_w = ε_θ(z_t, t, c_wm) the watermark-conditioned prediction. Their differences from the unconditional base define the text guidance vector Δ_t^txt and raw watermark guidance vector Δ_t^wm. Rather than adding Δ_t^wm directly—which would interfere with prompt semantics whenever Δ_t^wm has a nonzero component along the active text trajectory—TIDE collects the sliding window of recent text residuals into a basis matrix B_t and applies the orthogonal projection operator I − Π_{B_t}. The surviving vector Δ_{t,null}^wm lies strictly in the null space B_t^⊥, guaranteeing ⟨Δ_{t,null}^wm, v⟩ = 0 for every direction v ∈ B_t."
      zh="在注入步之后的逆向推进区间（τ → 0）内，记 ε_u = ε_θ(z_t, t, ∅) 为无条件底座噪声预测，ε_t = ε_θ(z_t, t, c_txt) 为文本条件预测，ε_w = ε_θ(z_t, t, c_wm) 为水印辅助条件预测；后两者相对于无条件底座的差分即构成文本引导向量 Δ_t^txt 与原始水印引导向量 Δ_t^wm。TIDE 并不直接将 Δ_t^wm 叠加进采样步，而是收集最近时间窗口内的文本残差向量张成局部文本切子空间 B_t，并通过正交投影算子 I − Π_{B_t} 滤除 Δ_t^wm 落在 B_t 内的全部共线分量。存活下来的正交水印残差 Δ_{t,null}^wm 严格位于切子空间的正交补 B_t^⊥ 中，从线性代数上保证其与近期任何文本语义更新方向 v ∈ B_t 的内积恒为零 ⟨Δ_{t,null}^wm, v⟩ = 0。"
    /></p>
    <PaperEquation number="16–18" math={tex`\begin{aligned}
      c_t &= \frac{\operatorname{RMS}(\Pi_{B_t}\Delta_t^{\mathrm{wm}})}
        {\operatorname{RMS}(\Delta_t^{\mathrm{wm}})+\varepsilon} \\
      \kappa_t &= 1-\cos(\Delta_t^{\mathrm{txt}},\Delta_{t+1}^{\mathrm{txt}}) \\
      r_t &= \frac{\operatorname{RMS}(\Delta_{t,\mathrm{null}}^{\mathrm{wm}})}
        {\operatorname{RMS}(\Delta_t^{\mathrm{txt}})+\varepsilon}
    \end{aligned}`} />
    <PaperEquation number="19–20" math={tex`\begin{aligned}
      \eta_t &= (1-c_t)e^{-\kappa_t}\min\!\left(1,\frac{1}{r_t+\varepsilon}\right) \\
      g_t^{\mathrm{wm}} &= (s-\widehat s)\eta_t \\
      g_t^{\mathrm{txt}} &= s-g_t^{\mathrm{wm}}
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Even after orthogonal projection, an unscaled step along B_t^⊥ can push the latent off the curved data manifold if the step is too large or if the manifold is turning sharply. Equations 16–20 govern the step length through three geometric invariants. First, the conflict ratio c_t ∈ [0, 1] measures the fraction of Δ_t^wm’s root-mean-square energy that collided with B_t; a high c_t indicates strong subspace contention and scales down the update via (1 − c_t). Second, the trajectory curvature κ_t = 1 − cos(Δ_t^txt, Δ_{t+1}^txt) measures how rapidly the text tangent plane is rotating between consecutive steps; the exponential factor e^(−κ_t) acts as a trust-region brake whenever the linear approximation of B_t narrows. Third, the magnitude ratio r_t caps the orthogonal residual via min(1, 1/(r_t + ε)) so its RMS norm never overwhelms the primary text step."
      zh="即便完成了正交空间投影，由于真实生成流形并非平坦欧氏平面而是具有局部曲率的非线性流形，若在正交补方向 B_t^⊥ 上迈出过大步长，依然可能使潜变量脱离流形信任域。公式（16–20）通过三个无量纲几何不变量对正交引导步长实施精细调控：第一项是子空间冲突率 c_t ∈ [0, 1]，刻画原始水印残差中被投影算子削去的均方根（RMS）能量占比，c_t 越高说明当前两路目标竞争越激烈，因子 (1 − c_t) 随即线性收紧预算；第二项是轨迹转折曲率 κ_t = 1 − cos(Δ_t^txt, Δ_{t+1}^txt)，度量相邻两步文本引导向量的旋转角速度，当轨迹在语义拐点处急剧转向时，局部切平面近似的有效信任域半径骤缩，指数衰减项 e^(−κ_t) 立即强力制动；第三项是幅值比 r_t，通过饱和截断函数 min(1, 1/(r_t + ε)) 确保保留下来的正交水印分量在均方根幅值上绝不反客为主压过文本主引导项。"
    /></p>
    <p className="tide-prose"><Localized
      en="Finally, Equation 20 enforces a conservation law over the total classifier-free guidance scale s: the text weight g_t^txt and watermark weight g_t^wm sum identically to s at every timestep (g_t^txt + g_t^wm = s), while reserving a hard lower bound ŝ ≤ g_t^txt so prompt adherence always retains majority control over the denoising ODE."
      zh="最后，公式（20）在总分类器自由引导尺度 s 上确立了严格的预算守恒律：在任意时间步 t，文本引导权重 g_t^txt 与正交水印权重 g_t^wm 之和恒等于总预算 s（即 g_t^txt + g_t^wm = s），同时为文本主分支保留了不可逾越的硬性保底配额 ŝ ≤ g_t^txt，从动力系统层面确保文本语义在整个去噪积分中始终牢牢掌握主导权。"
    /></p>
  </>;
}

export function TideVerificationMath() {
  return <>
    <PaperEquation number="8, 22" math={tex`\begin{aligned}
      \widehat z_\tau &= \mathcal I_\tau(x';\varnothing) \\
      D_{\mathrm{wm}} &=
        \frac{\left\Vert M\odot(\mathcal F(\widehat z_\tau)-W)\right\Vert_1}{|M|}
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="At verification time, the verifier receives only a potentially edited image x' without knowing the original generation prompt or seed. Rather than inverting all the way back to pure noise t = T—which accumulates T steps of discretization and prompt-mismatch error—the partial inversion operator ℐ_τ(x'; ∅) integrates the deterministic forward DDIM ODE under the null prompt ∅ from t = 0 only up to the injection step t = τ. Stopping at τ halves the integration horizon and recovers the mid-trajectory latent estimate ẑ_τ directly where W was written. The test statistic D_wm then computes the cardinal-normalized ℓ₁ spectral distance between ℱ(ẑ_τ) and W restricted to the annular support M: a small D_wm below the null-distribution tail cutoff confirms the presence of the watermark."
      zh="进入盲核验阶段后，验证方手中仅有待检图像 x'，既不知道生成时的原始文本提示词，也不知道初始随机种子。TIDE 并不像传统方法那样一路逆向反演回纯噪声端点 t = T（那会累积整整 T 步的离散化截断误差与空提示词失配误差），而是利用部分反演算子 ℐ_τ(x'; ∅)，在空提示词 ∅ 条件下从 t = 0 沿确定性正向 DDIM 常微分方程仅积分至中间写入步 t = τ。在 τ 处及时止步，不仅截断了后半程高噪声区间的误差放大，而且恰好在当初写入水印的同一时间截面上直接还原出潜变量估计 ẑ_τ。随后，检验统计量 D_wm 计算 ℱ(ẑ_τ) 与目标模板 W 在环形掩码 M 内的归一化 ℓ₁ 频谱距离——当 D_wm 落入无水印零假设分布的左尾显著性域内时，即可判定检出该生成水印。"
    /></p>
  </>;
}
