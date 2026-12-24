const CATALOG_ID = 'b1gk0m7t3vejp2het6sn';
const MODEL = 'yandexgpt-4-lite/latest';
const ENDPOINT = 'https://ai.api.cloud.yandex.net/v1/chat/completions';
const SP = 'Ты — нумеролог с 20-летним опытом. Отвечай на русском, персонально, по системе Пифагора. Заголовок, 2-3 абзаца, совет. 300-450 слов.';

function num(v) {
  if (v == null) return '';
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return /^\d+$/.test(v.trim()) ? +v.trim() : v;
  if (typeof v === 'object') {
    for (const k of ['value', 'num', 'n', 'lesson', 'karma', 'pct', 'number']) {
      if (v[k] != null) return num(v[k]);
    }
    const first = Object.values(v).find(x => typeof x === 'number' || /^\d+$/.test(String(x)));
    if (first != null) return num(first);
  }
  return String(v);
}

function arr(v) {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === 'number') return String(v).split('');
  if (typeof v === 'string') return v.replace(/\D/g, '').split('');
  if (v && typeof v === 'object') return Object.values(v).map(String);
  return [];
}

const TOPICS = {
  life_path: d => 'Число Жизненного Пути ' + num(d.numbersSummary.lp) + ', дата ' + d.birthDate + '. Миссия, таланты, тень, деньги.',
  finance: d => 'Финансовый код ' + arr(d.numbersSummary.finance).join('-') + ', блок ' + num(d.numbersSummary.fb) + '. Как усилить поток.',
  karma: d => 'Кармический урок ' + num(d.numbersSummary.karma) + ', пустые ячейки: ' + (arr(d.numbersSummary.missing).join(',') || 'нет') + '.',
  personal_day: d => 'Личный день ' + num(d.numbersSummary.pd) + ' для ' + d.birthDate + '. Энергия, что делать.',
  personal_month: d => 'Личный месяц ' + num(d.numbersSummary.pm) + ' для ' + d.birthDate + '.',
  personal_year: d => 'Личный год ' + num(d.numbersSummary.py) + ' для ' + d.birthDate + '.',
  psychomatrix_cell: d => 'Ячейка ' + num(d.numbersSummary.cell) + ' психоматрицы, количество ' + num(d.numbersSummary.count) + '.',
  compat: d => 'Совместимость ЧЖП ' + num(d.numbersSummary.a) + ' и ' + num(d.numbersSummary.b) + ', ' + num(d.numbersSummary.pct) + '%. Любовь, деньги, быт.',
  name: d => 'Число имени ' + num(d.numbersSummary.n) + ' для "' + d.name + '".',
  number: d => 'Вибрация номера ' + num(d.numbersSummary.num) + ', число ' + num(d.numbersSummary.n) + '.',
  day_color: d => 'Цвет карты дня в нумерологии: ' + d.numbersSummary.color + ' (карта #' + num(d.numbersSummary.code) + '). Что означает этот цвет? Энергия дня, настроение, совет. 150-250 слов.'
};

const LP = {
  1: ['Лидер', 'Ты создан начинать новое и вести за собой. Сила — независимость, тень — эгоизм. Деньги приходят, когда ты первый.'],
  2: ['Дипломат', 'Ты чувствуешь людей и соединяешь. Сила — эмпатия, тень — зависимость от чужого мнения. Доход через партнёрства.'],
  3: ['Творец', 'Твоё слово — магия. Сила — креативность, тень — распыление. Деньги за самовыражение.'],
  4: ['Строитель', 'Ты создаёшь фундамент. Сила — дисциплина, тень — ригидность. Доход через систему.'],
  5: ['Искатель', 'Ты учишь вкусу жизни. Сила — адаптивность, тень — непостоянство. Деньги через движение.'],
  6: ['Хранитель', 'Ты несёшь любовь и красоту. Сила — забота, тень — жертвенность. Доход через сервис.'],
  7: ['Мудрец', 'Ты ищешь глубину. Сила — интеллект, тень — замкнутость. Деньги через экспертизу.'],
  8: ['Маг', 'Ты управляешь ресурсами. Сила — хватка, тень — властность. Доход через масштаб.'],
  9: ['Наставник', 'Ты служишь миру. Сила — мудрость, тень — идеализм. Деньги через смысл.']
};

const r9 = n => LP[n] ? LP[n][0] + ' — ' + LP[n][1] : 'Разбор формируется...';

function fallback(t, d) {
  const s = d.numbersSummary || {};
  if (t === 'life_path') return r9(num(s.lp));
  if (t === 'psychomatrix_cell') return r9(num(s.cell));
  if (t === 'name') return r9(num(s.n));
  if (t === 'karma') { const k = num(s.karma); return 'Кармический урок ' + k + ': ' + (LP[k] ? LP[k][1] : ''); }
  if (t === 'personal_day') { const p = num(s.pd); return 'Энергия дня ' + p + '. ' + (LP[p] ? LP[p][1] : ''); }
  if (t === 'finance') { const f = arr(s.finance).join('-'); return 'Финансовый код ' + f + '. Сила потока — в регулярности и умении делегировать. Усиль блок ' + num(s.fb) + '.'; }
  if (t === 'compat') { const pc = num(s.pct); return 'Ваш союз — ' + pc + '%. ' + (pc >= 85 ? 'Глубокая связь без слов.' : pc >= 68 ? 'Сильное притяжение, понимание строится вместе.' : 'Кармическая встреча: непросто, но растит обоих.'); }
  if (t === 'day_color') return 'Цвет ' + num(s.color) + ' несёт энергию действия и силы. Сегодня удачны смелые шаги.';
  return 'Раздел обновляется. Попробуй ещё раз ✨';
}

async function callYandex(prompt, maxTokens) {
  const apiKey = process.env.YANDEX_GPT_KEY;
  if (!apiKey) throw new Error('NO_YANDEX_KEY');
  const r = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Api-Key ' + apiKey },
    body: JSON.stringify({
      model: 'gpt://' + CATALOG_ID + '/' + MODEL,
      messages: [{ role: 'system', content: SP }, { role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: maxTokens
    })
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error('YANDEX ' + r.status + ': ' + t.slice(0, 160));
  }
  const data = await r.json();
  return (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
}

// Vercel формат: req, res
export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }
  
  let body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  
  const topic = body.topic;
  if (!topic || !TOPICS[topic]) {
    return res.status(200).json({ reply: 'Неизвестный раздел.' });
  }
  
  const maxTokens = body.isPremium ? 850 : 280;
  
  try {
    const text = await callYandex(TOPICS[topic](body), maxTokens);
    return res.status(200).json({ reply: text || fallback(topic, body) });
  } catch (e) {
    console.error('YANDEX:', e.message);
    return res.status(200).json({ reply: fallback(topic, body), _note: e.message });
  }
}
