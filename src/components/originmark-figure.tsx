'use client';

import { asset } from '@/lib/paths';
import { useLanguage } from './language';

const plates = {
  'om-architecture': {
    file: '01-architecture', height: 592, narrowHeight: 842, id: 'originmark-architecture', kind: 'struct-arch-figure',
    en: ['OriginMark logical architecture', 'The application shares six types of records. Engine profiles and input snapshots follow a request across the control plane and the compute runtimes.'],
    zh: ['OriginMark 平台逻辑架构', '应用共享六类业务记录。一次请求经过控制平面和计算环境时，引擎配置和输入快照始终与它关联。'],
  },
  'om-lineage': {
    file: '02-file-lineage', height: 402, narrowHeight: 446, id: 'originmark-artifact-lineage', kind: '',
    en: ['File lineage for a Protect run', 'Conceptual relationships among records. One generated artifact supplies the input bytes. The protection run produces a signed image and a separate report. The release identifies the downloadable file by its digest.'],
    zh: ['一次保护操作中的文件谱系', '图中表示业务关联。生成产物提供输入字节。保护运行写出签名图像，并单独保存报告。发布记录通过摘要标明可下载的文件。'],
  },
  'om-issuance': {
    file: '03-release-checks', height: 390, narrowHeight: 386, id: 'originmark-signed-release', kind: '',
    en: ['Checks on two versions of a PNG', 'With signing enabled, the worker reopens both files. It checks the candidate against the quality threshold, then verifies the credential, pixels and payload of the signed copy.'],
    zh: ['两份 PNG 对应的检查', '启用签名时，工作进程分别打开候选件和签名件。候选件须满足质量阈值，签名件须经过凭证、像素和载荷检查。'],
  },
  'om-recovery': {
    file: '04-job-recovery', height: 365, narrowHeight: 324, id: 'originmark-lease-recovery', kind: 'struct-pipeline-figure',
    en: ['Recovery after a worker lease expires', 'Worker B commits under a fresh claim. Worker A can still finish its model call, but its expired claim cannot publish. The timeline shows relative order for a job with a retry available.'],
    zh: ['租约过期后一次任务的恢复', '工作进程 B 凭新的领取版本提交。A 的模型调用仍可返回，但旧领取已无权发布。图中表示还有重试额度时的事件顺序。'],
  },
} as const;

export function OriginMarkFigure({ name }: { name: keyof typeof plates }) {
  const { language } = useLanguage();
  const { file, id, kind, height, narrowHeight } = plates[name];
  const [title, caption] = plates[name][language];
  const path = asset('/images/originmark/' + file + '-' + language);
  return <figure id={id} className={'article-plate om-plate ' + kind}>
    <a href={path + '.svg'} aria-label={language === 'zh' ? '查看完整矢量图：' + title : 'View full-size diagram: ' + title}>
      <picture><source width={360} height={narrowHeight} media="(max-width: 46rem)" srcSet={path + '-narrow.svg'} />
      <img width={1120} height={height} src={path + '.svg'} alt={caption} loading="lazy" /></picture>
    </a>
    <figcaption><strong>{title}{language === 'zh' ? '。' : '. '}</strong>{caption}</figcaption>
  </figure>;
}
