// A planned class uses a temporary working slot. Its visible subject sequence,
// identity and teaching history are independent of the five legacy materials.
export const workingLesson=5;
export function readyToStart(plan){
  return Boolean(plan?.title&&plan.goal&&plan.keySentence&&(plan.firstActivity||plan.activity)&&plan.assessment);
}
export function planMaterial(row){
  const {id,date,period,sequence,title,subject,goal,keySentence,firstActivity,activity,assessment}=row;
  return {
    index:workingLesson,plan:{id,date,period,sequence},standalone:true,subject,title,goal,keySentence,
    firstActivity:firstActivity||activity,activity:activity||firstActivity,assessment:structuredClone(assessment),
    examples:'',curriculum:'',reversePrompt:'',studentLanguage:'',misconceptions:'',
    supplementProblem:'',nextPrompt:'',draftSources:[]
  };
}
export function sequenceLabel(material,index){
  return (material?.plan?.sequence||index+1)+'차시';
}
