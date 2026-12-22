import { asset } from '@/lib/paths';
import { Localized } from '../language';

const columns = [
  ['reference', 'Original', '原图'], ['rotate', 'Rotation', '旋转'], ['crop', 'Crop', '裁剪'],
  ['blur', 'Blur', '模糊'], ['noise', 'Noise', '噪声'], ['jpeg', 'JPEG', 'JPEG'],
] as const;
const scenes = [
  { id: 'street', en: 'Clock tower', zh: '钟楼' },
  { id: 'car', en: 'Car beside a cabin', zh: '木屋旁的汽车' },
] as const;

export function TideResults() {
  return <figure className="edit-contact-sheet" id="timing">
    <div style={{ display: 'grid', gap: '1.15rem' }}>
      {scenes.map((scene, index) => (
        <div key={scene.id}>
          <p
            style={{
              margin: '0 0 .45rem',
              fontSize: '.76rem',
              lineHeight: 1.4,
              color: 'var(--paper-caption)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span style={{ color: 'var(--paper-ink)', fontWeight: 600 }}>
              <Localized en={`Scene ${index + 1}`} zh={`场景 ${index + 1}`} />
            </span>
            {' · '}
            <Localized en={scene.en} zh={scene.zh} />
          </p>
          <div className="edit-columns">
            {columns.map(([edit, en, zh]) => (
              <div key={edit}>
                <span
                  style={edit === 'reference'
                    ? { color: 'var(--paper-ink)', fontWeight: 600 }
                    : { color: 'var(--paper-caption)' }}
                >
                  <Localized en={en} zh={zh} />
                </span>
                <img
                  loading="lazy"
                  width="226"
                  height="226"
                  src={asset(`/images/tide-paper/fig${edit === 'reference' ? 9 : 5}-${scene.id}-${edit}.webp`)}
                  alt={scene.en + ' · ' + en}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
    <figcaption><Localized en="Two watermarked images before and after editing. Cropping changes the field of view. Blur and JPEG preserve the framing but change the fine detail. The verifier receives the edited image alone."
      zh="两组水印图像及其编辑版本。裁剪改变取景范围，模糊和 JPEG 保留构图，却改变局部细节。核验者实际拿到的是编辑后的单幅图像。"/> <a href={asset('/files/tide-neurips-2026.pdf')+'#page=14'}><Localized en="Figure 5" zh="图 5"/></a>{' · '}
      <a href={asset('/files/tide-neurips-2026.pdf')+'#page=21'}><Localized en="Figure 9" zh="图 9"/></a></figcaption>
  </figure>;
}
