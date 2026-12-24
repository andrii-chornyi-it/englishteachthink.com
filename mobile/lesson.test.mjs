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
import {
  units,
  practice,
  blank,
  attempt,
  judge,
  record,
  step,
  recommend,
  migrate,
} from "./course.ts";
const program = [...units, ...practice(lessons)];
test("all tasks have reachable answers, unique choices and working transitions", () => {
  let b = blank();
  assert.equal(new Set(units.map((u) => u.video)).size, 9);
  for (const [id, u] of program.entries()) {
    let s = attempt(u);
    for (const t of u.tasks) {
      if (t.options) {
        assert.equal(t.options.length, new Set(t.options).size);
        assert.ok(t.options.includes(t.answer));
      } else {
        const pool = t.words.slice();
        for (const w of t.answer.split(" ")) {
          assert.ok(pool.includes(w));
          pool.splice(pool.indexOf(w), 1);
        }
        assert.notEqual(
          t.words.slice(0, t.answer.split(" ").length).join(" "),
          t.answer,
        );
      }
      assert.ok(judge(t, t.answer).ok);
      b = record(b, id, s, t, t.answer);
      b = step(JSON.parse(JSON.stringify(b)), id);
      s = b.sessions[id];
    }
    assert.equal(s.i, u.tasks.length);
    assert.equal(s.miss.length, 0);
    assert.ok(b.done.includes(id));
  }
  assert.equal(b.hits, 154);
});
test("article and word order feedback, correction and retained progress", () => {
  let b = migrate(
    { done: [true, false], lesson: 1, index: 1, queue: [0, 1], errors: [0] },
    program,
  );
  assert.deepEqual(b.done, [9]);
  assert.equal(b.sessions[10].i, 1);
  const t = program[13].tasks[1];
  assert.equal(judge(t, "I time have").topic, "order");
  assert.equal(judge(t, "I have a time").topic, "article");
  const s = { i: 0, queue: [1], miss: [] };
  b = record(b, 13, s, t, "I have a time");
  assert.equal(recommend(b)[0].k, "article");
  b = step(b, 13);
  assert.deepEqual(b.sessions[13].miss, [1]);
  assert.ok(!b.done.includes(13));
  b = step(record(b, 13, s, t, "I have time"), 13);
  assert.deepEqual(recommend(b), []);
  assert.ok(b.done.includes(13));
  assert.equal(b.sessions[10].i, 1);
});
test("another correct answer does not erase the original error", () => {
  let b = blank(),
    s = attempt(units[0]);
  b = step(record(b, 0, s, units[0].tasks[0], "Иметь"), 0);
  b = step(record(b, 0, b.sessions[0], units[0].tasks[1], "Иметь"), 0);
  assert.equal(recommend(b).length, 1);
  b = record(b, 0, { i: 0, queue: [0], miss: [] }, units[0].tasks[0], "Быть");
  assert.equal(recommend(b).length, 0);
});
