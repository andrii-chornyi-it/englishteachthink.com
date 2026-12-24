import React, { useState } from "react";
import {
  Image,
  Platform,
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
    if (saved) return JSON.parse(saved) as Progress;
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
function Course() {
  const [p, set] = useState(load);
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
    showHome(false);
  }
  return (
    <SafeAreaView style={s.page}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        key={home ? "home" : p.lesson + "-" + p.index}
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
                  source={{
                    uri:
                      Platform.OS === "web"
                        ? "/cover.jpg"
                        : "https://englishteachthink.com/london-panorama.jpg",
                  }}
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
                Все три урока и повторение ошибок бесплатны. Для Plus планируем
                новые ситуации и разбор устной речи. Продажи пока закрыты.
              </Text>
            )}
            <Text style={s.note}>
              На устройстве сохраняется текущий подход и отметки о пройденных
              уроках. Выбор другого урока заменит текущий подход.
            </Text>
          </>
        ) : finished ? (
          <>
            <Text style={s.title}>
              Верно {p.queue.length - p.errors.length} из {p.queue.length}
            </Text>
            <Text style={s.note}>
              {p.errors.length
                ? "Повтори сложные фразы, чтобы завершить урок."
                : "Урок пройден. Попробуй придумать свой пример для каждой группы."}
            </Text>
            {choices.map(([kind, name, tip]) => (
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
                    p.index + 1 === p.queue.length ? "К результату" : "Дальше →"
                  }
                  run={() => save(advance(p))}
                />
              </View>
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
    borderRadius: 18,
    paddingHorizontal: 17,
    minHeight: 60,
  },
  brand: { width: "72%", height: 26, flexShrink: 1 },
  cover: { borderRadius: 24, backgroundColor: green, overflow: "hidden" },
  photo: { width: "100%", aspectRatio: 3.1 },
  badge: {
    color: green,
    fontWeight: "700",
    backgroundColor: "#FBB800",
    padding: 8,
    borderRadius: 10,
    fontSize: 12,
  },
  title: {
    fontSize: 31,
    fontWeight: "800",
    letterSpacing: -1,
    color: ink,
    marginVertical: 6,
  },
  hero: { backgroundColor: green, borderRadius: 25, padding: 20, gap: 12 },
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
    borderRadius: 16,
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
    borderRadius: 18,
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
    borderRadius: 12,
    marginRight: 9,
  },
  name: { fontSize: 18, fontWeight: "600", color: ink },
  grow: { flex: 1, gap: 3 },
  note: { fontSize: 15, lineHeight: 21, color: "#596577" },
  track: { flexDirection: "row", gap: 4 },
  segment: { flex: 1, height: 5, borderRadius: 3, backgroundColor: "#dce3da" },
  active: { backgroundColor: lime },
  wrong: { backgroundColor: "#ffdfc9" },
  feedback: { gap: 10 },
});
