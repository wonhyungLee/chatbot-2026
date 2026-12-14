// Each row follows the light from the highlight to the rim, then adds the
// reflected light, outline and foot shadow. Leaves stay green in every look.
const palettes={
  leaf:   ['#f5ffc5','#d1f88a','#a4e665','#64c65e','#41aa60','#6cce7a','#228554','#318b47'],
  mint:   ['#dcffed','#afffdd','#72e8bc','#3dc7a2','#239e87','#70dfb5','#147464','#1c8870'],
  peach:  ['#fff5d5','#ffdab5','#ffa789','#f77d70','#d7545f','#ff9681','#a7414e','#be5053'],
  sky:    ['#ecffff','#c1f2ff','#82d7ff','#55afea','#4086cf','#78cdef','#2c659e','#357ab6'],
  lilac:  ['#fff2ff','#ead6ff','#c8a7fa','#a580ea','#865ac1','#bd93f1','#673e92','#784bad'],
  sunset: ['#fffcd7','#ffe89b','#ffc255','#ff913a','#e36232','#ffab56','#af4625','#ca5727']
};
export const swatches=Object.freeze(Object.fromEntries(Object.entries(palettes).map(([id,row])=>[id,row[2]])));
const starShape='M0-19 6-7 19-5 10 5 12 18 0 12-12 18-10 5-19-5-6-7Z';
const goldStar=(x,y,scale)=>`<g transform="translate(${x} ${y}) scale(${scale})">
  <path d="${starShape}" fill="#ffd343" stroke="#c7791c" stroke-width="3.4"/>
  <path d="M-10-3-4-4 0-11" fill="none" stroke="#fffcc3" stroke-width="3"/></g>`;

// Draw each turn independently, so hidden or removed messages can't take other gradients with them.
export function sproutArt(mood='idle', outfit='none') {
  const state=['idle','happy','comfort','thinking','stern','shy','wave','curious'].includes(mood)?mood:'idle';
  // The original garden stored one string, including 'flower' in the outfit slot.
  const look=outfit && typeof outfit==='object'?outfit:{outfit};
  outfit=look.outfit;
  const head=look.head??(outfit==='flower'?'flower':'none');
  const face=look.face;
  const [light,lit,base,mid,dark,rim,ink,shadow]=
    typeof look.color==='string' && Object.hasOwn(palettes,look.color)?palettes[look.color]:palettes.leaf;
  const is=mode=>state===mode;
  const id='bud'+Math.random().toString(36).slice(2);
  const paint=name=>'url(#'+id+name+')';
  const gradient=(name,stops,origin)=>{
    const tag=origin?'radialGradient':'linearGradient';
    return `<${tag} id="${id}${name}" ${origin||'x2="0" y2="1"'}>${stops.map(([offset,color,alpha=1])=>`<stop offset="${offset}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('')}</${tag}>`;
  };
  // Broad window light, a mint bounce along the lower edge and soft contact
  // shadows. All shading is vector paint, including at chat-avatar scale.
  const defs=[
    gradient('body',[[0,light],[.38,lit],[.69,base],[.89,mid],[.97,dark],[1,rim]],'cx=".5" cy=".5" r=".515" fx=".31" fy=".2"'),
    gradient('edge',[[0,base],[.5,dark],[1,ink]]),
    gradient('hand',[[0,light],[.51,base],[.87,mid],[1,dark]],'cx=".5" cy=".5" r=".53" fx=".28" fy=".23"'),
    gradient('feet',[[0,shadow],[.65,dark],[1,ink]]),
    head==='cap'?gradient('denim',[[0,'#99eaff'],[.5,'#4aa5ed'],[1,'#3364c0']]):'',
    head==='crown'||outfit==='medal'?gradient('gold',[[0,'#fff9ac'],[.53,'#ffd13e'],[1,'#ff9a2f']]):'',
    outfit==='cape'?gradient('velvet',[[0,'#ee739d'],[.4,'#da426c'],[1,'#9a2756']]):'',
    gradient('leaf',[[0,'#d3fa78'],[.4,'#89dd4b'],[.72,'#46bc4b'],[1,'#0a8053']],'cx=".31" cy=".09" r=".93"'),
    gradient('tip',[[0,'#defc72'],[.55,'#81da43'],[1,'#269f53']],'cx=".52" cy=".13" r=".91"'),
    gradient('eye',[[0,'#4a6653'],[.34,'#172e29'],[.72,'#0d2523'],[1,'#395d45']]),
    gradient('cheek',[[0,'#ff9476'],[.48,'#ff927c',.86],[1,'#ff9863',0]],'cx=".5" cy=".5" r=".5"'),
    gradient('shade',[[0,'#0d663a'],[.42,'#116443',.64],[1,'#116443',0]],'cx=".5" cy=".5" r=".5"'),
    outfit==='scarf'?gradient('silk',[[0,'#ffe279'],[.35,'#ffad46'],[.75,'#ff8035'],[1,'#df5628']]):'',
    outfit==='explorer'?gradient('bag',[[0,'#ffcc72'],[1,'#be6929']]):''
  ].join('');
  const eyes=x=>{
    const closed=is('happy')||is('shy');
    if(closed)return `<path d="M${x-11} 139q11 ${is('happy')?'-21':'13'} 22 0" fill="none" stroke="#174031" stroke-width="6.5"/>`;
    const y=is('stern')?141:is('thinking')?131:is('curious')?133:136;
    return `<g class="bud-eye"><ellipse cx="${x}" cy="${y}" rx="10.6" ry="${is('stern')?10.5:13.7}" fill="${paint('eye')}" stroke="#213c2c" stroke-width="1.2"/>
      <circle cx="${x-3}" cy="${y-5}" r="3.8" fill="#fff"/><circle cx="${x+4}" cy="${y+4}" r="1.7" fill="#ceffc9"/></g>`;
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
  const flower=head==='flower'?`<g transform="translate(164 48) rotate(12)">
      ${Array.from({length:6},(_,i)=>`<ellipse cy="-12" rx="8" ry="11" transform="rotate(${i*60})" fill="#fffdf0" stroke="#cfdf9a" stroke-width="1.6"/>`).join('')}
      <circle r="10" fill="#ffc54d" stroke="#e79528" stroke-width="2.5"/><ellipse cx="-3" cy="-4" rx="4" ry="2.5" fill="#ffe996" stroke="none"/></g>`:'';
  const clip=head==='bow'?`<g transform="translate(160 57) rotate(18)" stroke="#ac3056" stroke-width="3">
    <path d="M0 0Q-30-29-29-8V9Q-28 25 0 4Q28 25 29 9V-8Q30-29 0 0Z" fill="#ff7199"/>
    <path d="M-14-1-6 2M14-1 6 2" stroke="#da416c" stroke-width="4"/>
    <rect x="-8" y="-7" width="16" height="18" rx="6" fill="#ffb1b6"/>
    <path d="M-23-5V-8M-3-1 0-2" stroke="#ffedf0"/></g>`:
    head==='star'?`<g transform="rotate(13 161 55)">${goldStar(161,55,1.14)}
      <path d="M184 30v13m-6-6h12" fill="none" stroke="#e8951a" stroke-width="4"/></g>`:flower;
  const hat=head==='cap'?`<g transform="rotate(-11 108 74)" stroke="#234982" stroke-width="3">
    <ellipse cx="105" cy="43" rx="8" ry="5" fill="#ffd460"/>
    <path d="M62 78C65 33 137 27 147 77Q94 94 62 78Z" fill="${paint('denim')}"/>
    <path d="M105 44Q88 49 88 77M107 44Q124 53 124 75" fill="none" stroke="#3679b9" stroke-width="2"/>
    <path d="M63 78Q99 67 146 77Q145 84 123 88Q29 99 63 78Z" fill="#3582da"/>
    <path d="M62 83Q87 75 130 79" stroke="#80d4fa" fill="none"/>
    ${goldStar(105,61,.59)}</g>`:
    head==='crown'?`<g transform="rotate(-7 118 68)" stroke="#b56d19" stroke-width="3">
    <path d="M84 50 104 63 118 39 132 63 152 50 144 82Q119 89 92 82Z" fill="${paint('gold')}"/>
    <path d="M94 77Q118 82 142 77" stroke="#fff8bc" fill="none"/>
    <path d="M118 57 126 66 118 76 110 66Z" fill="#ff648b"/>
    <g fill="#ffee7b"><circle cx="84" cy="50" r="5"/><circle cx="118" cy="39" r="6"/><circle cx="152" cy="50" r="5"/></g></g>`:'';
  const cheek=x=>face==='freckles'?`<g fill="#91412d" transform="translate(${x} 151)">
    <circle cx="-8" r="3.1"/><circle cy="-4" r="3.3"/><circle cx="8" cy="1" r="3.1"/></g>`:
    face==='heart'?`<path transform="translate(${x} 150)" d="M0 9C-21-4-7-14 0-6 7-14 21-4 0 9Z" fill="#ff517b" stroke="#b82e59" stroke-width="2"/>`:
    face==='star'?goldStar(x,150,.54):'';
  // Glasses stay put while the gaze moves behind the lenses.
  const leftEye=is('thinking')?(face==='round'?90:95):is('curious')?91:86;
  const rightEye=is('thinking')||is('curious')?(face==='round'?158:160):154;
  const glasses=face==='round'?`<g transform="translate(0 ${is('stern')?141:is('thinking')?132:136})" stroke="#3f3554" fill="none" stroke-width="5">
    <path d="M64-4 52-9M108 0q12-9 24 0M176-4 188-9"/>
    <circle cx="86" r="22"/><circle cx="154" r="22"/>
    <path d="M72-8q2-5 7-7M140-8q2-5 7-7" stroke="#fff" stroke-width="3"/></g>`:'';
  const cape=outfit==='cape'?`<g stroke="#802249" stroke-width="3">
    <path d="M52 146Q24 166 10 216Q46 204 73 223Q121 204 167 223Q194 204 230 216Q216 166 188 146Z" fill="${paint('velvet')}"/>
    <path d="M31 206 49 177 45 205M209 206 191 177 195 205" stroke="none" fill="#961e48"/>
    <path d="M18 208Q36 201 56 208M222 208Q204 201 184 208" stroke="#ffc760" fill="none"/></g>`:'';
  const costume=outfit==='scarf'?`<g stroke="#ba582b" stroke-width="3" fill="${paint('silk')}">
    <path d="M68 184q-27 3-33 29l23-5 5 12q15-8 17-33Z"/>
    <path d="M47 164q58 38 146 1c-5 17-31 38-69 46q-52-3-77-47Z"/>
    <path d="M46 162q69 34 149 0l-4 12q-76 38-141 2Z"/>
    <path d="M58 173q-8 16 8 23 11-3 14-16-4-9-22-7Z"/>
    <path d="M91 185q29 5 52 0" fill="none" stroke="#ffda8d"/></g>`:
    outfit==='explorer'?`<g stroke="#874e25" stroke-width="3">
      <path d="M53 155Q91 189 171 193l-7 11Q84 196 48 165Z" fill="#a87544"/>
      <g transform="translate(163 189) rotate(-9)"><rect x="-29" y="-17" width="58" height="42" rx="11" fill="${paint('bag')}"/>
        <path d="M-28-16Q-28-22-21-22H21Q28-22 28-16V-8Q28 5 0 6Q-28 5-28-8Z" fill="#ffce6e"/>
        <rect x="-5" y="0" width="10" height="13" rx="3" fill="#70482e"/><circle cy="4" r="3" fill="#ffebac" stroke="none"/></g>
    </g>`:
    outfit==='cape'?`<g stroke="#8c1942" stroke-width="3">
      <path d="M46 159Q89 181 120 185Q151 181 194 159Q173 198 120 200Q67 198 46 159Z" fill="${paint('velvet')}"/>
      <path d="M74 177Q120 202 166 177" fill="none" stroke="#ffd87d"/>${goldStar(120,190,.83)}</g>`:
    outfit==='tie'?`<g stroke="#314277" stroke-width="3">
      <path d="M72 175Q120 188 168 175L150 201 120 186 90 201Z" fill="#fffef4"/>
      <path d="M115 186 106 213 120 224 134 213 125 186Z" fill="#4c69ce"/>
      <path d="M113 202 128 196M111 212 131 204" stroke="#91f2ed" stroke-width="5"/>
      <path d="M107 180Q120 176 133 180L127 193H113Z" fill="#738cf6"/></g>`:
    outfit==='medal'?`<g stroke="#2b4d9e" stroke-width="3">
      <path d="M65 167 89 175 120 191 151 175 175 167 120 211Z" fill="#4e8bfd"/>
      <circle cx="120" cy="204" r="21" fill="${paint('gold')}" stroke="#ae601b"/>
      <circle cx="120" cy="204" r="16" fill="none" stroke="#fff099"/>
      <path d="${starShape}" transform="translate(120 203) scale(.64)" fill="#fff9c0" stroke="#c47c19"/></g>`:'';
  const hand=(x,y,angle)=>`<g class="bud-hand ${x<120?'bud-left':'bud-right'}"><g transform="rotate(${angle} ${x} ${y})">
    <ellipse cx="${x+1}" cy="${y+4}" rx="20" ry="25" fill="${paint('shade')}" opacity=".32"/>
    <ellipse cx="${x}" cy="${y}" rx="14" ry="21" fill="${paint('hand')}" stroke="${ink}" stroke-width="1.6"/>
    <ellipse cx="${x-4}" cy="${y-11}" rx="3.4" ry="5.1" fill="${light}" opacity=".58"/>
  </g></g>`;
  const hands=is('shy')?hand(94,182,-56)+hand(145,182,56):
    is('curious')?hand(43,174,20)+hand(198,136,-16):
    is('happy')?hand(36,146,-34)+hand(204,146,34):
    is('thinking')?hand(43,174,20)+hand(148,172,55):
    is('comfort')?hand(60,174,-52)+hand(180,174,52):
    is('stern')?hand(44,173,38)+hand(196,173,-38):
    hand(42,170,20)+(is('wave')?hand(207,137,25):hand(198,170,-20));
  return `<svg xmlns="http://www.w3.org/2000/svg" class="bud-art bud-${state}" viewBox="0 0 240 240" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">
    <defs>${defs}</defs>
    <ellipse class="bud-shadow" cx="120" cy="224" rx="91" ry="13" fill="${paint('shade')}" opacity=".29"/>
    <g class="bud-pose">
      ${cape}
      <g fill="${paint('feet')}" stroke="${ink}" stroke-width="1.6">
        <ellipse cx="82" cy="211" rx="22" ry="15" transform="rotate(-14 82 211)"/>
        <ellipse cx="158" cy="211" rx="22" ry="15" transform="rotate(14 158 211)"/>
      </g>
      <g class="bud-crown" stroke="#398d44" stroke-width="2">
        <path d="M117 76Q119 60 114 51" fill="none" stroke-width="12"/><path d="M116 76Q118 60 113 51" fill="none" stroke="#80c646" stroke-width="6"/>
        <g class="bud-blade bud-left">
          <path d="M116 55C98 72 47 59 43 24C83 15 104 24 116 55Z" fill="${paint('leaf')}"/>
          <path d="M45 25Q86 32 115 55C95 68 54 57 45 25Z" fill="#007d53" opacity=".21" stroke="none"/>
          <path d="M70 34Q98 41 114 55" fill="none" stroke="#d7ff95" opacity=".7" stroke-width="2"/>
          <path d="M61 29q16-3 26 2" fill="none" stroke="#f1ffbc" stroke-width="3" opacity=".78"/>
        </g>
        <g class="bud-blade bud-right">
          <path d="M115 54C121 20 146 7 190 11C186 54 144 69 115 54Z" fill="${paint('tip')}"/>
          <path d="M117 54Q144 31 188 12C181 50 144 65 117 54Z" fill="#087f3c" opacity=".25" stroke="none"/>
          <path d="M118 53Q138 34 166 24" fill="none" stroke="#e9ff99" stroke-width="2" opacity=".75"/>
          <path d="M142 27q12-9 29-9" fill="none" stroke="#f1ffbc" stroke-width="3" opacity=".78"/>
          ${clip}
        </g>
      </g>
      <path d="M120 65c51 0 85 38 85 88 0 45-34 65-85 65S35 198 35 153c0-50 34-88 85-88Z" fill="${paint('body')}" stroke="${paint('edge')}" stroke-width="2.1"/>
      <path d="M43 132C55 78 104 55 150 75" fill="none" stroke="${light}" stroke-width="2.5" opacity=".72"/>
      <path d="M203 145C206 196 171 216 122 216" fill="none" stroke="${lit}" stroke-width="2" opacity=".52"/>
      <path d="M60 111Q70 90 95 83C106 80 108 87 98 90Q80 96 68 113C62 120 57 117 60 111Z" fill="#fff" opacity=".64"/>
      <circle cx="57" cy="125" r="3.6" fill="#fff" opacity=".6"/>
      ${hat}
      <g class="bud-face">
        <g fill="${paint('cheek')}" opacity="${is('shy')?1:.93}">
          <ellipse cx="66" cy="157" rx="${is('shy')?23:19}" ry="${is('shy')?15:12}"/>
          <ellipse cx="174" cy="157" rx="${is('shy')?23:19}" ry="${is('shy')?15:12}"/>
        </g>
        ${cheek(66)}${cheek(174)}
        ${is('shy')&&!['heart','star','freckles'].includes(face)?'<path stroke="#d95841" stroke-width="2.7" d="m60 153-4 8m13-8-4 8m13-8-4 8m94-8-4 8m13-8-4 8m13-8-4 8"/>':''}
        ${brows?`<path d="${brows}" transform="translate(0 ${glasses?-7:0})" fill="none" stroke="#245034" stroke-width="5.5"/>`:''}
        <g class="bud-gaze">${eyes(leftEye)}${eyes(rightEye)}</g>${glasses}${mouth}
      </g>
      ${costume}${hands}${marks}
    </g>
  </svg>`;
}
