var cachedToken = null, tokenExpiresAt = 0, queue = Promise.resolve();
function env(k){ try { return (typeof process !== 'undefined' && process.env) ? process.env[k] : undefined; } catch(e){ return undefined; } }
function reduce(n){ while(n>9&&n!==11&&n!==22&&n!==33){ n=String(n).split('').reduce(function(a,b){return a+ +b;},0);} return n; }
function num(v){if(v==null)return'';if(typeof v==='number')return v;if(typeof v==='string')return /^\d+$/.test(v.trim())?+v.trim():v;if(typeof v==='object'){for(var k of['value','num','n','lesson','karma','pct','number']){if(v[k]!=null)return num(v[k]);}var first=Object.values(v).find(function(x){return typeof x==='number'||/^\d+$/.test(String(x));});if(first!=null)return num(first);}return String(v);}
function arr(v){if(Array.isArray(v))return v.map(String);if(typeof v==='number')return String(v).split('');if(typeof v==='string')return v.replace(/\D/g,'').split('');if(v&&typeof v==='object')return Object.values(v).map(String);return[];}

var CATALOG_ID='b1gk0m7t3vejp2het6sn';
var MODEL='yandexgpt-4-lite/latest';
var ENDPOINT='https://ai.api.cloud.yandex.net/v1/chat/completions';
var SP='Ты — нумеролог с 20-летним опытом. Отвечай на русском, персонально, по системе Пифагора. Заголовок, 2-3 абзаца, совет. 300-450 слов.';

var TOPICS={
  life_path:function(d){return 'Число Жизненного Пути '+num(d.numbersSummary.lp)+', дата '+d.birthDate+'. Миссия, таланты, тень, деньги.';},
  finance:function(d){return 'Финансовый код '+arr(d.numbersSummary.finance).join('-')+', блок '+num(d.numbersSummary.fb)+'. Как усилить поток.';},
  karma:function(d){return 'Кармический урок '+num(d.numbersSummary.karma)+', пустые ячейки: '+(arr(d.numbersSummary.missing).join(',')||'нет')+'.';},
  personal_day:function(d){return 'Личный день '+num(d.numbersSummary.pd)+' для '+d.birthDate+'. Энергия, что делать.';},
  personal_month:function(d){return 'Личный месяц '+num(d.numbersSummary.pm)+' для '+d.birthDate+'.';},
  personal_year:function(d){return 'Личный год '+num(d.numbersSummary.py)+' для '+d.birthDate+'.';},
  psychomatrix_cell:function(d){return 'Ячейка '+num(d.numbersSummary.cell)+' психоматрицы, количество '+num(d.numbersSummary.count)+'.';},
  compat:function(d){return 'Совместимость ЧЖП '+num(d.numbersSummary.a)+' и '+num(d.numbersSummary.b)+', '+num(d.numbersSummary.pct)+'%. Любовь, деньги, быт.';},
  name:function(d){return 'Число имени '+num(d.numbersSummary.n)+' для "'+d.name+'".';},
  number:function(d){return 'Вибрация номера '+num(d.numbersSummary.num)+', число '+num(d.numbersSummary.n)+'.';},
  day_color:function(d){return 'Цвет карты дня в нумерологии: '+d.numbersSummary.color+' (карта #'+num(d.numbersSummary.code)+'). Что означает этот цвет? Энергия дня, настроение, совет. 150-250 слов.';}
};

var LP={
  1:['Лидер','Ты создан начинать новое и вести за собой. Сила — независимость, тень — эгоизм. Деньги приходят, когда ты первый.'],
  2:['Дипломат','Ты чувствуешь людей и соединяешь. Сила — эмпатия, тень — зависимость от чужого мнения. Доход через партнёрства.'],
  3:['Творец','Твоё слово — магия. Сила — креативность, тень — распыление. Деньги за самовыражение.'],
  4:['Строитель','Ты создаёшь фундамент. Сила — дисциплина, тень — ригидность. Доход через систему.'],
  5:['Искатель','Ты учишь вкусу жизни. Сила — адаптивность, тень — непостоянство. Деньги через движение.'],
  6:['Хранитель','Ты несёшь любовь и красоту. Сила — забота, тень — жертвенность. Доход через сервис.'],
  7:['Мудрец','Ты ищешь глубину. Сила — интеллект, тень — замкнутость. Деньги через экспертизу.'],
  8:['Маг','Ты управляешь ресурсами. Сила — хватка, тень — властность. Доход через масштаб.'],
  9:['Наставник','Ты служишь миру. Сила — мудрость, тень — идеализм. Деньги через смысл.']
};
function r9(n){ return LP[n]? LP[n][0]+' — '+LP[n][1] : 'Разбор формируется...'; }

function fallback(t,d){
  var s=d.numbersSummary||{};
  if(t==='life_path') return r9(num(s.lp));
  if(t==='psychomatrix_cell') return r9(num(s.cell));
  if(t==='name') return r9(num(s.n));
  if(t==='karma'){var k=num(s.karma);return 'Кармический урок '+k+': '+(LP[k]?LP[k][1]:'');}
  if(t==='personal_day'){var p=num(s.pd);return 'Энергия дня '+p+'. '+(LP[p]?LP[p][1]:'');}
  if(t==='finance'){var f=arr(s.finance).join('-');return 'Финансовый код '+f+'. Сила потока — в регулярности и умении делегировать. Усиль блок '+num(s.fb)+'.';}
  if(t==='compat'){var pc=num(s.pct);return 'Ваш союз — '+pc+'%. '+(pc>=85?'Глубокая связь без слов.':pc>=68?'Сильное притяжение, понимание строится вместе.':'Кармическая встреча: непросто, но растит обоих.');}
  if(t==='day_color') return 'Цвет '+num(s.color)+' несёт энергию действия и силы. Сегодня удачны смелые шаги.';
  return 'Раздел обновляется. Попробуй ещё раз ✨';
}

function process(body){
  var topic=body.topic;
  if(!topic||!TOPICS[topic]) return Promise.resolve({reply:'Неизвестный раздел.'});
  var apiKey=env('YANDEX_GPT_KEY');
  if(!apiKey) return Promise.resolve({reply:fallback(topic,body),_note:'NO_YANDEX_KEY'});
  var prompt=TOPICS[topic](body);
  var maxTokens=body.isPremium?850:280;
  return fetch(ENDPOINT,{
    method:'POST',
    headers:{'Content-Type':'application/json','Authorization':'Api-Key '+apiKey},
    body:JSON.stringify({model:'gpt://'+CATALOG_ID+'/'+MODEL,messages:[{role:'system',content:SP},{role:'user',content:prompt}],temperature:0.7,max_tokens:maxTokens})
  }).then(function(r){
    if(!r.ok) return r.text().then(function(t){ throw new Error('YANDEX '+r.status+': '+t.slice(0,120)); });
    return r.json();
  }).then(function(data){
    var text=(data.choices&&data.choices[0]&&data.choices[0].message&&data.choices[0].message.content)||'';
    return {reply:text||fallback(topic,body)};
  }).catch(function(e){
    console.error('YANDEX:',e.message);
    return {reply:fallback(topic,body),_note:e.message};
  });
}

exports.handler = function(event){
  if(event.httpMethod==='OPTIONS') return Promise.resolve({statusCode:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}});
  var body={}; try{ body=JSON.parse(event.body||'{}'); }catch(e){}
  var out;
  queue = queue.then(function(){ return process(body); }).then(function(res){ out=res; return new Promise(function(r){setTimeout(r,300);}); });
  return queue.then(function(){
    return {statusCode:200,headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'},body:JSON.stringify(out)};
  });
};
