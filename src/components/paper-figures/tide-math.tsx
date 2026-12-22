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
      en="In Equation 1, the binary mask M selects an annular band in the Fourier spectrum of the intermediate latent, replacing coefficients inside the band with the learned template W while leaving outside frequencies intact before transforming back to latent space. Because each frequency coefficient contributes globally across spatial locations, the band confines the edit in frequency space rather than localizing it to a fixed region of the image."
      zh="在式 1 中，二值掩码 M 在中间潜变量的傅里叶频谱上选定一条环带，将带内系数替换为学到的模板 W、带外保持原值，再经逆变换返回潜变量空间。由于单个频域系数会全局作用于整幅画面的空间位置，该环带限定的是频域写入范围，而非图像上的某一局部区域。"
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
      en="From the noise prediction at the write step, Equations 3–4 form a one-step estimate of the clean latent and decode it to image space. Evaluating this estimate immediately before and after injection gives training a differentiable signal of visual change without backpropagating through the remaining denoising trajectory."
      zh="利用写入步的噪声预测，式 3–4 可一步估计出干净潜变量并解码至图像空间。分别在写入前后执行这一估计，就能在不沿剩余去噪轨迹反传的前提下，为训练提供可微的视觉偏差信号。"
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
      en="Equations 5–7 pair pixel error with structural similarity against two references: the clean one-step prediction isolates the immediate distortion of insertion, while the finished unwatermarked image anchors long-horizon composition and detail."
      zh="式 5–7 以像素误差与结构相似性将同一单步预测图分别对照两类参照：写入前的无水印单步预测用于隔离当下的瞬时畸变，同配置生成的无水印终图则用于锚定长期构图与细节。"
    /></p>
    <PaperEquation number="9" math={tex`\begin{aligned}
      D^+ &= D_{\mathrm{wm}}(\widehat z^{\mathrm{wm}}_{0,\tau}; W,M) \\
      D^- &= D_{\mathrm{wm}}(\widehat z^{\mathrm{clean}}_{0,\tau}; W,M) \\
      \mathcal L_{\mathrm{det}} &= \max(0, m + D^+ - D^-)
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Because fidelity losses alone provide no incentive for detectability, the hinge objective penalizes the marked estimate unless its template distance stays below the clean estimate’s by at least margin m. Jointly optimizing these objectives updates both W and the auxiliary condition, while an energy regularizer keeps the learned template close to its initial magnitude."
      zh="仅优化保真损失无法促使模型留下可检测信号，因此合页损失要求带水印估计到模板的距离比无水印估计至少低出间隔 m。上述目标联合更新模板 W 与辅助条件，并辅以能量正则项将模板强度约束在初始规模附近。"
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
      en="Subtracting the unconditional prediction yields separate text and watermark residuals at the current latent. Recent text residuals span a local subspace Bₜ; projecting the watermark residual onto Bₜ isolates the component aligned with active semantic directions, and subtracting it leaves only the orthogonal residual."
      zh="在同一潜变量上分别减去无条件预测，即可分离出文本残差与水印残差。近期文本残差张成局部子空间 Bₜ，将水印残差向其投影可分离出与当前语义更新冲突的分量，相减后仅保留与该历史子空间正交的余量。"
    /></p>
    <p className="tide-prose" id="tide-guidance-projection"><Localized
      en="Two equal-norm watermark residuals can therefore survive with very different strength: one lying inside the text span is fully canceled, whereas an orthogonal residual passes untouched. In sampling, Bₜ spans multiple recent steps and applies the same orthogonal projection across their joint subspace."
      zh="两个等长的水印残差因此会留下截然不同的可用强度：完全落入文本子空间的分量会被尽数抵消，而与之正交的残差则可完整保留。实际采样中，Bₜ 由多步近期文本历史共同张成，投影即在该联合子空间上完成。" /></p>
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
      en="Direction and magnitude are controlled independently: the adaptive gate ηₜ downweights the watermark when its overlap cₜ with the text subspace is high, when consecutive text directions turn sharply (large κₜ), or when the remaining orthogonal residual outweighs the text residual (large rₜ)."
      zh="方向筛选之后再行调控幅度：当水印残差与文本子空间的重叠比例 cₜ 偏高、相邻步文本方向急剧转折（κₜ 增大），或正交水印残差相对文本残差过大（rₜ 偏高）时，自适应系数 ηₜ 会相应压低水印权重。"
    /></p>
    <p className="tide-prose"><Localized
      en="Because the two guidance weights sum to the fixed total scale s with a floor ŝ reserved for text, any budget withheld from the watermark automatically returns to semantic conditioning at that step."
      zh="由于两路引导权重之和固定为总尺度 s，且 ŝ 为文本分支保留最低份额，水印少用的预算会在当前步自动归还给文本引导。"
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
      en="Using an empty prompt, the verifier partially inverts the received image to step τ, transforms the recovered latent, and averages the ℓ₁ mismatch against W over the masked entries in M. Smaller distances indicate stronger template evidence against a decision threshold calibrated on unmarked images."
      zh="核验端以空提示词将待查图像部分反演至写入步 τ，对恢复潜变量作傅里叶变换，并在掩码 M 选中的系数上计算与模板 W 的平均 ℓ₁ 距离。距离越小说明水印证据越强，检测阈值则由无水印样本标定。"
    /></p>
  </>;
}
