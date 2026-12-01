// Render both sizes from the same topology. Narrow layouts retain full-size type.
import { writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  AppWindow,
  Binary,
  BookCopy,
  CircleCheck,
  Cpu,
  Database,
  FileArchive,
  Image,
  LockKeyhole,
  MessagesSquare,
  Network,
  Route,
  ScanLine,
  ShieldCheck,
  Timer,
  Workflow,
} from 'lucide-react';

const directory = new URL('../public/images/architecture/', import.meta.url);
const tones = {
  neutral: ['#f9fafc', '#eef1f5', '#ced4dd', '#424f60'],
  blue: ['#f4f7ff', '#e4eafa', '#becbe6', '#405a8a'],
  amber: ['#fff8f0', '#f8e8d7', '#e1c4a5', '#86522c'],
  green: ['#f2f9f6', '#dfefe8', '#afcec1', '#356454'],
};
const darkTones = {
  neutral: ['#2c3039', '#232730', '#505664', '#d4d9e3'],
  blue: ['#2c374b', '#252e3f', '#536582', '#cfddff'],
  amber: ['#3e352f', '#322b27', '#75604d', '#f3d3b4'],
  green: ['#2c3934', '#25302d', '#4f6b5d', '#cae9d8'],
};
const variables = (colors) =>
  Object.entries(colors)
    .map(([key, values]) =>
      values.map((v, i) => '--' + key + i + ':' + v).join(';'),
    )
    .join(';');
const gradients = Object.keys(tones)
  .map(
    (key) =>
      `<linearGradient id="${key}" x2=".85" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="var(--${key}0)"/><stop offset="1" stop-color="var(--${key}1)"/></linearGradient>`,
  )
  .join('');
const defs = `<style>
  :root{--ink:#202b37;--sub:#465363;--wire:#99a5b3;--paper:#fff;${variables(tones)}}
  @media(prefers-color-scheme:dark){:root{--ink:#f2f4fa;--sub:#d1d6df;--wire:#818997;--paper:#22252b;${variables(darkTones)}}}
  text{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;fill:var(--ink)}
</style><defs>${gradients}<filter id="shadow" x="-12%" width="124%" y="-25%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#263549" flood-opacity=".09"/></filter><marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M1 1 L5 3 L1 5" fill="none" stroke="var(--wire)" stroke-linejoin="round"/></marker></defs>`;
function label(
  x,
  y,
  value,
  size,
  weight = 450,
  anchor = 'middle',
  color = 'var(--ink)',
) {
  const escaped = value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" style="fill:${color}">${escaped}</text>`;
}
function surface(x, y, w, h, tone, r = 15) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${tone})" stroke="var(--${tone}2)" filter="url(#shadow)"/>`;
}
function icon(component, x, y, size, tone) {
  return renderToStaticMarkup(
    createElement(component, {
      x,
      y,
      width: size,
      height: size,
      color: `var(--${tone}3)`,
      strokeWidth: 1.65,
    }),
  );
}
function line(d, arrow = false, dashed = false) {
  return `<path d="${d}" fill="none" stroke="var(--wire)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"${arrow ? ' marker-end="url(#arrow)"' : ''}${dashed ? ' stroke-dasharray="4 5"' : ''}/>`;
}
function canvas(width, language) {
  const small = width === 360,
    t = (en, zh) => (language === 'en' ? en : zh);
  const left = 10,
    right = width - 10,
    mid = width / 2,
    gap = small ? 12 : 22;
  const half = (right - left - gap) / 2,
    centers = [left + half / 2, right - half / 2];
  function band(y, tone, symbol, title, detail) {
    const x = small ? 24 : 38,
      textX = x + (small ? 37 : 53);
    return (
      surface(left, y, right - left, 72, tone) +
      icon(symbol, x, y + 22, small ? 24 : 29, tone) +
      label(textX, y + 31, title, small ? 17 : 20, 650, 'start') +
      label(
        textX,
        y + 53,
        detail,
        small ? 12.5 : 15,
        450,
        'start',
        'var(--sub)',
      )
    );
  }
  function branch(y, index, tone, symbol, title, rows) {
    const x = index === 0 ? left : right - half,
      inset = small ? 13 : 22;
    return (
      surface(x, y, half, 140, tone) +
      icon(symbol, x + inset, y + 16, 25, tone) +
      label(x + inset, y + 66, title, small ? 16 : 21, 670, 'start') +
      rows
        .map((row, i) =>
          label(
            x + inset,
            y + 93 + i * 21,
            row,
            small ? 12.5 : 15,
            450,
            'start',
            'var(--sub)',
          ),
        )
        .join('')
    );
  }
  // Rounded elbows stay behind nodes. The shared trunk has one junction.
  function fork(y, bottom, reverse = false) {
    const [a, b] = centers,
      joint = (y + bottom) / 2,
      dy = reverse ? -6 : 6;
    const start = reverse ? bottom : y,
      end = reverse ? y : bottom;
    return line(
      `M${mid} ${start}V${joint} M${a} ${end}V${joint + dy}Q${a} ${joint} ${a + 6} ${joint}H${b - 6}Q${b} ${joint} ${b} ${joint + dy}V${end}`,
    );
  }
  function entry(title, symbol) {
    const size = small ? 208 : 250,
      x = mid - size / 2;
    return (
      surface(x, 9, size, 42, 'neutral', 21) +
      icon(symbol, x + 15, 20, 20, 'neutral') +
      label(mid + 10, 36, title, small ? 14 : 16, 590)
    );
  }
  return {
    small,
    t,
    left,
    right,
    mid,
    half,
    centers,
    width,
    band,
    branch,
    fork,
    entry,
  };
}

function architecture(id, c) {
  const { t, entry, mid, band, branch, fork } = c;
  const systems = {
    originmark: {
      entrance: [t('Studio · FastAPI', 'Studio · FastAPI'), AppWindow],
      control: [
        'blue',
        Route,
        t('Control plane', '控制平面'),
        t(
          'Freeze the job specification · route by queue',
          '固定执行规格 · 按队列派发任务',
        ),
      ],
      paths: [
        [
          'amber',
          Cpu,
          t('Native compute', '原生计算'),
          [
            'Pillow → PyO3 → Rust',
            t('Haar / DCT kernels', 'Haar / DCT 水印算子'),
          ],
        ],
        [
          'green',
          Network,
          t('Model inference', '模型推理'),
          [
            t('Isolated TIDE runtime', '隔离的 TIDE 运行时'),
            t('Engine-specific adapter', '按引擎选择适配器'),
          ],
        ],
      ],
      sink: [
        'neutral',
        Database,
        t('Execution ledger', '执行账本'),
        t(
          'PostgreSQL · publish under the current lease',
          'PostgreSQL · 持有效租约提交结果',
        ),
      ],
    },
  };
  if (id === 'epub-toolkit') {
    return [
      367,
      branch(12, 0, 'blue', AppWindow, t('Browser / Node', '浏览器 / Node'), [
        'TypeScript',
        t('Worker or CLI', 'Web Worker 或 CLI'),
      ]) +
        branch(12, 1, 'amber', Binary, t('Python CLI', 'Python CLI'), [
          'Python',
          t('Archive I/O', '归档读写'),
        ]) +
        fork(152, 189, true) +
        band(
          189,
          'green',
          FileArchive,
          t('Merged EPUB', '合订 EPUB'),
          t(
            'Book contents and per-volume merge record',
            '书籍内容与各卷的合并记录',
          ),
        ) +
        line(`M${mid} 261V283`, true) +
        band(
          285,
          'neutral',
          BookCopy,
          t('Restored volumes', '拆回独立分卷'),
          t(
            'Each volume recovers its own paths and spine',
            '按来源卷还原资源路径与书脊顺序',
          ),
        ),
    ];
  }
  const s = systems[id];
  return [
    422,
    entry(...s.entrance) +
      line(`M${mid} 51V76`) +
      band(76, ...s.control) +
      fork(148, 179) +
      s.paths.map((path, i) => branch(179, i, ...path)).join('') +
      fork(319, 340, true) +
      band(340, ...s.sink),
  ];
}

function native(c) {
  const { t, mid, left, right, small, band } = c;
  const step = (right - left - 20) / 3;
  return [
    371,
    band(
      10,
      'blue',
      Image,
      t('Pillow decoder', 'Pillow 解码层'),
      t(
        'Check pixel count · apply EXIF orientation',
        '检查像素总数 · 按 EXIF 校正方向',
      ),
    ) +
      line(`M${mid} 82V126`, true) +
      label(
        mid + 9,
        108,
        t('RGB bytes + dimensions', 'RGB 字节与尺寸'),
        small ? 12 : 14,
        500,
        'start',
        'var(--sub)',
      ) +
      surface(left, 129, right - left, 141, 'amber', 17) +
      icon(Cpu, left + 15, 146, 26, 'amber') +
      label(
        left + 52,
        166,
        t('Rust watermark core', 'Rust 水印核心'),
        small ? 18 : 21,
        650,
        'start',
      ) +
      label(
        left + 16,
        197,
        t(
          'PyO3 dispatches the selected profile',
          'PyO3 按配置分派经典水印算子',
        ),
        small ? 13 : 15,
        450,
        'start',
        'var(--sub)',
      ) +
      ['Haar', 'DCT', 'Haar + DCT']
        .map((name, i) => {
          const x = left + 10 + step * i;
          return (
            `<rect x="${x + 2}" y="215" width="${step - 4}" height="35" rx="9" fill="var(--amber1)" stroke="var(--amber2)"/>` +
            label(x + step / 2, 238, name, small ? 13 : 15, 580)
          );
        })
        .join('') +
      line(`M${mid} 270V286`, true) +
      band(
        290,
        'neutral',
        ScanLine,
        t('Adapter result', '适配器输出'),
        t(
          'Embed → marked pixels · decode → evidence',
          '嵌入返回像素，解码返回核验证据',
        ),
      ),
  ];
}

function invocation(c) {
  const { t, small, width, mid } = c,
    xs = [width * 0.21, width * 0.79],
    w = small ? 125 : 190;
  let drawing = '';
  [t('Worker', '工作进程'), t('Model process', '常驻模型进程')].forEach(
    (name, i) => {
      drawing +=
        surface(xs[i] - w / 2, 10, w, 54, i ? 'green' : 'blue') +
        label(xs[i], 43, name, small ? 15 : 19, 620) +
        line(`M${xs[i]} 64V231`, false, true);
    },
  );
  [
    [0, 1, 112, t('Request + invocation ID', '请求与调用标识')],
    [1, 0, 181, t('Reply + invocation ID', '回复与调用标识')],
  ].forEach(([a, b, y, name]) => {
    drawing +=
      line(`M${xs[a]} ${y}H${xs[b]}`, true, b === 0) +
      label(mid, y - 11, name, small ? 13 : 16, 500);
  });
  drawing +=
    line(`M${xs[0]} 231V246H${mid}V258`, true) +
    c.band(
      260,
      'neutral',
      ShieldCheck,
      t('Validate & commit', '核验后提交'),
      t('Check the reply identity and current lease', '核对返回标识与当前租约'),
    );
  return [343, drawing];
}
function memberRun(c) {
  const { small, width, t } = c;
  const xs = [width * 0.15, width * 0.5, width * 0.85],
    tones = ['neutral', 'blue', 'green'];
  const actors = [
    [MessagesSquare, t('Member', '成员')],
    [Route, t('Application', '应用')],
    [Workflow, t('Worker', '执行进程')],
  ];
  let diagram = '';
  actors.forEach(([symbol, name], i) => {
    const x = xs[i],
      tone = tones[i];
    diagram +=
      surface(x - 20, 9, 40, 40, tone, 13) +
      icon(symbol, x - 10, 19, 20, tone) +
      label(x, 72, name, small ? 15 : 18, 640) +
      line(`M${x} 85V320`, false, true);
  });
  const exchanges = [
    [0, 1, 116, t('Send request', '发起请求')],
    [1, 2, 182, t('Queue a pinned run', '派发固定版本的任务')],
    [2, 1, 268, t('Persist step result', '保存步骤结果')],
    [1, 0, 321, t('Deliver to inbox', '投递至收件箱')],
  ];
  exchanges.forEach(([a, b, y, action]) => {
    diagram +=
      label((xs[a] + xs[b]) / 2, y - 11, action, small ? 12 : 15, 520) +
      line(`M${xs[a]} ${y}H${xs[b]}`, true);
  });
  diagram +=
    label(
      xs[1] + 10,
      144,
      t('Bind member + release', '绑定成员与发布版本'),
      small ? 11.5 : 14,
      500,
      'start',
      'var(--blue3)',
    ) +
    label(
      xs[2] - 9,
      218,
      t('Model or connector step', '运行模型或调用连接器'),
      small ? 12 : 15,
      500,
      'end',
      'var(--green3)',
    ) +
    label(
      xs[1] + 9,
      291,
      t('SQLite checkpoint', 'SQLite 检查点'),
      small ? 12 : 14,
      500,
      'start',
      'var(--blue3)',
    );
  return [337, diagram];
}
function ownership(c) {
  const { t, small, mid, width } = c,
    lanes = [width * 0.22, width * 0.78];
  let drawing = '';
  lanes.forEach((x, i) => {
    const tone = i ? 'green' : 'blue',
      join = mid + (i ? 3 : -3);
    // Colour carries archive ownership. Both paths terminate at the same payload.
    const paths = [
      `M${x} 58 C${x} 102 ${join} 91 ${join} 130`,
      `M${join} 172 C${join} 212 ${x} 199 ${x} 248`,
    ];
    paths.forEach((path) => {
      drawing += `<path d="${path}" fill="none" stroke="var(--${tone}1)" stroke-width="14" stroke-linecap="round"/><path d="${path}" fill="none" stroke="var(--${tone}3)" opacity=".66" stroke-width="1.6"/>`;
    });
    const path = i ? 'B / type.woff' : 'A / font.woff';
    drawing +=
      label(
        x,
        23,
        i ? t('Volume B', '来源卷 B') : t('Volume A', '来源卷 A'),
        small ? 14 : 17,
        650,
      ) +
      label(x, 45, path, small ? 12 : 14, 460, 'middle', 'var(--sub)') +
      label(x, 274, path, small ? 13 : 16, 600) +
      label(
        x,
        296,
        t('Original path restored', '还原原始路径'),
        small ? 12 : 14,
        450,
        'middle',
        'var(--sub)',
      );
  });
  const w = small ? 150 : 194;
  drawing +=
    surface(mid - w / 2, 123, w, 56, 'neutral', 16) +
    label(mid, 146, t('One font file', '一份字体文件'), small ? 16 : 19, 650) +
    label(
      mid,
      166,
      t('Shared bytes', '两卷共用字节'),
      small ? 12 : 14,
      450,
      'middle',
      'var(--sub)',
    );
  return [308, drawing];
}
function recovery(c) {
  const { t, small, mid, right, entry } = c,
    x = small ? 36 : 69,
    box = small ? 77 : 155;
  let drawing =
    entry(t('Running step', '步骤执行中'), Workflow) +
    line(`M${mid} 51V68H${x + 6}Q${x} 68 ${x} 74V275`);
  const outcomes = [
    [
      'blue',
      LockKeyhole,
      t('Approval gate', '遇到审批门'),
      t('Waiting for approval', '等待审批'),
    ],
    [
      'amber',
      Timer,
      t('External reply lost', '外部回执丢失'),
      t('Outcome uncertain', '结果待核对'),
    ],
    [
      'green',
      CircleCheck,
      t('Final step committed', '末步已提交'),
      t('Run succeeded', '运行完成'),
    ],
  ];
  outcomes.forEach(([tone, symbol, condition, state], i) => {
    const y = 85 + i * 80;
    drawing +=
      line(`M${x} ${y + 30}H${box - 2}`, true) +
      surface(box, y, right - box, 61, tone) +
      icon(symbol, box + 14, y + 19, 23, tone) +
      label(
        box + 51,
        y + 22,
        condition,
        small ? 12 : 14,
        450,
        'start',
        'var(--sub)',
      ) +
      label(box + 51, y + 46, state, small ? 17 : 20, 650, 'start');
  });
  return [317, drawing];
}

for (const language of ['en', 'zh']) {
  for (const [id, draw] of Object.entries({
    originmark: architecture,
    'personal-agent': memberRun,
    'epub-toolkit': architecture,
    native,
    invocation,
    ownership,
    recovery,
  })) {
    for (const width of [620, 360]) {
      const c = canvas(width, language);
      const [height, body] = draw === architecture ? draw(id, c) : draw(c);
      const name = id + '-' + language + (c.small ? '-narrow' : '') + '.svg';
      await writeFile(
        new URL(name, directory),
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${defs}\n${body}\n</svg>\n`,
      );
    }
  }
}
