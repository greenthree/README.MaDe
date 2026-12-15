import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { lintCubkText, VALID_MODES } from '../scripts/lint-cubk.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('极简底线红牌检测', () => {
  it('导出合法 VALID_MODES 且非法 mode 抛 RangeError', () => {
    assert.deepEqual(VALID_MODES, ['tech', 'critique', 'banter', 'readme', 'doc']);
    assert.throws(() => lintCubkText('test', { mode: 'invalid' }), RangeError);
  });

  it('拦截禁用标点、Emoji、不是…而是…、AI 八股与赛博味精词', () => {
    const bad = '🚀 这不是优化，而是赋能——总而言之这坨赛博肉骨粉值得我们深思……（笑）';
    const res = lintCubkText(bad, { mode: 'critique' });
    assert.equal(res.pass, false);
    const ids = new Set(res.errors.map((e) => e.ruleId));
    assert.ok(ids.has('ban-emoji'));
    assert.ok(ids.has('ban-not-but'));
    assert.ok(ids.has('ban-punct'));
    assert.ok(ids.has('ban-ai-cliche'));
    assert.ok(ids.has('ban-cyber-slop'));
  });

  it('豁免赛博朋克、代码块与反引号内反例，不误杀正常自然行文', () => {
    const good = '玩《赛博朋克2077》时候开 `——不是而是` 不会误报，这个死老冯东西写得真烂。。\n```js\n// 赛博肉骨粉 ——\n```';
    const res = lintCubkText(good, { mode: 'critique' });
    assert.equal(res.pass, true);
  });

  it('拦截中登评书、报幕词、油腻网文词与句首叹词死老冯', () => {
    const bad = '死老冯，江湖上总有好家伙先把结论撂这，骂前先交体验税，气死您。';
    const res = lintCubkText(bad, { mode: 'critique' });
    const ids = new Set(res.errors.map((e) => e.ruleId));
    assert.ok(ids.has('ban-slang-syntax'));
    assert.ok(ids.has('ban-storyteller-boomer'));
  });

  it('doc 模式自动豁免 hey deepseek 反讽节', () => {
    const doc = '## 文笔概要 / hey deepseek sum it up\n- **不是**A，**而是**B\n## 下一节\n正常说明。';
    assert.equal(lintCubkText(doc, { mode: 'doc' }).pass, true);
    assert.equal(lintCubkText(doc, { mode: 'critique' }).pass, false);
  });
});

describe('仓库自检门禁', () => {
  it('SKILL.md 保持极薄（≤ 2,500 bytes）且含有效 frontmatter', () => {
    const p = path.join(ROOT, 'SKILL.md');
    const txt = fs.readFileSync(p, 'utf8');
    assert.match(txt, /^---\r?\nname:\s*cubk-writing/);
    assert.ok(Buffer.byteLength(txt, 'utf8') <= 2500, `SKILL.md too large: ${Buffer.byteLength(txt, 'utf8')}B`);
  });

  it('corpus/ 包含 INDEX.md 与全部 36 篇真原文 + GitHub 亲笔语料', () => {
    const corpusDir = path.join(ROOT, 'corpus');
    assert.ok(fs.existsSync(path.join(corpusDir, 'INDEX.md')));
    assert.ok(fs.existsSync(path.join(corpusDir, '_github_voice.md')));
    const mds = fs.readdirSync(corpusDir).filter((f) => f.endsWith('.md'));
    assert.ok(mds.length >= 38, `Expected >= 38 corpus files, got ${mds.length}`);
  });

  it('全仓主文档（SKILL.md / README.md / references/memes-and-links.md）过 --mode doc 0 errors', () => {
    for (const rel of ['SKILL.md', 'README.md', 'references/memes-and-links.md']) {
      const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      const res = lintCubkText(txt, { mode: 'doc' });
      assert.equal(res.pass, true, `${rel} failed: ${JSON.stringify(res.errors)}`);
    }
  });

  it('.gitignore 不再夹带 macOS .DS_Store', () => {
    const gi = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
    assert.ok(!gi.includes('.DS_Store'));
  });
});
