(() => {
  'use strict';
  const api=window.DURU;if(!api)return;
  const $=id=>document.getElementById(id),esc=api.escapeHtml;
  const KEY='duru-preparedness-v1';
  const checklist=['종이 지도와 가족 연락처','직접 확인한 대피 장소와 다른 대안','식수·바로 먹는 식량','평소 복용약과 개인 필요 물품','라디오·건전지·손전등','충전기·보조배터리','신분증 사본·현금','위생용품·보온용품','어린이·고령자·장애인 이동 계획','비행기 모드에서 지도 재실행 확인'];
  let state={plan:'',checked:[],large:false,low:false,reference:null};
  function validPoint(p){return p&&Number.isFinite(p.lat)&&p.lat>=-85&&p.lat<=85&&Number.isFinite(p.lon)&&p.lon>=-180&&p.lon<=180;}
  function validate(o){if(!o||typeof o.plan!=='string'||o.plan.length>1500||!Array.isArray(o.checked)||o.checked.some(i=>!Number.isInteger(i)||i<0||i>=checklist.length)||typeof o.large!=='boolean'||typeof o.low!=='boolean'||(o.reference&&(!validPoint(o.reference)||!Number.isFinite(o.reference.timestamp))))throw Error('올바른 대비 계획 파일이 아닙니다.');return {plan:o.plan,checked:[...new Set(o.checked)],large:o.large,low:o.low,reference:o.reference?{lat:o.reference.lat,lon:o.reference.lon,timestamp:o.reference.timestamp}:null};}
  try{const stored=localStorage.getItem(KEY);if(stored)state=validate(JSON.parse(stored));}catch(_){}
  let source='manual',lastError='',section='guide';
  const guides={
    air:{name:'공습',title:'공습경보에는 가까운 대피시설로 이동',body:'경계·공습·화생방 경보의 종류와 대상 지역을 확인하세요. 공습과 침수·화학사고는 대피 장소가 다릅니다.',sections:[
      ['경계경보 · 이동을 준비할 때',['재난문자와 라디오로 대상 지역·대피 지시를 확인합니다.','평소 확인한 민방위 대피소와 출입구를 떠올리고, 곁에 준비한 가방·복용약을 챙깁니다.','이동 지원이 필요한 사람을 돕고, 현장 안내에 따라 대피 준비를 합니다.']],
      ['공습경보 · 즉시 대피할 때',['가까운 민방위 대피시설 등 지하시설로 이동합니다. 침수 위험이 있는 지하는 피합니다.','지하로 이동하기 어려우면 콘크리트 건물 안의 유리창 없는 곳으로 피합니다.','고층에서는 엘리베이터 대신 계단을 이용합니다. 짐을 더 찾느라 이동을 늦추지 않습니다.']],
      ['실외·운전 중이라면',['낙하물에 주의하며 가까운 대피시설로 이동합니다.','운전자는 공터나 도로 오른쪽에 정차하고, 키를 차량에 둔 채 안내에 따라 대피합니다.']],
      ['대피한 뒤',['라디오·재난방송을 계속 확인하고 추가 공격이나 이동 지시에 대비합니다.','경보해제 뒤에도 정부 안내를 확인합니다. 지도에 찍힌 역·학교가 지정 대피소라는 뜻은 아닙니다.']]
    ],avoid:['침수 위험 지하로 무조건 이동하지 마세요.','화생방·핵 경보를 일반 공습과 같은 상황으로 판단하지 말고 해당 공식 지시를 따르세요.'],sources:[['행정안전부 · 비상시 국민행동요령','https://www.safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=stateOfEmergency&menuSn=4']]},
    earthquake:{name:'지진',title:'흔들릴 때 보호 · 멈추면 계단으로 이동',body:'흔들리는 동안 서둘러 뛰어나가지 말고 머리와 몸을 보호하세요. 멈춘 뒤 낙하물을 살피며 이동합니다.',sections:[
      ['실내에서 흔들릴 때',['튼튼한 탁자 아래로 들어가 다리를 잡습니다. 책·방석 등으로 머리를 보호합니다.','유리창과 쓰러질 수 있는 가구에서 떨어집니다.']],
      ['흔들림이 멈춘 뒤',['전기·가스를 안전하게 차단할 수 있는지 살피고 출구를 확보합니다.','계단으로 이동합니다. 엘리베이터는 이용하지 않습니다.','가방 등으로 머리를 가리고 건물·담장과 거리를 두며 운동장·공원 같은 넓은 공간으로 대피합니다.']],
      ['장소별로 다르게 행동',['학교에서는 책상 아래에서 보호한 뒤 선생님 안내에 따라 운동장으로 이동합니다.','상점에서는 진열물에 주의하고, 극장·경기장에서는 몸을 보호하며 안내를 기다립니다.','엘리베이터 안이라면 모든 층 버튼을 누르고 먼저 열리는 층에서 내려 계단을 이용합니다.','전철에서는 손잡이를 잡고 승무원 안내를 따릅니다. 운전 중에는 비상등을 켜고 서서히 우측에 정차해 방송을 확인합니다.']],
      ['대피 후',['부상자와 주변 위험을 확인하고 구조가 필요하면 119에 위치·상황을 알립니다.','손상된 건물의 안전이 의심되면 전문가 확인 전 돌아가지 않습니다. 공식 방송으로 귀가 여부를 판단합니다.']]
    ],avoid:['흔들리는 동안 무리하게 이동하지 마세요.','해안에 있다면 지진해일 위험도 확인하고 높은 곳으로 이동해야 합니다.'],sources:[['행정안전부 · 지진 국민행동요령','https://www.safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=earthQuake&menuSn=4'],['기상청 · 지진 대피요령','https://www.weather.go.kr/w/earthquake-volcano/evacuation.do']]},
    tsunami:{name:'지진해일',title:'해안에서 벗어나 높은 곳으로 즉시 이동',body:'해안에서 진동을 느끼거나 바닷물이 갑자기 빠지거나 지진해일 특보를 접하면, 파도를 확인하러 가지 말고 대피하세요.',sections:[
      ['바로 해야 할 일',['해안과 낮은 지역을 벗어나 지진해일 긴급대피장소 또는 높은 지대로 이동합니다.','현장 대피 표지와 공식 안내를 따릅니다. 이 지도에는 고도나 지진해일 침수 예상선이 없습니다.']],
      ['높은 지대로 가기 어렵다면',['지정된 긴급대피장소를 우선 확인합니다. 피할 시간이 부족하면 튼튼한 건물 3층 이상으로 이동하도록 공식 안내합니다.','건물의 실제 피해 상태와 현장 통제를 확인합니다. 지도만 보고 어느 건물이나 안전하다고 판단하지 않습니다.']],
      ['항구·배 주변이라면',['배나 물건을 확인하러 해안으로 돌아가지 않습니다.','선박에 있는 경우 육상 보행 대피와 행동이 다릅니다. 해경·항만·선장의 안내에 따르고, 무조건 항구로 돌아오지 않습니다.']],
      ['대피한 뒤',['해일은 여러 차례, 수 시간 동안 이어질 수 있습니다. 첫 파도가 지나도 낮은 곳으로 내려가지 않습니다.','지진해일 특보 해제와 현장 복귀 안내를 확인할 때까지 대피 상태를 유지합니다.']]
    ],avoid:['해변·방파제에서 파도를 구경하거나 촬영하지 마세요.','이 앱의 가까운 장소·도보 경로가 높은 곳을 향한다는 보장은 없습니다.'],sources:[['기상청 · 지진해일 대피요령','https://www.weather.go.kr/w/earthquake-volcano/evacuation.do'],['행정안전부 · 지진해일 국민행동요령','https://www.safekorea.go.kr/safekorea-kor/em/emergency/emergency_eq3.html']]},
    flood:{name:'침수',title:'물이 들어오기 시작하면 지하에서 즉시 대피',body:'수위가 더 오를 때까지 기다리지 마세요. 지하공간과 침수 도로에 들어가지 않는 것이 우선입니다.',sections:[
      ['반지하·지하상가·지하계단',['바닥에 물이 조금이라도 차거나 하수구가 역류하면 즉시 밖으로 대피합니다.','지하계단에 물이 유입되기 시작하면 지체하지 않습니다. 어린이·고령자 등은 먼저 이동을 돕습니다.']],
      ['지하주차장',['차를 확인하거나 이동하려고 물이 들어오는 주차장에 진입하지 않습니다.','물건과 차량을 되찾으려고 내려가지 않습니다.']],
      ['도로·차량·실외',['물이 고인 지하차도와 침수 도로는 진입하지 말고 통제에 따릅니다.','이미 지하차도에 물이 차면 차량을 두고 신속히 대피합니다.','하천·계곡·해안과 급경사 주변을 피하고 침수 위험 지역에서 벗어납니다.']],
      ['평소·호우 예보 때',['지역 대피장소와 이동 방법을 알아두고 라디오·손전등·복용약 등을 준비합니다.','차량 이동과 배수로 점검은 비가 오기 전에 합니다. 비가 내리는 중 위험한 곳을 점검하러 가지 않습니다.']],
      ['이동이 어렵거나 고립됐다면',['위험 구간을 억지로 통과하지 말고 구조를 요청합니다. 건물·도로명·층·인원 등 위치 설명을 준비합니다.','지자체의 대피·복귀 안내를 확인합니다. 앱은 현재 수위나 통행 가능 여부를 모릅니다.']]
    ],avoid:['지하차도·넘치는 하천·침수된 도로에 들어가지 마세요.','공습용 지하 대피 장소를 침수 때 그대로 사용하지 마세요.'],sources:[['행정안전부 · 지하공간 침수 안전수칙','https://www.mois.go.kr/frt/bbs/type002/commonSelectBoardArticle.do?bbsId=BBSMSTR_000000000205&nttId=96368'],['행정안전부 · 호우·태풍 행동요령','https://mois.go.kr/frt/bbs/type002/commonSelectBoardArticle.do?bbsId=BBSMSTR_000000000530&nttId=117736'],['행정안전부 · 호우 국민행동요령','https://www.safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=heavyRain&menuSn=4']]},
    chemical:{name:'화학사고',title:'실내 대기와 외부 대피 지시를 먼저 구분',body:'사고 물질·누출 위치·바람에 따라 행동이 달라집니다. 공습 때처럼 가까운 지하로 일괄 이동하지 마세요.',sections:[
      ['재난문자를 받았고 실내에 있다면',['밖에서 발생한 사고이고 현재 실내에 화재·연기·누출 등 즉각적인 위험이 없다면, 별도 대피 지시 전 실내에 머물며 추가 안내를 확인합니다.','실내 대피 지시가 나오면 문·창문을 닫고 외부 공기를 들이는 공조·환풍기를 멈춥니다. 틈새·환기구 차단은 공식 안내를 따릅니다.']],
      ['실외에서 누출을 발견했다면',['현장에 접근하거나 물질을 만지지 말고 노출을 피해 멀리 이동합니다.','사고 위치와 바람 방향을 고려하되 확인하지 못한 방향을 추측해 이동하지 말고 현장 안내를 따릅니다.','위험 구역에서 벗어난 뒤 119에 위치·색·냄새·증상 등 관찰한 내용을 알립니다.']],
      ['차량 안이라면',['창문을 닫고 외부 공기가 들어오지 않게 공조를 조절합니다. 에어컨·히터를 끄고 내기순환 설정 등 공식 안내를 따릅니다.']],
      ['대피 지시가 내려지면',['재난문자·방송·경찰·지자체가 지정한 장소와 이동 방법을 따릅니다.','화학공격이 확인된 경우 공습용 지하 대피시설을 계속 쓰지 말고 비오염 지역·높은 층 실내 등 해당 지시를 따릅니다.']],
      ['노출이 의심되거나 복귀할 때',['호흡곤란 등 증상이 있으면 안전한 곳에서 구조·의료 도움을 요청하고 노출 상황을 설명합니다.','오염 우려가 있는 음식·물은 먹지 않고, 물체를 맨손으로 만지지 않습니다.','의복·소지품 오염 가능성은 대응 인력에게 알리고 오염 제거·복귀 안내를 따릅니다.']]
    ],avoid:['지도에서 풍향·오염 확산을 추정하지 마세요.','일반 마스크나 수건만으로 유해가스를 막을 수 있다고 판단하지 마세요.'],sources:[['행정안전부 · 화학사고재난 행동요령','https://safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?actsHeaderTitle=%ED%99%94%ED%95%99%EC%82%AC%EA%B3%A0%EC%9E%AC%EB%82%9C&category=chemicalAccidentDisaster&menuSn=4'],['행정안전부 · 화학공격 행동요령','https://www.safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=stateOfEmergency&menuSn=4']]}
  };
  const el=document.createElement('dialog');el.id='emergencyDialog';el.className='modal emergency-modal';
  el.innerHTML=`<div class="modal-card"><div class="modal-header"><div><span class="eyebrow">연결이 끊기기 전에</span><h2>재난 대비</h2></div><button id="closeEmergency" class="icon-button" aria-label="재난 대비 닫기">×</button></div><button id="survivalOpen"><span>생존 모드</span>상황별 지도 · GPS · 목표 방향 <b>›</b></button><p class="emergency-warning">이 지도는 경보·안전 경로·시설의 개방 상태를 확인하지 못합니다. 실제 대피에서는 재난문자·정부 재난방송·현장 통제를 우선 확인하세요.</p><div id="emergencyStatus" class="emergency-status" role="status"></div><div class="emergency-tabs" role="tablist" aria-label="재난 대비 기능"><button role="tab" data-tab="guide">행동요령</button><button role="tab" data-tab="position">위치 설명</button><button role="tab" data-tab="plan">가족·준비</button></div>
  <section id="emergency-guide" role="tabpanel"><button id="guideBack" hidden>‹ 생존 모드로</button><div class="hazard-chips">${Object.entries(guides).map(([id,g])=>`<button data-hazard="${id}">${g.name}</button>`).join('')}</div><article id="hazardGuide" class="guide-card"></article><div class="info-note"><strong>대피시설 메뉴에서 재난 유형과 주소를 확인하세요.</strong><p>지도에 표시가 없다고 주변에 시설이 없는 것은 아닙니다. 평상시에 공식 자료와 실제 입구·계단·운영 여부를 확인한 뒤 ‘내 장소’에 대안까지 저장하세요. 지도상의 지명과 일반 건물은 대피시설 인증이 아닙니다. 이 지도에는 높이 정보가 없어 높은 대피지를 판정할 수 없습니다.</p><p><a href="https://www.safekorea.go.kr/" target="_blank" rel="noopener">국민안전24에서 시설 확인 ↗ (온라인 필요)</a></p><p><a href="https://www.data.go.kr/data/15021098/standard.do" target="_blank" rel="noopener">민방위 대피시설 공개 자료 ↗</a></p></div><p class="source-date">행동요령 확인일: 2026-11-15. 오프라인 사본이며 최신 경보가 아닙니다.</p></section>
  <section id="emergency-position" role="tabpanel" hidden><div id="positionStatus" class="position-status"></div><button id="emergencyGps" class="primary-button wide">GPS 한 번 확인</button><label class="reference-choice">거리 계산 기준<select id="referenceSource"><option value="manual">직접 지정한 기준점</option><option value="gps">최근 GPS 수신 위치</option></select></label><div class="action-row"><button id="useMapCenter" class="secondary-button">지도 중심을 수동 기준점으로</button><button id="useSelected" class="secondary-button">선택 장소를 기준점으로</button></div><p class="small-note">수동 기준점은 현재 위치가 아닙니다. GPS도 수신 시각·오차를 직접 확인하세요. 오차 숫자는 기기 추정값이며 교란·잘못된 위치를 배제하지 못합니다. 표지판·주변 지형과 대조하세요. 5분 지난 GPS는 거리 계산에 사용하지 않습니다.</p><div id="referenceInfo"></div><label class="stacked-label">위치 설명 메모<textarea id="rescueNote" maxlength="500" placeholder="예: 국가지점번호 표지판 번호, 전봇대 번호표, 도로명 표지판, 건물 이름·입구, 인원·부상 상태"></textarea></label><p class="small-note">지점번호·전봇대 번호는 현장 표지판에 적힌 그대로 옮겨 적으세요. 이 앱은 국가지점번호를 계산하지 않습니다.</p><textarea id="locationCard" class="location-card" readonly aria-label="복사할 위치 설명"></textarea><button id="copyLocationCard" class="primary-button wide">위치 설명 복사</button><p class="small-note">복사만 합니다. 구조 요청이 접수되거나 위치가 자동 전송되지 않습니다. 통화·문자에는 전화망이 필요합니다.</p><div class="action-row"><a class="secondary-button emergency-call" href="tel:119">119 전화 앱 열기</a><a class="secondary-button emergency-call" href="tel:112">112 전화 앱 열기</a></div><div id="pinDistances"></div></section>
  <section id="emergency-plan" role="tabpanel" hidden><label class="stacked-label">가족 합류·연락 계획<textarea id="familyPlan" maxlength="1500" placeholder="1차/2차 합류 장소, 만나지 못했을 때의 약속, 이동 지원이 필요한 가족, 비상 연락처"></textarea></label><button id="saveFamilyPlan" class="primary-button wide">이 기기에 계획 저장</button><button id="paperPlan" class="secondary-button wide">종이·화면 캡처용 카드</button><div id="paperCard" class="paper-card" hidden></div><p class="small-note">가족에게 자동 공유되지 않습니다. 평상시에 함께 확인하고 종이로도 보관하세요.</p><div class="settings-row"><label><input type="checkbox" id="largeText">큰 글씨</label><label><input type="checkbox" id="lowPower">절전 표시</label></div><p class="small-note">절전 표시는 화면 해상도·애니메이션을 줄입니다. 밝기와 기기 절전 설정은 직접 조절하세요.</p><h3>비상 준비 확인</h3><div id="preparednessChecklist">${checklist.map((text,i)=>`<label class="checklist-row"><input type="checkbox" data-check="${i}">${text}</label>`).join('')}</div><div class="action-row"><button id="exportPlan" class="secondary-button">계획·설정 백업</button><label class="secondary-button file-label" for="importPlan">계획 불러오기</label><input id="importPlan" type="file" accept="application/json,.json" hidden></div><p class="small-note">장소·메모는 ‘더보기 → 오프라인 지도 → 내 장소 백업’에서 별도로 보관하세요. 브라우저 자료를 지우면 이 기기의 계획도 사라질 수 있습니다.</p></section></div>`;
  document.body.append(el);
  const caution=document.createElement('div');caution.className='map-caution';caution.textContent='전국 개요 · 현장 위험·통행 미확인';document.querySelector('.app').append(caution);
  const gpsBanner=document.createElement('div');gpsBanner.id='gpsBanner';gpsBanner.className='gps-banner hidden';document.querySelector('.app').append(gpsBanner);
  const north=document.createElement('div');north.className='north-marker';north.textContent='↑ N · 진북';north.title='지도 위쪽이 북쪽입니다. 기기 나침반이 아닙니다.';document.querySelector('.app').append(north);
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch(_){api.toast('저장 공간에 기록하지 못했습니다. 계획을 파일로 백업하세요.');return false;}}
  function prefs(){document.body.classList.toggle('large-text',state.large);document.body.classList.toggle('low-power',state.low||document.body.classList.contains('surviving'));$('largeText').checked=state.large;$('lowPower').checked=state.low;api.resize();}
  function time(ts){return new Date(ts).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',hour12:false});}
  function freshGps(){const p=api.state.gps;return p&&validPoint(p)&&Number.isFinite(p.timestamp)&&Date.now()-p.timestamp>=0&&Date.now()-p.timestamp<=300000?p:null;}
  function reference(){return source==='gps'?freshGps():state.reference;}
  function measure(a,b){const r=Math.PI/180,dLat=(b.lat-a.lat)*r,dLon=(b.lon-a.lon)*r;const q=Math.sin(dLat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLon/2)**2;const distance=6371000*2*Math.atan2(Math.sqrt(q),Math.sqrt(Math.max(0,1-q)));const bearing=(Math.atan2(Math.sin(dLon)*Math.cos(b.lat*r),Math.cos(a.lat*r)*Math.sin(b.lat*r)-Math.sin(a.lat*r)*Math.cos(b.lat*r)*Math.cos(dLon))*180/Math.PI+360)%360;return {distance,bearing};}
  function distanceText(m){return m<1000?`약 ${Math.round(m/10)*10} m`:`약 ${(m/1000).toFixed(1)} km`;}
  function direction(b){return ['북','북동','동','남동','남','남서','서','북서'][Math.round(b/45)%8];}
  function ageText(ts){const m=Math.max(0,Math.floor((Date.now()-ts)/60000));return m<1?'1분 이내':m<60?`${m}분 전`:m<1440?`${Math.floor(m/60)}시간 전`:`${Math.floor(m/1440)}일 전`;}
  // Every distance names its starting point so a manual point is never read as the current position.
  function baseLabel(base){return source==='gps'?`GPS 수신 위치(${ageText(base.timestamp)} 수신)`:`수동 기준점(${ageText(base.timestamp)} 지정 · 현재 위치 아님)`;}
  // A large jump between two fixes is shown as a prompt to verify, never as a verdict about jamming.
  let lastFix=null,jump=null;
  function checkJump(){const cur=api.state.gps;if(!cur||!validPoint(cur)||!Number.isFinite(cur.timestamp))return;if(lastFix&&cur.timestamp>lastFix.timestamp){const d=measure(lastFix,cur).distance,dt=(cur.timestamp-lastFix.timestamp)/1000;jump=d>500&&d>(lastFix.accuracy||0)+(cur.accuracy||0)+3*dt?{prev:lastFix,distance:d,at:cur.timestamp}:null;}if(!lastFix||cur.timestamp>lastFix.timestamp)lastFix={lat:cur.lat,lon:cur.lon,accuracy:cur.accuracy,timestamp:cur.timestamp};}
  function jumpText(){const cur=api.state.gps;if(!jump||!cur||cur.timestamp!==jump.at)return '';const mins=Math.round((jump.at-jump.prev.timestamp)/60000);return `직전 측정과 ${distanceText(jump.distance)} 차이(측정 간격 ${mins<1?'1분 이내':mins+'분'}) · 주변 표지로 확인하세요`;}
  api.addOverlay({draw({ctx,screen,project}){if(!jumpText())return;const p=screen(project(jump.prev.lon,jump.prev.lat));ctx.save();ctx.beginPath();ctx.arc(p[0],p[1],7,0,Math.PI*2);ctx.setLineDash([3,3]);ctx.strokeStyle='#7c8587';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);ctx.font='600 11px system-ui, sans-serif';ctx.textAlign='center';ctx.lineWidth=3.5;ctx.strokeStyle='#f8f7ed';ctx.strokeText('직전 GPS',p[0],p[1]-14);ctx.fillStyle='#5f6a6c';ctx.fillText('직전 GPS',p[0],p[1]-14);ctx.restore();}});
  function updateGpsBanner(){const p=api.state.gps;if(!p)return;$('gpsBanner').classList.remove('hidden');const age=Math.max(0,Math.floor((Date.now()-p.timestamp)/60000)),warn=jumpText();$('gpsBanner').textContent=`마지막 GPS ${age}분 전 · 기기 추정 오차 약 ${Math.round(p.accuracy)}m${age>=2?' · 현재 위치로 사용하지 마세요':''}${warn?' · '+warn:''}`;$('gpsBanner').classList.toggle('warn',!!warn||age>=2);api.redraw();}
  function renderPosition(){
    const gps=api.state.gps,base=reference();
    $('positionStatus').textContent=lastError||(gps?`마지막 GPS 수신 ${time(gps.timestamp)} · 기기 추정 오차 약 ${Math.round(gps.accuracy)}m${freshGps()?'':' · 오래된 위치, 새 확인 필요'}${jumpText()?' · '+jumpText():''}`:'GPS 수신 없음. 위치 권한·야외 수신 환경이 필요할 수 있습니다.');
    $('referenceSource').value=source;$('useSelected').disabled=!api.state.selected;
    $('referenceInfo').textContent=base?`거리 계산 기준: ${baseLabel(base)} · ${base.lat.toFixed(5)}, ${base.lon.toFixed(5)} · ${time(base.timestamp)}`:'유효한 기준점이 없습니다. GPS를 확인하거나 수동 기준점을 지정하세요.';
    $('locationCard').value=base?`[위치 설명 · 자동 신고 아님]\n출처: ${source==='gps'?'GPS 수신 위치':'수동 기준점 (실제 위치인지 직접 확인)'}\n위도 ${base.lat.toFixed(5)}, 경도 ${base.lon.toFixed(5)} (WGS84)\n${source==='gps'?`기기 추정 오차: 약 ${Math.round(base.accuracy)}m\n`:''}${source==='gps'&&jumpText()?`주의: ${jumpText()}\n`:''}위치 확인 시각: ${time(base.timestamp)}\n카드 작성 시각: ${time(Date.now())}\n현장 설명: ${$('rescueNote').value.trim()||'미입력'}\n이 내용은 자동 전송되지 않았습니다.`:'유효한 위치 기준이 없습니다. 위치를 확인한 뒤 설명을 작성하세요.';
    $('copyLocationCard').disabled=!base;
    const pins=api.state.pins.filter(p=>p.kind==='meeting'||p.kind==='shelter'||p.kind==='caution');
    const from=source==='gps'?'GPS 위치에서':'수동 기준점에서';
    $('pinDistances').innerHTML=`<h3>${base?`${baseLabel(base)}에서 내 장소까지의 직선거리`:'내 장소까지의 직선거리 · 기준점 없음'}</h3><p class="small-note">진북 기준 방위입니다. 선을 따라 걸으라는 뜻이 아니며, 통행 가능성·강·바다·절벽·통제구역·침수·공습 위험을 반영하지 않습니다. 이 개요 지도에는 보행 경로망이 없습니다.</p>`+(base?pins.map(p=>({p,...measure(base,p)})).sort((a,b)=>a.distance-b.distance).slice(0,12).map(({p,distance,bearing})=>`<div class="distance-item"><strong>${esc(p.n)}</strong><span>${from} 직선 ${distanceText(distance)} ·${distance<10?'같은 위치 부근':`${direction(bearing)}쪽(${Math.round(bearing)}°)`}</span><small class="distance-caveat">경로·도보시간 아님 · 강·바다·절벽·통제구역 미반영</small><small>${esc(p.kind==='caution'?'개인 주의 메모':'직접 저장한 장소')} · ${esc(p.checkedAt||'확인일 없음')}</small></div>`).join('')||'<p class="small-note">내 장소에 가족 합류·대피·주의 지점을 저장하면 여기에 표시됩니다.</p>':'');
  }
  function status(){const fileMode=!!window.IS_STANDALONE||location.protocol==='file:'||location.protocol==='content:',ready=api.state.offlineReady;const label=window.DURU_ANDROID?'앱에 포함됨':fileMode?'파일에 포함됨':ready?'이 브라우저에서 확인됨':'확인되지 않음';$('emergencyStatus').textContent=`지도 저장: ${label} · 기기 네트워크 표시: ${navigator.onLine?'연결됨 (인터넷 보장 아님)':'오프라인'}`;}
  function showSection(id){section=id;for(const p of ['guide','position','plan'])$('emergency-'+p).hidden=p!==id;for(const b of el.querySelectorAll('[data-tab]')){const active=b.dataset.tab===id;b.setAttribute('aria-selected',String(active));b.classList.toggle('active',active);}if(id==='position')renderPosition();}
  function showGuide(id){const g=guides[id];$('hazardGuide').innerHTML=`<h3>${esc(g.title)}</h3><p class="guide-first">${esc(g.body)}</p><div class="guide-jump" aria-label="행동요령 항목">${g.sections.map(([title],i)=>`<button data-guide-jump="guide-${id}-${i}">${i+1}. ${esc(title)}</button>`).join('')}</div>${g.sections.map(([title,items],i)=>`<section class="guide-section" id="guide-${id}-${i}"><h4><span>${i+1}</span>${esc(title)}</h4><ul>${items.map(text=>`<li>${esc(text)}</li>`).join('')}</ul></section>`).join('')}<aside class="guide-avoid"><h4>피해야 할 행동</h4><ul>${g.avoid.map(text=>`<li>${esc(text)}</li>`).join('')}</ul></aside><footer class="guide-sources"><strong>공식 자료를 요약한 오프라인 안내</strong><p>확인: 2026-11-15 · 최신 경보와 현장 지시가 우선합니다. 아래 원문 링크는 인터넷 연결이 필요합니다.</p>${g.sources.map(([label,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`).join('')}</footer>`;for(const b of el.querySelectorAll('[data-hazard]')){const active=b.dataset.hazard===id;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));}for(const b of $('hazardGuide').querySelectorAll('[data-guide-jump]'))b.onclick=()=>$(b.dataset.guideJump).scrollIntoView({block:'start',behavior:'auto'});}
  $('navEmergency').onclick=()=>{if(activeMode)return openSurvival();status();$('familyPlan').value=state.plan;for(const c of el.querySelectorAll('[data-check]'))c.checked=state.checked.includes(+c.dataset.check);showSection(section);el.showModal();};
  $('closeEmergency').onclick=()=>el.close();el.addEventListener('click',e=>{if(e.target===el)el.close();});
  for(const b of el.querySelectorAll('[data-tab]'))b.onclick=()=>showSection(b.dataset.tab);
  for(const b of el.querySelectorAll('[data-hazard]'))b.onclick=()=>showGuide(b.dataset.hazard);
  $('emergencyGps').onclick=()=>{if(!navigator.geolocation){lastError='이 브라우저는 GPS를 지원하지 않습니다. 수동 기준점을 사용하세요.';renderPosition();return;}lastError='GPS를 확인하고 있습니다…';renderPosition();$('locate').click();};
  window.addEventListener('duru-position',()=>{source='gps';lastError='';checkJump();updateGpsBanner();if(el.open)renderPosition();});
  window.addEventListener('duru-position-start',()=>{lastError='GPS를 확인하고 있습니다. 야외에서 최대 60초 기다린 뒤 수동 기준점도 이용할 수 있습니다.';if(el.open)renderPosition();});
  window.addEventListener('duru-position-error',e=>{lastError=e.detail;if(el.open)renderPosition();});
  $('referenceSource').onchange=()=>{source=$('referenceSource').value;renderPosition();};
  function setManual(p){if(!validPoint(p)){api.toast('유효한 좌표를 선택하세요.');return;}state.reference={lat:p.lat,lon:p.lon,timestamp:Date.now()};source='manual';persist();renderPosition();}
  $('useMapCenter').onclick=()=>setManual(api.state.center);$('useSelected').onclick=()=>setManual(api.state.selected);$('rescueNote').oninput=renderPosition;
  $('copyLocationCard').onclick=async()=>{renderPosition();try{await navigator.clipboard.writeText($('locationCard').value);$('positionStatus').textContent='위치 설명을 복사했습니다. 전송·신고 접수는 하지 않았습니다.';}catch(_){$('locationCard').focus();$('locationCard').select();$('positionStatus').textContent='텍스트를 선택했습니다. 길게 눌러 직접 복사하세요.';}};
  $('paperPlan').onclick=()=>{const card=$('paperCard');const pins=api.state.pins.filter(p=>p.kind==='meeting'||p.kind==='shelter');card.hidden=false;card.innerHTML=`<h3>가족 대비 카드 · ${esc(time(Date.now()))}</h3><p>${esc($('familyPlan').value.trim()||'계획 미입력').replace(/\n/g,'<br>')}</p>${pins.map(p=>`<p><strong>${esc(p.n)}</strong><br>${p.lat.toFixed(5)}, ${p.lon.toFixed(5)} · 개인 확인일 ${esc(p.checkedAt||'미입력')}<br>${esc(p.note||'')}</p>`).join('')}<p>가족 위치·연락처가 포함될 수 있습니다. 안전하게 보관하세요. 화면 캡처 또는 종이에 옮겨 적어 보관할 수 있습니다.</p><p>공식 대피시설·실시간 안전 판정이 아닙니다. 119 구조·구급 / 112 범죄 신고</p>`;card.scrollIntoView({block:'nearest'});};
  $('saveFamilyPlan').onclick=()=>{state.plan=$('familyPlan').value.trim();if(persist())api.toast('이 기기에 계획을 저장했습니다.');};
  $('largeText').onchange=()=>{state.large=$('largeText').checked;prefs();persist();};$('lowPower').onchange=()=>{state.low=$('lowPower').checked;prefs();persist();};
  for(const c of el.querySelectorAll('[data-check]'))c.onchange=()=>{state.checked=[...el.querySelectorAll('[data-check]:checked')].map(c=>+c.dataset.check);persist();};
  $('exportPlan').onclick=()=>{state.plan=$('familyPlan').value.trim();const text=JSON.stringify({app:'두루지도 대비계획',version:1,state},null,2);if(window.DURU_SAVE_BACKUP){window.DURU_SAVE_BACKUP('생존나침반-대비계획.json',text);return;}const blob=new Blob([text],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='생존나침반-대비계획.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);};
  $('importPlan').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>100000)throw Error('계획 파일이 너무 큽니다.');const doc=JSON.parse(await f.text());if(doc.app!=='두루지도 대비계획'||doc.version!==1)throw Error('생존나침반 대비계획 파일이 아닙니다.');const next=validate(doc.state);if(state.plan&&!confirm('현재 대비 계획과 설정을 가져온 파일로 바꿀까요? 기존 계획은 먼저 백업하는 것이 좋습니다.')){e.target.value='';return;}state=next;if(persist()){prefs();$('familyPlan').value=state.plan;for(const c of el.querySelectorAll('[data-check]'))c.checked=state.checked.includes(+c.dataset.check);api.toast('대비 계획을 불러왔습니다.');}}catch(err){api.toast(err.message);}e.target.value='';};
  setInterval(()=>{updateGpsBanner();if(el.open){status();if(section==='position')renderPosition();}},15000);
  // Situation choices stay in memory. Never infer shelter status from a facility type.
  const scenarios={...guides,water:{name:'단수'}};
  const targets=new Map();
  let activeMode='',mode='air',oldLayers=null,battery=null;
  const dashboard=document.createElement('dialog');
  dashboard.id='survival';
  dashboard.setAttribute('aria-labelledby','survivalTitle');
  dashboard.innerHTML=`<div class="survival-wrap">
    <header><h2 id="survivalTitle">생존 모드</h2><span id="survivalCharge">잔량 미확인</span><button id="survivalExit">종료</button></header>
    <div class="survival-options" role="group" aria-label="상황 선택">${Object.entries(scenarios).map(([key,g])=>`<button data-scenario="${key}">${g.name}</button>`).join('')}</div>
    <p id="survivalLimit"></p>
    <section><div class="survival-line"><strong>마지막 GPS</strong><button id="survivalGps">한 번 측정</button></div>
    <output id="survivalCoords"></output><p id="survivalAge"></p></section>
    <section><label for="survivalTarget" id="targetLabel"></label>
    <select id="survivalTarget"></select><p id="survivalBearing"></p></section>
    <div class="survival-actions"><button id="survivalGuide"></button><button id="survivalMap">지도 보기</button></div>
    <p class="survival-foot">지도 해상도와 효과를 줄였습니다. 지도에서 하단 상황 버튼을 누르면 돌아옵니다. 목표는 이번 실행 중에만 유지됩니다.</p>
  </div>`;
  document.body.append(dashboard);
  const situationButton=$('navEmergency'), navLabel=situationButton.lastChild;
  const layerIds=['showWater','showFacilities','showRail'];
  function setMode(next){
    const entering=!activeMode;
    if(activeMode==='water'&&next!=='water')layerIds.forEach((id,i)=>$(id).checked=oldLayers[i]);
    if(next==='water'&&activeMode!=='water'){
      oldLayers=layerIds.map(id=>$(id).checked);
      layerIds.forEach(id=>$(id).checked=id==='showWater');
    }
    activeMode=next;
    window.DURU_FIELD?.scenario(next);
    navLabel.textContent=next?scenarios[next].name+' 모드':'재난 대비';
    document.body.classList.toggle('surviving',!!next);
    if(entering||!next)prefs();else api.redraw();
  }
  function choices(){
    const {selected,pins}=api.state;
    return [selected,...pins].filter((p,i,list)=>validPoint(p)&&p.kind!=='caution'&&list.findIndex(q=>q&&q.lat===p.lat&&q.lon===p.lon)===i);
  }
  function refreshFix(){
    if(!dashboard.open)return;
    const p=api.state.gps, target=targets.get(mode);
    const age=p&&window.DURU_MONOTONIC&&Number.isFinite(p.fixElapsedMs)?
      window.DURU_MONOTONIC()-p.fixElapsedMs:p?Date.now()-p.timestamp:NaN;
    const usable=!lastError&&validPoint(p)&&age>=0&&age<120000&&Number.isFinite(p.accuracy)&&!jumpText();
    $('survivalCoords').textContent=validPoint(p)?p.lat.toFixed(5)+', '+p.lon.toFixed(5):'수신 기록 없음';
    $('survivalAge').textContent=[lastError,validPoint(p)?
      (usable?ageText(Date.now()-age):'현재 위치로 사용 불가')+' · 추정 오차 '+Math.round(p.accuracy)+' m':!lastError?'필요할 때만 위치를 측정하세요.':'',jumpText()].filter(Boolean).join(' · ');
    let message='지도에서 장소를 누르거나 저장한 장소를 선택하세요.';
    if(target){
      message='거리와 방향을 보려면 GPS를 다시 측정하세요.';
      if(usable){
        const {distance,bearing}=measure(p,target);
        message=distance<=Math.max(p.accuracy,5)?'GPS 오차 범위 안 · 현장에서 위치 확인':
          '직선 '+distanceText(distance)+' · 진북 기준 '+Math.round(bearing)%360+'° · 경로 아님';
      }
    }
    $('survivalBearing').textContent=message;
    $('survivalCharge').textContent=battery&&Number.isFinite(battery.level)?'배터리 '+Math.round(battery.level*100)+'%':'잔량 미확인';
  }
  function renderMode(){
    setMode(mode);
    for(const button of dashboard.querySelectorAll('[data-scenario]'))button.setAttribute('aria-pressed',String(button.dataset.scenario===mode));
    const water=mode==='water';
    $('survivalLimit').textContent=['air','earthquake','tsunami'].includes(mode)?'대피시설에서 해당 유형을 검색하세요. 운영·진입 여부와 현장 위험은 확인되지 않습니다.':water?'급수시설을 강조합니다. 급수·음용 여부는 현장 확인이 필요합니다.':
      ({flood:'고도·실시간 침수 자료 없음',chemical:'오염 범위·풍향 자료 없음'})[mode]+' · 직접 지정한 목표만 강조합니다. 안전 여부는 미확인입니다.';
    $('survivalGuide').textContent=water?'급수시설 찾기':'행동요령';
    $('targetLabel').textContent=scenarios[mode].name+' 시 목표';
    const points=choices(),saved=targets.get(mode);
    if(saved&&!points.some(p=>p.lat===saved.lat&&p.lon===saved.lon))points.push(saved);
    const input=$('survivalTarget');
    input.replaceChildren(new Option('목표 지정 안 함',''));
    for(const [i,p] of points.entries())input.add(new Option(p.n+' · '+p.lat.toFixed(4)+', '+p.lon.toFixed(4),String(i)));
    const index=points.findIndex(p=>p.lon===saved?.lon&&p.lat===saved?.lat);

    input.value=index<0?'':String(index);
    input.onchange=()=>{
      if(input.value==='')targets.delete(mode);
      else targets.set(mode,{...points[+input.value]});
      refreshFix();api.redraw();
    };
    refreshFix();
  }
  function openSurvival(){
    if(el.open)el.close();
    dashboard.showModal();
    clearInterval(fixTimer);fixTimer=setInterval(refreshFix,5000);
    dashboard.scrollTop=0;
    renderMode();
    if(!battery&&navigator.getBattery)navigator.getBattery().then(b=>{battery=b;refreshFix();}).catch(()=>{});
  }
  $('survivalOpen').onclick=openSurvival;
  $('guideBack').onclick=openSurvival;
  el.addEventListener('close',()=>{$('guideBack').hidden=true;});
  for(const b of dashboard.querySelectorAll('[data-scenario]'))b.onclick=()=>{mode=b.dataset.scenario;renderMode();};
  $('survivalGps').onclick=()=>{
    if(!navigator.geolocation||(!isSecureContext&&!location.protocol.startsWith('file'))){
      lastError='이 환경에서 GPS를 사용할 수 없습니다.';refreshFix();return;
    }
    $('locate').click();
  };
  $('survivalMap').onclick=()=>{
    dashboard.close();
    const p=targets.get(mode);
    if(p)api.focusPoint(p,14);
    else if(mode==='water'&&api.state.camera.z<12)api.toast('동네를 확대하면 급수시설이 표시됩니다.');
  };
  $('survivalExit').onclick=()=>{dashboard.close();setMode('');};
  $('survivalGuide').onclick=()=>{
    dashboard.close();
    if(mode==='water'){$('waterOpen').click();return;}
    $('familyPlan').value=state.plan;
    for(const c of el.querySelectorAll('[data-check]'))c.checked=state.checked.includes(+c.dataset.check);
    status();showSection('guide');showGuide(mode);el.showModal();
    $('guideBack').hidden=false;
    $('guideBack').scrollIntoView({block:'start'});
    $('guideBack').focus({preventScroll:true});
  };
  for(const event of ['duru-position','duru-position-start','duru-position-error'])window.addEventListener(event,refreshFix);
  document.addEventListener('visibilitychange',refreshFix);
  let fixTimer;
  dashboard.addEventListener('close',()=>clearInterval(fixTimer));

  api.addOverlay({draw({ctx,project,screen}){
    const target=targets.get(activeMode);
    if(!target)return;
    const [x,y]=screen(project(target.lon,target.lat));
    ctx.save();
    ctx.beginPath();ctx.arc(x,y,22,0,2*Math.PI);
    ctx.strokeStyle='white';ctx.lineWidth=8;ctx.stroke();
    ctx.strokeStyle='#006a65';ctx.lineWidth=4;ctx.stroke();
    ctx.fillStyle='#003e3b';ctx.fillRect(x-37,y+24,74,24);
    ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 12px system-ui';
    ctx.fillText(scenarios[activeMode].name+' 목표',x,y+40,70);ctx.restore();
  }});
  showGuide('air');prefs();window.DURU_PREP={measure,validate,get state(){return {...state};}};
})();
