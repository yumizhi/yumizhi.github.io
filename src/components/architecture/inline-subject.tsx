'use client';

import { useLanguage } from '../language';
import { subjects } from './subjects';
import type { Project } from './landscapes';
import { SubjectView } from './views';

const captions = {
  request: ['The request and its returned note refer to one run. A checkpoint records a completed step within that run.', '请求和返回的笔记关联同一次运行。检查点保存的是这次运行中某个已完成步骤的结果。'],
  record: ['Each source volume keeps its own filenames and spine. Several file records can point to one merged resource.', '原文件名和书脊分别归属于来源卷。多个文件记录可以引用合订包中的同一份资源。'],
  deployment: ['In the two-container deployment, the web process and the execution worker mount the same data volume.', '双容器部署中，网页进程和工作进程分别运行，挂载同一份数据卷。'],
};
export function InlineSubject({project, subjectId, id}: {project: Project; subjectId: keyof typeof captions; id: string}) {
  const {language} = useLanguage();
  const subject = subjects[project].find(s => s.id === subjectId)!;
  return <figure id={id} className={'system-map' + (subjectId === 'request' ? ' struct-pipeline-figure' : '')}>
    <SubjectView subject={subject} language={language}/>
    <figcaption>{captions[subjectId][language === 'zh' ? 1 : 0]}</figcaption>
  </figure>;
}
