import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const chatWindow = await readFile(new URL("./ChatWindow.tsx", import.meta.url), "utf8");
const chatInput = await readFile(new URL("./ChatInput.tsx", import.meta.url), "utf8");
const transcriptCss = await readFile(new URL("../app/transcript.css", import.meta.url), "utf8");

const constant = (name) => Number(chatWindow.match(new RegExp(`const ${name} = (\\d+);`))[1]);

test("the composer's column centres in the transcript's box, its scrollbar gutter included (#1991)", () => {
  // The transcript: a scroll container with a stable gutter and no side
  // padding of its own, the minimap beside it, 16px padding inside it, and
  // the column centred in what is left.
  const transcript = chatWindow.match(/ref=\{scrollContainerRef\}[\s\S]*?className="([^"]+)"/)[1].split(/\s+/);
  assert.ok(transcript.includes("[scrollbar-gutter:stable]"));
  assert.ok(!transcript.some((name) => /^(p|px|pl|pr|border|border-[lrx])(-|$)/.test(name)), "border box less content box must be the gutter alone");
  assert.match(chatWindow, /ref=\{scrollContainerRef\}[\s\S]*?<div style=\{\{ minWidth: 0, padding: `0 \$\{CHAT_COLUMN_PADDING\}px` \}\}>/);

  // The minimap's room stays while it hides, so the box does not depend on
  // whether the transcript scrolls yet: a short session's column sat 18px
  // right of the composer's.
  assert.match(chatWindow, /\{isMobile \? null : \(\s*<div className="chat-minimap-slot">\s*\{pendingScrollRestore \? null : \(\s*<ChatMinimap/);
  assert.match(chatWindow, /"--chat-rail-width": `\$\{isMobile \|\| isEmptyNew \? 0 : CHAT_MINIMAP_WIDTH\}px`/);
  assert.match(transcriptCss, /\.chat-minimap-slot \{[^}]*order: -1;[^}]*width: var\(--chat-rail-width\);/);

  // ChatWindow measures that gutter onto its root, an ancestor of the composer.
  assert.match(chatWindow, /<div\s+ref=\{chatRootRef\}\s+className="chat-content /);
  assert.match(chatWindow, /observer\.observe\(container\);/);
  assert.match(chatWindow, /const next = `\$\{Math\.max\(0, border - content\)\}px`;/);
  assert.match(chatWindow, /root\.style\.setProperty\("--chat-scrollbar", next\);/);
  assert.match(chatWindow, /root\.style\.removeProperty\("--chat-scrollbar"\);/);

  // The rail stays on the left and the measured scrollbar on the right.
  const padding = constant("CHAT_COLUMN_PADDING");
  assert.ok(chatInput.includes(`paddingLeft: compact ? 0 : "calc(${padding}px + var(--chat-rail-width, 0px))"`));
  assert.ok(chatInput.includes(`paddingRight: compact ? 0 : "calc(${padding}px + var(--chat-scrollbar, 0px))"`));

  // The scroll-to-bottom button centres over the same column.
  assert.match(chatWindow, /left: "var\(--chat-rail-width\)",\s*right: "var\(--chat-scrollbar, 0px\)",\s*display: "flex",\s*justifyContent: "center",/);
});
