'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { TechCodeBlock } from '@/lib/project-chapters';
import { Localized } from './language';
import './code-design-block.css';

const languages = { rust: 'RUST', typescript: 'TS', sql: 'SQL', python: 'PY' };
const tokens = /(?<comment>\/\/[^\n]*|--[^\n]*|#[^\n]*)|(?<string>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(?<keyword>\b(?:pub|fn|let|mut|const|if|else|return|await|export|function|throw|new|type|for|in|def|from|import|BEGIN|SELECT|FROM|WHERE|UPDATE|SET|INSERT|INTO|VALUES|RETURNING|AND|COMMIT)\b)|(?<type>\b[A-Z][a-zA-Z0-9]*\b)/g;

function highlight(source: string) {
  const parts = [];
  let offset = 0;
  for (const match of source.matchAll(tokens)) {
    parts.push(source.slice(offset, match.index));
    const name = Object.keys(match.groups!).find(key => match.groups![key] !== undefined);
    parts.push(<span key={match.index} className={'syntax-' + name}>{match[0]}</span>);
    offset = match.index + match[0].length;
  }
  return [...parts, source.slice(offset)];
}

export function CodeDesignBlock({ block }: { block: TechCodeBlock }) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'failed'>('ready');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(block.code);
      setStatus('copied');
    } catch { setStatus('failed'); }
    timer.current = setTimeout(() => setStatus('ready'), 2000);
  }
  return <figure className="code-design">
    <div className="code-frame"><header><code>{block.filename}</code><small>{languages[block.language]}</small>
      <button type="button" onClick={copy}>{status === 'copied' ? <Check size={14} /> : <Copy size={14} />}
        <span aria-live="polite"><Localized en={status === 'copied' ? 'Copied' : status === 'failed' ? 'Retry copy' : 'Copy'} zh={status === 'copied' ? '已复制' : status === 'failed' ? '重新复制' : '复制'} /></span>
      </button></header>
      <pre tabIndex={0} aria-label={block.filename}><code>{highlight(block.code)}</code></pre>
    </div><figcaption><Localized {...block.caption} /></figcaption></figure>;
}
