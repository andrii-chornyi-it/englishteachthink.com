import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
  ScrollView,
  StatusBar,
  Linking,
  Animated,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Storage from "./storage";
import cover from "./cover";
import { lessons } from "./lesson";
import {
  units,
  practice,
  actors,
  verbs,
  tones,
  pale,
  labels,
  topics,
  roads,
  blank,
  migrate,
  attempt,
  judge,
  record,
  step,
  recommend,
  type Task,
  type Book,
  type Topic,
} from "./course";
import { yes, no, Blocks, Shake, reaction, useMotion } from "./feedback";
const all = [...units, ...practice(lessons)];
const key = "ett.course.v2";
function load(): Book {
  try {
    const b = Storage.getItemSync(key);
    if (b) return JSON.parse(b);
    return migrate(
      JSON.parse(Storage.getItemSync("ett.course.v1") || "null"),
      all,
    );
  } catch {
    return blank();
  }
}
const num = (n: number) => String(n + 1).padStart(2, "0");
const count = (n: number) =>
  n +
  (n % 100 >= 11 && n % 100 <= 14
    ? " заданий"
    : n % 10 === 1
      ? " задание"
      : n % 10 >= 2 && n % 10 <= 4
        ? " задания"
        : " заданий");
const ink = "#162435",
  gold = "#FBB800";
function Btn({
  title,
  run,
  light = false,
  quiet = false,
  disabled = false,
}: {
  title: string;
  run: () => void;
  light?: boolean;
  quiet?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={run}
      style={({ pressed }) => [
        s.action,
        light && s.light,
        quiet && s.quiet,
        (pressed || disabled) && { opacity: 0.55 },
      ]}
    >
      <Text style={[s.actionText, (light || quiet) && s.dark]}>{title}</Text>
    </Pressable>
  );
}
function Roads() {
  return (
    <View style={[s.row, { gap: 5 }]}>
      {roads.map((title, i) => (
        <View
          key={title}
          style={{
            flex: 1,
            borderTopWidth: 5,
            borderColor: tones[i],
            backgroundColor: pale[i],
            padding: 10,
          }}
        >
          <Text style={s.tag}>{labels[i]}</Text>
          <Text style={{ color: ink, fontSize: 14, marginTop: 4 }}>
            {title}
          </Text>
        </View>
      ))}
    </View>
  );
}
function Lab({ book, save }: { book: Book; save: (b: Book) => void }) {
  const [who, setWho] = useState(0),
    [verb, setVerb] = useState(0);
  const line = actors[who] + " " + verbs[verb];
  const known = book.combos.includes(line);
  return (
    <>
      <Text style={s.title}>Разговорный конструктор</Text>
      <Text style={s.note}>
        Оставь laugh на месте и поменяй героя. Затем оставь героя и меняй
        действие. Скажи фразу вслух.
      </Text>
      <View style={s.hero}>
        <Text style={s.lime}>СОБРАНО {book.combos.length} ИЗ 16</Text>
        <Text style={s.heroText}>{line}.</Text>
      </View>
      <View style={[s.row, { alignItems: "flex-start" }]}>
        {[actors, verbs].map((list, i) => (
          <View key={i} style={s.grow}>
            <Text style={s.tag}>{i ? "ЧТО ПРОИСХОДИТ" : "КТО"}</Text>
            {list.map((w, j) => (
              <Pressable
                accessibilityRole="button"
                key={w}
                onPress={() => (i ? setVerb(j) : setWho(j))}
                style={[
                  s.tile,
                  (i ? verb : who) === j && {
                    backgroundColor: i ? pale[2] : gold,
                  },
                ]}
              >
                <Text style={s.name}>
                  {w}{" "}
                  {book.combos.includes(
                    i ? actors[who] + " " + w : w + " " + verbs[verb],
                  )
                    ? "✓"
                    : ""}
                </Text>
              </Pressable>
            ))}
          </View>
        ))}
      </View>
      <Btn
        light
        disabled={known}
        title={
          book.combos.length === 16
            ? "Все 16 сцен собраны!"
            : known
              ? "Уже произнесено ✓"
              : "Я произнёс фразу"
        }
        run={() => save({ ...book, combos: [...book.combos, line] })}
      />
      <Text style={s.note}>Самопроверка. Микрофон не используется.</Text>
    </>
  );
}
function Studio({
  t,
  answer,
  submit,
  next,
  last,
  openTopic,
}: {
  t: Task;
  answer?: string;
  submit: (v: string) => void;
  next: () => void;
  last: boolean;
  openTopic: (k: Topic) => void;
}) {
  const [ids, set] = useState<number[]>([]),
    [visible, reveal] = useState(!t.hide),
    [hint, help] = useState(false);
  const motion = useMotion(),
    [fresh, mark] = useState(false);
  const chosen = ids.map((i) => t.words![i]).join(" ");
  const result = answer ? judge(t, answer) : null;
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!motion || !t.q.includes("▢") || answer) return;
    const loop = Animated.loop(
      Animated.sequence(
        [0.45, 1].map((toValue) =>
          Animated.timing(pulse, {
            toValue,
            duration: 740,
            useNativeDriver: false,
          }),
        ),
      ),
    );
    loop.start();
    return () => loop.stop();
  }, [motion, answer]);
  function send(v: string) {
    if (answer || !v) return;
    mark(true);
    reaction(judge(t, v).ok);
    submit(v);
  }
  return (
    <>
      <Text style={s.note}>{t.ask}</Text>
      <View style={s.hero}>
        <Text style={s.heroText}>
          {t.q.replace("▢", "")}
          {t.q.includes("▢") && (
            <Animated.Text style={{ opacity: pulse, color: gold }}>
              {answer ? t.answer : "▢"}
            </Animated.Text>
          )}
        </Text>
      </View>
      {t.options?.map((opt, i) => {
        const right = answer && opt === t.answer,
          wrong = answer === opt && !right;
        const color = right ? yes : wrong ? no : "#fff";
        return (
          <Shake key={opt} on={!!wrong && fresh && motion}>
            <Pressable
              accessibilityRole="button"
              disabled={!!answer}
              onPress={() => send(opt)}
              style={({ pressed }) => [
                s.tile,
                { backgroundColor: color },
                (t.options === roads || t.options === labels) && {
                  borderLeftWidth: 6,
                  borderColor: tones[i],
                },
                pressed && s.pressed,
              ]}
            >
              <Text style={[s.name, !!(right || wrong) && { color: "white" }]}>
                {right ? "✓  " : wrong ? "✕  " : ""}
                {opt}
              </Text>
            </Pressable>
          </Shake>
        );
      })}
      {t.words &&
        !answer &&
        (!visible ? (
          <Btn title="Показать слова" light run={() => reveal(true)} />
        ) : (
          <>
            <View style={s.sentence}>
              {!ids.length && (
                <Text style={s.note}>Нажимай на слова по порядку</Text>
              )}
              {ids.map((n, j) => (
                <Pressable
                  key={n}
                  accessibilityRole="button"
                  accessibilityLabel={"Убрать " + t.words![n]}
                  style={[s.chip, s.light]}
                  onPress={() => set(ids.filter((_, k) => k !== j))}
                >
                  <Text style={s.name}>{t.words![n]}</Text>
                </Pressable>
              ))}
            </View>
            <View style={s.wordRow}>
              {t.words.map((w, i) => (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  onPress={() => set([...ids, i])}
                  disabled={ids.includes(i)}
                  style={[s.chip, ids.includes(i) && { opacity: 0.23 }]}
                >
                  <Text style={s.name}>{w}</Text>
                </Pressable>
              ))}
            </View>
            <View style={s.row}>
              <Pressable
                hitSlop={8}
                accessibilityRole="button"
                onPress={() => set([])}
              >
                <Text style={s.tag}>Очистить</Text>
              </Pressable>
              <Pressable
                hitSlop={8}
                accessibilityRole="button"
                onPress={() => help(!hint)}
              >
                <Text style={s.tag}>{hint ? "Скрыть" : "Подсказка"}</Text>
              </Pressable>
            </View>
            {hint && (
              <Text style={s.note}>
                Начни с «{t.parts?.[0]}». Нажми на выбранное слово, чтобы
                вернуть его обратно.
              </Text>
            )}
            <Btn
              disabled={!chosen}
              title="Проверить"
              run={() => send(chosen)}
            />
          </>
        ))}
      {result && (
        <View accessibilityLiveRegion="polite" style={s.feedback}>
          {t.words && (
            <Shake on={fresh && motion && !result.ok}>
              <View style={[s.tile, { backgroundColor: result.ok ? yes : no }]}>
                <Text style={[s.name, { color: "white" }]}>
                  {result.ok ? "✓  " : "✕  "}
                  {answer}
                </Text>
              </View>
            </Shake>
          )}
          <Text style={[s.name, { color: result.ok ? yes : no }]}>
            {result.ok
              ? "Верно!"
              : t.words
                ? "Сравни с образцом"
                : "Вернёмся к этой фразе"}
          </Text>
          {t.words && !result.ok && (
            <Text style={[s.name, { color: yes }]}>✓ {t.answer}</Text>
          )}
          <Blocks t={t} animate={motion && fresh && result.ok} />
          <Text style={s.note}>{result.text}</Text>
          {!result.ok && (
            <Btn
              quiet
              title={topics[result.topic][0] + " →"}
              run={() => openTopic(result.topic)}
            />
          )}
          <Btn light title={last ? "К результату" : "Дальше →"} run={next} />
        </View>
      )}
    </>
  );
}
type Tab = "Курс" | "Практика" | "Прогресс";
type Page = "list" | "intro" | "play" | "lab";
function Course() {
  const [book, update] = useState(load),
    [warning, warn] = useState(false);
  const [tab, setTab] = useState<Tab>("Курс"),
    [page, show] = useState<Page>("list"),
    [id, select] = useState(0);
  const [theory, read] = useState<Topic | null>(null),
    [plans, expand] = useState(false),
    [image, photo] = useState(true);
  const [linkFail, fail] = useState(false);
  const u = all[id],
    a = book.sessions[id] || attempt(u),
    finished = a.i >= a.queue.length;
  const courseDone = book.done.filter((i) => i < 9).length;
  const active = (i: number) => {
    const x = book.sessions[i];
    return x && (x.i < x.queue.length || x.miss.length > 0);
  };
  const target =
    book.last < 9 && active(book.last)
      ? book.last
      : Math.max(
          0,
          units.findIndex((_, i) => !book.done.includes(i)),
        );
  const recommended = recommend(book);
  function save(b: Book) {
    update(b);
    try {
      Storage.setItemSync(key, JSON.stringify(b));
      warn(false);
    } catch {
      warn(true);
    }
  }
  function go(i: number) {
    read(null);
    select(i);
    fail(false);
    show(active(i) ? "play" : "intro");
  }
  function begin(retry = false) {
    const session =
      retry && a.miss.length
        ? { i: 0, queue: [...a.miss], miss: [] }
        : attempt(u);
    save({ ...book, last: id, sessions: { ...book.sessions, [id]: session } });
    show("play");
  }
  function back() {
    if (theory) read(null);
    else show("list");
  }
  function row(i: number) {
    const item = all[i],
      x = book.sessions[i];
    return (
      <Pressable
        key={i}
        accessibilityRole="button"
        onPress={() => go(i)}
        style={({ pressed }) => [s.tile, s.row, pressed && s.pressed]}
      >
        <Text style={s.number}>{num(i % 9)}</Text>
        <View style={s.grow}>
          <Text style={s.name}>{item.title}</Text>
          <Text style={s.note}>
            {active(i)
              ? x.i === x.queue.length
                ? "Повторить ошибки"
                : "Продолжить · " + (x.i + 1) + " из " + x.queue.length
              : book.done.includes(i)
                ? "✓ Пройдено"
                : count(item.tasks.length)}
          </Text>
        </View>
        <Text style={s.name}>›</Text>
      </Pressable>
    );
  }
  function recommendation(k: Topic) {
    const st = book.stats[k]!;
    return (
      <Pressable
        key={k}
        accessibilityRole="button"
        onPress={() => read(k)}
        style={s.tile}
      >
        <Text style={s.name}>{topics[k][0]} →</Text>
        <Text style={s.note}>
          Ошибок за всё время — {st.miss}. Осталось закрепить —{" "}
          {st.pending.length}.
        </Text>
      </Pressable>
    );
  }
  return (
    <SafeAreaView style={s.page}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        key={theory || [page, tab, id, a.i, a.queue.length].join("-")}
        contentContainerStyle={s.wrap}
      >
        <View style={[s.row, s.header]}>
          <Image
            source={require("./assets/wordmark.png")}
            accessibilityLabel="English Teach Think"
            style={s.brand}
            resizeMode="contain"
          />
          {page === "list" && !theory ? (
            <Text style={s.badge}>A1</Text>
          ) : (
            <Pressable accessibilityRole="button" hitSlop={10} onPress={back}>
              <Text style={s.lime}>{theory ? "Назад" : "К урокам"}</Text>
            </Pressable>
          )}
        </View>
        {warning && (
          <Text>Пока прогресс хранится только до закрытия страницы.</Text>
        )}
        {theory ? (
          <>
            <Text style={s.title}>{topics[theory][0]}</Text>
            <View style={s.tile}>
              <Text style={[s.note, { fontSize: 18, lineHeight: 27 }]}>
                {topics[theory][1]}
              </Text>
            </View>
            <Btn
              light
              title={page === "play" ? "Вернуться к заданию" : "Назад"}
              run={back}
            />
            {page !== "play" && (
              <Btn
                title="Потренироваться →"
                run={() =>
                  go(
                    {
                      road: 1,
                      time: 2,
                      gender: 3,
                      who: 5,
                      order: 6,
                      article: 13,
                      link: 7,
                      end: 8,
                      phrase: 4,
                    }[theory],
                  )
                }
              />
            )}
          </>
        ) : page === "list" ? (
          <>
            <View style={{ flexDirection: "row" }}>
              {(["Курс", "Практика", "Прогресс"] as Tab[]).map((t) => (
                <Pressable
                  key={t}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: tab === t }}
                  onPress={() => setTab(t)}
                  style={{
                    flex: 1,
                    paddingVertical: 11,
                    alignItems: "center",
                    borderBottomWidth: 3,
                    borderColor: t === tab ? gold : "#DDD",
                  }}
                >
                  <Text style={[s.tag, { marginTop: 0 }]}>{t}</Text>
                </Pressable>
              ))}
            </View>
            {tab === "Курс" ? (
              <>
                <Text style={s.title}>От мысли к фразе</Text>
                <View style={s.cover}>
                  {image && (
                    <Image
                      source={cover}
                      accessibilityLabel="Лондон, Темза"
                      style={s.photo}
                      resizeMode="cover"
                      onError={() => photo(false)}
                    />
                  )}
                  <View style={s.hero}>
                    <Text style={s.lime}>
                      УРОК {num(target)} /{" "}
                      {count(units[target].tasks.length).toUpperCase()}
                    </Text>
                    <Text style={s.heroText}>{units[target].title}</Text>
                    <Text style={s.description}>{units[target].intro}</Text>
                    <Btn
                      light
                      title={
                        active(target)
                          ? "Продолжить →"
                          : courseDone === 9
                            ? "Повторить →"
                            : "Начать урок →"
                      }
                      run={() => go(target)}
                    />
                  </View>
                </View>
                <View style={s.row}>
                  <Text style={s.tag}>ПРОГРАММА</Text>
                  <Text style={s.note}>{courseDone} из 9 пройдено</Text>
                </View>
                <View style={s.track}>
                  {units.map((_, i) => (
                    <View
                      key={i}
                      style={[s.segment, book.done.includes(i) && s.active]}
                    />
                  ))}
                </View>
                {recommended.length > 0 && (
                  <>
                    <Text style={s.tag}>СТОИТ ПОВТОРИТЬ</Text>
                    {recommendation(recommended[0].k)}
                  </>
                )}
                {units.map((unit, i) => (
                  <React.Fragment key={unit.title}>
                    {[0, 3, 5, 7].includes(i) && (
                      <Text style={s.tag}>
                        {i === 0
                          ? "РАЗЛИЧАЮ МЫСЛИ"
                          : i === 3
                            ? "ЧТО ПЕРЕДАЁТ СЛОВО"
                            : i === 5
                              ? "СОБИРАЮ ФРАЗУ"
                              : "РАСШИРЯЮ СЦЕНУ"}
                      </Text>
                    )}
                    {row(i)}
                  </React.Fragment>
                ))}
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: plans }}
                  style={s.row}
                  onPress={() => expand(!plans)}
                >
                  <Text style={s.name}>Что входит в Plus?</Text>
                  <Text style={s.name}>{plans ? "−" : "+"}</Text>
                </Pressable>
                {plans && (
                  <Text style={s.note}>
                    В Plus планируем углублённые разборы, больше примеров и
                    персональные тренировки. Все уроки на этом экране уже
                    доступны. Подписка пока не продаётся.
                  </Text>
                )}
              </>
            ) : tab === "Практика" ? (
              <>
                <Text style={s.title}>Своя тренировка</Text>
                <View style={s.hero}>
                  <Text style={s.lime}>
                    КОНСТРУКТОР / {book.combos.length} ИЗ 16
                  </Text>
                  <Text style={s.heroText}>Кто + действие</Text>
                  <Btn light title="Собирать фразы →" run={() => show("lab")} />
                </View>
                <Text style={s.tag}>ЖИЗНЕННЫЕ СИТУАЦИИ</Text>
                {all.slice(9).map((_, i) => row(9 + i))}
                <Text style={s.tag}>МЕТОДИКА</Text>
                {(Object.keys(topics) as Topic[]).map((k) => (
                  <Btn key={k} title={topics[k][0]} quiet run={() => read(k)} />
                ))}
              </>
            ) : (
              <>
                <Text style={s.title}>Мой прогресс</Text>
                <View style={s.hero}>
                  <Text style={s.lime}>ОСНОВНОЙ КУРС</Text>
                  <Text style={s.heroText}>{courseDone} из 9 уроков</Text>
                  <Text style={s.description}>
                    Верных ответов — {book.hits} из {book.total}.{"\n"}Сцен в
                    конструкторе — {book.combos.length} из 16.
                  </Text>
                </View>
                <Text style={s.note}>
                  Учитываются попытки с момента обновления. Отметки старых
                  уроков перенесены в «Практику». Прогресс хранится на этом
                  устройстве.
                </Text>
                <Text style={s.tag}>РЕКОМЕНДАЦИИ</Text>
                {recommended.length ? (
                  recommended.map((x) => recommendation(x.k))
                ) : (
                  <Text style={s.note}>
                    Здесь появятся темы, к которым стоит вернуться после ошибок.
                  </Text>
                )}
                {all.map((item, i) =>
                  book.sessions[i]?.miss.length ? (
                    <Btn
                      key={i}
                      quiet
                      title={
                        (book.sessions[i].i < book.sessions[i].queue.length
                          ? "Продолжить · "
                          : "Разобрать ошибки · ") + item.title
                      }
                      run={() => go(i)}
                    />
                  ) : null,
                )}
              </>
            )}
          </>
        ) : page === "lab" ? (
          <Lab book={book} save={save} />
        ) : page === "intro" ? (
          <>
            <Text style={s.tag}>
              {id < 9 ? "УРОК" : "ПРАКТИКА"} {num(id % 9)} /{" "}
              {count(u.tasks.length).toUpperCase()}
            </Text>
            <Text style={s.title}>{u.title}</Text>
            {id < 3 || id === 4 ? <Roads /> : null}
            <Text style={[s.note, { fontSize: 17, lineHeight: 24 }]}>
              {u.intro}
            </Text>
            <View style={s.hero}>
              <Text style={s.description}>{u.example}</Text>
            </View>
            <Btn
              light
              title={active(id) ? "Продолжить →" : "К упражнениям →"}
              run={() => (active(id) ? show("play") : begin())}
            />
            {u.video && (
              <Btn
                quiet
                title="▶  Видеоурок на YouTube"
                run={() =>
                  Linking.openURL(
                    "https://www.youtube.com/watch?v=" + u.video,
                  ).catch(() => fail(true))
                }
              />
            )}
            {linkFail && <Text selectable>https://youtu.be/{u.video}</Text>}
            {id === 6 && (
              <Btn title="Открыть конструктор" run={() => show("lab")} />
            )}
          </>
        ) : finished ? (
          <>
            <Text style={s.tag}>{u.title}</Text>
            <Text style={s.title}>
              Верно {a.queue.length - a.miss.length} из {a.queue.length}
            </Text>
            {a.miss.length ? (
              <>
                <Text style={s.note}>
                  Повтори только те примеры, где возникла трудность.
                </Text>
                <Btn light title="Повторить ошибки →" run={() => begin(true)} />
                {a.miss.map((n) => (
                  <View key={n} style={s.tile}>
                    <Text style={s.note}>{u.tasks[n].q}</Text>
                    <Text style={s.name}>{u.tasks[n].answer}</Text>
                  </View>
                ))}
              </>
            ) : (
              <>
                <Text style={s.note}>
                  {id === 8
                    ? "Ты прошёл девятый урок. Теперь попробуй разговорные задания в разделе «Практика»."
                    : "Готово. Скажи ещё одну фразу из своей жизни."}
                </Text>
                {id !== 8 && id !== all.length - 1 ? (
                  <Btn light title="Следующий урок →" run={() => go(id + 1)} />
                ) : (
                  <Btn
                    light
                    title="К практике"
                    run={() => {
                      setTab("Практика");
                      show("list");
                    }}
                  />
                )}
              </>
            )}
            <Btn quiet title="К урокам" run={back} />
          </>
        ) : (
          <>
            <Text style={s.tag}>
              {num(id % 9)} / {u.title} · {a.i + 1} из {a.queue.length}
            </Text>
            <View style={s.track}>
              {a.queue.map((n, i) => (
                <View key={n} style={[s.segment, i <= a.i && s.active]} />
              ))}
            </View>
            <Studio
              t={u.tasks[a.queue[a.i]]}
              answer={a.response}
              last={a.i + 1 === a.queue.length}
              submit={(v) =>
                save(record(book, id, a, u.tasks[a.queue[a.i]], v))
              }
              next={() => save(step(book, id))}
              openTopic={read}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => show("intro")}
              style={{ padding: 10 }}
            >
              <Text style={s.note}>
                К объяснению {u.video ? "и видео" : ""}
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <Course />
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  quiet: { backgroundColor: "#e4e9ef" },
  wordRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  sentence: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    padding: 10,
    minHeight: 65,
    backgroundColor: "#e5ebef",
    gap: 6,
  },
  chip: { paddingHorizontal: 13, paddingVertical: 12, backgroundColor: "#fff" },
  page: { flex: 1, backgroundColor: "#F5F5F3" },
  wrap: {
    padding: 20,
    paddingBottom: 40,
    maxWidth: 620,
    width: "100%",
    alignSelf: "center",
    gap: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 10,
  },
  header: {
    backgroundColor: ink,
    borderRadius: 0,
    paddingHorizontal: 17,
    minHeight: 60,
  },
  brand: { width: "72%", height: 26, flexShrink: 1 },
  cover: { borderRadius: 0, backgroundColor: ink, overflow: "hidden" },
  photo: { width: "100%", aspectRatio: 3.1 },
  badge: {
    color: ink,
    fontWeight: "700",
    backgroundColor: "#FBB800",
    padding: 8,
    borderRadius: 0,
    fontSize: 12,
  },
  title: {
    fontSize: 31,
    fontWeight: "800",
    letterSpacing: -1,
    color: ink,
    marginVertical: 6,
  },
  hero: { backgroundColor: ink, borderRadius: 0, padding: 20, gap: 12 },
  heroText: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: -0.5,
  },
  description: { fontSize: 16, lineHeight: 23, color: "#dce5ef" },
  lime: { color: gold, fontSize: 13, fontWeight: "700", letterSpacing: 1 },
  action: {
    backgroundColor: ink,
    borderRadius: 0,
    alignItems: "center",
    padding: 16,
  },
  actionText: { fontSize: 17, fontWeight: "700", color: "white" },
  light: { backgroundColor: gold },
  dark: { color: ink },
  pressed: { opacity: 0.72 },
  tag: {
    color: ink,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginTop: 8,
  },
  tile: {
    padding: 17,
    borderRadius: 0,
    backgroundColor: "#fff",
    gap: 4,
    minHeight: 60,
    justifyContent: "center",
  },
  number: {
    fontSize: 16,
    color: ink,
    fontWeight: "700",
    backgroundColor: "#fff1ca",
    padding: 9,
    borderRadius: 0,
    marginRight: 9,
  },
  name: { fontSize: 18, fontWeight: "600", color: ink },
  grow: { flex: 1, gap: 3 },
  note: { fontSize: 15, lineHeight: 21, color: "#596577" },
  track: { flexDirection: "row", gap: 4 },
  segment: { flex: 1, height: 5, borderRadius: 0, backgroundColor: "#dce3da" },
  active: { backgroundColor: gold },
  wrong: { backgroundColor: "#ffdfc9" },
  feedback: { gap: 10 },
});
