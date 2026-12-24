import cover from "./cover";
import React, { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Storage from "./storage";
import {
  initial,
  bank,
  checkPhrase,
  restore,
  lessons,
  start,
  choose,
  advance,
  choices,
  english,
  type Progress,
} from "./lesson";

const key = "ett.course.v1";
function load() {
  try {
    const saved = Storage.getItemSync(key);
    if (saved) return restore(JSON.parse(saved) as Progress);
  } catch {}
  return initial();
}
function Action({
  label,
  run,
  light = false,
}: {
  label: string;
  run: () => void;
  light?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={run}
      style={({ pressed }) => [
        s.action,
        light && s.light,
        pressed && s.pressed,
      ]}
    >
      <Text style={[s.actionText, light && s.dark]}>{label}</Text>
    </Pressable>
  );
}
function Puzzle({ p, save }: { p: Progress; save: (next: Progress) => void }) {
  const c = lessons[p.lesson].cards[p.queue[p.index]];
  const words = bank(c);
  const [picked, pick] = useState<number[]>([]);
  const [visible, reveal] = useState(!c[5]);
  const [hint, showHint] = useState(false);
  const failed = p.errors.includes(p.queue[p.index]);
  const line = picked.map((i) => words[i]);
  return (
    <>
      {c[5] && <Text style={s.name}>{c[5]}</Text>}
      {!visible && !p.answer ? (
        <Action light label="Показать слова" run={() => reveal(true)} />
      ) : null}
      {visible && !p.answer && (
        <>
          <View style={s.sentence}>
            {!picked.length && (
              <Text style={s.note}>Нажимай на слова по порядку</Text>
            )}
            {picked.map((id, j) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={"Убрать " + words[id]}
                key={id}
                onPress={() => pick(picked.filter((_, k) => k !== j))}
                style={[s.chip, s.light]}
              >
                <Text style={s.name}>{words[id]}</Text>
              </Pressable>
            ))}
          </View>
          <View style={s.wordRow}>
            {words.map((word, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                disabled={picked.includes(i)}
                style={[s.chip, picked.includes(i) && { opacity: 0.23 }]}
                onPress={() => pick([...picked, i])}
              >
                <Text style={s.name}>{word}</Text>
              </Pressable>
            ))}
          </View>
          <View style={s.row}>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => pick([])}
            >
              <Text style={s.tag}>Очистить</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => showHint(!hint)}
            >
              <Text style={s.tag}>{hint ? "Скрыть" : "Подсказка"}</Text>
            </Pressable>
          </View>
          {hint && (
            <Text style={s.note}>
              Начни с «{c[3]!.split(" ").slice(0, 2).join(" ")}…». В наборе есть
              лишние слова.
            </Text>
          )}
          {!!picked.length && (
            <Action label="Проверить" run={() => save(checkPhrase(p, line))} />
          )}
        </>
      )}
      {!!p.answer && (
        <View style={s.feedback} accessibilityLiveRegion="polite">
          <Text style={s.name}>{failed ? "Сравни с образцом" : "Верно!"}</Text>
          {failed && line.length > 0 && (
            <Text style={s.note}>Твой ответ — {line.join(" ")}</Text>
          )}
          <Text style={[s.heroText, { color: ink }]}>{c[3]}.</Text>
          <Text style={s.note}>{c[2]}</Text>
          <Action
            label={p.index + 1 === p.queue.length ? "К результату" : "Дальше →"}
            run={() => save(advance(p))}
          />
        </View>
      )}
    </>
  );
}

function Course() {
  const [p, set] = useState(load);
  const [intro, setIntro] = useState(false);
  const [home, showHome] = useState(true);
  const [warning, warn] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [plans, expand] = useState(false);
  function save(next: Progress) {
    set(next);
    try {
      Storage.setItemSync(key, JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  const lesson = lessons[p.lesson];
  const finished = p.index === p.queue.length;
  const card = lesson.cards[p.queue[p.index]];
  const completed = p.done.filter(Boolean).length;
  const target =
    finished && !p.errors.length ? (p.lesson + 1) % lessons.length : p.lesson;
  function open(i: number, review = false) {
    if (i !== p.lesson || finished) save(start(p, i, review));
    setIntro(
      !!lessons[i].model &&
        !review &&
        (i !== p.lesson || finished || (!p.answer && !p.index)),
    );
    showHome(false);
  }
  return (
    <SafeAreaView style={s.page}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        key={home ? "home" : intro ? "intro" : p.lesson + "-" + p.index}
        contentContainerStyle={s.wrap}
      >
        <View style={[s.row, s.header]}>
          <Image
            source={require("./assets/wordmark.png")}
            accessibilityLabel="English Teach Think"
            style={s.brand}
            resizeMode="contain"
          />
          {home ? (
            <Text style={s.badge}>A1</Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              hitSlop={12}
              onPress={() => showHome(true)}
            >
              <Text style={s.lime}>К урокам</Text>
            </Pressable>
          )}
        </View>
        {warning && (
          <Text accessibilityRole="alert">
            Прогресс пока сохраняется только до закрытия приложения.
          </Text>
        )}
        {home ? (
          <>
            <Text style={s.title}>От мысли к фразе</Text>
            <View style={s.cover}>
              {!photoError && (
                <Image
                  source={cover}
                  accessibilityLabel="Лондон, Темза"
                  style={s.photo}
                  resizeMode="cover"
                  onError={() => setPhotoError(true)}
                />
              )}
              <View style={s.hero}>
                <Text style={s.lime}>
                  УРОК 0{target + 1} / {lessons[target].cards.length}{" "}
                  {target === 2 ? "ЗАДАНИЯ" : "ЗАДАНИЙ"}
                </Text>
                <Text style={s.heroText}>{lessons[target].title}</Text>
                <Text style={s.description}>{lessons[target].tip}</Text>
                <Action
                  light
                  label={
                    finished && p.errors.length
                      ? "Повторить ошибки →"
                      : !finished && (p.index || p.answer)
                        ? "Продолжить →"
                        : p.done[target]
                          ? "Повторить →"
                          : "Начать урок →"
                  }
                  run={() => open(target, finished && !!p.errors.length)}
                />
              </View>
            </View>
            <View style={s.row}>
              <Text style={s.tag}>БЕСПЛАТНЫЙ КУРС</Text>
              <Text style={s.note}>
                {completed} из {lessons.length} пройдено
              </Text>
            </View>
            {lessons.map((l, i) => (
              <React.Fragment key={l.title}>
                {[0, 2, 6].includes(i) && (
                  <Text style={s.tag}>
                    {i === 0
                      ? "01   /   РАЗЛИЧАЮ МЫСЛИ"
                      : i === 2
                        ? "02   /   СТРОЮ ФРАЗЫ"
                        : "03   /   ВЕДУ ДИАЛОГ"}
                  </Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  key={l.title}
                  onPress={() => open(i)}
                  style={({ pressed }) => [s.tile, s.row, pressed && s.pressed]}
                >
                  <Text style={s.number}>0{i + 1}</Text>
                  <View style={s.grow}>
                    <Text style={s.name}>{l.title}</Text>
                    <Text style={s.note}>
                      {p.done[i]
                        ? "Пройдено"
                        : i === p.lesson && !finished && p.index
                          ? "В процессе"
                          : l.cards.length +
                            (l.cards.length === 3 ? " задания" : " заданий")}
                    </Text>
                  </View>
                  <Text style={s.name}>›</Text>
                </Pressable>
              </React.Fragment>
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: plans }}
              onPress={() => expand(!plans)}
              style={s.row}
            >
              <Text style={s.tag}>Что входит в Plus?</Text>
              <Text style={s.name}>{plans ? "−" : "+"}</Text>
            </Pressable>
            {plans && (
              <Text style={s.note}>
                Все семь уроков и повторение ошибок бесплатны. Для Plus
                планируем новые ситуации и разбор устной речи. Продажи пока
                закрыты.
              </Text>
            )}
            <Text style={s.note}>
              На устройстве сохраняется текущий подход и отметки о пройденных
              уроках. Выбор другого урока заменит текущий подход.
            </Text>
          </>
        ) : intro ? (
          <>
            <Text style={s.tag}>УРОК 0{p.lesson + 1} · КОРОТКО О ГЛАВНОМ</Text>
            <Text style={s.title}>{lesson.title}</Text>
            <View style={s.hero}>
              <Text style={s.description}>{lesson.model}</Text>
            </View>
            <Text style={s.note}>{lesson.tip}</Text>
            <Text style={s.note}>
              В наборе есть лишние слова. Чтобы убрать слово из ответа, нажми на
              него ещё раз.
            </Text>
            <Action light label="Попробовать →" run={() => setIntro(false)} />
          </>
        ) : finished ? (
          <>
            <Text style={s.title}>
              Верно {p.queue.length - p.errors.length} из {p.queue.length}
            </Text>
            <Text style={s.note}>
              {p.errors.length
                ? "Повтори сложные фразы, чтобы завершить урок."
                : "Урок пройден. Придумай ещё одну фразу из своей жизни."}
            </Text>
            {lesson.model
              ? p.queue.map((id) => (
                  <View key={id} style={s.tile}>
                    <Text style={s.name}>{lesson.cards[id][3]}.</Text>
                    <Text style={s.note}>
                      {p.errors.includes(id) ? "Повторить · " : ""}
                      {lesson.cards[id][2]}
                    </Text>
                  </View>
                ))
              : choices.map(([kind, name, tip]) => (
                  <View key={kind} style={s.tile}>
                    <Text style={s.name}>
                      {name} · {kind.toUpperCase()}
                    </Text>
                    <Text style={s.note}>{tip}</Text>
                  </View>
                ))}
            {!!p.errors.length && (
              <Action
                label="Повторить ошибки"
                run={() => open(p.lesson, true)}
              />
            )}
            {!p.errors.length && p.lesson < lessons.length - 1 && (
              <Action label="Следующий урок →" run={() => open(p.lesson + 1)} />
            )}
            <Action light label="К урокам" run={() => showHome(true)} />
          </>
        ) : (
          <>
            <Text style={s.tag}>
              УРОК 0{p.lesson + 1} / {p.index + 1} ИЗ {p.queue.length}
            </Text>
            <View style={s.track}>
              {p.queue.map((id, i) => (
                <View key={id} style={[s.segment, i <= p.index && s.active]} />
              ))}
            </View>
            <Text style={s.note}>{lesson.tip}</Text>
            <View style={s.hero}>
              <Text style={s.heroText}>{card[0]}</Text>
            </View>
            {card[3] ? (
              <Puzzle p={p} save={save} />
            ) : (
              <>
                {(p.lesson === 2
                  ? [
                      choices[(4 - p.index) % 3],
                      choices[(5 - p.index) % 3],
                      choices[(6 - p.index) % 3],
                    ]
                  : choices
                ).map(([kind, name, tip]) => (
                  <Pressable
                    accessibilityRole="button"
                    key={kind}
                    disabled={!!p.answer}
                    onPress={() => save(choose(p, kind))}
                    style={({ pressed }) => [
                      s.tile,
                      pressed && s.pressed,
                      p.answer && kind === card[1]
                        ? s.light
                        : p.answer === kind
                          ? s.wrong
                          : null,
                    ]}
                  >
                    <Text style={s.name}>
                      {p.lesson === 2 ? english[kind] : name}
                    </Text>
                    {p.lesson === 0 && <Text style={s.note}>{tip}</Text>}
                  </Pressable>
                ))}
                {p.answer && (
                  <View accessibilityLiveRegion="polite" style={s.feedback}>
                    <Text style={s.name}>
                      {p.answer === card[1]
                        ? "Верно"
                        : p.lesson === 1
                          ? "В этом примере другой акцент"
                          : "Попробуем ещё раз в конце"}
                    </Text>
                    <Text style={s.note}>{card[2]}</Text>
                    <Action
                      label={
                        p.index + 1 === p.queue.length
                          ? "К результату"
                          : "Дальше →"
                      }
                      run={() => save(advance(p))}
                    />
                  </View>
                )}
              </>
            )}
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
const ink = "#172336",
  green = "#162435",
  lime = "#fbb800";
const s = StyleSheet.create({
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
    backgroundColor: green,
    borderRadius: 0,
    paddingHorizontal: 17,
    minHeight: 60,
  },
  brand: { width: "72%", height: 26, flexShrink: 1 },
  cover: { borderRadius: 0, backgroundColor: green, overflow: "hidden" },
  photo: { width: "100%", aspectRatio: 3.1 },
  badge: {
    color: green,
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
  hero: { backgroundColor: green, borderRadius: 0, padding: 20, gap: 12 },
  heroText: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: -0.5,
  },
  description: { fontSize: 16, lineHeight: 23, color: "#dce5ef" },
  lime: { color: lime, fontSize: 13, fontWeight: "700", letterSpacing: 1 },
  action: {
    backgroundColor: green,
    borderRadius: 0,
    alignItems: "center",
    padding: 16,
  },
  actionText: { fontSize: 17, fontWeight: "700", color: "white" },
  light: { backgroundColor: lime },
  dark: { color: ink },
  pressed: { opacity: 0.72 },
  tag: {
    color: green,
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
    color: green,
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
  active: { backgroundColor: lime },
  wrong: { backgroundColor: "#ffdfc9" },
  feedback: { gap: 10 },
});
