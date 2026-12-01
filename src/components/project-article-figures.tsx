import Image from 'next/image';
import { ArrowUpRight, FileCode2 } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { asset } from '@/lib/paths';
import type { ArticleFigure } from '@/lib/project-chapters';
import { Localized as Text } from './language';
import { Diagram } from './project-architecture';
import { AgentRuntimeTrace } from './agent-runtime-trace';
import './project-article-figures.css';

function EpubWorkerFigure() {
  return (
    <Diagram id="epub-worker-handoff"
      title={{ en: 'EPUB processing in a browser worker', zh: '浏览器工作线程中的 EPUB 处理' }}
      caption={{
        en: 'Preview reads the parsed summary. The same workspace can pass a finished Blob to Inspect or Split without writing another ZIP.',
        zh: '预览读取解析摘要。合并得到的 Blob 可以直接交给检查或拆分，无需额外打包。',
      }}>
      <table className="atlas-table protocol-contract">
        <thead><tr><th scope="col"><Text en="Worker request" zh="线程请求" /></th><th scope="col"><Text en="Input" zh="输入" /></th><th scope="col"><Text en="Returned object" zh="返回对象" /></th></tr></thead>
        <tbody>{[
          ['analyze', 'file', 'report · orderKey?'],
          ['merge', 'files · options · outputName', 'name · blob'],
          ['split', 'file', 'results[{ name, blob }]'],
        ].map(([mode,input,result]) => <tr key={mode}><th scope="row"><code>{mode}</code></th><td><code>{input}</code></td><td><code>{result}</code></td></tr>)}</tbody>
      </table>
      <p className="contract-note"><code>requestId</code><Text en=" Identifies the operation on progress messages, errors and the final reply." zh=" 在进度消息、错误与最终回执中标识发起操作。" /></p>
    </Diagram>
  );
}

function PathCode({ path }: { path: string }) {
  return <code>{path.split(/(?<=\/)/).map((part, index) => (
    <Fragment key={index}>{index > 0 && <wbr />}<span>{part}</span></Fragment>
  ))}</code>;
}

function EpubPath({ step, path, reference }: { step: ReactNode; path: string; reference: string }) {
  return (
    <div className="article-path-sheet">
      <strong>{step}</strong>
      <div className="article-path-file"><FileCode2 size={16} aria-hidden="true" /><PathCode path={path} /></div>
      <div className="article-path-url"><span>CSS url()</span><PathCode path={reference} /></div>
    </div>
  );
}

function EpubRoundTrip() {
  return (
    <Diagram id="epub-path-roundtrip"
      title={{ en: 'The second volume’s stylesheet through merge and split', zh: '第二卷样式表的往返改写' }}
      caption={{
        en: 'Two volumes share the same PNG. The collection stores it once. Splitting restores the image at the path used by each volume’s stylesheet.',
        zh: '两卷书共用同一张 PNG，合集只保存一份。拆分时，插图回到各卷样式表原先引用的位置。',
      }}>
      <div className="path-editions">
        <EpubPath step={<Text en="Original volume" zh="原始分卷" />}
          path="OEBPS/Styles/book.css" reference="../Images/pixel.png" />
        <EpubPath step={<Text en="Merged collection" zh="合并后的合集" />}
          path="OEBPS/v2/OEBPS/Styles/book.css" reference="../../../v1/OEBPS/Images/pixel.png" />
        <EpubPath step={<Text en="Restored volume" zh="拆回的分卷" />}
          path="OEBPS/Styles/book.css" reference="../Images/pixel.png" />
      </div>
    </Diagram>
  );
}

function TeapotReport() {
  return (
    <Diagram id="originmark-teapot-report"
      title={{ en: 'An unsigned file with a detectable watermark', zh: '一份未签名文件的水印核验' }}
      caption={{
        en: 'The Studio report for the teapot image. The zero-bit TIDE test detected a watermark. The payload test was not run, and the file contains no C2PA credential from which to establish a signer.',
        zh: '这张茶壶图在 Studio 中的实际报告。零比特 TIDE 检测检出了水印，带载荷的水印检测未运行。文件中没有 C2PA 凭证，也就没有可供核对的签名身份。',
      }}>
      <Image className="article-source-capture" src={asset('/images/projects/originmark-verify.webp')}
        width={972} height={690} alt="Studio verification report for the teapot showing three separate results"
        sizes="(max-width: 700px) 90vw, 650px" />
    </Diagram>
  );
}

function DeliveredReadingNote() {
  return <figure className="agent-note-evidence">
    <img src={asset('/images/projects/agent-delivered-excerpt.webp')} width={366} height={345}
      loading="lazy" alt="The delivered SQLite reading note with its source link and link back to the run" />
    <figcaption><strong><Text en="A reading note in the inbox" zh="收件箱里的一份阅读笔记" /></strong>
      <p><Text en="A delivered watch report on SQLite read transactions. Its citation opens the manual, and its run link returns to the originating task."
        zh="这份已投递的关注报告摘录了 SQLite 的读事务规则。引文指向手册，运行链接回到原任务。" /></p>
      <a href="https://www.sqlite.org/lang_transaction.html" target="_blank" rel="noreferrer"><Text en="SQLite · Transactions" zh="SQLite · 事务文档" /> <ArrowUpRight size={13} className="inline" aria-hidden="true" /></a>
    </figcaption>
  </figure>;
}

function AgentRunLink() {
  return (
    <Diagram id="agent-run-link"
      title={{ en: 'Scheduled occurrence and application run', zh: '任务排期与对应的应用运行' }}
      caption={{
        en: 'The association and waiting state are saved when the app starts. After a scheduler restart, the parent follows the same child run.',
        zh: '应用启动时同时保存父子关联和等待状态。调度器重启后，父任务继续跟踪同一个子运行。',
      }}>
      <div className="run-binding">
        <div><strong><Text en="Scheduled occurrence" zh="排期实例" /></strong>
          <dl><dt><Text en="Owns" zh="持有" /></dt><dd><Text en="Due time and intended destination" zh="到期时刻与预定目的地" /></dd>
            <dt><Text en="Waiting state" zh="等待状态" /></dt><dd><code>awaiting_app</code></dd></dl></div>
        <div><strong><Text en="Application run" zh="应用子运行" /></strong>
          <dl><dt><Text en="Owns" zh="持有" /></dt><dd><Text en="Pinned version, steps and evidence" zh="固定版本、步骤与依据" /></dd>
            <dt><Text en="Returns" zh="交回" /></dt><dd><Text en="Run outcome and artifact" zh="运行终态及其产物" /></dd></dl></div>
        <p><strong>SQLite</strong><Text en=" The persisted parent–child link lets a restarted occurrence find its existing run." zh=" 持久化的父子关联让重启后的排期实例找到已经创建的运行。" /></p>
      </div>
    </Diagram>
  );
}

export function ProjectArticleFigure({ figure }: { figure: ArticleFigure }) {
  switch (figure) {
    case 'epub-worker-handoff': return <EpubWorkerFigure />;
    case 'epub-path-roundtrip': return <EpubRoundTrip />;
    case 'originmark-teapot-report': return <TeapotReport />;
    case 'agent-reading-note': return <DeliveredReadingNote />;
    case 'agent-run-link': return <AgentRunLink />;
    case 'agent-runtime-trace': return <AgentRuntimeTrace />;
  }
}
