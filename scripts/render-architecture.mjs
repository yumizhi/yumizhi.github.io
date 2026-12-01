// Render both sizes from the same topology. Narrow layouts retain full-size type.
import { writeFile } from 'node:fs/promises';
const directory = new URL('../public/images/architecture/', import.meta.url);
const tones = {
  neutral: ['#f1f3f6', '#e6e9ed', '#ced4dd', '#424f60'],
  blue: ['#eef3ff', '#dfe9ff', '#9cb4e8', '#405a8a'],
  amber: ['#fdf4ec', '#f5e2d0', '#d9b38c', '#86522c'],
  green: ['#eff8f3', '#dcf0e6', '#9ac7b3', '#356454'],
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
const defs = `<style>
  :root{--ink:#202b37;--sub:#465363;--wire:#7d8b9d;${variables(tones)}}
  @media screen and (prefers-color-scheme:dark){:root{--ink:#f2f4fa;--sub:#d1d6df;--wire:#99a5b3;${variables(darkTones)}}}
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
function surface(x, y, w, h, tone, r = 10) {
  const stroke = tone === 'neutral' ? 'none' : `var(--${tone}2)`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="var(--${tone}0)" stroke="${stroke}"/>`;
}
function strip(x, y, w, h, tone) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="var(--${tone}1)"/>`;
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
      surface(left, y, right - left, 68, tone) +
      label(mid, y + 28, title, small ? 17 : 20, 630) +
      label(mid, y + 51, detail, small ? 13 : 15, 450, 'middle', 'var(--sub)')
    );
  }
  function branch(y, index, tone, title, rows) {
    const x = index === 0 ? left : right - half;
    return (
      surface(x, y, half, 104, tone) +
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
      surface(mid - 90, 9, 180, 42, 'neutral', 12) +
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

// The queue carries the job ID. Image bytes enter separately at the worker.
function originmark({ t, small, mid, left, right, half, fork }) {
  const textSize = small ? 13 : 15;
  const heading = small ? 16 : 19;
  const full = right - left;
  const gap = small ? 14 : 24;
  const cell = (full - gap - 20) / 2;
  const workerWidth = small ? 182 : 330;
  const storeX = small ? 233 : 432;
  const workerX = left + workerWidth / 2;
  const computeY = 298;
  const computeH = 126;
  const lines = [];

  lines.push(
    surface(mid - 88, 6, 176, 34, 'neutral'),
    label(mid, 28, 'Studio · FastAPI', 15, 600),
    line(`M${mid} 40 V56`, true),
    surface(left, 58, full, 94, 'blue'),
    label(mid, 83, t('Control plane', '控制平面'), heading, 650),
    label(
      mid,
      102,
      t('Freeze the execution specification', '固定本次任务的执行规格'),
      textSize,
      450,
      'middle',
      'var(--sub)',
    ),
  );

  const outboxX = left + 10;
  const queueX = outboxX + cell + gap;
  const routeNodes = [
    [outboxX, 'PostgreSQL', t('Job + outbox', '任务与待发消息')],
    [queueX, 'RabbitMQ', t('Job ID only', '只传任务编号')],
  ];
  for (const [x, name, role] of routeNodes) {
    lines.push(
      strip(x, 107, cell, 40, 'blue'),
      label(x + cell / 2, 124, name, textSize, 610),
      label(
        x + cell / 2,
        141,
        role,
        small ? 12 : 14,
        450,
        'middle',
        'var(--sub)',
      ),
    );
  }
  lines.push(line(`M${outboxX + cell + 2} 127 H${queueX - 2}`, true));
  const queueMid = queueX + cell / 2;
  lines.push(
    line(
      `M${queueMid} 147 V161 Q${queueMid} 166 ${queueMid - 5} 166 H${workerX + 5} Q${workerX} 166 ${workerX} 171 V184`,
      true,
    ),
    surface(left, 186, workerWidth, 60, 'neutral'),
    label(
      workerX,
      211,
      t('Worker claims job', '工作进程认领任务'),
      heading,
      620,
    ),
    label(
      workerX,
      232,
      t('Verify input digest', '核对输入摘要'),
      textSize,
      450,
      'middle',
      'var(--sub)',
    ),
    surface(storeX, 186, right - storeX, 60, 'neutral'),
    label(
      (storeX + right) / 2,
      211,
      t('Object store', '对象存储'),
      heading,
      620,
    ),
    label(
      (storeX + right) / 2,
      232,
      t('Image bytes', '原图字节'),
      textSize,
      450,
      'middle',
      'var(--sub)',
    ),
    line(`M${left + workerWidth} 207 H${storeX - 2}`, true),
    label(
      (storeX + left + workerWidth) / 2,
      201,
      t('key', '键'),
      small ? 11 : 13,
      500,
    ),
    line(`M${storeX} 223 H${left + workerWidth + 2}`, true, true),
    label(
      (storeX + left + workerWidth) / 2,
      240,
      t('bytes', '字节'),
      small ? 11 : 13,
      500,
    ),
  );

  // The worker selects one engine. Both branches share a junction at the middle.
  lines.push(
    line(
      `M${workerX} 246 V250 Q${workerX} 254 ${workerX + 4} 254 H${mid - 4} Q${mid} 254 ${mid} 258 V263`,
    ),
    fork(263, computeY),
    label(
      mid + 9,
      272,
      t('Select engine', '选择引擎'),
      textSize,
      520,
      'start',
      'var(--sub)',
    ),
  );
  const engines = [
    [
      'amber',
      t('Native compute', '原生计算'),
      ['Pillow · RGB', 'PyO3 → Rust', 'Haar / DCT'],
    ],
    [
      'green',
      t('Model inference', '模型推理'),
      [
        t('Engine adapter', '选择引擎适配器'),
        t('TIDE runtime', '隔离的 TIDE 进程'),
      ],
    ],
  ];
  engines.forEach(([tone, name, rows], i) => {
    const x = i === 0 ? left : right - half;
    lines.push(
      surface(x, computeY, half, computeH, tone),
      label(x + half / 2, computeY + 26, name, heading, 650),
    );
    rows.forEach((row, j) => {
      const rowY = computeY + 37 + j * 27;
      lines.push(
        strip(x + 10, rowY, half - 20, 23, tone),
        label(x + half / 2, rowY + 16, row, textSize, 500),
      );
    });
  });
  lines.push(
    fork(computeY + computeH, 452, true),
    surface(left, 452, full, 48, 'neutral'),
    label(
      mid,
      473,
      t('PostgreSQL · execution ledger', 'PostgreSQL · 执行账本'),
      heading,
      630,
    ),
    label(
      mid,
      490,
      t(
        'Commit while the claim and lease are current',
        '核对认领版本与有效租约后提交结果',
      ),
      textSize,
      450,
      'middle',
      'var(--sub)',
    ),
  );
  return [509, lines.join('')];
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
      surface(left, 120, right - left, 104, 'amber') +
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
            strip(x + 2, 181, step - 4, 28, 'amber') +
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
      surface(x - actorWidth / 2, 12, actorWidth, 38, tones[i], 11) +
      label(x, 37, name, small ? 15 : 18, 620) +
      line(`M${x} 50V320`, false, true);
  });
  diagram += strip(xs[2] - 5, 182, 10, 86, 'green');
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
      xs[2] - 12,
      218,
      t('Model / tool call', '模型或工具调用'),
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
  diagram += `<circle cx="${xs[1]}" cy="287" r="4" fill="var(--blue3)"/>`;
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
      drawing += `<path d="${path}" fill="none" stroke="var(--${tone}3)" stroke-width="1.8"/>`;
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
  const w = small ? 236 : 280;
  drawing +=
    surface(mid - w / 2, 123, w, 56, 'neutral', 16) +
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
      surface(box, y, right - box, 61, tone) +
      `<circle cx="${box + 18}" cy="${y + 30}" r="4" fill="var(--${tone}3)"/>` +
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
