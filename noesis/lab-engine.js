'use strict';

const labVersion = 1;
const labCollections=['meetings','views','runs','failures','proposals','steps','pairings','observations'];
const labRelations = {
  derived_from:'파생', inspired_by:'영감', combines:'결합', connected_to:'연관', contradicts:'반례',
  supports:'근거', reframes:'관점 전환', challenges:'전제 검토', tested_by:'시도 결과',
  revised_from:'수정', revived_from:'재탐사', assists:'기여', proposed_connection:'연결 후보'
};
const labOutcomes = {
  explore:'탐사 중', perspective:'관점 발견', test:'검증 시도', hypothesis:'근거 필요',
  relay:'기여 필요', impossible:'현재 조건에서 실행 어려움', counterexample:'반례 발견',
  closed:'탐사 종료', hold:'보류'
};
const failures = {
  counterexample:'반례', failed:'검증 실패', impossible:'실행 불가', resources:'자원 부족', hold:'보류'
};
const revivalMethods = {
  change:'실패 조건 바꾸기', remove:'전제 제거', domain:'다른 분야 적용', perspective:'다른 관점',
  reuse:'유효한 부분 재사용', combine:'다른 실패와 결합', revisit:'현재 조건에서 재검토', relay:'탐사 기회로 전달'
};
const sampleFailure = {
  id:'sample-worktime', seedId:'money', hypothesis:'노동시간을 줄이면 모두 더 행복해질 것이다.',
  background:'시간이 늘어나면 생활의 선택지가 늘어난다는 가상 탐사.',
  assumption:'줄어든 노동시간만큼 자유롭게 쓸 시간이 늘어난다.', kind:'counterexample',
  method:'소득과 사회적 관계가 달라지는 조건을 나눠 상상했다.',
  result:'소득이 불안해지거나 직장 밖 관계가 줄어들 수 있다.', reason:'소득 안정과 관계를 고정 조건으로 보지 않았다.',
  condition:'노동시간과 함께 소득이나 소속감이 감소하는 상황.', untested:'소득·관계를 유지한 조건.',
  surviving:'시간을 실제로 어떻게 쓸 수 있는지는 여전히 비교할 가치가 있다.',
  revised:'소득과 관계가 유지될 때 시간 사용을 스스로 결정할 수 있는 권한이 삶의 만족도와 관련될까?',
  reuse:'일정의 길이와 시간 통제권을 분리해야 하는 다른 사례.',
  requirement:'근무시간, 소득 안정, 시간 자율성을 각각 관찰할 자료.',
  source:'사전에 작성한 가상 사례 · 실험하지 않음'
};

function hydrateLab(raw) {
  const data = raw && typeof raw==='object' ? raw : {};
  const strategy=Object.hasOwn(strategies,data.strategy) ? data.strategy : 'broad';
  return {...data, version:labVersion, strategy, ...Object.fromEntries(labCollections.map(key=>[key,Array.isArray(data[key])?data[key].filter(item=>item && typeof item==='object'):[]]))};
}

function mergeBackup(saved, backup, baseRefs) {
  const invalid=()=>{throw Error('NOESIS에서 내보낸 기록 구조가 아니거나 연결 대상이 빠졌어요.');};
  const object=value=>value && typeof value==='object' && !Array.isArray(value);
  const memo=value=>typeof value==='string' && value.length>0 && value.length<=4000;
  const id=value=>typeof value==='string' && /^[\w-]{1,120}$/.test(value);
  const ref=value=>object(value) && id(value.space) && id(value.node);
  const refs=value=>value===undefined || Array.isArray(value) && value.every(ref);
  const route=value=>value===undefined || object(value) &&
    ['question','frame','next','source'].every(key=>memo(value[key])) && refs(value.lineage) &&
    (value.target===undefined || memo(value.target));
  if (!object(backup) || !Array.isArray(backup.drafts) || !Array.isArray(backup.branches) || !object(backup.replies)) invalid();
  if (backup.lab!==undefined && (!object(backup.lab) || backup.lab.version!==labVersion ||
      !labCollections.every(key=>Array.isArray(backup.lab[key]) && backup.lab[key].every(item=>object(item) && id(item.id))))) invalid();
  if (!backup.drafts.every(item=>object(item) && /^draft-[\w-]+$/.test(item.id) && memo(item.text) && memo(item.kind) && refs(item.lineage) && route(item.route))) invalid();
  if (!backup.branches.every(item=>object(item) && /^branch-[\w-]+$/.test(item.id) && id(item.space) && id(item.parent) &&
    memo(item.text) && memo(item.kind) && route(item.route))) invalid();
  const replies=Object.entries(backup.replies);
  if (!replies.every(([key,list])=>key.split('/').length===2 && key.split('/').every(id) && Array.isArray(list) &&
    list.every(item=>object(item) && memo(item.text) && memo(item.kind) && (item.scope===undefined || memo(item.scope))))) invalid();
  let count=0;
  const merge=(current,incoming)=>{
    const entries=new Map(current.map(item=>[item.id,item]));
    for (const item of incoming) {
      if (entries.has(item.id)) {
        if (JSON.stringify(entries.get(item.id))!==JSON.stringify(item)) throw Error('같은 ID에 다른 내용이 있어요. 기존 기록을 유지했어요.');
      } else {entries.set(item.id,item);count++;}
    }
    return [...entries.values()];
  };
  const drafts=merge(saved.drafts,backup.drafts);
  const branches=merge(saved.branches,backup.branches);
  const known=new Set([...baseRefs,...drafts.map(item=>item.id+'/draft')]);
  for (const item of branches) {
    if (!known.has(item.space+'/'+item.parent)) invalid();
    known.add(item.space+'/'+item.id);
  }
  for (const [key] of replies) if (!known.has(key)) invalid();
  const localReplies={...saved.replies};
  for (const [key,list] of replies) {
    const existing=Array.isArray(localReplies[key])?[...localReplies[key]]:[];
    for (const item of list) if (!existing.some(value=>JSON.stringify(value)===JSON.stringify(item))) {
      existing.push(item);count++;
    }
    localReplies[key]=existing;
  }
  const lab=hydrateLab(saved.lab);
  if (backup.lab) for (const key of labCollections) lab[key]=merge(lab[key],backup.lab[key]);
  return {data:{...saved,drafts,branches,replies:localReplies,lab},count};
}

function knowledgeFor(seed) {
  return knowledge.filter(concept=>concept.seeds.includes(seed.id));
}

function seedTraits(seed) {
  return [...new Set(knowledgeFor(seed).flatMap(concept=>concept.traits))];
}

function chooseEncounter(seed, mode, meetings, random=Math.random) {
  const reference=knowledgeFor(seed), domains=new Set(reference.map(concept=>concept.domain)), traits=seedTraits(seed);
  const counts=(field,value)=>meetings.filter(item=>item[field]===value).length;
  const last=meetings.at(-1)?.concept;
  const score = concept => {
    const direct=concept.seeds.includes(seed.id);
    const shared=concept.traits.filter(trait=>traits.includes(trait)).length;
    const novelty=1.25/(1+counts('domain',concept.domain))-2*counts('concept',concept.id)-(last===concept.id?8:0);
    const distance=domains.has(concept.domain)?0:1;
    const modeScore={
      similar:5*Number(direct)+shared,
      opposite:3*Number(direct)+shared,
      distant:3*distance-2*shared-4*Number(direct),
      random:0,
      structure:3*shared+distance-2*Number(direct),
      failure:2*Number(direct)+shared,
      old:1.5*Number(direct)+shared
    };
    return novelty + modeScore[mode] + (mode==='random'?random()*4:random()*.2);
  };
  const role={opposite:'opposition',failure:'failure',old:'old'}[mode];
  return knowledge.filter(concept=>!role || concept.role===role)
    .map(concept=>({concept,rank:score(concept)})).sort((a,b)=>b.rank-a.rank)[0]?.concept;
}

function strategyMode(strategy, meetings, random=Math.random) {
  const mixes={deep:['similar','structure','opposite'],broad:['structure','distant','similar','distant','random'],
    surprise:['random','distant','random'],counter:['opposite','distant','opposite'],overlooked:['old','failure','structure','distant']};
  const pool=mixes[strategy] || mixes.broad;
  const recent=meetings.at(-1)?.mode;
  const alternatives=pool.filter(mode=>mode!==recent);
  return alternatives[Math.floor(random()*alternatives.length)] || pool[0];
}

function transformPerspective(seed, selections) {
  const scenario=perspectiveCases[seed.id];
  const selected=Object.entries(selections).filter(([dimension,value])=>perspectiveOptions[dimension]?.[1][value]);
  if (!selected.length) return null;
  const comparisons=selected.map(([dimension,value])=>{
    const [label,values]=perspectiveOptions[dimension];
    const card=scenario?.cards[dimension+':'+value];
    return {dimension,value,label,choice:values[value],card};
  });
  const last=comparisons.at(-1), curated=comparisons.length===1 && Boolean(last.card);
  const firstStep=last.card?.[4] || '두 조건에서 직접 확인 가능한 관찰과 가정을 한 줄씩 나눠 적어요.';
  return {type:'reframes',method:'perspective',status:'사고실험',
    source:curated?'curated':'local', title:comparisons.map(item=>item.choice).join(' · '),
    fact:scenario?.fact || seed.observation || seed.title, baseline:scenario?.baseline || '현재 단서에 적힌 관찰과 해석.',
    comparisons, frame:comparisons.map(item=>item.label+' → '+item.choice).join(' / '),
    question:curated?last.card[3]:comparisons.length>1?'바꾼 조건을 각각 따로 적용한 경우와 동시에 적용한 경우, 확인할 수 있는 정보가 어떻게 달라질까?':`‘${last.choice}’ 조건에서 기존 설명을 판단하려면 어떤 정보가 새로 필요할까?`,
    next:comparisons.length>1?'조건 하나씩만 바꾼 비교 기록을 먼저 만들고, 모두 적용했을 때 달라지는 점을 적어요.':firstStep,
    perspective:selections};
}

function collide(a,b,mode,third) {
  const targets=[a,b,...(third?[third]:[])];
  if (!a || !b || new Set(targets.map(item=>item.id)).size!==targets.length || !Object.hasOwn(collisionModes,mode)) return null;
  const [rule,next]=collisionModes[mode];
  const [matched]=curatedPairs.filter(pair=>[a.id,b.id].every(id=>pair.slice(0,2).includes(id)));
  const curated=mode==='principle' && matched && !third;
  const common=a.traits.filter(trait=>targets.every(target=>target.traits.includes(trait)));
  const title=targets.map(item=>item.title).join(' × ');
  return {title, type:'proposed_connection',method:'fusion',source:curated?'curated':'local',
    status:'연결 후보', frame:curated?matched[2]:[`적용한 비교: ${rule}`,common.length?`공유 표지: ${common.join(', ')}. 같은 작동 원리인지는 확인이 필요해요.`:'사전에 정의된 공통 구조가 없어요. 연결 가능성을 판단할 근거가 필요해요.'].join(' '),
    question:curated?matched[3]:`‘${title}’를 ${rule} 방식으로 볼 때, 어떤 조건을 비교해야 연결을 판단할 수 있을까?`,
    next:curated?matched[4]:third?'첫 두 대상의 공통 조건을 먼저 적고, 세 번째에서도 성립하는지 따로 비교해요. '+next:next,
    combinesWith:targets.map(item=>({id:item.id,title:item.title,ref:item.ref})),
    premises:targets.map(item=>item.principle), contrast:targets.map(item=>item.applies), mode};
}

function applyMethods(context, ids) {
  const methods=ids.map(id=>methodNotes.find(method=>method.id===id)).filter(Boolean);
  if (!methods.length) return null;
  const focus=context.title;
  return {title:methods.map(method=>method.title).join(' → '), method:methods[0].id, methodIds:methods.map(method=>method.id),
    methodVersions:methods.map(method=>[method.id,method.version]), type:'derived_from', status:'탐사 후보', source:'local',
    frame:methods.map(method=>method.rule).join(' → '),
    question:methods.length>1?`‘${focus}’에 첫 방법을 적용한 기록에서, 두 번째 방법으로 다시 확인할 수 있는 가정은 무엇일까?`:
      `‘${focus}’에서 이 규칙을 적용할 때 무엇을 바꾸거나 비교해야 새로운 질문이 생길까?`,
    next:methods.map((method,index)=>`${index+1}. ${method.next}`).join(' '), limits:methods.map(method=>method.limit)};
}

function frontier(context, state) {
  const used=state.runs.filter(run=>run.context===context.id);
  const groups=Object.keys(perspectiveOptions);
  const unseenView=groups.find(group=>!state.views.some(view=>view.context===context.id && Object.hasOwn(view.values || {},group)));
  const unseenConcept=knowledge.find(concept=>!state.meetings.some(item=>item.domain===concept.domain));
  const unseenMethod=methodNotes.find(method=>!used.some(run=>run.methods?.includes(method.id)));
  return [
    unseenView&&{id:'view-'+unseenView,label:`아직 적용하지 않은 ${perspectiveOptions[unseenView][0]}`,why:'이 단서의 참조 조건으로 아직 비교하지 않았어요.',next:'현재 조건과 다른 값을 골라 무엇이 달라지는지 확인해요.',tool:'perspective',value:unseenView},
    unseenConcept&&{id:'domain-'+unseenConcept.id,label:`아직 만나지 않은 분야 · ${unseenConcept.domain}`,why:'이 브라우저에서 만난 지식 이력에 없는 분야예요.',next:'개념의 적용 조건 한 가지를 현재 단서와 비교해요.',tool:'encounter',value:unseenConcept.id},
    unseenMethod&&{id:'method-'+unseenMethod.id,label:`아직 쓰지 않은 방법 · ${unseenMethod.title}`,why:'이 단서의 적용 이력에서 찾을 수 없어요.',next:unseenMethod.next,tool:'methods',value:unseenMethod.id},
    !used.some(run=>run.type==='proposed_connection')&&{id:'collision',label:'아직 결합해 보지 않은 주제',why:'현재 단서에 저장한 결합 경로가 없어요.',next:'다른 분야의 적용 조건을 꺼내 비교해요.',tool:'collision'},
    !state.observations.some(record=>record.context===context.id)&&{id:'counterevidence',label:'전제를 흔드는 관찰이나 반례',why:'운영 중인 외부 조사와 관계없이, 이 단서의 로컬 관찰이 아직 없어요.',next:'설명이 성립하지 않은 조건을 한 줄로 남겨요.',tool:'archive'},
    {id:'contributor',label:'다른 사람이 보탤 관찰',why:'현재 발견을 다음 사람이 이어볼 수 있게 만들어요.',next:'필요한 관찰과 확인할 조건 하나를 정해요.',tool:'relay'}
  ].filter(Boolean);
}

function revive(record, method, condition) {
  if (!Object.hasOwn(revivalMethods,method) || !condition.trim()) return null;
  const original=record.revised || record.hypothesis;
  return {title:'다시 보는 가설 · '+original, method:'evolution', status:'재탐사 가능', type:'revived_from', source:'local',
    frame:`${revivalMethods[method]} · ${condition}`, question:`‘${condition}’에서 ‘${original}’을 어떻게 다시 시험할 수 있을까?`,
    next:'이전 실패 조건과 새 조건에서 한 가지만 다르게 두고, 가설을 수정하거나 보류할 판단 기준을 적어요.',
    failureId:record.id, original};
}
