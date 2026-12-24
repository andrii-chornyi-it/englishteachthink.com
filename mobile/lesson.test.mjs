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
  assert.deepEqual(
    p.done,
    lessons.map(() => true),
  );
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
import { bank, checkPhrase, restore } from "./lesson.ts";
test("Legacy progress survives course extension", () => {
  const p = restore({ ...initial(), done: [true, false, true] });
  assert.equal(p.done.length, lessons.length);
  assert.deepEqual(p.done.slice(0, 4), [true, false, true, false]);
});
test("Every puzzle can be assembled and reviewed", () => {
  for (let i = 3; i < lessons.length; i++) {
    let p = start(initial(), i);
    for (const card of lessons[i].cards) {
      const words = card[3].split(" ");
      const options = bank(card);
      for (const w of words) {
        assert.ok(options.includes(w));
        options.splice(options.indexOf(w), 1);
      }
      const miss = checkPhrase(p, ["I"]);
      assert.deepEqual(miss.errors, [p.index]);
      assert.equal(checkPhrase(miss, words), miss);
      p = advance(checkPhrase(p, words));
    }
    assert.ok(p.done[i]);
    assert.deepEqual(p.errors, []);
  }
});
