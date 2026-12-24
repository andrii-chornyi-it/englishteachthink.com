export type Kind = "be" | "have" | "do";
export type Card = [
  phrase: string,
  kind: Kind,
  explanation: string,
  phrase?: string,
  extra?: string,
  situation?: string,
];
export const choices: [Kind, string, string][] = [
  ["be", "Быть", "Кто я, какой я или где я?"],
  ["have", "Иметь", "Что у меня есть?"],
  ["do", "Действие", "Что я делаю?"],
];
export const lessons: {
  title: string;
  tip: string;
  model?: string;
  cards: Card[];
}[] = [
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
  {
    title: "BE · Я уже здесь",
    tip: "Скажи, где ты, кто ты или как себя чувствуешь. Затем собери фразу.",
    model:
      "Я в Лондоне. → I am in London.\nВ русском «я в Лондоне» уже звучит законченно. В английском после I появляется am. Вместе они часто звучат как I’m.",
    cards: [
      [
        "Друг звонит и спрашивает, доехал ли ты. Ты уже дома.",
        "be",
        "После am достаточно слова home.",
        "I am home",
        "a in",
      ],
      [
        "На вокзале тебя ищут у выхода. Скажи, что ты у входа.",
        "be",
        "У конкретного входа — at the entrance.",
        "I am at the entrance",
        "have",
      ],
      [
        "В поезде разговор зашёл о профессиях. Представься как инженер.",
        "be",
        "Перед engineer слышен гласный звук, поэтому нужен an.",
        "I am an engineer",
        "a have",
      ],
      [
        "После длинного перелёта расскажи, что устал.",
        "be",
        "Как ты себя чувствуешь? Tired описывает состояние.",
        "I am tired",
        "have a",
      ],
      [
        "Тебя ждут у такси. Дай знать, что ты готов.",
        "be",
        "В разговоре можно сказать I’m ready.",
        "I am ready",
        "a have",
      ],
    ],
  },
  {
    title: "HAVE · Что у меня есть",
    tip: "Подумай, чем ты располагаешь. Скажи это вслух и собери фразу.",
    model:
      "У меня есть карта. → I have a map.\nНачни с себя — I. Дальше have подсказывает собеседнику, что именно у тебя есть.",
    cards: [
      [
        "Кассир предлагает купить билет. Один билет у тебя уже есть.",
        "have",
        "Один билет — a ticket.",
        "I have a ticket",
        "am an",
      ],
      [
        "Друг предлагает встретиться. Дай знать, что у тебя есть время.",
        "have",
        "Time здесь означает время вообще. Артикль не нужен.",
        "I have time",
        "am a",
      ],
      [
        "Администратор спрашивает о брони. Подтверди, что она у тебя есть.",
        "have",
        "A reservation — бронь.",
        "I have a reservation",
        "am an",
      ],
      [
        "Сосед волнуется, как ты откроешь дверь. Скажи, что ключ у тебя есть.",
        "have",
        "A key — один ключ.",
        "I have a key",
        "an am",
      ],
      [
        "К поездке всё готово. Скажи, что у тебя два билета.",
        "have",
        "После two нужно множественное число tickets.",
        "I have two tickets",
        "a ticket",
      ],
    ],
  },
  {
    title: "DO · Что я делаю",
    tip: "Расскажи о своих привычках. Начни с I и выбери само действие.",
    model:
      "Я работаю дома. → I work at home.\nDO — название группы. В этой фразе действие уже выражает work. Добавлять do в обычное утверждение не нужно.",
    cards: [
      [
        "Коллега спрашивает, как ты добираешься на работу. Ты ходишь пешком.",
        "do",
        "Walk to work — ходить на работу пешком.",
        "I walk to work",
        "am",
      ],
      [
        "Расскажи, что по дороге в поезде ты обычно читаешь.",
        "do",
        "В поезде по-английски говорят on the train.",
        "I read on the train",
        "am",
      ],
      [
        "Тебя спрашивают, в каком городе ты работаешь. Это Лондон.",
        "do",
        "Действие выражает work, место — in London.",
        "I work in London",
        "do am",
      ],
      [
        "В кафе расскажи о своей привычке пить чай.",
        "do",
        "Drink уже называет действие.",
        "I drink tea",
        "do am",
      ],
      [
        "Друг спрашивает, как часто ты ходишь в походы. Каждые выходные.",
        "do",
        "Every weekend описывает регулярность.",
        "I hike every weekend",
        "am do",
      ],
    ],
  },
  {
    title: "Встреча в Лондоне",
    tip: "Ответь другу вслух по-английски. Затем открой слова и собери ответ.",
    model:
      "В одной поездке тебе пригодятся все три способа выразить мысль.\nI’m here. Я здесь.\nI have a map. У меня есть карта.\nI walk. Я хожу пешком.\nСначала представь ситуацию и попробуй ответить без подсказки.",
    cards: [
      [
        "Where are you?",
        "be",
        "Друг теперь знает, где ты.",
        "I am at the entrance",
        "have",
        "Ты ждёшь друга у входа.",
      ],
      [
        "Do we need to buy tickets?",
        "have",
        "Сообщи, сколько билетов у тебя есть.",
        "I have two tickets",
        "am a",
        "Ты заранее купил два билета.",
      ],
      [
        "Are you ready?",
        "be",
        "В коротком разговоре подойдёт и I’m ready.",
        "I am ready",
        "have a",
        "Ты уже собрался и готов идти.",
      ],
      [
        "Do you work here?",
        "do",
        "Ты уточняешь город, в котором работаешь.",
        "I work in London",
        "am do",
        "Твоё место работы — Лондон.",
      ],
      [
        "How do you get to work?",
        "do",
        "Ты рассказываешь об обычном пути на работу.",
        "I walk to work",
        "am",
        "Обычно ты добираешься пешком.",
      ],
      [
        "Do you have time for tea?",
        "have",
        "В живом диалоге можно ответить и Yes, I do.",
        "I have time",
        "am a",
        "Ты свободен. Ответь полной фразой со словом time.",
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
  done: lessons.map(() => false),
});
export type Progress = ReturnType<typeof initial>;
export function start(p: Progress, lesson: number, review = false): Progress {
  const queue =
    review && lesson === p.lesson && p.errors.length
      ? [...p.errors]
      : lessons[lesson].cards.map((_, i) => i);
  return { ...initial(), lesson, queue, done: [...p.done] };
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

export function restore(saved: Progress): Progress {
  return { ...saved, done: lessons.map((_, i) => !!saved.done[i]) };
}
export function bank(card: Card) {
  const words = (card[3] + " " + card[4]).split(" ");
  let seed = card[0].length + 31;
  for (let i = words.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [words[i], words[j]] = [words[j], words[i]];
  }
  return words;
}
export function checkPhrase(p: Progress, words: string[]): Progress {
  if (p.answer || p.index >= p.queue.length || !words.length) return p;
  const card = lessons[p.lesson].cards[p.queue[p.index]];
  if (!card[3]) return p;
  const right = words.join(" ") === card[3];
  return {
    ...p,
    answer: card[1],
    errors: right ? p.errors : [...p.errors, p.queue[p.index]],
  };
}
