import { Localized, useLanguage } from '@/components/language';
import { asset } from '@/lib/paths';
import './sparse-covers.css';

// Table I lists six surrogates. Each illustrated task selects four support
// models and a query model from that pool. The independent targets stay separate.
const trainingPool = [['VGG',19],['VGG',16],['ResNet',101],['ResNet',152],['DenseNet',201],['DenseNet',169]] as const;
const episodes = [
  ['support','support','query','support','support','outside'],
  ['support','query','support','support','outside','support'],
] as const;

export function SparseStudyCover({ study }: { study: 'sasbo' | 'sam' }) {
  const { language } = useLanguage();
  if (study === 'sam') {
    return <figure className="sparse-directory-plate directory-transfer">
      <figcaption><Localized en="Roles within the training pool" zh="训练模型在任务中的角色" /></figcaption>
      <div className="episode-matrix" aria-hidden="true">
        <span />{trainingPool.map(([family,version]) => <span key={family+version} className="episode-model">{family}<br/>{version}</span>)}
        {episodes.map((roles, row) => <div className="episode-row" key={row}>
          <span><Localized en={'Task '+(row+1)} zh={'任务 '+(row+1)} /></span>
          {roles.map((role,col) => <i data-role={role} key={col} />)}
        </div>)}
      </div>
      <span className="sr-only"><Localized en="Four models support each task, one serves as its query, and one stays outside it. The query role changes across tasks." zh="每轮抽出四个支持模型和一个查询模型，剩余一个模型不参与本轮。查询角色在不同任务间轮换。" /></span>
      <div className="episode-legend" aria-hidden="true">
        <span><i data-role="support"/><Localized en="Support" zh="支持" /></span>
        <span><i data-role="query"/><Localized en="Query" zh="查询" /></span>
        <span><i data-role="outside"/><Localized en="Unused" zh="未抽取" /></span>
      </div>
      <small><Localized en="Illustrative tasks. Six independent classifiers are reserved for the final evaluation." zh="两轮抽样示意。另有六个独立分类器只参与最终评估。" /></small>
    </figure>;
  }

  return <figure className="sparse-directory-plate directory-support">
    <figcaption><Localized en="Where the image changed" zh="图像上发生改动的位置" /></figcaption>
    <div className="support-samples">
      {[
        ['sasbo-flower-attack', 'SASBO image', 'SASBO 样本'],
        ['sasbo-flower-map', 'SASBO mask', 'SASBO 改动位置'],
        ['sasbo-greedy-butterfly-map', 'GreedyFool mask', 'GreedyFool 改动位置'],
      ].map(([file,en,zh]) => <div key={file}>
        <img src={asset('/images/research-motion/'+file+'.webp')} alt={language === 'zh' ? zh : en} width="139" height="139" loading="lazy" />
        <span><Localized en={en} zh={zh} /></span>
      </div>)}
    </div>
    <small><Localized en="Same source image and amplitude limit · Fig. 1" zh="相同原图、相同改动幅度上限 · 图 1" /></small>
  </figure>;
}
