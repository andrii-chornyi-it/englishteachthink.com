export type Kind = "be" | "have" | "do";
export type Card = [phrase: string, kind: Kind, explanation: string];
export const choices: [Kind, string, string][] = [
  ["be", "Быть", "Кто я, какой я или где я?"],
  ["have", "Иметь", "Что у меня есть?"],
  ["do", "Действие", "Что я делаю?"],
];
export const lessons: { title: string; tip: string; cards: Card[] }[] = [
  {
    title: "О чём моя мысль?",
    tip: "Прочитай фразу. Что ты хочешь сообщить собеседнику?",
    cards: [
      [
        "Я дома.",
        "be",
        "Ты сообщаешь, где находишься. Слово «быть» здесь можно опустить.",
      ],
      ["У меня есть велосипед.", "have", "Ты говоришь о том, что у тебя есть."],
      ["Я еду домой.", "do", "Ты в пути. «Еду» описывает действие."],
      ["Я врач.", "be", "Ты называешь свою профессию."],
      [
        "Я лечу пациентов.",
        "do",
        "Сейчас ты говоришь о своей работе через действие.",
      ],
      [
        "У меня сегодня три пациента.",
        "have",
        "Ты сообщаешь, сколько у тебя пациентов на сегодня.",
      ],
      ["У меня есть ключ.", "have", "Ты сообщаешь, что располагаешь ключом."],
      ["Я открываю дверь.", "do", "Ты описываешь действие с дверью."],
      ["Я уже внутри.", "be", "Ты сообщаешь, где находишься теперь."],
    ],
  },
  {
    title: "Звонок с вокзала",
    tip: "Представь разговор. Выбери тип мысли и произнеси ответ по-русски.",
    cards: [
      [
        "Друг волнуется, что ты забыл билет. Подтверди, что билет у тебя.",
        "have",
        "У меня есть билет.",
      ],
      [
        "Друг ищет тебя в толпе. Скажи, где стоишь.",
        "be",
        "Я у главного входа.",
      ],
      [
        "Друг слышит шорох. Объясни, что делаешь с сумкой.",
        "do",
        "Я застёгиваю сумку.",
      ],
      ["Скажи, кем работаешь на железной дороге.", "be", "Я машинист."],
      ["Расскажи, что обычно читаешь в дороге.", "do", "Я читаю детективы."],
      [
        "Перечисли, что у тебя есть для перекуса.",
        "have",
        "У меня есть яблоко и бутерброд.",
      ],
    ],
  },
  {
    title: "После похода",
    tip: "Выбери фразу для ситуации. Затем повтори её вслух.",
    cards: [
      [
        "Друг предлагает пройти ещё пять километров. Скажи, что ты устал.",
        "be",
        "I’m tired. Ты описываешь своё состояние.",
      ],
      [
        "Группа ищет ночлег. Скажи, что у тебя есть палатка.",
        "have",
        "I have a tent. Ты говоришь о снаряжении, которое у тебя есть.",
      ],
      [
        "Расскажи, что каждые выходные ходишь в поход.",
        "do",
        "I hike every weekend. Сам глагол hike выражает действие.",
      ],
    ],
  },
];
export const english = {
  be: "I’m tired.",
  have: "I have a tent.",
  do: "I hike every weekend.",
};
export const initial = () => ({
  lesson: 0,
  queue: lessons[0].cards.map((_, i) => i),
  index: 0,
  errors: [] as number[],
  answer: null as Kind | null,
  done: [false, false, false],
});
export type Progress = ReturnType<typeof initial>;
export function start(p: Progress, lesson: number, review = false): Progress {
  const queue =
    review && lesson === p.lesson && p.errors.length
      ? [...p.errors]
      : lessons[lesson].cards.map((_, i) => i);
  return { ...initial(), lesson, queue, done: p.done };
}
export function choose(p: Progress, answer: Kind): Progress {
  if (p.answer || p.index >= p.queue.length) return p;
  const id = p.queue[p.index];
  const right = lessons[p.lesson].cards[id][1] === answer;
  return { ...p, answer, errors: right ? p.errors : [...p.errors, id] };
}
export function advance(p: Progress): Progress {
  if (!p.answer) return p;
  const index = p.index + 1;
  const done = [...p.done];
  if (index === p.queue.length && !p.errors.length) done[p.lesson] = true;
  return { ...p, index, answer: null, done };
}
