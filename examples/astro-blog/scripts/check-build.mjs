// Checks the static build: posts render inside the site's own layout, drafts
// and docs routes are absent, and only the post with tabs loads a script.
import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = (file) => readFileSync(new URL(`../dist/${file}`, import.meta.url), 'utf8');
const scripts = (html) => [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);

const index = read('index.html');
assert.match(index, /href="\/blog\/hello-world"/, 'the index lists hello-world');
assert.match(index, /href="\/blog\/tabs-and-steps"/, 'the index lists tabs-and-steps');
assert.doesNotMatch(index, /unfinished/, 'drafts are left out');

const hello = read('blog/hello-world/index.html');
assert.match(hello, /<header class="site-header"/, "the post renders in the site's own layout");
assert.match(hello, /<div class="fw-prose post-body">/, 'the body is .fw-prose with the class passed in');
assert.match(hello, /class="fw-callout/, 'the kit renders callouts');
assert.match(hello, /<pre[^>]*data-language="ts"|<code[^>]*data-language="ts"/, 'code is highlighted');
assert.doesNotMatch(hello, /style="/, 'inline styles moved into the page stylesheet');
assert.match(hello, /href="\/blog\/tabs-and-steps"/, 'site-root links stay as written');
assert.deepEqual(scripts(hello), [], 'a plain post loads no script');
assert.doesNotMatch(hello, /<script(?![^>]*type="application\/ld\+json")/, 'and has no inline script');

const tabs = read('blog/tabs-and-steps/index.html');
assert.match(tabs, /class="fw-tabs/, 'tabs render');
assert.ok(/<script\b/.test(tabs), 'a post with tabs loads the kit script');

for (const path of ['docs', 'llms.txt', '_pagefind', 'blog/unfinished']) {
  assert.ok(!existsSync(new URL(`../dist/${path}`, import.meta.url)), `no ${path} in a blog-only build`);
}

console.log('check-build: blog-only build OK');
