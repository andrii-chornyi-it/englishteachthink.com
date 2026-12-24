import test from "node:test";
import assert from "node:assert/strict";
import { initial, start, lessons, choose, advance } from "./lesson.ts";

test("Each lesson can be completed and retains previous scores", () => {
  let p = initial();
  for (let i = 0; i < lessons.length; i++) {
    p = start(p, i);
    for (const [, answer] of lessons[i].cards) {
      const result = choose(p, answer);
      assert.equal(choose(result, "do"), result);
      p = advance(JSON.parse(JSON.stringify(result)));
    }
    assert.equal(p.index, p.queue.length);
    assert.equal(p.done[i], true);
  }
  assert.deepEqual(p.done, [true, true, true]);
});
test("Review only incorrect items", () => {
  let p = initial();
  assert.equal(advance(p), p);
  for (const [, answer] of lessons[0].cards)
    p = advance(choose(p, p.index === 0 ? "have" : answer));
  assert.equal(p.done[0], false);
  p = start(p, 0, true);
  assert.deepEqual(p.queue, [0]);
  p = advance(choose(p, "be"));
  assert.equal(p.done[0], true);
  assert.equal(choose(p, "do"), p);
});
