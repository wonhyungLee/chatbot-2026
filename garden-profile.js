// Shared by the student view and the class service. Only activity codes, a
// lifetime count, today's opaque lesson keys and the selected look are kept.
export const gardenTasks=['ask','quiz','explore','review','explain'];

function items(list){
  return list.map(([id,title,at])=>({id,title,at}));
}

export const wardrobe={
  color:items([['leaf','새싹',0],['mint','민트',0],['peach','복숭아',2],['sky','하늘',6],['lilac','라일락',12],['sunset','노을',20]]),
  head:items([['none','기본',0],['bow','리본',0],['flower','꽃',1],['cap','모자',5],['star','별핀',15],['crown','왕관',30]]),
  face:items([['none','기본',0],['freckles','주근깨',0],['round','안경',3],['heart','하트',8],['star','별빛',18]]),
  outfit:items([['none','기본',0],['scarf','스카프',1],['explorer','탐험 가방',3],['tie','넥타이',4],['cape','망토',10],['medal','메달',24]])
};
export const milestones=Object.values(wardrobe).flat().filter(i=>i.at).sort((a,b)=>a.at-b.at);

export function gardenDay(now=Date.now()){
  return new Date(Number(now)+9*3600_000).toISOString().slice(0,10);
}

const isKey=key=>typeof key==='string'&&/^[1-5]-[\w-]{1,98}$/.test(key);

function allowed(category,id,total){
  return Object.hasOwn(wardrobe,category)&&wardrobe[category].some(item=>item.id===id&&item.at<=total);
}

export function profileState(value){
  const total=Number.isSafeInteger(value?.total)&&value.total>=0?value.total:0;
  const day=typeof value?.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value.day)?value.day:'';
  const done={};
  if(day&&value.done&&typeof value.done==='object'){
    for(const [key,list] of Object.entries(value.done)){
      if(!isKey(key)||!Array.isArray(list))continue;
      const checked=gardenTasks.filter(id=>list.includes(id));
      if(checked.length)done[key]=checked;
    }
  }
  const look={};
  for(const [category,options] of Object.entries(wardrobe)){
    const id=value?.look?.[category];
    look[category]=allowed(category,id,total)?id:options[0].id;
  }
  return {total,day,done,look};
}

export function growProfile(profile,task,lessonKey,day=gardenDay()){
  if(!gardenTasks.includes(task)||!isKey(lessonKey))return profile;
  const done=day===profile.day?profile.done:{};
  const list=done[lessonKey]||[];
  if(list.includes(task))return profile;
  return {...profile,day,total:profile.total+1,done:{...done,[lessonKey]:gardenTasks.filter(code=>code===task||list.includes(code))}};
}

export function dressProfile(profile,category,id){
  if(typeof category!=='string'||!allowed(category,id,profile.total)||profile.look[category]===id)return profile;
  return {...profile,look:{...profile.look,[category]:id}};
}
