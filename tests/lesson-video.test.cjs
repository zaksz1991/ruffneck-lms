const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const helperPath = path.resolve(__dirname, '../src/lib/lesson-video.ts');
const helperSource = fs.readFileSync(helperPath, 'utf8');
const transpiled = ts.transpileModule(helperSource, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    strict: true,
  },
  reportDiagnostics: true,
});
const errors = (transpiled.diagnostics ?? []).filter(
  (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error
);
assert.equal(errors.length, 0, 'video URL helper must transpile without errors');

const helperModule = new Module(helperPath, module);
helperModule.filename = helperPath;
helperModule.paths = Module._nodeModulePaths(path.dirname(helperPath));
helperModule._compile(transpiled.outputText, helperPath);
const { parseLessonVideoSource } = helperModule.exports;

const validCases = [
  ['YouTube short URL', 'https://youtu.be/dQw4w9WgXcQ', 'youtube', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'],
  ['YouTube watch URL', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=12s', 'youtube', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'],
  ['YouTube shorts URL', 'https://youtube.com/shorts/dQw4w9WgXcQ', 'youtube', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'],
  ['YouTube embed URL', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'youtube', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'],
  ['HTTP YouTube is upgraded', 'http://youtu.be/dQw4w9WgXcQ', 'youtube', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'],
  ['Vimeo URL', 'https://vimeo.com/123456789', 'vimeo', 'https://player.vimeo.com/video/123456789?dnt=1'],
  ['Vimeo player URL', 'https://player.vimeo.com/video/123456789', 'vimeo', 'https://player.vimeo.com/video/123456789?dnt=1'],
  ['Vimeo unlisted hash', 'https://vimeo.com/123456789/abc123', 'vimeo', 'https://player.vimeo.com/video/123456789?dnt=1&h=abc123'],
  ['MP4 file', 'https://cdn.example.com/lesson.mp4?token=abc', 'file', 'https://cdn.example.com/lesson.mp4?token=abc'],
  ['WebM file', 'https://cdn.example.com/lesson.webm', 'file', 'https://cdn.example.com/lesson.webm'],
  ['Unknown HTTPS host is external', 'https://video.example.com/watch/lesson-1', 'external', 'https://video.example.com/watch/lesson-1'],
];

for (const [name, input, expectedKind, expectedSrc] of validCases) {
  const result = parseLessonVideoSource(input);
  assert.equal(result.kind, expectedKind, `${name}: kind`);
  assert.equal(result.src, expectedSrc, `${name}: src`);
}

const invalidCases = [
  ['missing source', null],
  ['empty source', '  '],
  ['javascript URL', 'javascript:alert(1)'],
  ['data URL', 'data:text/html,hello'],
  ['insecure arbitrary host', 'http://video.example.com/lesson.mp4'],
  ['URL with credentials', 'https://user:pass@example.com/lesson.mp4'],
  ['invalid YouTube ID', 'https://youtu.be/not-a-valid-id'],
  ['invalid URL', 'not a URL'],
];

for (const [name, input] of invalidCases) {
  assert.equal(parseLessonVideoSource(input).kind, 'invalid', `${name}: invalid`);
}

console.log(`PASS: ${validCases.length + invalidCases.length} lesson video source cases`);
