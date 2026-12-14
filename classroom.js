// Teacher roster rules are independent of DOM and presentation state.
export function matchesQuiz(row,status){
  if(status==='all')return true;
  if(row.status!=='supplement')return status===row.status;
  return status===(row.followup?'reviewed':'supplement');
}

export function searchStudent(row,term){
  const compact=text=>String(text??'').normalize('NFKC').replace(/\s+/gu,'').toLocaleLowerCase('ko-KR');
  const key=compact(term);
  if(!key)return true;
  const number=key.match(/^0*(\d+)번?$/u);
  if(number)return Number(row.number)===Number(number[1]);
  return compact(row.alias).includes(key);
}

export function sortStudents(rows,sort,pinned=0){
  const priority=r=>r.helpRequested?0:r.status==='supplement'&&!r.followup?1:
    r.status==='not-attempted'?2:r.status==='hint-success'?3:r.status==='first-correct'?4:5;
  return rows.slice().sort((a,b)=>Number(b.number===pinned)-Number(a.number===pinned)||
    (sort==='number'?0:priority(a)-priority(b))||a.number-b.number);
}

export function reviewRows(rows){
  return rows.filter(row=>matchesQuiz(row,'supplement')).map(row=>row.number);
}

// The apply action sends all saved lessons, independently of the result filter.
export function materialStatus(roster,saved,differs){
  if(!roster?.materials)return {label:'교안 확인 중',disabled:true,changed:false};
  const changed=saved.some((lesson,index)=>differs(roster.materials[index],lesson));
  const active=Boolean(roster.live?.active);
  const initial=roster.materialsApplied===false;
  return {
    label:changed||initial?'학급에 적용':'적용 완료',
    disabled:active||(!changed&&!initial),
    changed,
    hint:active?'수업이 끝나면 교안을 적용할 수 있습니다.':
      changed||initial?'이 기기에 저장한 교안과 퀴즈를 모두 적용합니다.':'저장한 교안과 학급 교안이 같습니다.'
  };
}

export function quizChoices(rows,active){
  const choices=[['all','전체','#16805a'],['supplement','보충 추천','#d88a24'],['hint-success','재도전 정답','#4b83da'],
    ['first-correct','첫 시도 정답','#169673'],['not-attempted','미응시','#8491a4']];
  if(active==='reviewed'||rows.some(r=>matchesQuiz(r,'reviewed')))choices.push(['reviewed','확인 완료','#8172c2']);
  return choices.map(([key,label,tint])=>({key,label,tint,count:rows.filter(r=>matchesQuiz(r,key)).length}));
}

export function filterBar(rows,active,options=quizChoices(rows,active)){
  return options.map(({key,label,tint,count})=>{
    const value=rows.length?Math.round(100*count/rows.length):0;
    return `<button type="button" aria-pressed="${active===key}" data-status-filter="${key}" class="summary-filter ${active===key?'active':''}" style="--tint:${tint};--slice:${value}%"><i aria-hidden="true"></i><span>${count}</span><small>${label}</small></button>`;
  }).join('');
}
