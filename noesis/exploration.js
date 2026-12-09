const explorationMethods = Object.freeze({
  perspective: '관점 전환', fusion: '이종 지식 융합', assumption: '전제 제거', purpose: '목적 역전', scale: '스케일 전환', decompose: '개념 해체', absence: '부재 탐사', counterfactual: '대안 세계 탐사', value: '가치 재발견', reverse: '역방향 탐사', evolution: '개념 진화', ripple: '연쇄 영향 탐사', serendipity: '우연의 설계', anomaly: '이상 징후 탐사', constraint: '제약의 재활용', meta: '메타 탐사'
});

const earlierDiscoverySeeds = [
  {
    id:'seabed', category:'관점 바꾸기', space:'fields', node:'fish',
    title:'물고기의 길은 누구의 하늘일까?',
    observation:'한 물고기가 해저 위를 지나간다. 위에서 보는 사람과 바닥에서 올려다보는 가상의 관찰자는 같은 움직임의 다른 부분을 알아차릴 수 있다.',
    status:'사고실험', origin:'사용자와 ChatGPT가 나눈 질문을 재구성', limit:'소라게가 실제로 무엇을 인식하는지는 확인하지 않았다.',
    routes:[
      {id:'fish-floor', method:'perspective', title:'관찰자의 눈을 바닥에 놓아보기', frame:'물고기의 경로 → 해저에서 보이는 그림자와 가려짐', question:'수영과 비행이라는 이름을 잠시 빼면, 두 위치에서 각각 무엇을 기록하게 될까?', next:'같은 영상을 위와 아래에서 본다고 상상하고, 두 관찰 기록이 일치하는 부분을 표시해봐.', status:'사고실험'},
      {id:'fish-map', method:'fusion', combines:'mobility', title:'서로 다른 몸에는 서로 다른 길이 필요할까?', frame:'관찰 위치의 차이 → 이동할 수 있는 범위의 차이', question:'같은 평면도라도 턱을 넘는 장난감과 넘지 못하는 장난감의 이동 지도는 어떻게 다를까?', next:'종이 위에 문턱을 하나 표시하고, 두 이동 조건에 맞는 경로를 각각 그려봐.', status:'미검증 가설'},
      {id:'fish-time', method:'scale', title:'1초와 하루에서 달라지는 사건', frame:'한 번의 통과 → 빛과 그림자가 반복되는 시간', question:'순간의 이동을 기록할 때와 하루 동안 같은 장소를 관찰할 때, 무엇이 중요해질까?', next:'같은 장면에서 순간 관찰이 놓치는 요소와 장시간 관찰이 놓치는 요소를 하나씩 적어봐.', status:'사고실험'}
    ]
  },
  {
    id:'doorstep', category:'놓친 문제 찾기', space:'workarounds', node:'hypothesis',
    title:'그 요령은 어떤 문제를 대신 해결하고 있을까?',
    observation:'병뚜껑이 미끄러울 때 고무장갑을 쓰는 상황을 떠올려 보자. 요령은 당사자가 따로 말하지 않은 문제의 단서가 될 수 있다.',
    status:'가상 사례', limit:'같은 행동도 습관, 선호, 힘 부족처럼 다른 이유에서 나올 수 있다.',
    routes:[
      {id:'habit-missing', method:'anomaly', title:'반복되는 한 단계가 사라지면?', frame:'평소의 습관 → 그 행동이 없을 때 관찰되는 차이', question:'고무장갑을 사용하지 않으면 미끄러짐, 통증, 시간 중 무엇이 달라질까?', next:'평소 더하는 행동 하나를 골라, 그 행동이 필요한 때와 필요 없는 때를 적어봐.', status:'미검증 가설'},
      {id:'habit-label', method:'decompose', title:'‘열기’를 여러 동작으로 나눠보기', frame:'병 열기 → 병을 고정하기·뚜껑을 잡기·돌리기', question:'병을 여는 전체 과정 중 보조 도구가 실제로 돕는 동작은 무엇일까?', next:'본인 경험에서 어려운 단계 하나와 어렵지 않은 단계 하나를 구분해봐.', status:'사고실험'},
      {id:'habit-value', method:'value', title:'귀찮은 요령에 남아 있는 가치', frame:'없애고 싶은 단계 → 자기 상황에 맞춰 조절할 수 있는 여지', question:'같은 요령을 어떤 사람은 부담으로, 어떤 사람은 더 편한 선택으로 볼까?', next:'요령을 쓰는 이유를 확인하고, 같은 방법을 없애고 싶은 사람과 유지하고 싶은 사람을 비교해봐.', status:'미검증 가설'}
    ]
  },
  {
    id:'handoff', category:'먼 분야 잇기', space:'fields', node:'seed-handoff',
    title:'교대할 때 넘겨주는 건 기록일까, 보는 법일까?',
    observation:'돌봄을 교대하는 사람과 공동 작업의 다음 주자는 모두 이전 사람에게서 상황을 이어받는다. 둘 다 끝낸 일과 함께 ‘평소와 달라서 지켜볼 것’을 전달한다고 가정해보자.',
    status:'가상 연결 후보', limit:'두 분야가 실제로 같은 방식으로 작동하는지 확인한 사례는 없다.',
    routes:[
      {id:'handoff-fusion', method:'fusion', title:'다음 사람이 알아차릴 것을 건네기', frame:'돌봄의 교대 → 여러 사람이 이어 만드는 작업', question:'업무 목록과 ‘달라진 점 한 줄’을 각각 건네면, 다음 사람이 주목하는 일이 달라질까?', next:'함께 하는 작은 작업에서 두 종류의 기록을 번갈아 건네고, 첫 확인 행동을 비교해봐.', status:'미검증 가설'},
      {id:'handoff-purpose', method:'purpose', title:'기록의 목적을 완료에서 다음 관찰로 바꾸기', frame:'지난 일의 증명 → 다음 사람이 판단할 단서', question:'기록을 받는 사람이 자기 기준으로 판단하려면 어떤 맥락을 알아야 할까?', next:'과거 기록 한 건을 골라 ‘다음에 지켜볼 것’ 한 줄로 다시 써봐.', status:'사고실험'}
    ]
  },
  {
    id:'meet', category:'실패 다시 보기', space:'fields', node:'seed-meet',
    title:'좋지 않았던 수업에서 무엇이 잘됐을까?',
    observation:'수업 중 설명 속도를 늦췄더니 진도를 못 끝냈지만, 학생들이 막힌 지점을 처음으로 설명할 수 있었다고 가정해보자.',
    status:'가상 실패 기록', limit:'상황과 결과 모두 예시다. 느린 수업의 효과를 입증한 기록은 아니다.',
    routes:[
      {id:'meet-failure', method:'value', title:'실패했던 방법을 더 짧게 써보기', frame:'수업 전체의 진도 → 막힌 지점을 찾는 짧은 시간', question:'설명 속도를 늦추는 방법이 수업 전체보다 5분 동안의 이해 점검에 더 적합할까?', next:'스스로 학습하는 과정에서 5분만 멈추고, 막힌 지점을 한 문장으로 기록해봐.', status:'미검증 가설'},
      {id:'meet-limit', method:'constraint', title:'제한된 시간을 관찰에 활용하기', frame:'없애고 싶은 시간 제약 → 어떤 막힘부터 확인할지 선택하는 조건', question:'기록할 시간이 한 문장 분량뿐이라면 서로 다른 사람은 어떤 막힘을 먼저 적을까?', next:'같은 자료를 읽은 두 사람이 각자 막힌 곳을 한 문장으로 적고 비교해봐.', status:'사고실험'}
    ]
  }
];

const explorationPrograms = {
  perspective: seed => ({ title:'보는 위치나 감각 바꾸기', frame:'익숙한 관찰자 → 이동 경로나 감각이 다른 관찰자', question:`‘${seed.excerpt}’에서 다른 위치에 있거나 다른 감각으로 보는 존재는 무엇을 먼저 알아차릴까?`, next:'같은 장면을 두 위치에서 각각 한 문장으로 묘사하고 관찰할 수 없는 부분을 표시해봐.', status:'사고실험' }),
  anomaly: seed => ({ title:'기대한 일과 실제로 본 일 나누기', frame:'설명된 현상 → 반복해서 관찰할 수 있는 차이', question:`‘${seed.excerpt}’에서 원래 일어나리라 예상한 일과 다르게 반복되는 행동은 무엇일까?`, next:'본 일 한 건과 그 일이 일어나지 않은 경우 한 건을 기록해봐.', status:'미검증 질문' }),
  assumption: seed => ({ title:'당연하게 둔 조건 하나 빼기', frame:'현재 설명 → 조건 하나를 제거한 설명', question:`‘${seed.excerpt}’의 설명에 꼭 필요하다고 여긴 조건 하나를 빼면 어떤 부분이 남을까?`, next:'조건 하나를 적고, 유지한 경우와 뺀 경우에 관찰할 차이를 예상해봐.', status:'사고실험' }),
  value: seed => ({ title:'남아 있는 쓸모 찾기', frame:'원래 목표에서의 실패 → 다른 사람이 얻을 수 있는 단서', question:`‘${seed.excerpt}’에서 원래 목표가 빗나갔어도 다시 활용할 부분이 있을까?`, next:'실패 조건을 한 줄로 남기고, 그 조건이 달라지는 상황 하나를 찾아봐.', status:'미검증 질문' }),
  reverse: seed => ({ title:'해결책에서 다른 문제로 거슬러 가기', frame:'기존 사용처 → 같은 원리로 막힌 다른 상황', question:`‘${seed.excerpt}’가 작동하는 데 꼭 필요한 동작은 무엇이며, 다른 분야의 어디에도 그 동작이 필요할까?`, next:'도구 이름을 빼고 가장 중요한 동작을 적은 뒤, 같은 동작이 필요한 사례를 찾아봐.', status:'미검증 질문' }),
  scale: seed => ({ title:'관찰할 시간이나 규모 바꾸기', frame:'현재 시간·공간 범위 → 한 단계 넓거나 좁은 범위', question:`‘${seed.excerpt}’을 한 번의 사건과 반복되는 패턴으로 각각 보면 무엇이 다르게 읽힐까?`, next:'한 사건에서 볼 것과 여러 사건에서 비교할 것을 하나씩 정해봐.', status:'사고실험' })
};

function localExplorationRoutes(text, kind) {
  const excerpt = text.length > 78 ? `${text.slice(0,78)}…` : text;
  const choices = {
    '관찰한 사례':['perspective','anomaly','scale'],
    '직접 해본 결과':['value','anomaly','assumption'],
    '기술이나 도구':['reverse','assumption','scale'],
    '실패한 시도':['value','assumption','anomaly'],
    '떠오른 생각':['perspective','assumption','reverse']
  };
  return (choices[kind] || ['perspective','assumption','scale']).map(method => ({ id:method, method, ...explorationPrograms[method]({excerpt}) }));
}
