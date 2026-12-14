// Check explicit food relationships, not every mention of an organism.
const species = '메뚜기|개구리|애벌레|나뭇잎|달팽이|도롱뇽|상어|고래|토끼|호랑이|고양이|지렁이|늑대|다람쥐|참새|여우|독수리|올챙이|물고기|나비|사슴|사자|부엉이|올빼미|황새|수리|악어|펭귄|코끼리|너구리|공룡|풀|뱀|새|쥐|매';
const name = '(' + species + ')';
const pattern = source => new RegExp('(?<![가-힣])' + source, 'gu');
const mention = pattern(name + '(?=$|[^가-힣]|은|는|이|가|도|을|를|에|한테|의|와|과|랑|만|처럼|부터|로|야|나)');
const arrows = pattern(name + '\\s*([→←])\\s*(?=' + name + ')');
const fromTo = pattern(name + '(?:에서|한테서)\\s*' + name + '\\s*(?:쪽)?(?:으)?로');
const pointsAt = pattern(name + '(?:이|가|는|은|에서)[^.!?。→←]{0,14}?' + name +
  '(?:\\s*(?:와|과|랑|,|하고)\\s*' + name + ')?(?:을|를)\\s*(?:둘\\s*다\\s*|모두\\s*)?가리(?:키|켜)');
const active = pattern(name + '(?:은|는|이|가|도)\\s*(?:주로\\s*)?' + name +
  '(?:\\s*(?:와|과|랑|,|하고)\\s*' + name + ')?(?:을|를|도)\\s*(?:둘\\s*다\\s*|모두\\s*)?(?:잡아)?먹(?!히|이)');
const passive = pattern(name + '(?:은|는|이|가|도)\\s*' + name + '(?:에게|한테)\\s*(?:잡아)?먹[히혀혔]');
const objectFirst = pattern(name + '(?:을|를)\\s*' + name + '(?:이|가)\\s*(?:잡아)?먹(?!히|이)');
const foodOf = pattern(name + '(?:은|는|이|가|도)\\s*' + name + '의\\s*먹이');
const diet = pattern(name + '의\\s*먹이(?:는|가)\\s*' + name + '(?=이|야|와|과|예요|죠|지|다|[.?!]|$)');
const reversed = /(?:잡아)?먹는\s*(?:쪽|생물|동물)(?:에서부터|에서|부터|\s*(?:→|⇒))\s*(?:잡아)?먹히는\s*(?:쪽|생물|동물)/gu;

function correction(tail) {
  // Negation belongs to this clause only. A later correction cannot erase a false claim.
  return /^[^.!?。,\n→←]{0,22}(?:아니|아냐|틀렸|틀린|잘못|맞지\s*않|지\s*않|지\s*못|반대야|거꾸로야|안\s*나와|알\s*수\s*없|자료에\s*없|확인하기\s*어려)/u.test(tail);
}

function pairs(text) {
  const edges = new Set();
  for (const m of text.matchAll(arrows)) {
    // Keep the right-hand node available for the next edge in a chain.
    if (correction(text.slice(m.index + m[0].length + m[3].length))) continue;
    edges.add(m[2] === '→' ? m[1]+'→'+m[3] : m[3]+'→'+m[1]);
  }
  for (const re of [fromTo, passive, objectFirst, foodOf, active, diet, pointsAt]) {
    for (const m of text.matchAll(re)) {
      if (correction(text.slice(m.index + m[0].length))) continue;
      // A clause such as "개구리는 하나지만 두 화살표가 개구리를 가리켜"
      // switches to the arrows as its subject and does not describe a self-loop.
      if (re===pointsAt && m[1]===m[2] && m[0].includes('화살표')) continue;
      if (re === active || re === diet) {
        edges.add(m[2]+'→'+m[1]);
        if (m[3]) edges.add(m[3]+'→'+m[1]);
      } else {
        edges.add(m[1]+'→'+m[2]);
        if (re===pointsAt && m[3]) edges.add(m[1]+'→'+m[3]);
      }
    }
  }
  return edges;
}

function normalize(text) {
  return String(text ?? '').normalize('NFKC').replace(/[*_‘’“”"']/gu,'')
    .replace(/-+>|=>|⇒|⟶/gu,'→').replace(/<-+|⇐|⟵/gu,'←');
}

// The same animal may have evidence on only one side of a chain.
const eater = pattern(name + '\\s*(?:(?:은|는|이|가|도|을|를)?\\s*(?:누가|뭐가|무엇이|어떤\\s*(?:동물|생물))\\s*(?:잡아)?먹|(?:을|를)\\s*(?:잡아)?먹는|(?:은|는|이|가|도)?\\s*(?:누구(?:에게|한테)|무엇에게)?\\s*(?:잡아)?먹[히힐혀혔])');
const prey = pattern(name + '\\s*(?:(?:은|는|이|가|도)?\\s*(?:뭘|뭐|무엇을?|무얼|누구를?|어떤\\s*(?:생물|동물|먹이)를?)\\s*(?:잡아)?먹|(?:이|가)\\s*(?:잡아)?먹는\\s*(?:것|건|생물|동물|먹이)|(?:의)?\\s*먹이는)');
const who = pattern('(?:누가|뭐가|무엇이)\\s*' + name + '(?:을|를)\\s*(?:잡아)?먹');
export function unsupportedFoodQuestion(text, excerpts) {
  const edges = [...pairs(normalize(excerpts))];
  if (!edges.length) return false;
  const question = normalize(text);
  for (const re of [eater, who, prey]) {
    for (const [,animal] of question.matchAll(re)) {
      if (!edges.some(edge => re === prey ? edge.endsWith('→'+animal) : edge.startsWith(animal+'→'))) return true;
    }
  }
  return false;
}

export function safeFoodReply(text, excerpts) {
  const answer = normalize(text);
  const source = normalize(excerpts);
  if (/먹|화살표|→|←/u.test(answer)) {
    const known = new Set([...source.matchAll(mention)].map(m=>m[1]));
    for (const m of answer.matchAll(mention)) {
      if (known.has(m[1])) continue;
      const tail = answer.slice(m.index+m[1].length);
      if (m[1]==='새' && /^로(?:운|이|\s)/u.test(tail)) continue;
      if (/^(?:새|매)$/u.test(m[1]) && /^\s+(?!같은|한테|에게|쪽|[→←])/u.test(tail)) continue;
      if (!correction(tail)) return false;
    }
  }
  for (const m of answer.matchAll(reversed)) {
    if (!correction(answer.slice(m.index + m[0].length))) return false;
  }
  const claims = pairs(answer);
  if (!claims.size) return true;
  const evidence = pairs(source);
  for (const edge of claims) {
    if (evidence.size ? !evidence.has(edge) : !edge.split('→').every(n => source.includes(n))) return false;
  }
  return true;
}
