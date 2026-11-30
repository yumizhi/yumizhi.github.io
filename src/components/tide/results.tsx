import { asset } from '@/lib/paths';
import { Localized } from '../language';

const columns = [
  ['reference', 'Original', '原图'], ['rotate', 'Rotation', '旋转'], ['crop', 'Crop', '裁剪'],
  ['blur', 'Blur', '模糊'], ['noise', 'Noise', '噪声'], ['jpeg', 'JPEG', 'JPEG'],
];
const scenes = [['street', 'Clock tower'], ['car', 'Car beside a cabin']];

export function TideResults() {
  return <figure className="edit-contact-sheet" id="timing">
    <div className="edit-columns">
      {columns.map(([edit, en, zh]) => <div key={edit}>
        <span><Localized en={en} zh={zh} /></span>
        {scenes.map(([scene, label]) => <img key={scene} loading="lazy" width="226" height="226"
          src={asset(`/images/tide-paper/fig${edit === 'reference' ? 9 : 5}-${scene}-${edit}.webp`)}
          alt={label + ' · ' + en} />)}
      </div>)}
    </div>
    <figcaption><Localized en="Two watermarked images before and after editing. Cropping changes the field of view. Blur and JPEG preserve the framing but change the fine detail. The verifier receives the edited image alone."
      zh="两组水印图像及其编辑版本。裁剪改变取景范围，模糊和 JPEG 保留构图，却改变局部细节。核验者实际拿到的是编辑后的单幅图像。"/> <a href={asset('/files/tide-neurips-2026.pdf')+'#page=14'}><Localized en="Figure 5" zh="图 5"/></a>{' · '}
      <a href={asset('/files/tide-neurips-2026.pdf')+'#page=21'}><Localized en="Figure 9" zh="图 9"/></a></figcaption>
  </figure>;
}
