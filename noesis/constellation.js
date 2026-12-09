const constellations = [
  ['일상', '#8aeecc', ['생활 속 요령|병뚜껑|통근|빨래|장보기', '익숙함|기다림|반복되는 실수|낯선 도구|습관', '돌봄|약속|도움 요청|교대 기록|기다려주기', '몸의 감각|냄새|온도|손의 힘|균형', '집과 공간|조명|가구|사생활|문턱']],
  ['예술', '#f7abce', ['감각 바꾸기|촉각 그림|소리 풍경|색과 감정|보이지 않는 춤', '이야기|빠진 화자|열린 결말|기억|시점', '표현 실험|그림자|침묵|콜라주|우연한 발견', '놀이|즉흥|새 규칙|실패의 재미|규칙 바꾸기', '만드는 일|재료의 한계|버린 스케치|공동 저작|낯선 관객']],
  ['자연', '#92d5ff', ['다른 생물의 시야|물고기와 소라게|야행성|진동 감각|긴 시간', '공존|상리 공생|우연한 협력|자원 공유|돌봄', '변화에 적응하기|계절|도시 생태|변이|이동', '숲과 바다|조류|바람길|숲의 가장자리|그림자', '규모 바꾸기|하루와 백 년|개체와 무리|물웅덩이|대륙']],
  ['배움', '#b4b0ff', ['아직 모르는 질문|내가 아는 것|알아차리지 못한 것|호기심|처음 묻기', '설명|비유|모국어|재설명|말보다 손짓', '실패하기|온도 낮추기|아무도 묻지 않음|실수 기록|다른 목표', '동료에게 배우기|역할 바꾸기|공동 관찰|교대 기록|가르치면서 배우기', '오래 남는 것|졸업 후 10년|기억|되풀이|습관']],
  ['공동체', '#ffd491', ['함께 결정하기|빠진 사람|침묵|동시에 모이지 않기|역할 바꾸기', '모르는 사람의 협업|첫 기여|돌아온 결과|공동 저작|질문 건네기', '사람과 환경|낯선 장소|결정권|비용을 지는 사람|도움 요청', '공유의 경계|기록 거두기|동의|익명성|사생활', '가치의 기준|공정함|편안함|자기 선택|무엇을 세지 않을까']],
  ['미래', '#f6a48d', ['아직 지을 수 없는 것|기술 없이 시도|작은 실험|다른 조건|원형 만들기', '오랜 시간|과거의 쓰임|지금의 흔적|느리게 실패하기|긴 시간', '기억과 망각|지울 수 있는 것|다시 보는 실패|기록의 책임|알려주지 않기', '목표를 뒤집기|잘못된 질문|관점 바꾸기|가치의 이동|무엇을 세지 않을까', '뜻밖의 사용법|버린 스케치|누군가의 우회|새로운 참가자|조건 바꾸기']],
  ['기술', '#88d9ef', ['AI와 함께 묻기|좋은 질문|사용자의 가정|낯선 관점|첫 시도', '사람과 도구|자동화|작업 대기|병목 밖 보기|낯선 도구', '지식의 이동|개념 연결|공동 관찰|현장 실험|닫힌 자료', '그래프와 이야기|생각의 계보|반례|공동 저작|기록 거두기', '손으로 검증하기|쉬운 반증|다른 조건|해보고 난 뒤|돌아온 결과']],
  ['가치', '#d7b5ff', ['말하기 전의 판단|불편인가 요령인가|관점 바꾸기|누가 빠졌나|이름의 힘', '기준을 바꾸기|낭비|실패의 재미|희소성|공정함', '달리 써보기|사용자가 바뀌는 순간|우회 행동|새로운 목적|자원 공유', '그만두는 지혜|반례|오래된 가설|보존할 실패|다른 목표', '상상과 구현|만든 사람의 발견|작은 실험|누군가의 첫걸음|새 규칙']]
];

function addConstellations(space) {
  const prior = new Map();
  const add = (node, parent) => {
    space.nodes.push(node);
    space.edges.push([parent, node.id]);
  };
  const hubPins = [[-460,-283],[92,-350],[454,-244],[548,116],[321,355],[-110,383],[-475,265],[-581,5]];
  const isFields = space.focus === 'change';
  const base = space.nodes.find(node => node.id === space.focus);
  const baseX = base.x, baseY = base.y;
  space.nodes.forEach(node => {
    node.x = (node.x - baseX) * 5.2;
    node.y = (node.y - baseY) * 5.2;
    if (node === base) { node.origin = true; }
  });
  const second = space.nodes.find(node => node.id === (isFields ? 'first' : 'origin'));
  const guides = space.nodes.filter(node => node !== base && node !== second);
  const angles = [-2.42, -.87, .63, 2.15];
  second.x = -18;
  second.y = -113;
  guides.forEach((node,i) => { node.x = Math.cos(angles[i]) * 147; node.y = Math.sin(angles[i]) * 147; });
  for (const [i, [name, color, branches]] of constellations.entries()) {
    const angle = Math.atan2(hubPins[i][1], hubPins[i][0]);
    const [x, y] = hubPins[i];
    const id = `hub-${i}`;
    const hub = {id, x, y, color, level:1, kind:'탐사 갈래', title:name, body:`${name}에서 시작한 질문들이 다른 분야의 생각과 만나는 갈래야.`, evidence:'탐색을 보여주기 위해 구성한 예시', next:'가까운 점 하나를 열어 다른 주제와 어떻게 이어지는지 살펴봐.'};
    add(hub, guides[i % guides.length].id);
    branches.forEach((branch, j) => {
      const [title, ...leaves] = branch.split('|');
      const direction = angle + (j - 2) * .95;
      const distance = 89 + (j % 2) * 24;
      const bx = x + Math.cos(direction) * distance;
      const by = y + Math.sin(direction) * distance;
      const branchId = `${id}-${j}`;
      add({id:branchId, x:bx, y:by, color, level:2, kind:'이어진 질문', title, body:`${name}에서 살펴볼 수 있는 방향 중 하나야. 이 주제를 떠올리게 하는 네 경험이 있다면 한 줄을 보태봐.`, evidence:'탐사 지도 예시', next:`“${title}”에서 평소와 다르게 본 장면은 무엇이었어?`}, id);
      leaves.forEach((word, k) => {
        const a = direction + (k - 1.5) * .94;
        const depth = 34 + (k % 2) * 22;
        const leaf = {id:`${branchId}-${k}`, x:bx + Math.cos(a) * depth, y:by + Math.sin(a) * depth, color, level:3, kind:'생각의 단서', title:word, body:`‘${title}’에서 이어진 단서야. 다른 상황에서 만난 ‘${word}’의 경험을 보태면 여기서 새 갈래를 시작할 수 있어.`, evidence:'탐사 지도 예시', next:'이 단서를 구체적인 장면으로 설명해봐. 누가 어디에서 무엇을 했어?'};
        add(leaf, branchId);
        const match = prior.get(word);
        if (match) space.edges.push([match.id, leaf.id, 'related']);
        else prior.set(word, leaf);
      });
    });
  }
}

function constellationView(canvas, onSelect, onZoom) {
  const ctx = canvas.getContext('2d');
  const camera = {x:0, y:0, scale:1};
  const pointers = new Map();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let scene;
  let index = new Map();
  let selected;
  let hovered;
  let width = 0;
  let height = 0;
  let zoomFloor = .19;
  let gesture;
  let moved = false;
  let frame;
  let flight;

  const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
  const project = node => ({x:(node.x-camera.x)*camera.scale+width/2, y:(node.y-camera.y)*camera.scale+height/2});
  const point = event => { const box = canvas.getBoundingClientRect(); return {x:event.clientX-box.left, y:event.clientY-box.top}; };
  const stars = Array.from({length:280},(_,i)=>({x:((i*7919+151)%10007)/10007,y:((i*i*1291+i*149)%10133)/10133,r:i%17===0?1.48:.58,alpha:.14+i%7*.083}));
  const colorOf = node => node.color || (node.className?.includes('evidence') ? '#a4f7cc' : node.className === 'open' ? '#ddbdff' : '#d4e9ff');
  const sizeOf = node => node.origin ? 6 : node.level===1 ? 4.3 : node.level===3 ? 1.75 : node.level===2 ? 2.65 : 3.3;
  const glowCache = new Map();

  function glow(color) {
    if (glowCache.has(color)) return glowCache.get(color);
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const g = sprite.getContext('2d');
    const gradient = g.createRadialGradient(32,32,0,32,32,32);
    gradient.addColorStop(0,color);
    gradient.addColorStop(.2,`${color}98`);
    gradient.addColorStop(.52,`${color}24`);
    gradient.addColorStop(1,`${color}00`);
    g.fillStyle = gradient;
    g.fillRect(0,0,64,64);
    glowCache.set(color,sprite);
    return sprite;
  }

  function requestDraw() { if (!frame) frame = requestAnimationFrame(draw); }

  function draw(now) {
    frame = 0;
    if (!width || !height || !scene) return;
    if (flight) {
      const p = clamp((now-flight.at)/340,0,1);
      const ease = 1-(1-p)**3;
      for (const key of ['x','y','scale']) camera[key] = flight.from[key]+(flight.to[key]-flight.from[key])*ease;
      if (p === 1) flight = null;
      else requestDraw();
    }
    ctx.clearRect(0,0,width,height);
    for (const star of stars) {
      const x = ((star.x*width-camera.x*.045)%width+width)%width;
      const y = ((star.y*height-camera.y*.045)%height+height)%height;
      ctx.fillStyle = `rgba(210,233,255,${star.alpha})`;
      ctx.beginPath(); ctx.arc(x,y,star.r,0,Math.PI*2); ctx.fill();
    }
    const positions = new Map(scene.nodes.map(node=>[node.id,project(node)]));
    const edgeColors={reframes:'#a0cbff',combines:'#ceb2f8',contradicts:'#f5a5a1',revived_from:'#ffd196',assists:'#a4dfc1',proposed_connection:'#ccb5e8'};
    for (const [a,b,style,,type] of scene.edges) {
      const from = positions.get(a);
      const to = positions.get(b);
      if (!from || !to) continue;
      const active = a===selected || b===selected;
      ctx.strokeStyle = edgeColors[type] || (active ? '#cfe9fcbb' : style==='related' ? '#ad9cde61' : '#89acd36b');
      ctx.lineWidth = active ? 1.35 : .68;
      ctx.setLineDash(type==='proposed_connection' || style==='open' ? [2,5] : style==='related' ? [5,4] : []);
      ctx.beginPath(); ctx.moveTo(from.x,from.y); ctx.lineTo(to.x,to.y); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (const node of scene.nodes) {
      const {x,y} = positions.get(node.id);
      if (x < -65 || y < -65 || x > width+65 || y > height+65) continue;
      const active = node.id===selected || node.id===hovered;
      const radius = sizeOf(node) * clamp(camera.scale**.35,.72,1.45) + (active ? 1.3 : 0);
      const color = colorOf(node);
      const aura = radius * (scene.personal ? 5.5 : active ? 9 : node.level===3 ? 5 : 8);
      ctx.drawImage(glow(color),x-aura/2,y-aura/2,aura,aura);
      ctx.fillStyle = active && !scene.personal ? '#ffffff' : color;
      ctx.beginPath(); ctx.arc(x,y,radius,0,Math.PI*2); ctx.fill();
      if (active) {
        ctx.strokeStyle = `${color}dc`; ctx.lineWidth = 1.15;
        ctx.beginPath(); ctx.arc(x,y,radius+5,0,Math.PI*2); ctx.stroke();
      }
    }
    const labels = scene.nodes.filter(node => node.id===selected || node.id===hovered || node.origin || node.level===1 || (camera.scale >= .75 && !node.level) || (camera.scale >= .93 && node.level===2) || (camera.scale >= 1.65 && node.level===3));
    labels.sort((a,b)=> (b.id===selected || b.id===hovered ? 9 : b.origin ? 8 : b.level===1 ? 7 : 4-(b.level||0)) - (a.id===selected || a.id===hovered ? 9 : a.origin ? 8 : a.level===1 ? 7 : 4-(a.level||0)));
    const occupied = [];
    for (const node of labels) {
      const {x,y} = positions.get(node.id);
      if (x < 10 || y < 12 || x > width-10 || y > height-23) continue;
      const active = node.id===selected || node.id===hovered;
      const text = node.title.length>24 ? `${node.title.slice(0,24)}…` : node.title;
      ctx.font = `${active || node.level===1 ? '700' : '500'} ${active ? 14 : node.level===3 ? 11 : 13}px "Malgun Gothic", system-ui, sans-serif`;
      const half = ctx.measureText(text).width/2 + 4;
      const cx = clamp(x,half,width-half);
      const bounds = {a:cx-half,b:cx+half,c:y+7,d:y+28};
      if (!active && occupied.some(r=>bounds.a<r.b && bounds.b>r.a && bounds.c<r.d && bounds.d>r.c)) continue;
      occupied.push(bounds);
      ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round';
      ctx.lineWidth = 4; ctx.strokeStyle = '#080d22ec'; ctx.strokeText(text,cx,y+11);
      ctx.fillStyle = active ? (scene.personal ? '#ddd1ed' : '#fff') : node.level===1 ? colorOf(node) : '#d9e7ff'; ctx.fillText(text,cx,y+11);
    }
    onZoom(`${Math.round(camera.scale*100)}%`);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width; height = rect.height;
    const ratio = Math.min(devicePixelRatio || 1,2);
    canvas.width = Math.round(width*ratio); canvas.height = Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    requestDraw();
  }

  function fly(to, animate=true) {
    if (animate && !reducedMotion.matches) flight = {from:{...camera},to,at:performance.now()};
    else { flight = null; Object.assign(camera,to); }
    requestDraw();
  }

  function fit(animate=true) {
    if (!scene) return;
    const xs = scene.nodes.map(node=>node.x), ys = scene.nodes.map(node=>node.y);
    const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
    const scale = Math.max(.005, Math.min((width-34)/Math.max(150,right-left),(height-63)/Math.max(130,bottom-top),1.45));
    zoomFloor = Math.min(.19,scale*.6);
    fly({x:(left+right)/2,y:(top+bottom)/2,scale},animate);
  }

  function zoomAt(factor, p) {
    flight = null;
    const next = clamp(camera.scale*factor,zoomFloor,3.5);
    camera.x += (p.x-width/2)*(1/camera.scale-1/next);
    camera.y += (p.y-height/2)*(1/camera.scale-1/next);
    camera.scale = next;
    requestDraw();
  }

  function hit(p) {
    let closest;
    let limit = 24;
    for (const node of scene?.nodes || []) {
      const q = project(node);
      const distance = Math.min(Math.hypot(q.x-p.x,q.y-p.y), (node.level===1 || node.origin) ? Math.hypot((q.x-p.x)*.55,q.y+16-p.y) : Infinity);
      if (distance < limit) { limit=distance; closest=node; }
    }
    return closest;
  }

  function track() {
    const [a,b] = [...pointers.values()];
    if (!a) return null;
    return b ? {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))} : a;
  }

  canvas.addEventListener('wheel',event=>{ event.preventDefault(); zoomAt(Math.exp(-clamp(event.deltaY,-160,160)*.0028),point(event)); },{passive:false});
  canvas.addEventListener('pointerdown',event=>{
    if (event.pointerType==='mouse' && event.button!==0) return;
    flight=null;
    if (!pointers.size) moved=false;
    pointers.set(event.pointerId,point(event));
    if (pointers.size>1) moved=true;
    gesture=track();
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    const p=point(event);
    if (!pointers.has(event.pointerId)) {
      hovered=hit(p)?.id;
      canvas.style.cursor=hovered?'pointer':'grab'; requestDraw(); return;
    }
    pointers.set(event.pointerId,p);
    const next=track();
    const dx=next.x-gesture.x, dy=next.y-gesture.y;
    if (!moved && Math.hypot(dx,dy)<4) return;
    moved=true;
    canvas.style.cursor='grabbing';
    if (next.span && gesture.span) zoomAt(next.span/gesture.span,gesture);
    camera.x-=dx/camera.scale; camera.y-=dy/camera.scale;
    gesture=next; requestDraw();
  });
  function endPointer(event) {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (!pointers.size && !moved && event.type==='pointerup') {
      const node=hit(point(event));
      if (node) onSelect(node.id);
    }
    gesture=track();
    canvas.style.cursor='grab';
  }
  canvas.addEventListener('pointerup',endPointer);
  canvas.addEventListener('pointercancel',endPointer);
  canvas.addEventListener('lostpointercapture',endPointer);
  canvas.addEventListener('pointerleave',()=>{ hovered=null; requestDraw(); });
  canvas.addEventListener('keydown',event=>{
    const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    const delta=offsets[event.key];
    if (delta) { event.preventDefault(); flight=null; camera.x+=delta[0]*70/camera.scale; camera.y+=delta[1]*70/camera.scale; requestDraw(); }
    else if (['+','=','-','0'].includes(event.key)) { event.preventDefault(); if(event.key==='0') fit(); else zoomAt(event.key==='-' ? .77 : 1.3,{x:width/2,y:height/2}); }
  });
  new ResizeObserver(resize).observe(canvas);

  return {
    load(next,id) { const changed=next!==scene; scene=next; index=new Map(scene.nodes.map(node=>[node.id,node])); selected=id; hovered=null; resize(); if (changed) fit(false); },
    select(id) { selected=id; requestDraw(); },
    focus(id) { const node=index.get(id); if(node) fly({x:node.x,y:node.y,scale:Math.max(camera.scale,1.34)}); },
    zoom(factor) { zoomAt(factor,{x:width/2,y:height/2}); },
    fit,
    refresh() { resize(); },
    pointFor(id) { const node=index.get(id); return node && project(node); }
  };
}
