// Check explicit food relationships, not every mention of an organism.
const species = '메뚜기|개구리|애벌레|나뭇잎|달팽이|도롱뇽|상어|고래|토끼|호랑이|고양이|지렁이|늑대|다람쥐|참새|여우|독수리|올챙이|물고기|나비|사슴|사자|풀|뱀|새|쥐|매';
const name = '(' + species + ')';
const pattern = source => new RegExp('(?<![가-힣])' + source, 'gu');
const arrows = pattern(name + '\\s*([→←])\\s*(?=' + name + ')');
const fromTo = pattern(name + '(?:에서|한테서)\\s*' + name + '\\s*(?:쪽)?(?:으)?로');
const active = pattern(name + '(?:은|는|이|가|도)\\s*(?:주로\\s*)?' + name +
  '(?:\\s*(?:와|과|랑|,|하고)\\s*' + name + ')?(?:을|를|도)\\s*(?:둘\\s*다\\s*|모두\\s*)?(?:잡아)?먹(?!히|이)');
const passive = pattern(name + '(?:은|는|이|가|도)\\s*' + name + '(?:에게|한테)\\s*(?:잡아)?먹[히혀혔]');
const objectFirst = pattern(name + '(?:을|를)\\s*' + name + '(?:이|가)\\s*(?:잡아)?먹(?!히|이)');
const foodOf = pattern(name + '(?:은|는|이|가|도)\\s*' + name + '의\\s*먹이');
const diet = pattern(name + '의\\s*먹이(?:는|가)\\s*' + name + '(?=이|야|와|과|예요|죠|지|다|[.?!]|$)');
const reversed = /(?:잡아)?먹는\s*(?:쪽|생물|동물)(?:에서부터|에서|부터|\s*(?:→|⇒))\s*(?:잡아)?먹히는\s*(?:쪽|생물|동물)/gu;

function correction(tail) {
  // Negation belongs to this clause only. A later correction cannot erase a false claim.
  return /^[^.!?。,\n→←]{0,16}(?:아니|아냐|틀렸|틀린|잘못|맞지\s*않|지\s*않|지\s*못|반대야|거꾸로야)/u.test(tail);
}

function pairs(text) {
  const edges = new Set();
  for (const m of text.matchAll(arrows)) {
    // Keep the right-hand node available for the next edge in a chain.
    if (correction(text.slice(m.index + m[0].length + m[3].length))) continue;
    edges.add(m[2] === '→' ? m[1]+'→'+m[3] : m[3]+'→'+m[1]);
  }
  for (const re of [fromTo, passive, objectFirst, foodOf, active, diet]) {
    for (const m of text.matchAll(re)) {
      if (correction(text.slice(m.index + m[0].length))) continue;
      if (re === active || re === diet) {
        edges.add(m[2]+'→'+m[1]);
        if (m[3]) edges.add(m[3]+'→'+m[1]);
      } else edges.add(m[1]+'→'+m[2]);
    }
  }
  return edges;
}

function normalize(text) {
  return String(text ?? '').normalize('NFKC').replace(/[*_‘’“”"']/gu,'')
    .replace(/-+>|=>|⇒|⟶/gu,'→').replace(/<-+|⇐|⟵/gu,'←');
}

export function safeFoodReply(text, excerpts) {
  const answer = normalize(text);
  for (const m of answer.matchAll(reversed)) {
    if (!correction(answer.slice(m.index + m[0].length))) return false;
  }
  const claims = pairs(answer);
  if (!claims.size) return true;
  const source = normalize(excerpts);
  const evidence = pairs(source);
  for (const edge of claims) {
    if (evidence.size ? !evidence.has(edge) : !edge.split('→').every(n => source.includes(n))) return false;
  }
  return true;
}
