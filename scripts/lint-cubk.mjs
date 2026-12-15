#!/usr/bin/env node
/**
 * cubk-writing 极简底线自查脚本（零外部依赖，Node.js 22+ ESM）
 * 只拦最硬的 AI 公关腔、禁用标点、Gemini 赛博味精与中登/网文油腻词；
 * 彻底不碰句长、逗句比、盘古空格、超链占比、尾注格式等会把文章写僵的做题指标。
 *
 * 用法：
 *   node scripts/lint-cubk.mjs [--mode tech|critique|banter|readme|doc] [--json] <file...>
 */

import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const VALID_MODES = Object.freeze(['tech', 'critique', 'banter', 'readme', 'doc']);

function maskKeepNewlines(str) {
  return str.replace(/[^\n]/g, ' ');
}

export function preprocessMarkdown(markdown, { mode = 'critique' } = {}) {
  let text = String(markdown).replace(/\r\n/g, '\n');

  // 1. 屏蔽顶部 YAML frontmatter
  text = text.replace(/^---\n[\s\S]*?\n---(?=\n|$)/, maskKeepNewlines);
  // 2. 屏蔽围栏代码块
  text = text.replace(/^(```|~~~)[^\n]*\n[\s\S]*?\n\1[ \t]*(?=\n|$)/gm, maskKeepNewlines);
  // 3. 屏蔽局部豁免注释块 <!-- lint-cubk-ignore-start --> ... <!-- lint-cubk-ignore-end -->
  text = text.replace(/<!--\s*lint-cubk-ignore-start\s*-->[\s\S]*?(?:<!--\s*lint-cubk-ignore-end\s*-->|$)/g, maskKeepNewlines);
  // 4. doc 模式下自动豁免显式 cos DeepSeek 的反讽节（## ... hey deepseek ... 至下一个同级/更高级标题）
  if (mode === 'doc') {
    const lines = text.split('\n');
    let ignoreLevel = 0;
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^\s*(#{1,6})\s+(.*)$/);
      if (m) {
        const level = m[1].length;
        if (ignoreLevel > 0 && level <= ignoreLevel) ignoreLevel = 0;
        if (/hey\s+deepseek/i.test(m[2])) {
          ignoreLevel = level;
          continue;
        }
      }
      if (ignoreLevel > 0) lines[i] = ' '.repeat(lines[i].length);
    }
    text = lines.join('\n');
  }
  // 5. 屏蔽普通 HTML 注释与行内反引号代码
  text = text.replace(/<!--[\s\S]*?-->/g, maskKeepNewlines);
  text = text.replace(/(`+)[^`\n]*?\1/g, (m) => ' '.repeat(m.length));
  // 6. 屏蔽 Markdown 链接 URL 部分（保留可见锚文本接受检测）
  text = text.replace(/(\[[^\]]*\])\((https?:\/\/[^)\s]+)\)/g, (_, anchor, url) => `${anchor}(${' '.repeat(url.length)})`);

  return text;
}

const RULES = [
  {
    id: 'ban-punct',
    msg: '禁用标点或二次元卖萌括号（—— / …… / 「」 / （笑）等）',
    re: /(?:——|……|[「」]|[（(]\s*(?:笑|不是|划掉|大雾|雾|逃|光速逃|狗头|手动狗头|滑稽|误|bushi)\s*[）)])/gi,
  },
  {
    id: 'ban-emoji',
    msg: '禁用装饰性 Emoji',
    re: /[🚀🔧✨💡✅🔥📌🎯]/gu,
  },
  {
    id: 'ban-not-but',
    msg: 'AI 经典对照壳（不是…而是…），删掉否定半句直接下判断',
    re: /(?:并?不是|并非)(?:(?!并?不是|并非)[^。！？!?\n]){1,45}而是/g,
  },
  {
    id: 'ban-ai-cliche',
    msg: 'AI / 公关 / 大厂八股禁词',
    re: /(?:综上所述|总而言之|显而易见|不难发现|毫无疑问|毋庸置疑|值得注意的是|不可否认的是|归根结底|由此可见|双刃剑|未来可期|任重而道远|值得我们深思|欢迎批评指正|希望本文对你有所帮助|敬请谅解|抛砖引玉|才疏学浅|赋能|抓手|闭环|底层逻辑|痛点|护城河|降维打击|颗粒度|顶层设计|全链路|方法论|丝滑流畅|优雅地解决|干货满满|保姆级|一文读懂)/g,
  },
  {
    id: 'ban-cyber-slop',
    msg: 'Gemini 高频味精词（赛博xxx），直接写具体对象',
    re: /赛博(?!朋克|空间)[\u4e00-\u9fffA-Za-z0-9]{1,6}/g,
  },
  {
    id: 'ban-storyteller-boomer',
    msg: '中登评书 / 报幕腔 / 网文油腻词，换成 19 岁 CS 生直球口语',
    nonDocOnly: true,
    re: /(?:江湖上|瞅见|先把结论撂这|把结论撂这|先交体验税|交体验税|丑话说在前头|气死您|气死你|好家伙|差点气笑了)/g,
  },
  {
    id: 'ban-slang-syntax',
    msg: '`死老冯` 只能作定语修饰具体垃圾软件/物件，不可放句首当独立感叹词',
    nonDocOnly: true,
    re: /(?:^|[。！？!?\n]\s*)死老冯(?=[，,！!。])/g,
  },
];

export function lintCubkText(markdown, { mode = 'critique' } = {}) {
  if (!VALID_MODES.includes(mode)) {
    throw new RangeError(`Invalid mode "${mode}". Expected one of: ${VALID_MODES.join(', ')}`);
  }
  const masked = preprocessMarkdown(markdown, { mode });
  const rawLines = String(markdown).replace(/\r\n/g, '\n').split('\n');
  const maskedLines = masked.split('\n');
  const errors = [];

  for (let i = 0; i < maskedLines.length; i++) {
    const line = maskedLines[i];
    for (const rule of RULES) {
      if (rule.nonDocOnly && mode === 'doc') continue;
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(line)) !== null) {
        errors.push({
          ruleId: rule.id,
          line: i + 1,
          match: m[0].trim(),
          message: rule.msg,
          excerpt: (rawLines[i] || '').trim().slice(0, 90),
        });
      }
    }
  }

  return { mode, pass: errors.length === 0, errors };
}

export function formatLintReport(result, filePath = '<stdin>') {
  const status = result.pass ? 'PASS' : 'FAIL';
  const out = [`[${status}] ${filePath} (mode=${result.mode}, ${result.errors.length} errors)`];
  for (const e of result.errors) {
    out.push(`  - [${e.ruleId}] L${e.line}: 命中「${e.match}」— ${e.message}`);
    if (e.excerpt) out.push(`    > ${e.excerpt}`);
  }
  return out.join('\n');
}

function runCli(argv) {
  let mode = 'critique';
  let json = false;
  const files = [];

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') {
      console.log('Usage: node scripts/lint-cubk.mjs [--mode tech|critique|banter|readme|doc] [--json] <file...>');
      process.exit(0);
    } else if (a === '--json') {
      json = true;
    } else if (a === '--mode') {
      mode = argv[++i] || '';
    } else if (a.startsWith('--mode=')) {
      mode = a.slice(7);
    } else if (a.startsWith('-')) {
      console.error(`Unknown flag: ${a}`);
      process.exit(2);
    } else {
      files.push(a);
    }
  }

  if (!VALID_MODES.includes(mode) || files.length === 0) {
    console.error(`Invalid arguments. Mode must be one of [${VALID_MODES.join(', ')}] and at least 1 file is required.`);
    process.exit(2);
  }

  const results = [];
  let failed = 0;
  for (const f of files) {
    if (!fs.existsSync(f)) {
      console.error(`File not found: ${f}`);
      process.exit(2);
    }
    const res = lintCubkText(fs.readFileSync(f, 'utf8'), { mode });
    if (!res.pass) failed++;
    results.push({ file: f, ...res });
    if (!json) console.log(formatLintReport(res, f));
  }

  if (json) {
    console.log(JSON.stringify({ mode, total: files.length, failed, results }, null, 2));
  }
  process.exit(failed > 0 ? 1 : 0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  runCli(process.argv.slice(2));
}
