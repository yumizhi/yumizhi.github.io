import { ArticlePlate } from '../article-plate';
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
      en="M selects a band in the Fourier transform of the intermediate latent. Inside the band the sampler writes the learned coefficients W. Outside it the latent keeps its original coefficients. The inverse transform returns the modified latent to the sampler."
      zh="M 在中间潜变量的傅里叶频谱上选出一条环带。带内写入学到的模板系数 W，带外保留原系数。最后做逆变换，将修改后的潜变量交回采样器。"
    /></p>
    <p className="tide-prose"><Localized
      en="Each Fourier coefficient contributes across spatial locations. The ring describes where the write occurs in frequency space. A ring-shaped object does not appear in the generated image."
      zh="一个傅里叶系数会影响多个空间位置。这里的环带描述频率坐标上的写入范围，生成图像上没有对应的环形图案。"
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
      en="The noise predictor at the write step gives a one-step estimate of the clean latent. Subtract its scaled noise prediction and divide by the remaining signal scale, then decode the estimate into image space. Apply this calculation to both sides of the write. Their difference gives training an immediate measure of visual change without differentiating through the rest of the sampler."
      zh="在写入步，利用噪声预测就可以估计干净潜变量：减去按噪声尺度加权的预测，再除以剩余信号的尺度，最后解码到图像空间。分别对写入前后的状态做一次估计，就能比较这次写入造成的可见变化，训练时无需沿剩余采样步逐层反传。"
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
      en="Both losses compare the same decoded one-step prediction against a reference. The clean prediction at the write step isolates the immediate effect of insertion. The finished clean image gives the prediction a second reference for composition and detail. Pixel error and structural similarity enter both comparisons."
      zh="两个损失共用同一张单步预测图，参照图各有用途。写入前的单步预测隔离了写入当下引入的偏差；同种子、同提示词的无水印终图，则为构图和细节提供了第二个参照。每次比较都同时计算像素误差和结构相似性。"
    /></p>
    <PaperEquation number="9" math={tex`\begin{aligned}
      D^+ &= D_{\mathrm{wm}}(\widehat z^{\mathrm{wm}}_{0,\tau}; W,M) \\
      D^- &= D_{\mathrm{wm}}(\widehat z^{\mathrm{clean}}_{0,\tau}; W,M) \\
      \mathcal L_{\mathrm{det}} &= \max(0, m + D^+ - D^-)
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Fidelity alone gives no incentive to produce a detectable signal. The hinge loss penalizes a marked prediction unless its distance to the template is smaller than the clean prediction’s by a margin m. These terms train both W and the auxiliary condition. An additional energy penalty on W keeps the learned template near its initial strength."
      zh="只优化保真度，没有动力留下能读取的信号。若带水印预测到模板的距离没有比无水印预测小出间隔 m，合页损失便会产生惩罚。模板与辅助条件共同学习这些目标。模板还多一项能量约束，以初始强度为参照。"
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
      en="Subtracting the unconditional prediction gives a text residual and a watermark residual at the same latent. Recent text residuals span a subspace Bₜ. Projecting the watermark residual onto it measures the part that would change an already active text direction. Subtraction leaves the orthogonal component. This is a local statement about the recorded directions, not a guarantee about the finished image."
      zh="在同一潜变量上，两路条件预测分别减去无条件预测，便得到文本残差与水印残差。近期文本残差张成局部子空间 Bₜ。水印残差在其中的投影表示它沿既有文本方向走出的部分。减去这部分后，余量与这段历史正交。这个性质只涉及当前记录的方向，最终画面还受后续采样影响。"
    /></p>
    <ArticlePlate kind="projection" id="tide-guidance-projection" />
    <p className="tide-prose"><Localized
      en="In the plane shown here, two watermark predictions can have the same length and leave different amounts of usable signal. One lying entirely along the horizontal line leaves no perpendicular component. With no overlap, the full residual survives this step. In the sampler the text history can span several dimensions. The projection applies the same construction to their joint span."
      zh="在图示平面内，两个等长的水印残差也可能留下不同大小的可用信号。一个完全沿横线的残差，在减去投影后余量为零。若两者正交，则整个残差都能保留。实际采样中，文本历史可以张成多个维度，投影针对的是这些方向共同张成的空间。" /></p>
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
      en="Direction and strength are separate decisions. A large overlap cₜ reduces the watermark weight. So does a sharp turn between consecutive text directions, measured by κₜ. The ratio rₜ compares the remaining watermark residual with the text residual and scales down a disproportionately large update."
      zh="方向确定后，还要决定强度。重叠比例 cₜ 大，分给水印的权重就小。相邻两步的文本方向转折越大，κₜ 也会进一步压低权重。最后，rₜ 比较正交残差与文本残差的均方根幅度，避免一次过大的水印更新。"
    /></p>
    <p className="tide-prose"><Localized
      en="The two weights sum to s. Giving less weight to the watermark therefore returns weight to the text branch. The minimum text allocation is set by ŝ. These weights govern the mixture at this step rather than the length of the whole sampling trajectory."
      zh="两路权重之和保持为 s。水印少用的份额归回文本分支，ŝ 给文本预留最低份额。这个预算控制的是当前步两路残差的配比。"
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
      en="The verifier uses the empty prompt to invert the received image back to the write step. It transforms the recovered latent, compares only the coefficients selected by M, and divides their total mismatch by the number selected. A smaller distance is stronger evidence for the template. The decision threshold is calibrated on unmarked images."
      zh="核验者使用空提示词，将收到的图像部分反演至写入时刻。在恢复潜变量的频谱中，只比较 M 选中的系数，并用系数个数归一化距离。距离越小，观测与模板越接近。检测阈值用无水印图像标定。"
    /></p>
  </>;
}
