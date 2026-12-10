'use strict';

function createWorkshop(root, bridge) {
  const state=bridge.state;
  const tools={encounter:'지식 만나기',perspective:'관점 바꾸기',collision:'충돌 실험',
    frontier:'미탐사 영역',archive:'실패와 재탐사',methods:'방법 라이브러리',relay:'첫걸음과 기여',records:'기록과 계보'};
  const make=(tag,value,cls)=>{
    const node=document.createElement(tag);
    if (value!==undefined) node.textContent=value;
    if (cls) node.className=cls;
    return node;
  };
  const button=(title,run,primary=false)=>{
    const node=make('button',title,`btn ${primary?'primary':'secondary'}`);
    node.type='button';
    node.addEventListener('click',run);
    return node;
  };
  const field=(label,control)=>{
    const box=make('label',undefined,'work-field');
    control.setAttribute('aria-label',label);
    box.append(make('span',label),control);
    return box;
  };
  const select=(label,choices,current='',placeholder)=>{
    const control=make('select');
    if (placeholder) control.append(new Option(placeholder,''));
    for (const [value,title] of Object.entries(choices)) control.append(new Option(title,value));
    if (current) control.value=current;
    return {control,box:field(label,control)};
  };
  const input=(label,{value='',required=false,multiline=true}={})=>{
    const control=make(multiline?'textarea':'input');
    if (multiline) control.rows=2;
    control.maxLength=600;
    control.required=required;
    control.value=value;
    return {control,box:field(label,control)};
  };
  function info(label,value) {
    const row=make('div',undefined,'work-info');
    row.append(make('strong',label),make('p',value || '미확인'));
    return row;
  }
  const group=()=>make('div',undefined,'work-grid');
  const actions=(...children)=>{
    const bar=make('div',undefined,'work-actions'); bar.append(...children); return bar;
  };
  function form(run,label,fields) {
    const node=make('form',undefined,'work-form');
    node.append(...fields);
    const submit=make('button',label,'btn primary'); submit.type='submit';
    node.append(actions(submit));
    node.addEventListener('submit',event=>{event.preventDefault();run();});
    return node;
  }
  const options=items=>Object.fromEntries(items.map(item=>[item.id,item.title]));
  const byId=(items,id)=>items.find(item=>item.id===id);
  const timestamp=()=>new Date().toISOString();
  const uid=()=>globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let context=bridge.context();
  let active='encounter', shownConcept, encounterMode='', pairing, perspective={}, presets={}, chained;
  const advancedTools=['archive','methods','records'];
  const workspaceSource=source=>({curated:'사전에 작성한 예시',local:'브라우저 규칙 · 미검증',user:'사용자 기록 · 독립 확인 전'}[source] || '브라우저 규칙 · 미검증');

  function save(collection,record) {
    const entry={...record,id:uid(),at:timestamp(),context:context.id,contextTitle:context.title};
    state[collection].push(entry); bridge.persist();
    return entry;
  }
  function show(tool,focus=true) {
    active=tool;
    render();
    if (focus) {
      panel.querySelector('h3').focus();
      root.scrollIntoView({block:'nearest'});
    }
  }
  function setContext(next) {
    context=next || bridge.context();
    shownConcept=undefined; pairing=undefined; perspective={}; presets={}; chained=undefined;
    show('encounter',false);
  }
  function clearResult() { result.replaceChildren(); result.hidden=true; }

  function continueWith(route, tool) {
    chained=route;
    if (tool==='perspective') perspective={};
    if (tool==='collision') { pairing=undefined; delete presets.collision; }
    if (tool==='archive') presets.failureRoute=route;
    if (tool==='relay') presets.relay=route;
    show(tool);
  }

  function followUp(route) {
    if (!chained) return route;
    route.parentRef=chained.savedRef;
    const trace=[...(chained.previous?.trace || [])];
    if (chained.previous) trace.push({title:chained.previous.title,source:chained.previous.source});
    route.previous={title:chained.title, question:chained.question, source:chained.source,
      methods:chained.methodIds || [chained.method], frame:chained.frame,trace:trace.slice(-8)};
    return route;
  }

  function methodReview(record) {
    const review=make('details',undefined,'work-card work-review');
    review.append(make('summary','방법을 평가할 관찰 남기기'));
    const change=input('어떤 관점이나 질문이 실제로 달라졌나요?',{value:record.review?.change || ''});
    const limit=input('통하지 않은 조건이나 한계',{value:record.review?.limit || ''});
    const next=select('후속 탐사 상태',{pending:'아직 판단하지 않음',planned:'다음 시도를 정함',tried:'이어 해봄',paused:'보류함'},record.review?.next || 'pending');
    review.append(form(()=>{
      record.review={change:change.control.value.trim(),limit:limit.control.value.trim(),next:next.control.value};
      bridge.persist(); notice.textContent='방법의 관찰과 후속 상태를 남겼어요.';
    },'관찰 저장',[change.box,limit.box,next.box]));
    return review;
  }

  function display(route) {
    result.replaceChildren(make('p',`${workspaceSource(route.source)} · ${route.status}`,'work-provenance'),make('h4',route.title));
    if (route.previous) {
      result.append(info('이어받은 탐사 질문',route.previous.question));
      if (route.previous.trace?.length) result.append(info('앞선 탐사 순서',route.previous.trace.map(item=>item.title).concat(route.previous.title).join(' → ')));
    }
    if (route.fact) {
      const compare=group();
      compare.append(info('그대로 둔 설정',route.fact),info('기존 해석',route.baseline));
      result.append(compare);
      for (const item of route.comparisons) {
        const card=make('article',undefined,'work-card');
        card.append(make('h5',item.label+' · '+item.choice));
        if (item.card) {
          const changes=group();
          changes.append(info('새 해석',item.card[0]),info('달라진 전제',item.card[1]),info('새로 중요해진 요소',item.card[2]),info('후속 질문',item.card[3]));
          card.append(changes);
        } else {
          card.append(info('아직 확인할 변화',`‘${item.choice}’에서 얻을 수 있는 정보와 빠지는 정보를 나눠봐요. 이 조합의 구체적인 해석은 미작성 상태예요.`));
        }
        result.append(card);
      }
    }
    if (route.premises) {
      const diagram=make('div',undefined,'work-collision'+(route.premises.length===3?' work-collision-three':''));
      route.premises.forEach((premise,index)=>{
        if (index) diagram.append(make('span','×','work-join'));
        const item=route.combinesWith[index], card=make('article',undefined,'work-card');
        card.append(make('h5',item.title),info('전제',premise),info('비교할 조건',route.contrast[index]));
        diagram.append(card);
      });
      result.append(diagram);
    }
    result.append(info('변경한 조건과 연결',route.frame),info('새 질문',route.question),info('지금 할 수 있는 첫걸음',route.next));
    if (route.limits?.length) result.append(info('이 방법의 한계',route.limits.join(' ')));
    const resultActions=actions(
      button('지도에 연결',()=>saveRoute(route),true),
      button('새 단서로 분기',()=>saveRoute(route,'branch')),
      button('첫걸음·전달 기록',()=>continueWith(route,'relay')),
      button('다른 눈으로 보기',()=>continueWith(route,'perspective')),
      button('다른 지식과 연결하기',()=>continueWith(route,'collision'))
    );
    result.append(resultActions);
    const next=make('details',undefined,'work-next');
    next.append(make('summary','반례를 남기거나 방법 더 써보기'),actions(
      button('반례·실패 남기기',()=>continueWith(route,'archive')),
      button('다른 방법 이어 적용',()=>continueWith(route,'methods'))));
    result.append(next);
    result.hidden=false;
    result.querySelector('h4').tabIndex=-1;
    result.querySelector('h4').focus();
  }
  function saveRoute(route,destination='linked') {
    if (route.savedRef) { bridge.openRecord(route.savedRef); return; }
    const finalRoute={...route, seedId:context.seed?.id};
    const ref=bridge.add(context,finalRoute,destination);
    if (!ref) { notice.textContent='현재 지도에 기록할 위치를 찾지 못했어요.'; return; }
    route.savedRef=ref;
    const methods=(route.methodIds || [route.method]).filter(Boolean);
    const run=save('runs',{title:route.title,question:route.question,next:route.next,type:route.type,status:route.status,
      source:route.source,seedId:finalRoute.seedId,frame:route.frame,limits:route.limits,methods,
      methodVersions:route.methodVersions || methods.map(id=>[id,byId(methodNotes,id)?.version || 1]),ref,
      parents:[finalRoute.parentRef || {space:context.space,node:context.node,title:context.title},...(route.combinesWith || [])],
      failureId:route.failureId, perspective:route.perspective, previous:finalRoute.previous});
    notice.textContent=destination==='branch'?'새 단서로 분기하고 원래 탐사와의 관계를 남겼어요.':'현재 단서에 연결했어요.';
    result.append(actions(button('지도에서 확인',()=>bridge.openRecord(ref)),button('이 기록에서 계속',()=>setContext(bridge.fromRef(ref)))),methodReview(run));
  }

  function renderEncounter(container) {
    const strategy=select('추천 방향',strategies,state.strategy);
    strategy.control.addEventListener('change',()=>{state.strategy=strategy.control.value;bridge.persist();});
    const encounter=select('직접 고르기',encounters,encounterMode,'추천 방향에 맡기기');
    encounter.control.addEventListener('change',()=>{encounterMode=encounter.control.value;});
    const showConcept=(concept,mode)=>{
      shownConcept=concept; encounterMode=mode;
      save('meetings',{concept:concept.id,domain:concept.domain,mode});
      render();
      panel.querySelector('.work-concept h4')?.focus();
    };
    const control=group(); control.append(strategy.box,encounter.box);
    const preferences=make('details',undefined,'work-next');
    preferences.append(make('summary','만나는 방식 고르기'),control);
    container.append(make('p','관심사 밖의 분야도 만날 수 있도록 이미 본 개념과 분야의 반복을 줄여요.'),actions(button('지식 하나 만나기',()=>{
      const mode=encounter.control.value || strategyMode(state.strategy,state.meetings);
      const concept=chooseEncounter(context.seed || context,mode,state.meetings);
      if (concept) showConcept(concept,mode);
    },true)),preferences);
    if (presets.concept) {
      const ready=byId(knowledge,presets.concept);
      container.append(actions(button(ready.title+' 만나기',()=>{delete presets.concept;showConcept(ready,'distant');})));
    }
    if (!shownConcept) return;
    const card=make('article',undefined,'work-card work-concept');
    const title=make('h4',shownConcept.title); title.tabIndex=-1;
    const related=bridge.seeds.filter(seed=>shownConcept.seeds.includes(seed.id));
    const connect=()=>{presets.collision=shownConcept.id;show('collision');};
    card.append(make('p',`${shownConcept.domain} · ${shownConcept.source}`,'work-provenance'),title,
      make('p',encounterReason[encounterMode]),info('핵심 원리',shownConcept.principle),
      info('적용할 조건',shownConcept.applies), info('해석의 한계',shownConcept.limit),
      info('비교할 구조',shownConcept.traits.join(' · ')),
      actions(button('현재 단서와 연결해 보기',connect,true),button('이 지식으로 관점 바꾸기',()=>continueWith({title:shownConcept.title,
        question:shownConcept.principle,frame:shownConcept.applies,source:'curated',method:'perspective'},'perspective')),
        ...related.map(seed=>button(seed.title+' 열기',()=>setContext(bridge.fromSeed(seed.id))))));
    container.append(card);
  }
  function renderPerspective(container) {
    const controls=group();
    const more=make('details',undefined,'work-next');
    const extra=group(); more.append(make('summary','공간·크기·목적 등 다른 조건 보기'),extra);
    if (presets.dimension) controls.append(make('p',`미탐사 조건 · ${perspectiveOptions[presets.dimension][0]}`,'work-provenance'));
    const dimensions=Object.entries(perspectiveOptions);
    for (const [dimension,[label,values]] of dimensions) {
      const choice=select(label,values,perspective[dimension],'그대로 두기');
      choice.control.addEventListener('change',()=>{
        if (choice.control.value) perspective[dimension]=choice.control.value;
        else delete perspective[dimension];
        clearResult();
      });
      const basic=['observer','sense','time'].includes(dimension) || presets.dimension===dimension;
      (basic ? controls : extra).append(choice.box);
    }
    more.open=Object.keys(perspective).some(dimension=>!['observer','sense','time'].includes(dimension));
    container.append(make('p','조건을 하나만 바꿔도 같은 장면에서 새로운 질문을 발견할 수 있어요.'),controls,more,
      actions(button('기존 해석과 비교',()=>{
        const subject=chained ? {id:'previous-result',title:chained.question,observation:chained.frame} : context.seed || context;
        const route=transformPerspective(subject,{...perspective});
        if (!route) {notice.textContent='바꿔 볼 조건을 하나 이상 골라 주세요.'; return;}
        notice.textContent='';
        save('views',{values:route.perspective});
        display(followUp(route));
      },true)));
    if (presets.dimension) container.querySelectorAll('select').forEach(control=>{if(control.getAttribute('aria-label')===perspectiveOptions[presets.dimension][0])control.focus();});
  }
  function collisionItems() {
    const items=[bridge.describe(context),...knowledge,...bridge.seeds.filter(seed=>seed.id!==context.id).map(seed=>bridge.describe(bridge.fromSeed(seed.id))),
      ...bridge.records().filter(item=>item.id!==context.id).map(bridge.describe)];
    if (chained) items.unshift({id:'previous-result',title:chained.question,principle:chained.frame,applies:chained.next,traits:[],ref:chained.savedRef});
    return [...new Map(items.map(item=>[item.id,item])).values()];
  }
  function renderCollision(container) {
    const items=collisionItems(), choices=options(items);
    const a=select('첫 대상',choices,pairing?.[0] || (chained?'previous-result':context.id));
    const b=select('둘째 대상',choices,pairing?.[1] || presets.collision || 'reward');
    const mode=select('비교 방식',Object.fromEntries(Object.entries(collisionModes).map(([id,[name]])=>[id,name])),pairing?.[2] || 'principle');
    const third=select('셋째 대상',choices,pairing?.[3],'추가하지 않기');
    const advanced=make('details'); advanced.open=Boolean(pairing?.[3]);
    advanced.append(make('summary','비교 대상 하나 더 추가'),third.box);
    const row=group(); row.append(a.box,b.box,mode.box);
    const run=()=>{
      const picked=[a.control.value,b.control.value,mode.control.value,third.control.value];
      const route=collide(byId(items,picked[0]),byId(items,picked[1]),picked[2],byId(items,picked[3]));
      if (!route) {notice.textContent='서로 다른 대상을 골라 주세요.';clearResult();return;}
      notice.textContent='';
      pairing=picked;
      save('pairings',{signature:[picked[0],picked[1],picked[3]].filter(Boolean).sort().join('/'),mode:picked[2]});
      display(followUp(route));
    };
    for (const control of [a.control,b.control,mode.control,third.control]) control.addEventListener('change',clearResult);
    container.append(make('p','단서, 개념, 내가 남긴 기록을 비교할 수 있어요. 공통 원리가 확인되지 않으면 연결 후보로 보존해요.'),row,advanced,
      actions(button('연결 후보 비교',run,true),button('덜 본 조합 제안',()=>{
        const first=a.control.value;
        const chosen=[...knowledge].map(item=>({item,score:2*state.pairings.filter(saved=>saved.signature===[first,item.id].sort().join('/')).length+state.meetings.filter(saved=>saved.domain===item.domain).length+Math.random()}))
          .filter(({item})=>item.id!==first && item.id!==third.control.value).sort((x,y)=>x.score-y.score)[0];
        if (chosen) {b.control.value=chosen.item.id; mode.control.value='surprise';run();}
      })));
  }
  function renderFrontier(container) {
    container.append(make('p',state.runs.length || state.meetings.length?'이 브라우저 기록에 비어 있는 방향이에요.':'아직 기록이 거의 없어요. 시작용 빈칸에서 하나를 골라봐요.'));
    const list=group();
    for (const gap of frontier(context,state)) {
      const card=make('article',undefined,'work-card work-gap');
      card.append(make('p','미탐사','work-provenance'),make('h4',gap.label),info('왜 여기인가',gap.why),
        info('시도할 일',gap.next),button('이 방향 열기',()=>openGap(gap)));
      list.append(card);
    }
    container.append(list);
  }
  function openGap(gap) {
    if (gap.tool==='perspective') presets.dimension=gap.value;
    if (gap.tool==='encounter') presets.concept=gap.value;
    if (gap.tool==='methods') presets.method=gap.value;
    show(gap.tool);
  }
  const failureFields={hypothesis:'최초 가설',background:'생성 배경',assumption:'가설의 전제',method:'검증 방법',
    result:'결과 또는 반례',reason:'실패 이유',condition:'실패한 조건',untested:'아직 검증하지 않은 조건',
    surviving:'여전히 유효한 부분',revised:'수정된 가설',reuse:'다른 분야에 활용할 부분',requirement:'재탐사에 필요한 자료·조건'};
  function renderArchive(container) {
    const records=[sampleFailure,...state.failures];
    const choice=select('실패 기록',Object.fromEntries(records.map(record=>[record.id,record.hypothesis])),presets.failureId || sampleFailure.id);
    choice.control.addEventListener('change',()=>{presets.failureId=choice.control.value;render();});
    const record=byId(records,choice.control.value) || sampleFailure;
    const card=make('article',undefined,'work-card');
    card.append(make('p',`${failures[record.kind]} · ${record.source}`,'work-provenance'),make('h4',record.hypothesis));
    const facts=group();
    for (const [key,label] of Object.entries(failureFields)) if (key!=='hypothesis') facts.append(info(label,record[key]));
    card.append(facts);
    const how=select('재탐사 방법',revivalMethods);
    const condition=input('새로 적용할 조건 또는 결합 상대',{required:true});
    card.append(form(()=>{
      const route=revive(record,how.control.value,condition.control.value);
      if (!route) {notice.textContent='새 조건을 적어 주세요.';return;}
      route.parentRef=record.ref;
      display(route);
    },'실패에서 새 경로 만들기',[how.box,condition.box]));
    const add=make('details',undefined,'work-card');
    const source=presets.failureRoute;
    add.open=Boolean(source);
    add.append(make('summary','반례 또는 실패 기록 추가'));
    const previousValues=source ? {hypothesis:source.question,background:source.title,assumption:source.frame} : {};
    const fields=Object.fromEntries(Object.entries(failureFields).map(([key,label])=>[key,input(label,{required:key==='hypothesis',value:previousValues[key]})]));
    const kind=select('기록 상태',failures);
    const fieldGrid=group(); fieldGrid.append(...Object.values(fields).map(item=>item.box));
    add.append(form(()=>{
      const values=Object.fromEntries(Object.entries(fields).map(([key,item])=>[key,item.control.value.trim()]));
      if (!values.hypothesis) return;
      const route={title:values.hypothesis, question:values.result || values.hypothesis, frame:values.condition || '조건 미확인',
        next:values.requirement || '기록된 조건과 결과를 검토하고 다시 확인할 조건을 찾아요.', source:'user',
        status:failures[kind.control.value], type:kind.control.value==='counterexample'?'contradicts':'tested_by', method:'value'};
      const ref=bridge.add(context,source ? followUp(route) : route);
      if (!ref) {notice.textContent='기록을 연결할 단서를 찾지 못했어요.';return;}
      const newRecord=save('failures',{...values,kind:kind.control.value,type:route.type,seedId:context.seed?.id,source:'사용자가 남긴 기록 · 독립 확인 전',ref,previous:route.previous});
      if (kind.control.value==='counterexample') save('observations',{type:'counterexample',ref});
      presets.failureId=newRecord.id;
      delete presets.failureRoute;
      render();
      notice.textContent='원래 가설은 보존하고 실패 기록을 연결했어요.';
    },'실패 기록 보존',[kind.box,fieldGrid]));
    container.append(choice.box,card,add);
  }
  function renderMethods(container) {
    const choices=options(methodNotes);
    const first=select('먼저 적용할 방법',choices,presets.method || 'perspective');
    const second=select('이어서 적용할 방법',choices,presets.second,'한 가지 방법만 적용');
    const selected=byId(methodNotes,first.control.value);
    const used=state.runs.filter(run=>run.methods?.includes(selected.id));
    const card=make('article',undefined,'work-card');
    card.append(make('p',`${selected.status} · v${selected.version}`,'work-provenance'),make('h4',selected.title),
      info('바꾸는 규칙',selected.rule),info('보완할 한계',selected.bias), info('입력과 결과',selected.input+' → '+selected.outcome),
      info('시도 예시',selected.next),info('적용이 어려운 조건',selected.limit),info('함께 볼 방법',selected.pair));
    if (used.length) card.append(make('p','적용 기록 · '+used.map(run=>run.title).join(' / ')));
    const row=group(); row.append(first.box,second.box);
    for (const [key,control] of [['method',first.control],['second',second.control]]) control.addEventListener('change',()=>{
      presets[key]=control.value;
      render();
      panel.querySelectorAll('select')[key==='method'?0:1].focus();
    });
    container.append(make('p',chained?'이어서 적용할 결과 · '+chained.question:'한 가지 방법을 실행하거나 두 가지를 순서대로 적용해 봐요.'),row,card,actions(button('방법 적용',()=>{
      if (second.control.value===first.control.value) {notice.textContent='두 번째는 다른 방법으로 골라 주세요.';return;}
      const subject=chained ? {title:chained.question}:context;
      const route=applyMethods(subject,[first.control.value,second.control.value]);
      if (!route) return;
      display(followUp(route));
    },true),button('적용 공백 보기',()=>show('frontier'))));
    const proposal=make('details',undefined,'work-card');
    proposal.append(make('summary','방법의 한계 기록 또는 변형 제안'));
    const name=input('방법 또는 한계의 이름',{required:true,multiline:false});
    const rule=input('변형할 규칙과 적용 조건',{required:true});
    const limit=input('어떤 결과가 나오면 방법을 바꿀까?');
    proposal.append(form(()=>{
      if (!name.control.value.trim() || !rule.control.value.trim()) return;
      save('proposals',{method:selected.id,version:selected.version,title:name.control.value.trim(),rule:rule.control.value.trim(),limit:limit.control.value.trim()});
      render();
      notice.textContent='방법 제안을 실행 이력과 별도로 보존했어요.';
    },'제안 보존',[name.box,rule.box,limit.box]));
    if (state.proposals.length) {
      const list=make('ul');
      for (const item of state.proposals) list.append(make('li',`제안 · ${item.title} · ${item.rule}${item.limit?' · '+item.limit:''}`));
      proposal.append(list);
    }
    container.append(proposal);
  }
  function renderRelay(container) {
    const route=presets.relay;
    const direction=select('어떻게 이어갈까요?',{self:'직접 시도',relay:'다른 사람에게 필요한 단서를 남김',contribution:'경험이나 반례 보태기',keep:'현재 상태로 보존'});
    const outcome=select('탐사를 남길 상태',labOutcomes,'test');
    const kind=select('보탤 단서의 유형',{observation:'관찰 또는 직접 경험',source:'관련 지식 또는 출처',counterexample:'반례',perspective:'새 관점 또는 연결',experiment:'실험 아이디어 또는 결과',failure:'실패 경험',question:'새 질문'});
    direction.control.addEventListener('change',()=>{outcome.control.value={self:'test',relay:'relay',contribution:'explore',keep:'hold'}[direction.control.value];});
    const step=input('구체적으로 할 일 또는 관찰',{value:route?.next || '',required:true});
    const need=input('어떤 단서가 다음 시도를 가능하게 하나?',{value:context.seed?.assist || ''});
    container.append(make('p','기여는 이 브라우저에 남아요. 어떤 관찰이 필요한지 먼저 적으면, 다른 사람이 이어갈 때 맥락을 설명할 수 있어요.'),form(()=>{
      const text=step.control.value.trim();
      if (!text) return;
      const mode=direction.control.value;
      const status=labOutcomes[outcome.control.value];
      const type=mode==='contribution' ? {counterexample:'contradicts',source:'supports',experiment:'tested_by'}[kind.control.value] || 'assists' :
        mode==='relay'?'assists':'derived_from';
      const body={title:text,question:route?.question || context.title,frame:need.control.value.trim() || '추가 맥락 미작성',
        next:text,method:route?.method || 'meta',status,type,source:'user',parentRef:route?.savedRef};
      const ref=bridge.add(context,body);
      save('steps',{title:text,question:body.question,need:body.frame,status,type,mode,kind:kind.control.value,ref,
        parent:route?.savedRef || {space:context.space,node:context.node,title:context.title},
        inspiredBy:route && {title:route.title,source:route.source}});
      if (mode==='contribution') save('observations',{type:kind.control.value,ref});
      notice.textContent='첫걸음을 탐사 계보에 남겼어요.';
      step.control.value='';
      if (ref) container.append(actions(button('첫걸음 지도에서 보기',()=>bridge.openRecord(ref))));
    },'이 브라우저에 남기기',[direction.box,outcome.box,kind.box,step.box,need.box]));
  }
  function renderRecords(container) {
    const own=[...state.runs,...state.steps,...state.failures].sort((a,b)=>String(b.at).localeCompare(String(a.at)));
    const filter=select('관계 필터',{all:'전체',...labRelations},presets.filter || 'all');
    filter.control.addEventListener('change',()=>{presets.filter=filter.control.value;render();panel.querySelector('select').focus();});
    const all=presets.filter===undefined || presets.filter==='all';
    const records=own.filter(record=>all || record.type===presets.filter);
    container.append(filter.box);
    if (!records.length) container.append(make('p',own.length?'이 관계에서 찾은 로컬 기록이 없어요.':'아직 남긴 경로가 없어요. 지식을 만나거나 열린 방향에서 시작해 봐요.'));
    for (const record of records) {
      const article=make('article',undefined,'work-card');
      const name=make('h4',record.title || record.hypothesis);
      article.append(make('p',[labRelations[record.type],record.status || failures[record.kind]].filter(Boolean).join(' · '),'work-provenance'),name,
        info('시작 단서',record.contextTitle));
      if (record.question && record.question!==record.title) article.append(info('질문',record.question));
      if (Array.isArray(record.parents)) article.append(info('이어진 경로',record.parents.map(parent=>parent.title || parent.id || parent.node).filter(Boolean).join(' → ')));
      if (record.inspiredBy) article.append(info('참고한 탐사',record.inspiredBy.title+' · '+workspaceSource(record.inspiredBy.source)));
      if (record.need) article.append(info('필요한 기여',record.need));
      if (record.next) article.append(info('첫걸음',record.next));
      if (record.previous) article.append(info('이어받은 질문',record.previous.question));
      if (record.frame) article.append(info('변경한 조건',record.frame));
      if (record.methods?.length) {
        const versions=new Map((record.methodVersions || []).filter(Array.isArray));
        article.append(info('적용 방법',record.methods.map(id=>`${byId(methodNotes,id)?.title || id}${versions.has(id)?' v'+versions.get(id):''}`).join(' → ')),methodReview(record));
      }
      if (record.ref) article.append(actions(button('지도에서 보기',()=>bridge.openRecord(record.ref)),
        button('여기서 이어가기',()=>setContext(bridge.fromRef(record.ref)))));
      if (record.ref) {
        const removal=make('details',undefined,'work-record-delete');
        removal.append(make('summary','이 기록 삭제'),make('p','이어진 가지나 기여가 없는 기록만 이 브라우저에서 삭제할 수 있어요.'),
          button('이 기록 삭제 확인',()=>{
            try {
              bridge.removeRecord(record.ref);
              if (!bridge.fromRef({space:context.space,node:context.node})) setContext(bridge.context());
              else render();
              notice.textContent='선택한 내 기록을 삭제했어요.';
            } catch(error) {notice.textContent=error.message;}
          }));
        article.append(removal);
      }
      container.append(article);
    }
    const frequencies=values=>{
      const count=new Map();
      for (const value of values.filter(Boolean)) count.set(value,(count.get(value)||0)+1);
      return [...count].sort((a,b)=>b[1]-a[1]).map(([name,total])=>`${name} (${total}회)`).join(' · ') || '아직 없음';
    };
    const domains=frequencies(state.meetings.map(item=>item.domain));
    const methods=frequencies(state.runs.flatMap(item=>item.methods || []).map(id=>byId(methodNotes,id)?.title));
    const views=frequencies(state.views.flatMap(item=>Object.keys(item.values || {})).map(id=>perspectiveOptions[id]?.[0]));
    const deferred=own.filter(item=>item.status==='보류' || item.kind==='hold' || item.kind==='failed').map(item=>item.title || item.hypothesis);
    const summary=make('article',undefined,'work-card');
    const importControl=make('input');
    importControl.type='file'; importControl.accept='.json,application/json';
    const importLabel=field('백업 JSON 가져오기',importControl);
    importControl.addEventListener('change',async()=>{
      const file=importControl.files[0];
      if (!file) return;
      try {
        if (file.size>2_000_000) throw Error('2MB 이하의 NOESIS 백업을 골라 주세요.');
        const count=bridge.importRecords(JSON.parse(await file.text()));
        render();
        notice.textContent=count?`충돌 없이 기록 ${count}건을 합쳤어요.`:'이미 같은 기록이 모두 있어요.';
      } catch (error) {
        notice.textContent=error instanceof SyntaxError?'올바른 JSON 파일을 골라 주세요.':error.message;
      } finally { importControl.value=''; }
    });
    summary.append(make('h4','지금까지 살펴본 방향'),info('만난 분야',domains),info('적용한 방법',methods),info('바꾼 조건',views),
      info('실패하거나 보류한 경로',deferred.join(' · ') || '아직 없음'),
      actions(button('놓친 방향 열기',()=>show('frontier')),button('로컬 기록 JSON 내보내기',bridge.exportRecords)),importLabel);
    container.append(summary);
  }

  const nav=make('nav',undefined,'work-tabs'); nav.setAttribute('aria-label','탐사 도구');
  const basicNav=actions();
  const advanced=make('details',undefined,'work-next work-advanced');
  const advancedNav=actions();
  advanced.append(make('summary','실패·탐사 방법·내 기록 보기'),advancedNav);
  nav.append(basicNav,advanced);
  const heading=make('div',undefined,'work-context');
  const panel=make('div',undefined,'work-panel');
  const notice=make('p',undefined,'work-notice'); notice.setAttribute('role','status');
  const result=make('article',undefined,'work-result'); result.hidden=true;
  const handlers={encounter:renderEncounter,perspective:renderPerspective,collision:renderCollision,frontier:renderFrontier,
    archive:renderArchive,methods:renderMethods,relay:renderRelay,records:renderRecords};
  function render() {
    clearResult(); notice.textContent='';
    const available=[...bridge.seeds.map(seed=>bridge.fromSeed(seed.id)),...bridge.records()];
    const picker=select('현재 탐사 단서',options(available),context.id);
    if (!available.some(item=>item.id===context.id)) {
      picker.control.append(new Option(context.title,context.id)); picker.control.value=context.id;
    }
    picker.control.addEventListener('change',()=>{setContext(byId(available,picker.control.value));heading.querySelector('select').focus();});
    heading.replaceChildren(picker.box,make('p',context.observation || '내가 남긴 기록에서 다시 시작해요.'),
      make('small','로컬 탐사 · 사전 예시와 브라우저 규칙으로 동작합니다.'),
      actions(button('내 단서 남기기',bridge.newSeed)));
    const toolButton=([key,title])=>{
      const item=button(title,()=>{chained=undefined;delete presets.failureRoute;delete presets.relay;pairing=undefined;show(key);});
      item.setAttribute('aria-pressed',String(active===key)); return item;
    };
    basicNav.replaceChildren(...Object.entries(tools).filter(([key])=>!advancedTools.includes(key)).map(toolButton));
    advancedNav.replaceChildren(...advancedTools.map(key=>toolButton([key,tools[key]])));
    if (advancedTools.includes(active)) advanced.open=true;
    const title=make('h3',tools[active]); title.tabIndex=-1;
    panel.replaceChildren(title);
    if (chained) panel.append(info('이전 결과에서 이어가기',chained.question));
    handlers[active](panel);
  }
  root.append(heading,nav,panel,notice,result);
  render();
  return {setContext,show,openGap};
}
