// A single meadow for every clue. The question mark is drawn as a path so
// the hidden picture is identical for all answers in every language.
const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const oval=(x,y,rx,ry,color)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
const shape=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const line=(stroke,width,d)=>`<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${d}"/>`;
// Use a small reflected highlight and a shaded rim even at icon scale.
const bead=(x,y,r,rim,base,light)=>dot(x,y,r,rim)+dot(x-r*.05,y-r*.11,r*.9,base)+
  oval(x-r*.14,y-r*.38,r*.64,r*.45,light)+
  line('#ffffffb5',r*.12,`M${x-r*.6} ${y-r*.45}q${r*.14} ${-r*.22} ${r*.44} ${-r*.25}`);
const ink='#183e40',cream='#fffdeb';
const eye=(x,y,r=2.8)=>dot(x,y,r,ink)+dot(x+.7,y-.85,r*.32,'white');
const smile=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${line(ink,2.2,'M-4 0Q0 5 4 0')}</g>`;
function face(x,y,s=1){
  return `<g transform="translate(${x} ${y}) scale(${s})">${eye(-9,0)}${eye(9,0)}
  ${oval(-12,5,3.6,2,'#ff9c88')}${oval(12,5,3.6,2,'#ff9c88')}${smile(0,3)}</g>`;
}
const sparkle=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${shape('#ffbc4d','M0-8Q1-1 7 0 1 1 0 8-1 1-7 0-1-1 0-8')}</g>`;
const meadow=oval(63,45,51,34,'#ddf4e8')+oval(63,66,48,11,'#b5e3ae')+
  oval(63,65,33,6,'#91cb97')+sparkle(24,22,.9)+sparkle(101,15,.68)+dot(32,13,1.6,'#ffca63');
const leaves=`<g>${shape('#62bb86','M29 68Q2 66 3 41q20 3 24 20Q21 41 34 34q9 16-5 34')}
  ${shape('#34937a','M35 72Q17 54 1 59q13 18 34 13M94 69q-8-27 10-38 7 13-4 29 14-21 25-17-3 25-31 26')}
  ${shape('#83cc76','M89 74Q93 57 87 53q-9 8-1 19-9-12-17-8 7 13 20 10M95 73q11-22 28-17-8 17-28 17')}
  ${line('#b6e38d',1.5,'M10 49l11 12m92-6 6-6')}
  ${dot(30,63,4.2,cream)}${dot(36,63,4.2,cream)}${dot(33,58,4.2,cream)}${dot(33,67,4.2,cream)}${dot(33,63,2.7,'#ffba42')}
  ${dot(98,55,3.3,'#ffad72')}${dot(104,57,2.7,'#ffdb75')}${dot(43,72,1.9,cream)}${dot(49,70,1.4,cream)}</g>`;
const mystery=shape('#226264','M40 58C25 51 30 33 42 30 42 5 80 2 85 26 100 28 101 52 88 56 80 69 49 68 40 58Z')+
  shape('#347879','M42 30Q48 8 68 14 48 17 46 32q-10 3-11 12-3-11 7-14')+
  line('#fffdf1',6.4,'M54 30c1-12 20-12 19 0 0 8-10 7-10 15')+dot(63,54,3.6,'#fffdf1');

const scenes=new Map([
  ['frog',oval(43,54,10,9,'#54ad58')+oval(83,54,10,9,'#54ad58')+
    shape('#6cbf52','M40 34C33 6 57 7 61 18h5C84 0 93 24 86 34 103 75 20 75 40 34')+
    oval(63,40,28,21,'#9cd957')+oval(61,35,24,14,'#b5e773')+oval(63,52,18,10,'#f3f6ab')+
    [47,79].map(x=>dot(x,25,13,'#a3df58')+dot(x,25,9,cream)+eye(x,25,5.8)).join('')+
    oval(44,41,5,3,'#ffab83')+oval(82,41,5,3,'#ffab83')+smile(63,38,1.65)+
    dot(60,33,1,'#53954f')+dot(66,33,1,'#53954f')+
    line('#6bbb4f',8,'M49 53l3 9m25-9-3 9')+oval(52,63,6,3,'#96dc55')+oval(74,63,6,3,'#96dc55')+
    line('#d6f787',2.5,'M38 22q2-5 6-6m27 4q2-3 5-4')],
  ['snake',line('#489d71',13,'M40 59C56 46 99 56 74 61 40 66 45 49 57 36')+
    line('#7bd485',9,'M40 57C56 44 99 54 74 59 40 64 45 47 57 34')+
    oval(65,27,20,15,'#88db86')+oval(65,35,15,7,'#eaf4ac')+
    line('#ef736a',2.6,'M65 33v11l-4 3m4-3 4 3')+face(65,27)+dot(58,17,2.1,'#c6ef89')],
  ['hopper',line('#4a8955',3,'M63 50 47 30 35 62h-6m36-16 4 17h6m-19-16-5 17h6M71 24 59 9m21 14 9-16')+
    dot(59,9,2.7,'#4a8955')+dot(89,7,2.7,'#4a8955')+
    shape('#5eb157','M77 32Q70 58 32 48 49 21 77 32')+shape('#aedd5d','M67 36Q53 46 32 48 48 28 67 36')+
    line('#dafa88',2.5,'M46 40l10-4')+bead(75,31,17,'#60b74c','#9ddc61','#bde976')+face(76,29,.94)+
    line('#73b544',5,'M56 48 45 36 35 60')],
  ['sun',Array.from({length:10},(_,i)=>`<g transform="rotate(${i*36} 63 36)">${line('#ffb339',4.6,'M63 7v5')}</g>`).join('')+
    dot(63,36,21,'#ffb135')+dot(63,34,20,'#ffdc5c')+line('#fff3a8',3,'M49 28q3-7 12-9')+face(63,36)],
  ['water',shape('#319ada','M63 9Q85 32 85 44a22 21 0 0 1-44 0Q41 32 63 9')+
    shape('#68d2f6','M63 9Q83 31 83 42a20 19 0 0 1-40 0Q43 31 63 9')+
    line('#c9f6ff',4,'M50 36l6-9')+face(63,43)+dot(87,20,4,'#8fdcef')+dot(92,13,2,'#99dbec')],
  ['tree',shape('#a46e48','M53 66q8-21-1-34h22q-11 18-1 34')+
    oval(63,34,29,15,'#53aa64')+dot(48,31,14,'#78c95d')+dot(78,31,14,'#78c95d')+
    dot(63,24,17,'#88d967')+line('#caf68f',3,'M52 19q3-6 12-7')+
    dot(40,29,3,'#ffb747')+dot(85,30,3.3,'#ff985b')+face(63,29)],
  ['trash',shape('#77abb8','M44 25h39l-4 36q-1 5-6 5H54q-5 0-6-5z')+
    shape('#a3d3d6','M44 25h34l-4 33q0 5-6 5H49Z')+
    shape('#fffdf1','M46 25l2-15 11 4 7-7 7 12-9 8')+line('#ffb979',4,'M82 12 71 28')+
    line('#447988',7,'M42 27h43')+face(63,43,.9)+line('#ecfaf5',2,'M51 54l1 5m22-5-1 5')],
  ['bottle',shape('#55b5b6','M55 13h16v10q11 5 11 13v24q0 6-7 6H51q-7 0-7-6V36q0-8 11-13Z')+
    shape('#a6e2dc','M56 13h13v11q8 5 8 12v21q0 6-6 6H51q-5 0-5-6V36q0-7 10-12Z')+
    line('#367e8c',8,'M55 12h16')+line('#dcfff3',3,'M51 34l6-6')+shape('#fff4ce','M44 37h38v19H44Z')+face(63,44,.9)],
  ['grass',shape('#53b860','M45 63Q28 53 33 24q13 5 18 15-4-17 14-32 13 17 7 33 9-15 23-18-3 31-17 41Z')+
    shape('#a1de61','M50 64Q31 60 28 41q15 0 25 10-3-18 10-34 12 10 11 34 8-12 22-12-5 21-23 25Z')+
    line('#ddf792',2.6,'M58 34l4-9')+face(63,47)],
  ['net',line('#528970',3.4,'M37 55l16-38 36 6-14 36-38-4 52-32M53 17l22 42')+
    dot(37,55,7.2,'#ffad67')+dot(53,17,7.2,'#47ad87')+dot(89,23,7.2,'#8ac653')+dot(75,59,7.2,'#60bade')+
    dot(62,37,15,'#ffdc61')+face(62,36,.78)],
  ['arrow',shape('#2b9980','M30 31q0-5 5-5h32V13q0-7 6-3l25 23q4 4 0 8L73 63q-6 4-6-3V48H35q-5 0-5-5Z')+
    shape('#67cf98','M30 31q0-5 5-5h32V13q0-7 6-3l25 23q3 3 0 5L72 58V44H35q-5 0-5-4Z')+face(57,34,.9)]
]);

export function mysteryArt(kind, revealed=false){
  const picture=revealed ? scenes.get(kind) : null;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 126 82" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">${meadow}<g class="mystery-subject">${picture || mystery}</g>${leaves}</svg>`;
}

// Diagram labels and directions live together. Never include a hidden answer
// in the accessibility tree or a concealed image.
const caterpillar=line('#97653d',2.6,'M74 24l-7-13m14 13 6-13')+
  dot(67,11,3,'#ff9259')+dot(87,11,3,'#ff9259')+
  [0,1,2,3].map((i)=>bead(36+i*11,48+3*Math.cos(i*2),11,'#dc8639',i%2?'#f3a335':'#ffcb52',i%2?'#ffc04d':'#ffe28e')+
    oval(34+i*11,59+2*Math.cos(i*2),4,3,'#9e663f')).join('')+
  bead(78,34,18,'#ee9433','#ffc250','#ffdb81')+face(79,32,1);
scenes.set('caterpillar',caterpillar);
const pathArrow='<svg viewBox="0 0 40 18" aria-hidden="true"><path d="M2 9h34m-8-7 8 7-8 7" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"/></svg>';
export function clueTrail(card,shown=false){
  const middle=[shown?card.kind:'',shown?card.answer:'\u00a0'];
  const node=([kind,name])=>'<span class="trail-stop">'+mysteryArt(kind,Boolean(kind))+'<b>'+name+'</b></span>';
  const frog=card.kind==='frog',hopper=card.kind==='hopper';
  if(!frog&&!hopper)return '<span class="single-clue">'+mysteryArt(card.kind,shown)+'</span>';
  const left=frog?['hopper','메뚜기']:['grass','풀'];
  const right=frog?['caterpillar','애벌레']:['frog','개구리'];
  const description=frog?'메뚜기와 애벌레에서 '+(shown?'개구리로':'같은 빈칸으로')+' 화살표 두 개가 모여요.':
    '풀에서 '+(shown?'메뚜기로':'빈칸으로')+', 거기서 다시 개구리로 화살표가 이어져요.';
  return '<span class="clue-trail" role="img" aria-label="'+description+'">'+node(left)+
    '<span class="trail-arrow">'+pathArrow+'</span>'+node(middle)+
    '<span class="trail-arrow'+(frog?' back':'')+'">'+pathArrow+'</span>'+node(right)+'</span>';
}
