// Draw each turn independently, so hidden or removed messages can't take other gradients with them.
export function sproutArt(mood='idle', outfit='none') {
  const state=['idle','happy','comfort','thinking','stern','shy','wave','curious'].includes(mood)?mood:'idle';
  const is=mode=>state===mode;
  const id='bud'+Math.random().toString(36).slice(2);
  const paint=name=>'url(#'+id+name+')';
  const gradient=(name,stops,origin)=>{
    const tag=origin?'radialGradient':'linearGradient';
    return `<${tag} id="${id}${name}" ${origin||'x2="0" y2="1"'}>${stops.map(([offset,color])=>`<stop offset="${offset}" stop-color="${color}"/>`).join('')}</${tag}>`;
  };
  const defs=[
    gradient('body',[[0,'#f1ffb6'],[.49,'#c7f078'],[.8,'#97dc62'],[1,'#5dbc65']],'cx=".39" cy=".24" r=".80"'),
    gradient('hand',[[0,'#dcf78d'],[.66,'#a8e562'],[1,'#70c462']],'cx=".4" cy=".3" r=".78"'),
    gradient('leaf',[[0,'#b2ed53'],[.55,'#58c656'],[1,'#159265']],'cx=".33" cy=".14" r=".9"'),
    gradient('tip',[[0,'#cef666'],[.52,'#83dc45'],[1,'#37ae62']],'cx=".47" cy=".18" r=".9"'),
    gradient('eye',[[0,'#11392b'],[.6,'#183e30'],[1,'#397053']]),
    gradient('silk',[[0,'#ffbf5d'],[.54,'#ff873c'],[1,'#ec5d32']]),
    gradient('bag',[[0,'#ffcc72'],[1,'#ce7833']])
  ].join('');
  const eyes=x=>{
    const closed=is('happy')||is('shy');
    if(closed)return `<path d="M${x-11} 139q11 ${is('happy')?'-21':'13'} 22 0" fill="none" stroke="#174031" stroke-width="6.5"/>`;
    const y=is('stern')?141:is('thinking')?131:is('curious')?133:136;
    return `<g class="bud-eye"><ellipse cx="${x}" cy="${y}" rx="10" ry="${is('stern')?10.5:13.5}" fill="${paint('eye')}"/>
      <circle cx="${x-3}" cy="${y-5}" r="3.8" fill="white"/><circle cx="${x+4}" cy="${y+4}" r="1.7" fill="#ceffc9"/></g>`;
  };
  const brows=is('curious')?'M82 111q8-5 15-3m54-4q10-7 18 1':
    is('stern')?'M75 114q8 7 22 9m46 0q12-2 22-9':
    is('comfort')?'M76 117q9 0 17-8m54 0q7 7 17 8':is('thinking')?'M81 111q7-6 14-3m48-4q8-3 16 2':'';
  const mouth=is('happy')||is('wave') ?
    '<path d="M105 152q15 3 30 0c0 26-30 26-30 0Z" fill="#3e352b" stroke="#293d28" stroke-width="3"/><path d="M110 163q10-7 20 0-10 12-20 0" fill="#ff8b87"/>' :
    is('thinking')?'<ellipse cx="122" cy="157" rx="6" ry="7" fill="#254131"/>':
    `<path d="${is('stern')?'M110 165q10-10 20 0':is('shy')?'M113 158q7 6 14 0':'M108 154c4 11 20 11 24 0'}" stroke="#23422e" stroke-width="5.5" fill="none"/>`;
  const sparkle=(x,y,size)=>`<g transform="translate(${x} ${y}) scale(${size})"><path class="bud-glint" d="M0-14Q2-2 11 0Q2 2 0 14Q-2 2-11 0Q-2-2 0-14Z" fill="#ffcc43" stroke="#f59f31" stroke-width="1.8"/></g>`;
  const marks=is('happy')?`<g class="bud-stars">${sparkle(32,86,.9)}${sparkle(209,77,1.1)}${sparkle(225,48,.52)}</g>`:
    is('wave')?'<path class="bud-hello" d="M209 90q10 0 16 10m-13-24q15 0 24 14" fill="none" stroke="#e9a139" stroke-width="5"/>':
    is('curious')?'<g class="bud-question" fill="#2e8457"><path d="M194 60c1-15 27-16 27-1 0 10-15 10-15 20" fill="none" stroke="#2e8457" stroke-width="8"/><circle cx="206" cy="91" r="4.8"/></g>':
    is('thinking')?'<g class="bud-cloud" fill="#fcfff4" stroke="#489258" stroke-width="3"><circle cx="193" cy="84" r="4"/><circle cx="205" cy="66" r="7"/><circle cx="218" cy="40" r="13"/></g>':
    is('stern')?'<path d="M188 67q9 4 9 12m5 1q2-10 11-11m-26 22q9-2 10-9m6 2q2 7 10 9" stroke="#df6c36" stroke-width="5.5" fill="none"/>':
    is('comfort')?'<path class="bud-heart" d="M204 82c-25-14-13-32 0-20 14-12 26 6 0 20Z" fill="#ff927d" stroke="#de644f" stroke-width="2.5"/>':'';
  const flower=outfit==='flower'?`<g transform="translate(164 48) rotate(12)">
      ${Array.from({length:6},(_,i)=>`<ellipse cy="-12" rx="8" ry="11" transform="rotate(${i*60})" fill="#fffdf0" stroke="#cfdf9a" stroke-width="1.6"/>`).join('')}
      <circle r="10" fill="#ffc54d" stroke="#e79528" stroke-width="2.5"/><ellipse cx="-3" cy="-4" rx="4" ry="2.5" fill="#ffe996" stroke="none"/></g>`:'';
  const costume=outfit==='scarf'?`<g stroke="#ba582b" stroke-width="3" fill="${paint('silk')}">
    <path d="M68 184q-27 3-33 29l23-5 5 12q15-8 17-33Z"/>
    <path d="M47 164q58 38 146 1c-5 17-31 38-69 46q-52-3-77-47Z"/>
    <path d="M46 162q69 34 149 0l-4 12q-76 38-141 2Z"/>
    <path d="M58 173q-8 16 8 23 11-3 14-16-4-9-22-7Z"/>
    <path d="M91 185q29 5 52 0" fill="none" stroke="#ffda8d"/></g>`:
    outfit==='explorer'?`<g stroke="#874e25" stroke-width="3">
      <path d="M56 148Q91 189 171 193l-7 11Q84 196 51 158Z" fill="#a87544"/>
      <g transform="translate(163 189) rotate(-9)"><rect x="-29" y="-17" width="58" height="42" rx="11" fill="${paint('bag')}"/>
        <path d="M-28-16Q-28-22-21-22H21Q28-22 28-16V-8Q28 5 0 6Q-28 5-28-8Z" fill="#ffce6e"/>
        <rect x="-5" y="0" width="10" height="13" rx="3" fill="#70482e"/><circle cy="4" r="3" fill="#ffebac" stroke="none"/></g>
    </g>`:'';
  const hand=(x,y,angle)=>`<g class="bud-hand ${x<120?'bud-left':'bud-right'}"><ellipse cx="${x}" cy="${y}" rx="14" ry="21" transform="rotate(${angle} ${x} ${y})" fill="${paint('hand')}" stroke="#378a51" stroke-width="3.3"/></g>`;
  const hands=is('shy')?hand(94,182,-56)+hand(145,182,56):
    is('curious')?hand(43,174,20)+hand(198,136,-16):
    is('happy')?hand(36,146,-34)+hand(204,146,34):
    is('thinking')?hand(43,174,20)+hand(148,172,55):
    is('comfort')?hand(60,174,-52)+hand(180,174,52):
    is('stern')?hand(44,173,38)+hand(196,173,-38):
    hand(42,170,20)+(is('wave')?hand(207,137,25):hand(198,170,-20));
  return `<svg xmlns="http://www.w3.org/2000/svg" class="bud-art bud-${state}" viewBox="0 0 240 240" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">
    <defs>${defs}</defs>
    <ellipse class="bud-shadow" cx="120" cy="224" rx="82" ry="10" fill="#275943" opacity=".14"/>
    <g class="bud-pose">
      <g fill="#62bd6a" stroke="#307a52" stroke-width="4">
        <ellipse cx="82" cy="211" rx="22" ry="15" transform="rotate(-14 82 211)"/>
        <ellipse cx="158" cy="211" rx="22" ry="15" transform="rotate(14 158 211)"/>
      </g>
      <g class="bud-crown" stroke="#28774b" stroke-width="4">
        <path d="M117 76Q119 60 114 51" fill="none" stroke-width="14"/><path d="M117 76Q119 60 114 51" fill="none" stroke="#81ca43" stroke-width="6"/>
        <g class="bud-blade bud-left">
          <path d="M116 55C98 72 47 59 43 24C83 15 104 24 116 55Z" fill="${paint('leaf')}"/>
          <path d="M72 36Q103 44 117 57" fill="none" stroke="#208251" stroke-width="3.7"/>
          <path d="M61 29q16-3 26 2" fill="none" stroke="#efffb0" stroke-width="5" opacity=".7"/>
        </g>
        <g class="bud-blade bud-right">
          <path d="M115 54C121 20 146 7 190 11C186 54 144 69 115 54Z" fill="${paint('tip')}"/>
          <path d="M117 57Q136 37 164 28" fill="none" stroke="#208251" stroke-width="3.7"/>
          <path d="M142 27q12-9 29-9" fill="none" stroke="#efffb0" stroke-width="5" opacity=".7"/>
          ${flower}
        </g>
      </g>
      <path d="M120 65c51 0 85 38 85 88 0 45-34 65-85 65S35 198 35 153c0-50 34-88 85-88Z" fill="${paint('body')}" stroke="#317e4b" stroke-width="4.5"/>
      <path d="M49 169c12 32 44 38 74 38 34 0 62-11 72-36-7 32-39 43-75 43-34 0-65-11-71-45Z" fill="#378f52" opacity=".13"/>
      <path d="M63 110q12-21 37-28" fill="none" stroke="#fcffce" stroke-width="9" opacity=".78"/>
      <circle cx="56" cy="123" r="4" fill="#fcffce" opacity=".84"/>
      <g class="bud-face">
        <g fill="${is('shy')?'#ff8777':'#ffa27f'}" opacity="${is('shy')?1:.87}">
          <ellipse cx="66" cy="157" rx="${is('shy')?19:14}" ry="${is('shy')?11:8}"/>
          <ellipse cx="174" cy="157" rx="${is('shy')?19:14}" ry="${is('shy')?11:8}"/>
        </g>
        ${is('shy')?'<path stroke="#d95841" stroke-width="2.7" d="m60 153-4 8m13-8-4 8m13-8-4 8m94-8-4 8m13-8-4 8m13-8-4 8"/>':''}
        ${brows?`<path d="${brows}" fill="none" stroke="#245034" stroke-width="5.5"/>`:''}
        <g class="bud-gaze">${eyes(is('thinking')?95:is('curious')?91:86)}${eyes(is('thinking')||is('curious')?160:154)}</g>${mouth}
      </g>
      ${costume}${hands}${marks}
    </g>
  </svg>`;
}
