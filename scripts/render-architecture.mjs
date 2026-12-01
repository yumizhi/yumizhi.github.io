// Render both sizes from the same topology. Narrow layouts retain full-size type.
import { writeFile } from 'node:fs/promises';
const directory = new URL('../public/images/architecture/', import.meta.url);
const defs = `<style>
  :root{--ink:#262832;--sub:#515361;--wire:#9595a2;--neutral:#7b7987;--blue:#626781;--amber:#85675b;--green:#56776d;--wash:#f6f5f8}
  @media screen and (prefers-color-scheme:dark){:root{--ink:#efedf3;--sub:#c4c3cd;--wire:#898995;--neutral:#aeabba;--blue:#b6bad6;--amber:#d4b9a9;--green:#a2c3b6;--wash:#212127}}
  text{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;fill:var(--ink)}
</style><defs><marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M1 1 L5 3 L1 5" fill="none" stroke="var(--wire)" stroke-linejoin="round"/></marker></defs>`;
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
// Open brackets group several labels without placing a tile behind each one.
function bracket(x, y, w, h, tone) {
  return `<path d="M${x + 9} ${y}H${x}v${h}h9 M${x + w - 9} ${y}h9v${h}h-9" fill="none" stroke="var(--${tone})" stroke-opacity=".58"/>`;
}
function baseline(x, y, w, tone) {
  return `<path d="M${x} ${y}h${w}" stroke="var(--${tone})" stroke-width="1.4"/>`;
}
function line(d, arrow = false, dashed = false) {
  return `<path d="${d}" fill="none" stroke="var(--wire)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"${arrow ? ' marker-end="url(#arrow)"' : ''}${dashed ? ' stroke-dasharray="4 5"' : ''}/>`;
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
  function band(y, tone, title, detail) {
    return (
      bracket(left, y, right - left, 68, tone) +
      label(mid, y + 28, title, small ? 17 : 20, 630) +
      label(mid, y + 51, detail, small ? 13 : 15, 450, 'middle', 'var(--sub)')
    );
  }
  function branch(y, index, tone, title, rows) {
    const x = index === 0 ? left : right - half;
    return (
      bracket(x, y, half, 104, tone) +
      label(centers[index], y + 29, title, small ? 16 : 19, 630) +
      rows
        .map((row, i) =>
          label(
            centers[index],
            y + 56 + 22 * i,
            row,
            small ? 13 : 15,
            450,
            'middle',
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
  function entry(title) {
    return (
      baseline(mid - 40, 49, 80, 'neutral') +
      label(mid, 36, title, small ? 15 : 17, 610)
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

function originmark({ t, small, mid, left, right, width, centers, half }) {
  const pad = small ? 12 : 18;
  const font = small ? 14 : 16;
  const body = (x, y, text) => label(x, y, text, font, 440, 'middle', 'var(--sub)');
  const title = (x, y, text) => label(x, y, text, small ? 17 : 20, 600);
  const panel = (x, y, w, h, tone) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="url(#${tone})" stroke="var(--${tone}Edge)" stroke-width=".9"/>`;
  const plates = [
    '<style>:root{--apiTop:#f6f5fb;--apiBase:#eaeaf3;--apiEdge:#c8c7d7;--cpuTop:#fbf7f3;--cpuBase:#f3eae3;--cpuEdge:#d8c8bc;--netTop:#f3f7f6;--netBase:#e6efec;--netEdge:#bdcfc8}@media(prefers-color-scheme:dark){:root{--apiTop:#292936;--apiBase:#23232d;--apiEdge:#4f4e62;--cpuTop:#332d29;--cpuBase:#2d2926;--cpuEdge:#594b42;--netTop:#29332f;--netBase:#232d29;--netEdge:#45594e}}</style>',
    '<defs>'+['api','cpu','net'].map(tone =>
      `<linearGradient id="${tone}" x2="0" y2="1"><stop style="stop-color:var(--${tone}Top)"/><stop offset="1" style="stop-color:var(--${tone}Base)"/></linearGradient>`).join('')+'</defs>',
    title(mid, 31, t('Image workspace', '图像工作台')),
    body(mid, 54, t('Generate · Protect · Verify · Experiment', '生成 · 保护 · 核验 · 变换实验')),
    line(`M${mid} 65v19`),
    panel(left,84,right-left,80,'api'),
    title(mid,115,t('Control plane','控制平面')),
    body(mid,143,t('FastAPI · job specification and dispatch','FastAPI · 任务配置与派发')),
    line(`M${mid} 164v12 M${centers[0]} 190v-14H${centers[1]}v14`),
  ];
  const lanes = [
    ['cpu', t('Native compute','原生计算'), 'Pillow · PyO3 · Rust', t('Classical watermark','经典水印算子')],
    ['net', t('Model inference','模型推理'), 'PyTorch · TIDE', t('Model workers','模型工作进程')],
  ];
  for (const [i,[tone, heading, stack, service]] of lanes.entries()) {
    const x= i ? right-half : left, center=centers[i];
    plates.push(panel(x,190,half,112,tone),title(center,223,heading),body(center,253,stack),body(center,278,service));
  }
  plates.push(label(left+pad,350,t('Shared infrastructure','共享基础设施'),font,580,'start'),
    line(`M${left+pad} 364H${right-pad}`));
  const columns = [t('Object store','对象存储'),'PostgreSQL','RabbitMQ'];
  const roles = [t('Image bytes','图像字节'),t('Job records','任务记录'),t('Job IDs','任务编号')];
  columns.forEach((name,i)=>{
    const x=(width-2*left)*(i+.5)/3+left;
    plates.push(label(x,391,name,font,580),body(x,413,roles[i]));
  });
  return [430,plates.join('')];
}

function epubArchitecture({ t, mid, band, branch, fork }) {
  return [
    329,
    branch(8, 0, 'blue', t('Browser / Node', '浏览器 / Node'), [
      'TypeScript',
      t('Worker or CLI', 'Web Worker 或 CLI'),
    ]) +
      branch(8, 1, 'amber', 'Python CLI', [
        'Python',
        t('Archive I/O', '归档读写'),
      ]) +
      fork(112, 148, true) +
      band(
        148,
        'green',
        t('Merged EPUB', '合订 EPUB'),
        t(
          'Book contents and per-volume merge record',
          '书籍内容与各卷的合并记录',
        ),
      ) +
      line(`M${mid} 216V244`, true) +
      band(
        247,
        'neutral',
        t('Restored volumes', '拆回独立分卷'),
        t(
          'Restore each volume’s paths and spine',
          '按来源卷还原资源路径与书脊顺序',
        ),
      ),
  ];
}
function native({ t, mid, left, right, small, band }) {
  const step = (right - left - 24) / 3;
  return [
    328,
    band(
      8,
      'neutral',
      t('Pillow decoder', 'Pillow 解码层'),
      t(
        'Check pixel count · apply EXIF orientation',
        '检查像素总数 · 按 EXIF 校正方向',
      ),
    ) +
      line(`M${mid} 76V117`, true) +
      label(
        mid + 8,
        101,
        t('RGB bytes + size', 'RGB 字节与尺寸'),
        small ? 12 : 14,
        490,
        'start',
        'var(--sub)',
      ) +
      bracket(left, 120, right - left, 104, 'amber') +
      label(
        mid,
        146,
        t('Rust watermark core', 'Rust 水印核心'),
        small ? 17 : 20,
        650,
      ) +
      label(
        mid,
        168,
        t('PyO3 dispatches the selected profile', 'PyO3 按配置选择算子'),
        small ? 13 : 15,
        450,
        'middle',
        'var(--sub)',
      ) +
      ['Haar', 'DCT', 'Haar + DCT']
        .map((name, i) => {
          const x = left + 12 + i * step;
          return (
            label(x + step / 2, 200, name, small ? 13 : 15, 570)
          );
        })
        .join('') +
      line(`M${mid} 224V246`, true) +
      band(
        249,
        'neutral',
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
        baseline(xs[i] - w / 2, 58, w, i ? 'green' : 'blue') +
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
    t('Member', '成员'),
    t('Application', '应用'),
    t('Worker', '执行进程'),
  ];
  const actorWidth = small ? 94 : 140;
  let diagram = '';
  actors.forEach((name, i) => {
    const x = xs[i];
    diagram +=
      baseline(x - actorWidth / 2, 48, actorWidth, tones[i]) +
      label(x, 37, name, small ? 15 : 18, 620) +
      line(`M${x} 50V320`, false, true);
  });
  diagram += `<path d="M${xs[2]} 182v86" stroke="var(--green)" stroke-width="4"/>`;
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
      'var(--blue)',
    ) +
    label(
      xs[2] - 12,
      218,
      t('Model / tool call', '模型或工具调用'),
      small ? 12 : 15,
      500,
      'end',
      'var(--green)',
    ) +
    label(
      xs[1] + 9,
      291,
      t('SQLite checkpoint', 'SQLite 检查点'),
      small ? 12 : 14,
      500,
      'start',
      'var(--blue)',
    );
  diagram += `<circle cx="${xs[1]}" cy="287" r="4" fill="var(--blue)"/>`;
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
      drawing += `<path d="${path}" fill="none" stroke="var(--${tone})" stroke-width="1.8"/>`;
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
  drawing +=
    label(mid, 146, t('One font file', '一份字体文件'), small ? 16 : 19, 650) +
    label(
      mid,
      166,
      t('Same SHA-256 and media type', '摘要与媒体类型相同'),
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
    entry(t('Running step', '步骤执行中')) +
    line(`M${mid} 51V68H${x + 6}Q${x} 68 ${x} 74V275`);
  const outcomes = [
    [
      'blue',
      t('Approval gate', '遇到审批门'),
      t('Waiting for approval', '等待审批'),
    ],
    [
      'amber',
      t('External reply lost', '外部回执丢失'),
      t('Outcome uncertain', '结果待核对'),
    ],
    [
      'green',
      t('Final step committed', '末步已提交'),
      t('Run succeeded', '运行完成'),
    ],
  ];
  outcomes.forEach(([tone, condition, state], i) => {
    const y = 85 + i * 80;
    drawing +=
      line(`M${x} ${y + 30}H${box - 2}`, true) +
      `<circle cx="${box + 18}" cy="${y + 30}" r="4" fill="var(--${tone})"/>` +
      label(
        box + 33,
        y + 22,
        condition,
        small ? 12 : 14,
        450,
        'start',
        'var(--sub)',
      ) +
      label(box + 33, y + 46, state, small ? 17 : 20, 650, 'start');
  });
  return [317, drawing];
}

for (const language of ['en', 'zh']) {
  for (const [id, draw] of Object.entries({
    originmark,
    'personal-agent': memberRun,
    'epub-toolkit': epubArchitecture,
    native,
    invocation,
    ownership,
    recovery,
  })) {
    for (const width of [620, 360]) {
      const c = canvas(width, language);
      const [height, body] = draw(c);
      const name = id + '-' + language + (c.small ? '-narrow' : '') + '.svg';
      await writeFile(
        new URL(name, directory),
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${defs}\n${body}\n</svg>\n`,
      );
    }
  }
}
