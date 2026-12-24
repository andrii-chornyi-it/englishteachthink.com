export const tones = ["#0189D1", "#F3C23E", "#009321"];
export const pale = ["#D9F0FC", "#FFF0C3", "#D9F2DF"];
export const roads = ["Быть", "Иметь", "Действие"];
export const labels = ["BE", "HAVE", "DO"];
export const topics = {
  road: [
    "Три дороги",
    "Я у машины. Где я? Быть.\nУ меня есть машина. Что у меня есть? Иметь.\nЯ купил машину. Что произошло? Действие.\n\nМашина одна и та же. Меняется то, что ты хочешь показать.",
  ],
  time: [
    "Когда и что",
    "Я дома. Я был дома. Я буду дома.\n\nМысленно передвинь часы. Ты по-прежнему показываешь место. Дорога остаётся той же.",
  ],
  gender: [
    "Куда исчез род?",
    "Я читал. Я читала. По-английски оба скажут I read yesterday. Вчерашнее действие одно. По форме read пол рассказчика не определить. «Читалэ» — выдуманное слово для нашего эксперимента.",
  ],
  who: [
    "Кто действует?",
    "Смеёмся. Ты слышишь «мы» прямо в слове.\n\nLaugh. Кто смеётся? Без подсказки не определить. Покажи отдельно кто — We. Добавь действие — laugh.\n\nWe laugh.",
  ],
  order: [
    "Зачем нужен порядок слов?",
    "Собака кусает человека. Человека кусает собака. Кто кого кусает, видно по окончаниям.\n\nThe dog bites the man. Теперь поменяй их местами. The man bites the dog. Уже человек кусает собаку! У этих существительных нет окончаний, которые показали бы, кто кого кусает. Эту работу выполняет место в предложении.",
  ],
  article: [
    "Зачем нужен артикль?",
    "I have a ticket. Билет можно посчитать. Один билет, ещё один. A ticket — один смысловой блок.\n\nI have time. Сколько времени? Минуту? Час? Здесь время не разбито на отдельные единицы. Чтобы выделить одну, назови её. I have a minute.",
  ],
  link: [
    "Как присоединить действие",
    "Мы начали строить. Кто начал? Мы. Кто строит? Те же люди. Второе действие раскрывает первое.\n\nI want to read. После want в этой фразе присоединяем to read.\nI can read. После can сразу ставим read.",
  ],
  end: [
    "Можно остановиться?",
    "«Что вы начали делать?» — «Мы начали…» Собеседник всё ещё ждёт ответа.\n\n«Вы уже начали?» — «Мы начали». Ответ получен.\n\nМысленно вернись к вопросу. Что собеседник ещё не узнал?",
  ],
  phrase: [
    "Как собрать фразу",
    "Сначала покажи, о ком говоришь. Затем выбери дорогу.\n\nI am ready. Я готов.\nI have a key. У меня есть ключ.\nI read books. Я читаю книги.\n\nВ третьей фразе действие уже названо словом read.",
  ],
};
export type Topic = keyof typeof topics;
export type Task = {
  q: string;
  ask: string;
  options?: string[];
  words?: string[];
  answer: string;
  why: string;
  topic: Topic;
  kind?: number;
  parts?: string[];
  alt?: string[];
  hide?: boolean;
};
export type Unit = {
  title: string;
  intro: string;
  example: string;
  video?: string;
  tasks: Task[];
};
function pick(
  q: string,
  ask: string,
  options: string[],
  i: number,
  why: string,
  topic: Topic,
  kind?: number,
  parts?: string[],
): Task {
  return { q, ask, options, answer: options[i], why, topic, kind, parts };
}
function road(q: string, i: number, why: string, t: Topic = "road") {
  return pick(q, "Что ты показываешь?", roads, i, why, t, i);
}
function build(
  q: string,
  parts: string[],
  extra: string,
  why: string,
  kind = 2,
  topic: Topic = "order",
  hide = false,
  ask = "Собери фразу. В наборе есть лишние слова.",
): Task {
  const answer = parts.join(" "),
    words = (answer + " " + extra).trim().split(/ +/);
  let seed = q.length * 307 + 17;
  for (let i = words.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [words[i], words[j]] = [words[j], words[i]];
  }
  if (words.slice(0, answer.split(" ").length).join(" ") === answer)
    words.reverse();
  return { q, parts, answer, words, why, kind, topic, hide, ask };
}
type Trio = [string, number, string];
const cross: Trio[] = [
  ["Я дома.", 0, "Где я? Дома."],
  ["У меня есть идея.", 1, "Что у меня есть? Идея."],
  ["Я читаю книгу.", 2, "Что я делаю? Читаю."],
  ["Он устал.", 0, "Ты показываешь его состояние."],
  ["Они строят дом.", 2, "У тебя на глазах растёт дом."],
  ["У стола четыре ножки.", 1, "Что есть у стола? Четыре ножки."],
  [
    "У нас нет времени.",
    1,
    "Даже когда времени нет, речь о том, чем мы располагаем.",
  ],
  ["Она врач.", 0, "Кто она? Врач."],
  ["Мы пошли домой.", 2, "Что мы сделали? Пошли."],
];
const contrast: Trio[] = [
  ["Он на работе.", 0, "Где он? Пока мы даже не знаем, что он делает."],
  ["У меня есть билет.", 1, "Ты показываешь наличие билета."],
  ["Я пишу письмо.", 2, "Рука движется, появляются буквы."],
  ["Она была счастлива.", 0, "Состояние в прошлом."],
  ["Мы купили машину.", 2, "Ты видишь момент покупки."],
  ["У нас есть машина.", 1, "Теперь ты видишь результат. Машина у нас."],
  ["Машина новая.", 0, "Какая она? Новая."],
  ["Они дома.", 0, "Ты знаешь, где они."],
  ["Он играет на гитаре.", 2, "Ты представляешь, как он играет."],
  [
    "У него есть гитара.",
    1,
    "Он может даже не уметь играть. У него есть инструмент.",
  ],
];
const timeline: Trio[] = [
  ["Я буду в офисе к пяти.", 0, "Где я буду? В офисе."],
  ["У нас была собака.", 1, "У кого была собака? У нас."],
  ["Он читает новости каждый день.", 2, "Регулярное действие."],
  ["Мы будем счастливы.", 0, "Счастливы — это состояние."],
  ["У меня нет времени.", 1, "Говорим о запасе времени."],
  ["Она писала письмо вчера вечером.", 2, "Что делала? Писала."],
  ["Он будет инженером.", 0, "Кем будет? Инженером."],
  ["Мы ели в том ресторане вчера.", 2, "Видишь, что мы делали? Ели."],
  ["У неё есть идея.", 1, "Она располагает идеей."],
  ["Я был у моря прошлым летом.", 0, "Ты показываешь место."],
  ["Мы построим дом через год.", 2, "Строительство впереди."],
  [
    "Они живут рядом с парком.",
    2,
    "Здесь берём английский глагол live. Это третья дорога, даже без движения.",
  ],
  ["У него не было телефона.", 1, "Чего у него не было? Телефона."],
  ["Я встречу их завтра.", 2, "Встреча ещё впереди."],
  ["В комнате было тихо.", 0, "Ты показываешь состояние комнаты."],
  ["Я иду домой.", 2, "Ты движешься."],
  ["Он имел шанс.", 1, "Шанс был у него."],
  [
    "Мы будем смотреть этот фильм.",
    2,
    "Слово «будем» показывает время. Главное действие — смотреть.",
  ],
  ["У нас будет новая машина.", 1, "Будет у кого? У нас."],
];
export const actors = ["I", "You", "We", "They"],
  verbs = ["laugh", "read", "think", "walk"];
const names = ["Я", "Ты", "Мы", "Они"];
const forms = [
  ["смеюсь", "читаю", "думаю", "иду"],
  ["смеёшься", "читаешь", "думаешь", "идёшь"],
  ["смеёмся", "читаем", "думаем", "идём"],
  ["смеются", "читают", "думают", "идут"],
];
function pair(i: number, j: number): Task {
  return build(
    names[i] + " " + forms[i][j] + ".",
    [actors[i], verbs[j]],
    actors[(i + 1) % 4] + " " + verbs[(j + 1) % 4],
    actors[i] + " показывает, кто. " + verbs[j] + " показывает действие.",
    2,
    "who",
    false,
    "Сначала скажи вслух. Затем собери две детали.",
  );
}
const neutral = ["Мужчина", "Женщина", "По фразе не определить"];
const examples: [string, number, string][] = [
  ["Я проснулась рано.", 1, "«Проснулась» выдаёт рассказчицу."],
  ["Я сел у озера.", 0, "Ты услышал форму «сел»."],
  ["Я заказалэ кофе.", 2, "В нашем эксперименте одно окончание для всех."],
  ["Я включила музыку.", 1, "Форма «включила» указывает на рассказчицу."],
  ["Я работалэ дома.", 2, "Убрали разницу между «работал» и «работала»."],
  ["I worked at home.", 2, "Оба скажут worked."],
  ["I was tired.", 2, "И «устал», и «устала» звучат одинаково."],
  ["I had a ticket.", 2, "Had не выдаёт пол рассказчика."],
];
const scenes: [string, string, string, number][] = [
  ["Я иду спать", "Я иду", "спать", 2],
  ["Я люблю читать", "Я люблю", "читать", 2],
  ["Мы начали строить", "Мы начали", "строить", 2],
  ["Они хотят работать", "Они хотят", "работать", 2],
  ["Я решил уйти", "Я решил", "уйти", 2],
  ["Мы продолжаем учиться", "Мы продолжаем", "учиться", 2],
];
const needs: [string, string, boolean, string][] = [
  ["Что ты сейчас делаешь?", "Я читаю", true, "Действие названо."],
  [
    "Что ты хочешь делать после обеда?",
    "Я хочу",
    false,
    "Желание есть. Какое действие ты выбрал?",
  ],
  [
    "Что ты хочешь делать после обеда?",
    "Я хочу спать",
    true,
    "Спать. Теперь мы знаем, чего ты хочешь.",
  ],
  [
    "Вы уже начали?",
    "Мы начали",
    true,
    "Спрашивали только о том, начали ли вы.",
  ],
  ["Что вы начали делать?", "Мы начали", false, "Начали что делать?"],
  [
    "Что вы начали делать?",
    "Мы начали строить",
    true,
    "Строить. Вот чего не хватало.",
  ],
  [
    "Что она любит делать вечером?",
    "Она любит",
    false,
    "Мы ещё не знаем, чем она любит заниматься.",
  ],
  [
    "Что она любит делать вечером?",
    "Она любит читать",
    true,
    "Теперь понятно, как она проводит вечер.",
  ],
  ["Что они могут сделать?", "Они могут", false, "Какое действие им доступно?"],
  [
    "Что они могут сделать?",
    "Они могут ждать",
    true,
    "Ждать — второе действие.",
  ],
];
export const units: Unit[] = [
  {
    title: "Три основы речи",
    video: "mX_75O-ARzE",
    intro:
      "Закрой глаза и представь машину. Что ты хочешь показать собеседнику? Где ты стоишь, что у тебя есть или что ты делаешь?",
    example: "Я в машине.\nУ меня есть машина.\nЯ веду машину.",
    tasks: cross.map((x) => road(...x)),
  },
  {
    title: "Перекрёсток трёх дорог",
    video: "IevSDdj7iao",
    intro:
      "Объект тот же. Картинка меняется. На перекрёстке выбирай дорогу по тому, что ты хочешь показать.",
    example: "«Он на работе» — где он?\n«Он работает» — что он делает?",
    tasks: contrast.map((x) => road(...x)),
  },
  {
    title: "Время меняется. А мысль?",
    video: "YQPqChVDQkA",
    intro: "Передвинь часы назад и вперёд. Посмотри, что осталось на месте.",
    example: "Я был дома. Я дома. Я буду дома.\nТри времени. Одна дорога.",
    tasks: timeline.map((x) => road(...x, "time")),
  },
  {
    title: "Нейтральный русский",
    video: "5xhXtVWh9Hs",
    intro:
      "Попробуй вслух сказать «Я проснулэ». Странно? Мы придумали окончание, чтобы убрать из слова одну подсказку. Кто теперь рассказывает эту историю?",
    example: "Я работал. Я работала.\nОба скажут I worked.",
    tasks: [
      ...examples.map(([q, i, w]) =>
        pick(q, "Кто говорит?", neutral, i, w, "gender"),
      ),
      ...["Я купил книгу.", "Я купила книгу.", "Я купилэ книгу."].map((q) =>
        build(
          q,
          ["I", "bought", "a book"],
          "she he",
          "У всех трёх рассказчиков одна английская фраза.",
          2,
          "gender",
        ),
      ),
    ],
  },
  {
    title: "Закрываем автопарк",
    video: "PqV8p8TwFgE",
    intro:
      "На первых двух дорогах оставим be и have. На третьей — тысячи машин. Для начала выпустим только одну. Пусть это будет smile.",
    example:
      "I am here.  ·  Я здесь.\nI have a key.  ·  У меня есть ключ.\nI smile.  ·  Я улыбаюсь.",
    tasks: [
      ...[
        ["I am here.", 0],
        ["I have a key.", 1],
        ["I smile.", 2],
        ["I read.", 2],
        ["I am ready.", 0],
        ["I have time.", 1],
        ["I laugh.", 2],
      ].map(([q, i]) =>
        pick(
          String(q),
          "На какой дороге ты сейчас?",
          labels,
          Number(i),
          [
            "Am — форма be.",
            "Have показывает, чем ты располагаешь.",
            "На третьей дороге действие само занимает место DO.",
          ][Number(i)],
          "road",
          Number(i),
        ),
      ),
      ...["smile", "laugh", "read", "walk"].map((v, i) =>
        build(
          ["Я улыбаюсь.", "Я смеюсь.", "Я читаю.", "Я иду пешком."][i],
          ["I", v],
          "am have",
          "Меняется только машина на третьей дороге.",
          2,
          "phrase",
        ),
      ),
    ],
  },
  {
    title: "Одно слово — две детали",
    video: "EvYcHmMam50",
    intro:
      "Смеёмся. Ты не сказал «мы», но собеседник уже понял. А теперь произнеси laugh. Кто смеётся? Для этого нужна ещё одна деталь.",
    example: "Мы + смеёмся → We + laugh\nСейчас тренируем I, you, we, they.",
    tasks: [
      ...forms.map((row, i) =>
        pick(
          row[0],
          "Кто спрятался в слове?",
          names,
          i,
          "Ты восстановил «" + names[i].toLowerCase() + "» по форме слова.",
          "who",
        ),
      ),
      ...names.map((n, i) =>
        pick(
          n,
          "Подбери форму слова «смеяться».",
          forms.map((f) => f[0]),
          i,
          n + " " + forms[i][0] + ".",
          "who",
        ),
      ),
      pick(
        "laugh",
        "Кто смеётся?",
        [...names, "Пока неизвестно"],
        4,
        "Само слово laugh не выбирает между I, you, we и they.",
        "who",
      ),
      ...actors.map((_, i) => pair(i, 0)),
    ],
  },
  {
    title: "Собираем сцену",
    video: "u_YZ0IysMQg",
    intro:
      "Оставь действие на месте. Поменяй героя. Теперь зафиксируй героя и меняй действия. Из восьми деталей можно собрать шестнадцать сцен.",
    example:
      "I laugh. You laugh. We laugh. They laugh.\nI read. I think. I walk.",
    tasks: [
      ...[0, 1, 2, 3].map((i) => pair(i, 0)),
      ...[1, 2, 3].map((j) => pair(0, j)),
      ...[1, 2, 3].map((j) => pair(2, j)),
      pair(3, 1),
      pair(1, 2),
      ...[
        [0, 1],
        [3, 0],
        [2, 2],
        [1, 3],
      ].map(([i, j]) =>
        pick(
          actors[i] + " " + verbs[j] + ".",
          "Выбери обе детали.",
          names.map(
            (n, k) => n + " · " + forms[k][k === i ? j : (j + k + 1) % 4],
          ),
          i,
          names[i] + " " + forms[i][j] + ".",
          "who",
          2,
          [actors[i], verbs[j]],
        ),
      ),
    ],
  },
  {
    title: "Прикручиваем действие",
    video: "fUN5Lhen4Zk",
    intro:
      "Я читаю. Картинка уже есть. Я люблю читать. Теперь «читать» раскрывает, что я люблю. Попробуй мысленно отсоединить второе действие.",
    example: "Я люблю  +  читать\nМы начали  +  строить",
    tasks: [
      ...scenes.map(([q, b, v], i) =>
        pick(
          q,
          "Какое действие присоединили?",
          i % 2 ? [v, b] : [b, v],
          i % 2 ? 0 : 1,
          b + " + " + v + ". Действующее лицо одно.",
          "link",
          2,
          [b, v],
        ),
      ),
      ...scenes.map(([q, b, v], i) =>
        build(
          [
            "Скажи, зачем ты идёшь. Тебе пора в постель.",
            "Расскажи о любви к чтению.",
            "Строительство уже началось. Скажи об этом от лица команды.",
            "Они ищут работу. Скажи об их желании работать.",
            "Решение принято. Ты уходишь.",
            "Скажи, что учёба продолжается.",
          ][i],
          [b, v],
          "они",
          q + ".",
          2,
          "link",
          false,
          "Собери одну сцену с двумя действиями.",
        ),
      ),
    ],
  },
  {
    title: "Можно ли остановиться?",
    video: "ccP9XoDXggY",
    intro:
      "«Мы начали». Хватит ли этих слов? Послушай, о чём тебя спросили. Если собеседник ещё ждёт, что именно вы начали делать, прикрути действие.",
    example:
      "Вы уже начали? — Мы начали.\nЧто вы начали делать? — Мы начали строить.",
    tasks: [
      ...needs.map(([ask, q, ok, why]) =>
        pick(
          q,
          ask + "  •  Ответ уже получен?",
          ["Да, мысль закончена", "Нужно продолжение"],
          ok ? 0 : 1,
          why,
          "end",
        ),
      ),
      ...[
        ["Я хочу", "спать", "Ты устал и мечтаешь о кровати."],
        ["Мы начали", "строить", "Вы заложили фундамент дома."],
        ["Она любит", "читать", "Она каждый вечер с книгой."],
        ["Они могут", "ждать", "Им некуда спешить."],
      ].map(([q, v, ask]) =>
        pick(
          q + "   ▢",
          ask + " Закончи фразу.",
          ["читать", "ждать", "спать", "строить"],
          ["читать", "ждать", "спать", "строить"].indexOf(v),
          q + " " + v + ".",
          "link",
          2,
          [q, v],
        ),
      ),
    ],
  },
];
type Old = {
  title: string;
  tip: string;
  model?: string;
  cards: [string, string, string, string?, string?, string?][];
};
export function practice(old: Old[]): Unit[] {
  return old.map((l, i) => ({
    title: l.title,
    example:
      l.model ||
      "Сначала представь ситуацию. Скажи ответ вслух. Затем проверь себя.",
    intro: l.tip,
    tasks: l.cards.map(([q, k, why, en, extra, scene], n) => {
      const kind = ["be", "have", "do"].indexOf(k);
      if (en) {
        const [who, action, ...obj] = en.split(" ");
        const t = build(
          q,
          [who, action, obj.join(" ")].filter(Boolean),
          extra || "",
          why,
          kind,
          kind === 1 ? "article" : "phrase",
          !!scene,
          scene || l.tip,
        );

        if (extra?.split(" ").includes("do"))
          t.alt = [en.replace("I ", "I do ")];
        return t;
      }
      if (i === 2) {
        const opts = ["I’m tired.", "I have a tent.", "I hike every weekend."];
        return pick(
          q,
          l.tip,
          [opts[(n + 1) % 3], opts[(n + 2) % 3], opts[n]],
          2,
          why,
          "phrase",
          kind,
        );
      }
      return road(q, kind, why);
    }),
  }));
}
export function judge(
  t: Task,
  response: string,
): { ok: boolean; topic: Topic; text: string } {
  const msg = (topic: Topic, text: string, ok = false) => ({ topic, text, ok });
  if (response === t.answer) return msg(t.topic, t.why, true);
  if (t.alt?.includes(response))
    return msg(
      t.topic,
      "Так тоже можно. Do здесь усиливает утверждение. Ниже показан нейтральный вариант.",
      true,
    );
  if (!t.words) return msg(t.topic, t.why);
  if (response === "I have a time" && t.answer === "I have time")
    return msg(
      "article",
      "Ты поставил a перед time, словно отсчитал одну порцию времени. Но ты хочешь сказать, что свободен. I have time. Хочешь отсчитать одну минуту? I have a minute.",
    );
  const a = response.split(" "),
    b = t.answer.split(" ");
  if ([...a].sort().join(" ") === [...b].sort().join(" "))
    return msg(
      "order",
      t.parts?.[0].includes(" ")
        ? "Сначала назови героя, затем основное действие. Что к нему прикручиваем?"
        : "Все детали на месте, но порядок изменился. Сначала " +
            b[0] +
            ", затем " +
            b[1] +
            ".",
    );
  if (
    a.filter((w) => !["a", "an", "the"].includes(w)).join(" ") ===
    b.filter((w) => !["a", "an", "the"].includes(w)).join(" ")
  ) {
    if (t.answer.includes("an engineer"))
      return msg(
        "article",
        "Слово engineer начинается с гласного звука. Скажи одним блоком an engineer.",
      );
    if (t.answer.includes("two tickets"))
      return msg(
        "article",
        "Two уже показывает количество. A обозначало бы один предмет.",
      );
    if (t.answer.endsWith("reservation"))
      return msg(
        "article",
        "Ты показываешь одну бронь. Собери a reservation вместе. Первым слышится согласный звук, поэтому a.",
      );
    return msg(
      "article",
      t.why + " Произнеси целиком «" + t.parts?.at(-1) + "».",
    );
  }
  if (a[0] !== b[0])
    return msg(
      t.topic === "link" ? "link" : "who",
      "Кого ты показываешь в начале? Здесь нужен первый элемент «" +
        b[0] +
        "».",
    );
  if (t.answer.startsWith("I have") && a[1] === "am")
    return msg(
      "road",
      "I am показывает, кто ты, какой ты или где ты. Здесь ты сообщаешь, что у тебя есть. Выбери have.",
    );
  if (t.kind === 2 && a[1] === "am")
    return msg(
      "phrase",
      "Ты уже назвал действие. В этой фразе после I сразу ставь " + b[1] + ".",
    );
  return msg(t.topic, t.why);
}
export type Attempt = {
  queue: number[];
  i: number;
  miss: number[];
  response?: string;
};
export type Stats = { miss: number; pending: string[] };
export type Book = {
  done: number[];
  sessions: Record<number, Attempt>;
  stats: Partial<Record<Topic, Stats>>;
  last: number;
  combos: string[];
  total: number;
  hits: number;
};
export function blank(): Book {
  return {
    done: [],
    sessions: {},
    stats: {},
    last: 0,
    combos: [],
    total: 0,
    hits: 0,
  };
}
export function attempt(u: Unit): Attempt {
  return { i: 0, queue: u.tasks.map((_, i) => i), miss: [] };
}
export function migrate(old: any, all: Unit[]): Book {
  const b = blank();
  if (!old || !Array.isArray(old.done)) return b;
  old.done.slice(0, 7).forEach((value: boolean, i: number) => {
    if (value) b.done.push(i + 9);
  });
  const id = old.lesson + 9;
  if (
    all[id] &&
    old.queue?.length &&
    old.index < old.queue.length &&
    old.queue.every((k: number) => all[id].tasks[k])
  ) {
    b.sessions[id] = {
      queue: old.queue,
      i: old.index,
      miss: old.errors.filter((k: number) => k !== old.queue[old.index]),
    };
  }
  return b;
}
export function record(
  book: Book,
  id: number,
  s: Attempt,
  t: Task,
  response: string,
): Book {
  if (!response || s.response || s.i >= s.queue.length) return book;
  const { ok, topic } = judge(t, response);
  const stats = { ...book.stats };
  const taskId = id + "-" + s.queue[s.i];
  if (!ok) {
    const x = stats[topic] || { miss: 0, pending: [] };
    stats[topic] = {
      miss: x.miss + 1,
      pending: [...new Set([...(x.pending || []), taskId])],
    };
  } else {
    for (const k of Object.keys(stats) as Topic[]) {
      const x = stats[k]!;
      if (x.pending?.includes(taskId))
        stats[k] = { ...x, pending: x.pending.filter((t) => t !== taskId) };
    }
  }
  const next = {
    ...s,
    response,
    miss: ok ? s.miss : [...s.miss, s.queue[s.i]],
  };
  return {
    ...book,
    stats,
    total: book.total + 1,
    hits: book.hits + Number(ok),
    last: id,
    sessions: { ...book.sessions, [id]: next },
  };
}
export function step(book: Book, id: number): Book {
  const s = book.sessions[id];
  if (!s?.response) return book;
  const next = { ...s, i: s.i + 1, response: undefined };
  const finished = next.i === s.queue.length && !s.miss.length;
  return {
    ...book,
    done: finished ? [...new Set([...book.done, id])] : book.done,
    sessions: { ...book.sessions, [id]: next },
    last: id,
  };
}
export function recommend(b: Book) {
  return (Object.keys(b.stats) as Topic[])
    .map((k) => ({ k, ...b.stats[k]! }))
    .filter((x) => x.pending?.length)
    .sort((a, b) => b.pending.length - a.pending.length || b.miss - a.miss);
}
