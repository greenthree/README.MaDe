> 由于现在格式完全公开，大部分详细的技术细节可查阅官方的文档，本文不再赘述，本文主要讲述关于解析的技术说明。
>
> https://github.com/YesSteveModel/YesSteveModel/tree/dev/1.20/docs

在上一篇报告发布之后已经过了 7 个月，YSM 完成了开源转型，现在 YSM 是一个开源的模组，但是开源不意味着模型不再受到保护，而是引入了一个新的模型格式 `.mxc` （Mixed Asset Container）。

由于代码是开源的加密不再有意义，新的模型格式不再有密码学加密（Encryption），而是更加注重无法恢复到工程这一点，除了预渲染机制，还引入了将 Molang 编译为虚拟机字节码的保护，这意味着将无法获得原始 Molang 代码，除了仍然需要反渲染还需要完成这种特有的字节码的反编译，同时音频和图片也都被有损转码，无法获得原始资源。

新的字节码引擎叫做 Semaweave，笔者暂时没有找到来源大概率是 YSM 的团伙自己研发的，从他们的一万篇以上文档里可以找到这么一段话

> ## 表达式引擎依赖
> 
> Semaweave 引擎和定制 Janino 来自仓库 `libs/` 中的两份配套 JAR。引擎内含 Janino 后端。打包验证读取引擎源码收据，并记录两份 JAR 的 SHA-256。
> 
> 源码、Javadoc 和 test fixtures 不会打进运行包。`ysmImplementation` 显式声明了 POM 中的运行依赖 `commons-compiler:3.1.12`。引擎生产依赖的 `fastutil:8.5.9` 直接复用游戏提供的同版本类，不另行打包或 relocate；运行时的 `asm` 与 `asm-tree` 同样复用 Forge 提供的版本，工程仅在编译和测试阶段声明 `9.7.1`，不会打包或 relocate 运行时 ASM。Mixin 插件使用 Forge 的 ASM 以匹配 `IMixinConfigPlugin` 回调。注解处理器则继续内嵌私有 ASM，因为扩展项目的 processor classpath 不保证提供 ASM。
> 
> `shadowJar` 会将 Semaweave、Janino 和 `commons-compiler` 重定位到 `com.elfmcys.ysm.internal.expression` 包下。Semaweave 会根据实际加载的引擎包名生成代码，无需额外改写字符串，宿主只需从 manifest 的 `rootBinaryName()` 或 `generatedPackage()` 读取生成名称。更新依赖后，运行 `.\gradlew.bat verifyExpressionRuntimeBundle`，即可检查依赖指纹、源码收据、包名隔离、Mixin 插件 ABI，以及从最终 JAR 编译、加载和执行表达式的结果。

在 GitHub 搜索之后，也没有发现除了 YSM 仓库以外的出处，所以这个 Semaweave 应该就是 YSM 自研的字节码引擎。

关于之前的格式，可以阅读我之前的两篇文章。

- [Yes Steve Model 技术报告](/articles/yes-steve-model-technical-report)
- [OpenYSM 技术报告](/articles/openysm-technical-report)

## .mxc 格式总览

`.mxc` 文件以 UTF-8 BOM 和 `YSGP2\n\n` 开头。而 V3 文件同样以 BOM 和 `YSGP` 开头，区别在于 V3 之后有 format 版本号，所以只要检查魔数并确认没有 format 版本号就可以把两者分开。

和 V3 不同的是 mxc 不再有一段文本编辑器可读的文件头，这也许是为了防止使用记事本打开之后按`CTRL+S`保存损坏文件。

```figure
const TYPES = {
  fixed: ['定长字段（小端）', 'blue'],
  str: ['字符串', 'green'],
  bytes: ['字节流', 'orange'],
  obj: ['Protobuf', 'purple'],
  pad: ['对齐填充', 'gray'],
};
const css = [
  '.ysm-l{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto;font-size:13px;line-height:1.45;text-align:left}',
  '.ysm-steps{display:grid;grid-template-columns:max-content minmax(0,1fr);border-top:1px solid var(--mat-sys-outline);border-bottom:1px solid var(--mat-sys-outline)}',
  '.ysm-step{display:contents}',
  '.ysm-c{display:flex;align-items:center;padding:7px 0}',
  '.ysm-step+.ysm-step>.ysm-c{border-top:1px solid var(--mat-sys-outline-variant)}',
  '.ysm-c--name{flex-direction:column;align-items:flex-start;justify-content:center;padding-right:28px;font:600 12.5px/1.4 var(--app-font-mono)}',
  '.ysm-cond{font:400 11.5px/1.4 var(--app-font-mono);color:var(--mat-sys-on-surface-variant)}',
  '.ysm-c--body{flex-wrap:wrap;gap:6px 12px}',
  '.ysm-rec{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px}',
  '.ysm-cells{display:inline-flex;flex-wrap:wrap;row-gap:4px}',
  '.ysm-cell{--c:var(--md-chart-gray);display:inline-flex;align-items:baseline;gap:5px;padding:1px 8px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent);font:12px/1.6 var(--app-font-mono);white-space:nowrap}',
  '.ysm-l.ysm-keys{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:14px;font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-key{display:inline-flex;align-items:center;gap:6px}',
  '.ysm-key i{width:12px;height:12px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent)}',
  '.ysm-cell+.ysm-cell{margin-left:-1px}',
  '.ysm-cell small{font-size:11px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-x{font:12px/1.6 var(--app-font-mono);color:var(--mat-sys-on-surface-variant);white-space:nowrap}',
  '.ysm-note{font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '@media (max-width:599px){.ysm-steps{grid-template-columns:minmax(0,1fr)}.ysm-c--name{padding-bottom:2px}.ysm-step>.ysm-c--body,.ysm-step+.ysm-step>.ysm-c--body{border-top:0;padding-top:4px}}',
].join('');
const used = new Set();
const cell = (t, type, sub = '') => {
  used.add(type);
  return `<span class="ysm-cell" style="--c:var(--md-chart-${TYPES[type][1]})">${t}${sub ? `<small>${sub}</small>` : ''}</span>`;
};
const keys = () => `<div class="ysm-l ysm-keys">${Object.entries(TYPES).filter(([k]) => used.has(k)).map(([, [label, c]]) =>
  `<span class="ysm-key" style="--c:var(--md-chart-${c})"><i></i>${label}</span>`).join('')}</div>`;
const cells = (...xs) => `<span class="ysm-cells">${xs.join('')}</span>`;
const xn = '<span class="ysm-x">× N</span>';
const text = (s) => `<span class="ysm-x">${s}</span>`;
const rec = (...xs) => `<span class="ysm-rec">${cells(...xs)}${xn}</span>`;
const steps = (rows) => `<div class="ysm-l ysm-steps">${rows.map(([name, body, o = {}]) =>
  `<div class="ysm-step"><span class="ysm-c ysm-c--name">${name}${o.cond ? `<span class="ysm-cond">${o.cond}</span>` : ''}</span>` +
  `<span class="ysm-c ysm-c--body">${body}${o.note ? `<span class="ysm-note">${o.note}</span>` : ''}</span></div>`).join('')}</div>`;
const table = steps([
  ['Magic', cells(cell('EF BB BF', 'fixed'), cell('YSGP2\\n\\n', 'str'))],
  ['Summary', cells(cell('文本摘要', 'str', 'NUL 结尾'))],
  ['Preamble', cells(cell('headerSize', 'fixed', 'u16'), cell('major.minor.patch', 'fixed'), cell('qualifier', 'str', '13 B'), cell('schema', 'str', '32 B'), cell('propCount / chunkCount', 'fixed'), cell('propSize / tableSize', 'fixed'))],
  ['Properties', rec(cell('type', 'fixed', 'i16'), cell('value', 'str'))],
  ['ChunkTable', rec(cell('type', 'str'), cell('encoding', 'str'), cell('size', 'fixed'), cell('decodeSize', 'fixed'), cell('flags', 'fixed'), cell('alignShift', 'fixed'), cell('BLAKE3', 'bytes', '32 B'))],
  ['Chunks', rec(cell('padding', 'pad'), cell('payload', 'bytes'))],
  ['manifest', cells(cell('Manifest', 'obj')), { note: '模型属性' }],
  ['blob-N', cells(cell('ModelData / Animation / ...', 'obj', 'zstd'), cell('Image', 'bytes'), cell('Opus 分块', 'bytes')), { note: '由清单按编号引用' }],
  ['thumb-*', cells(cell('预览图', 'bytes')), { note: 'decodeSize 存 (w << 16) | h' }],
]);
return `<figure><style>${css}</style>${table}${keys()}</figure>`;

```

## 模型 Manifest

`manifest` 是一个 Protobuf 消息，Schema 位于[此处](https://github.com/YesSteveModel/YesSteveModel/blob/1de3ddf80c35ff7c11efa412ef186b7608b4dade/src/main/proto/manifest/manifest.proto)，大致可以分为如下部分:

- [**Info**](https://github.com/YesSteveModel/YesSteveModel/blob/1de3ddf80c35ff7c11efa412ef186b7608b4dade/src/main/proto/manifest/info/info.proto)：模型名、作者、许可证等信息
- [**RenderTarget**](https://github.com/YesSteveModel/YesSteveModel/blob/1de3ddf80c35ff7c11efa412ef186b7608b4dade/src/main/proto/manifest/asset/render_target.proto)：手臂、投掷物、载具等信息
- [**CommonAssets**](https://github.com/YesSteveModel/YesSteveModel/blob/1de3ddf80c35ff7c11efa412ef186b7608b4dade/src/main/proto/manifest/asset/common.proto)：模型音效、Molang和语言
- [**Settings**](https://github.com/YesSteveModel/YesSteveModel/blob/1de3ddf80c35ff7c11efa412ef186b7608b4dade/src/main/proto/manifest/info/settings.proto)：轮盘等配置项

和 V3 相比，资源不再堆放在一起，而是放在具体的渲染目标（RenderTarget）下，文件名也直接可见了，不再需要 SHA256 查表修复。把清单映射回 Blockbench 没有技术难点，只要逐字段对照 Schema 即可。

## 预渲染和Semaweave

mxc 的预渲染机制 V3 格式本质相同，每个立方体只有若干面，每个面一个法线、四个顶点及其 `UV`。`origin`、`size`、`pivot`、`rotation` 和 `UV` 框依然在导出阶段被擦除，因此我们的反渲染算法可以直接复用，真正的问题是 Semaweave 字节码。

在 V1 到 V3 中，Molang 源码以字符串的形式存在于模型里，只是被加密了。mxc 不再保存源码，而是把每段 Molang 编译为 Semaweave 的 `PortableProgram` 字节码。

样本：

```molang
v.roaming.a == 0 ? (v.wa == 2 ? 1) : 1
```

编译后：

这个字节码系统并非和传统字节码一样的指令序列（Instruction Sequence），和 Java 字节码类似，都是 Opcode + Payload 架构，但是并非栈指令而是语法树，这段的格式为：

```figure
const css = [
  '.bc-wrap{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto}',
  '.bc{display:flex;flex-wrap:wrap;gap:6px 4px;padding:10px 0;border-top:1px solid var(--mat-sys-outline);border-bottom:1px solid var(--mat-sys-outline)}',
  '.bc-s{--c:var(--md-chart-gray);display:inline-flex;flex-direction:column;align-items:center;gap:1px}',
  '.bc-b{padding:1px 6px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent);font:12px/1.6 var(--app-font-mono);white-space:nowrap}',
  '.bc-t{font-size:10.5px;line-height:1.2;color:var(--mat-sys-on-surface-variant);white-space:nowrap}',
  '.bc-keys{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:12px;font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '.bc-key{display:inline-flex;align-items:center;gap:6px}',
  '.bc-key i{width:12px;height:12px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent)}',
].join('');
const TYPES = {
  cnt: ['根语句数（VarInt）', 'gray'],
  tag: ['Opcode', 'blue'],
  arg: ['运算符 / LOAD', 'purple'],
  str: ['VarString', 'green'],
  f32: ['Float32', 'orange'],
};
const ascii = (s) => Array.from(new TextEncoder().encode(s)).map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
const seg = (hex, type, note) => ({ hex, type, note });
const S = [
  seg('01', 'cnt', '1 条'),
  seg('0B', 'tag', '条件'),
  seg('09', 'tag', '二元'), seg('07', 'arg', '=='),
  seg('05', 'tag', '符号'), seg('01', 'arg', 'instance'), seg('0F', 'str', '长度 15'), seg(ascii('__ysm_roaming_a'), 'str', '"__ysm_roaming_a"'), seg('00', 'arg', '非调用'),
  seg('01', 'tag', 'F32'), seg('00 00 00 00', 'f32', '0.0'),
  seg('0B', 'tag', '条件'),
  seg('09', 'tag', '二元'), seg('07', 'arg', '=='),
  seg('05', 'tag', '符号'), seg('01', 'arg', 'instance'), seg('02', 'str', '长度 2'), seg(ascii('wa'), 'str', '"wa"'), seg('00', 'arg', '非调用'),
  seg('01', 'tag', 'F32'), seg('00 00 00 40', 'f32', '2.0'),
  seg('01', 'tag', 'F32'), seg('00 00 80 3F', 'f32', '1.0'),
  seg('04', 'tag', 'UNSET'),
  seg('01', 'tag', 'F32'), seg('00 00 80 3F', 'f32', '1.0'),
];
const body = S.map((s) => '<span class="bc-s" style="--c:var(--md-chart-' + TYPES[s.type][1] + ')"><span class="bc-b">' + s.hex + '</span><span class="bc-t">' + s.note + '</span></span>').join('');
const keys = Object.values(TYPES).map(([l, c]) => '<span class="bc-key" style="--c:var(--md-chart-' + c + ')"><i></i>' + l + '</span>').join('');
return '<figure><style>' + css + '</style><div class="bc-wrap"><div class="bc">' + body + '</div><div class="bc-keys">' + keys + '</div></div></figure>';
```

开头的 `01` 是根语句的数量，随后每个节点都以一个 Opcode 开头。

- `0B` 是三元条件，下面的节点是 `condition`, `then block`, `else block`
- `09` 是二元运算，下面是一个运算符（`07`也就是`==`）然后是分号左右两个节点
- `05` 是符号，后面是域（Domain）、名字和是否为函数调用（Invoke）
- `01` 是浮点数
- `04` 是 `UNSET`

子节点在父节点后面，读取时候先读取子节点数量，按照规范反序列化即可，比如这一段字节码的语法树为：

```figure
const css = [
  '.mt-wrap{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:center;gap:16px 40px;font-size:12.5px;line-height:1.45}',
  '.mt-col{display:flex;flex-direction:column;gap:8px}',
  '.mt-cap{font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '.mt,.mt ul{list-style:none;margin:0;padding:0}',
  '.mt ul{margin-left:14px;padding-left:12px;border-left:1px solid var(--mat-sys-outline-variant)}',
  '.mt li{position:relative;padding:3px 0}',
  '.mt ul>li::before{content:"";position:absolute;left:-12px;top:13px;width:10px;border-top:1px solid var(--mat-sys-outline-variant)}',
  '.mt-n{--c:var(--md-chart-gray);display:inline-flex;align-items:baseline;gap:6px;padding:1px 8px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent);font:12px/1.6 var(--app-font-mono);white-space:nowrap}',
  '.mt-n small{font-size:11px;color:var(--mat-sys-on-surface-variant)}',
  '.mt-bad{outline:2px dashed var(--md-chart-red);outline-offset:2px}',
].join('');
const C = { op: 'purple', sym: 'green', lit: 'orange', unset: 'gray', ctl: 'blue' };
const n = (label, sub, type, kids = [], o = {}) => ({ label, sub, type, kids, o });
const render = (t) => '<li><span class="mt-n' + (t.o.bad ? ' mt-bad' : '') + '" style="--c:var(--md-chart-' + C[t.type] + ')">' + t.label + (t.sub ? '<small>' + t.sub + '</small>' : '') + '</span>' +
  (t.kids.length ? '<ul>' + t.kids.map(render).join('') + '</ul>' : '') + '</li>';
const trees = [[null, n('Conditional', '0B', 'op', [
  n('Binary', '09 opcode 07 ==', 'op', [n('Symbol', 'instance __ysm_roaming_a', 'sym'), n('F32', '0', 'lit')]),
  n('Conditional', '0B', 'op', [
    n('Binary', '09 opcode 07 ==', 'op', [n('Symbol', 'instance wa', 'sym'), n('F32', '2', 'lit')]),
    n('F32', '1', 'lit'),
    n('UNSET', '04', 'unset'),
  ]),
  n('F32', '1', 'lit'),
])]];
return '<figure><style>' + css + '</style><div class="mt-wrap">' + trees.map(([cap, t]) => '<div class="mt-col">' + (cap ? '<span class="mt-cap">' + cap + '</span>' : '') + '<ul class="mt">' + render(t) + '</ul></div>').join('') + '</div></figure>';
```

在更多样本上重复这个对照，可以分析出以下 Opcode：

```figure
const css = [
  '.ysm-l{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto;font-size:13px;line-height:1.45;text-align:left}',
  '.ysm-steps{display:grid;grid-template-columns:max-content minmax(0,1fr);border-top:1px solid var(--mat-sys-outline);border-bottom:1px solid var(--mat-sys-outline)}',
  '.ysm-step{display:contents}',
  '.ysm-c{display:flex;align-items:center;padding:7px 0}',
  '.ysm-step+.ysm-step>.ysm-c{border-top:1px solid var(--mat-sys-outline-variant)}',
  '.ysm-c--name{flex-direction:column;align-items:flex-start;justify-content:center;padding-right:28px;font:600 12.5px/1.4 var(--app-font-mono)}',
  '.ysm-cond{font:400 11.5px/1.4 var(--app-font-mono);color:var(--mat-sys-on-surface-variant)}',
  '.ysm-c--body{flex-wrap:wrap;gap:6px 12px}',
  '.ysm-rec{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px}',
  '.ysm-cells{display:inline-flex;flex-wrap:wrap;row-gap:4px}',
  '.ysm-cell{--c:var(--md-chart-gray);display:inline-flex;align-items:baseline;gap:5px;padding:1px 8px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent);font:12px/1.6 var(--app-font-mono);white-space:nowrap}',
  '.ysm-l.ysm-keys{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:14px;font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-key{display:inline-flex;align-items:center;gap:6px}',
  '.ysm-key i{width:12px;height:12px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent)}',
  '.ysm-cell+.ysm-cell{margin-left:-1px}',
  '.ysm-cell small{font-size:11px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-x{font:12px/1.6 var(--app-font-mono);color:var(--mat-sys-on-surface-variant);white-space:nowrap}',
  '.ysm-note{font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '@media (max-width:599px){.ysm-steps{grid-template-columns:minmax(0,1fr)}.ysm-c--name{padding-bottom:2px}.ysm-step>.ysm-c--body,.ysm-step+.ysm-step>.ysm-c--body{border-top:0;padding-top:4px}}',
].join('');
const TYPES = {
  byte: ['u8', 'purple'],
  varint: ['VarInt', 'gray'],
  str: ['VarString', 'green'],
  f32: ['float32', 'orange'],
  node: ['子节点', 'blue'],
};
const used = new Set();
const cell = (t, type, sub = '') => {
  used.add(type);
  return `<span class="ysm-cell" style="--c:var(--md-chart-${TYPES[type][1]})">${t}${sub ? `<small>${sub}</small>` : ''}</span>`;
};
const keys = () => `<div class="ysm-l ysm-keys">${Object.entries(TYPES).filter(([k]) => used.has(k)).map(([, [label, c]]) =>
  `<span class="ysm-key" style="--c:var(--md-chart-${c})"><i></i>${label}</span>`).join('')}</div>`;
const cells = (...xs) => `<span class="ysm-cells">${xs.join('')}</span>`;
const xn = '<span class="ysm-x">× N</span>';
const text = (s) => `<span class="ysm-x">${s}</span>`;
const rec = (...xs) => `<span class="ysm-rec">${cells(...xs)}${xn}</span>`;
const steps = (rows) => `<div class="ysm-l ysm-steps">${rows.map(([name, body, o = {}]) =>
  `<div class="ysm-step"><span class="ysm-c ysm-c--name">${name}${o.cond ? `<span class="ysm-cond">${o.cond}</span>` : ''}</span>` +
  `<span class="ysm-c ysm-c--body">${body}${o.note ? `<span class="ysm-note">${o.note}</span>` : ''}</span></div>`).join('')}</div>`;
const nd = (t = '子节点') => cell(t, 'node');
const table = steps([
  ['01 Float32', cells(cell('value', 'f32'))],
  ['02 Boolean', cells(cell('value', 'byte'))],
  ['03 String', cells(cell('text', 'str'))],
  ['04 UNSET', text('无负载'), { note: '也可以叫 NOP' }],
  ['05 Symbol', cells(cell('domain', 'byte'), cell('name', 'str'), cell('form', 'byte')), { note: 'form = 1 时后跟 VarInt 参数个数和参数节点' }],
  ['06 Member', cells(nd('对象'), cell('name', 'str'))],
  ['07 Index', cells(nd('对象'), nd('下标'))],
  ['08 Unary', cells(cell('op', 'byte'), nd())],
  ['09 Binary', cells(cell('op', 'byte'), nd('左'), nd('右'))],
  ['0A Coalesce', cells(nd('左'), nd('右')), { note: '??' }],
  ['0B Conditional', cells(nd('条件'), nd('then'), nd('else'))],
  ['0C Assign', cells(nd('目标'), nd('值'))],
  ['0D Block', cells(cell('count', 'varint'), nd('语句 × N'))],
  ['0E Control', cells(cell('op', 'byte')), { note: 'return / break / continue，return 可带一个值' }],
  ['0F Loop', cells(nd('次数'), nd('循环体'))],
  ['10 ForEach', cells(cell('domain', 'byte'), cell('name', 'str'), nd('集合'), nd('循环体'))],
  ['11 Arrow', cells(nd('上下文'), nd('表达式')), { note: '->' }],
  ['12 Math', cells(cell('op', 'byte'), cell('count', 'varint'), nd('参数 × N')), { note: 'math.abs ~ math.sqrt 共 14 个内建' }],
]);
return `<figure><style>${css}</style>${table}${keys()}</figure>`;

```

其中二元运算符共 12 个： `&&`、`||`、`<`、`<=`、`>`、`>=`、`==`、`!=`、`+`、`-`、`*`、`/`；一元运算符为 `!`、`-`、`+`。

### 代码生成（Codegen）

第一步是还原字节码中的命名，字节码中命名进行了变化，编译器把 Molang 原有的各种前缀写法统一改写成`Domain:全名`的形式，Roaming 变量例如 `v.roaming.a` 被改写成一个带 `__ysm_roaming_` 前缀的普通实例变量例如 `__ysm_roaming_a`，此外，所有符号都被统一转成小写，原本的 `v.L1_P1` 在字节码里变成了 `l1_p1`。

| 域 | 字节码中的名字 | 还原后 |
| --- | --- | --- |
| `1` instance | `wa` | `v.wa` |
| `1` instance | `__ysm_roaming_a` | `v.roaming.a` |
| `2` local | `tmp` | `t.tmp` |
| `3` external | `query:yaw_speed` | `q.yaw_speed` |
| `3` external | `ysm.context:xxx` | `c.xxx` |
| `3` external | `ysm:second_order`、`math:clamp` | `ysm.second_order`、`math.clamp` |
| `4` user function | `namespace:foo` | `fn.foo` |

因此生成代码的第一步是把这些名字映射回 Molang 的写法，当然大小写彻底丢失了，无法恢复了。

### 恢复 Grouping

按照上面的规则，示例字节码会变成：

```molang
v.roaming.a == 0 ? v.wa == 2 ? 1 : 1
```

语义上没问题，但是再编译出来的字节码和原来并不完全一致。末尾的 `04` 和 `01 00 00 80 3F` 互换了位置。说明我们需要恢复 Grouping（也就是括号）。

问题出在 Molang 的三元表达式可以只写 `?`、不写 `:`。v.wa == 2 ? 1 的意思是"如果 v.wa 等于 2 就得到 1，否则什么也不返回"，因为当 else 可以省略时，一个 else 到底属于哪个 if，单看代码是有歧义的，解析器默认把它归属给最近的那个。

```figure
const css = [
  '.mt-wrap{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:center;gap:16px 40px;font-size:12.5px;line-height:1.45}',
  '.mt-col{display:flex;flex-direction:column;gap:8px}',
  '.mt-cap{font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '.mt,.mt ul{list-style:none;margin:0;padding:0}',
  '.mt ul{margin-left:14px;padding-left:12px;border-left:1px solid var(--mat-sys-outline-variant)}',
  '.mt li{position:relative;padding:3px 0}',
  '.mt ul>li::before{content:"";position:absolute;left:-12px;top:13px;width:10px;border-top:1px solid var(--mat-sys-outline-variant)}',
  '.mt-n{--c:var(--md-chart-gray);display:inline-flex;align-items:baseline;gap:6px;padding:1px 8px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent);font:12px/1.6 var(--app-font-mono);white-space:nowrap}',
  '.mt-n small{font-size:11px;color:var(--mat-sys-on-surface-variant)}',
  '.mt-bad{outline:2px dashed var(--md-chart-red);outline-offset:2px}',
].join('');
const C = { op: 'purple', sym: 'green', lit: 'orange', unset: 'gray', ctl: 'blue' };
const n = (label, sub, type, kids = [], o = {}) => ({ label, sub, type, kids, o });
const render = (t) => '<li><span class="mt-n' + (t.o.bad ? ' mt-bad' : '') + '" style="--c:var(--md-chart-' + C[t.type] + ')">' + t.label + (t.sub ? '<small>' + t.sub + '</small>' : '') + '</span>' +
  (t.kids.length ? '<ul>' + t.kids.map(render).join('') + '</ul>' : '') + '</li>';
const trees = [
  ['正确的树：a ? (b ? c) : d', n('Conditional', '', 'op', [n('a', '', 'sym'), n('Conditional', '', 'op', [n('b', '', 'sym'), n('c', '', 'lit'), n('UNSET', '', 'unset')]), n('d', '', 'lit')])],
  ['重新编译得到的树：a ? b ? c : d', n('Conditional', '', 'op', [n('a', '', 'sym'), n('Conditional', '', 'op', [n('b', '', 'sym'), n('c', '', 'lit'), n('d', '', 'lit', [], { bad: true })]), n('UNSET', '', 'unset', [], { bad: true })])],
];
return '<figure><style>' + css + '</style><div class="mt-wrap">' + trees.map(([cap, t]) => '<div class="mt-col">' + (cap ? '<span class="mt-cap">' + cap + '</span>' : '') + '<ul class="mt">' + render(t) + '</ul></div>').join('') + '</div></figure>';
```

语法树本身没有 Grouping，所以我们需要给每类节点定一个优先级

| 优先级 | 节点 |
| --- | --- |
| 13 | 字面量、符号、调用、成员、下标 |
| 12 | `->` |
| 11 | 一元 `!` `-` `+` |
| 10 / 9 | `*` `/` / `+` `-` |
| 8 / 7 | `<` `<=` `>` `>=` / `==` `!=` |
| 6 / 5 | `&&` / `||` |
| 4 | `? :` |
| 2 / 1 | `??` / `=` |

打印一个节点时，如果子节点的优先级比当前位置要求的低，就给它加括号。

左结合的二元运算，右侧子节点要求的优先级再高一级，这样 `a - (b - c)` 的括号不会被丢掉，最后把根语句用 `;` 连接，就得到了可以重新导入的 Molang。然后解析之后就可以生成代码了。

生成的 Molang 在语义层面是等价的，但是注释等原始写法已经彻底丢失。

## 贴图与音频

贴图在 mxc 中以 WebP 存储，可以直接使用 libwebp 转换为 PNG。

在 mxc 中头像、预览图和 GUI 图片则被转为 AVIF。

音频在导出时统一转码为 48 kHz 的 Ogg Opus。容器中声音被拆成一个 Ogg 头和若干数据块，按顺序拼接即可得到完整的 `.ogg` 文件，但原始音频（通常是 Vorbis）在转码时已经丢失。

## 结语

YSM 开源之后，基于加密的对抗已经结束了，从 V1 的 AES，V2 的随机数派生 AES，V3 的多种混合加密都不再使用，因为如果开源了这些都没有意义了。mxc 采用了完全不同的保护思路，让你无法获得原始的工程，无论是模型预渲染、Molang 字节码还是音频和图片被转码，你都无法获得原始的工程了。

即使字节码可以完整还原成等语义的代码，注释、原始写法（比如大小写，空格）等都无法恢复了，但是我们仍然完成了解析 mxc 到 Blockbench 工程，重建贴图和导出音频等。

当然还有一个好处，就是 V3 的官方解析代码也开源了，之前在研究 VMProtect 保护的版本时很多没有研究出来的未知字段也可以补全。
