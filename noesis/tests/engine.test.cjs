'use strict';

const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');

const sources=['exploration.js','discovery-seeds.js','knowledge.js','lab-engine.js']
  .map(file=>readFileSync('noesis/'+file,'utf8'));
runInNewContext(sources.join('\n')+`
  const context={id:'money',title:moneySeed.title};
  for (const concept of knowledge) {
    assert(concept.seeds.every(id=>explorationSeeds.some(seed=>seed.id===id)),concept.id);
    assert(concept.applies && concept.limit && concept.source);
  }
  for (const mode of Object.keys(encounters)) assert(chooseEncounter(context,mode,[],()=>.5));
  for (const [mode,role] of [['opposite','opposition'],['old','old'],['failure','failure']]) {
    assert.equal(chooseEncounter(context,mode,[],()=>.5).role,role);
  }
  const meeting=chooseEncounter(context,'similar',[],()=>.5);
  assert.notEqual(chooseEncounter(context,'similar',[{concept:meeting.id,domain:meeting.domain}],()=>.5).id,meeting.id);
  for (const strategy of Object.keys(strategies)) assert(Object.hasOwn(encounters,strategyMode(strategy,[],()=>.1)));
  const fish=explorationSeeds.find(seed=>seed.id==='seabed');
  assert.equal(transformPerspective(fish,{}),null);
  const single=transformPerspective(fish,{observer:'floor'});
  const combined=transformPerspective(fish,{observer:'floor',move:'fixed',sense:'sound'});
  assert.equal(single.source,'curated');
  assert.equal(combined.source,'local');
  assert.equal(combined.fact,single.fact);
  assert.equal(combined.comparisons.length,3);
  assert.notEqual(combined.next,single.next);
  const reward=knowledge.find(item=>item.id==='reward'), compression=knowledge.find(item=>item.id==='compression');
  const money={...context,traits:seedTraits(context)};
  assert.equal(collide(money,reward,'principle').source,'curated');
  assert.equal(collide(money,reward,'principle',compression).source,'local');
  assert.equal(collide(money,money,'principle'),null);
  assert.equal(collide(money,reward,'principle',money),null);
  for (const mode of Object.keys(collisionModes)) assert(collide(money,reward,mode).next);
  assert.equal(new Set(methodNotes.map(method=>method.id)).size,24);
  for (const method of methodNotes) assert.equal(applyMethods(context,[method.id]).status,'탐사 후보');
  assert.equal(applyMethods(context,['perspective','extreme']).methodVersions.length,2);
  const empty=hydrateLab({});
  assert(frontier(context,empty).some(gap=>gap.value==='observer'));
  empty.views.push({context:'money',values:{observer:'alien'}});
  assert(!frontier(context,empty).some(gap=>gap.value==='observer'));
  const revival=revive(sampleFailure,'change','소득이 같은 상황');
  assert.equal(revival.type,'revived_from');
  assert.equal(revival.failureId,sampleFailure.id);
  assert.equal(revive(sampleFailure,'change',' '),null);
  const old={drafts:[{id:'draft-1',text:'이전 단서',kind:'떠오른 생각'}],replies:{},branches:[
    {id:'branch-1',space:'draft-1',parent:'draft',text:'이전 가지',kind:'반례'}
  ]};
  const current={drafts:[],branches:[],replies:{},lab:hydrateLab({})};
  const merged=mergeBackup(current,old,[]);
  assert.equal(merged.count,2);
  assert.equal(mergeBackup(merged.data,old,[]).count,0);
  assert.throws(()=>mergeBackup(merged.data,{...old,drafts:[{...old.drafts[0],text:'충돌'}]},[]),/같은 ID/);
  assert.throws(()=>mergeBackup(current,{...old,drafts:[]},[]),/연결 대상/);
  assert.throws(()=>mergeBackup(current,{...old,lab:{version:99}},[]),/NOESIS/);
`,{assert});
console.log('NOESIS encounter, perspective, collision, methods, frontier, revival and backup checks passed.');
