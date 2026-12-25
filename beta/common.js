/* 냥서치 게임방 공통 코드: 모든 게임이 같은 코인·경험치·레벨을 써요.
   냥서치(index.html)와 같은 저장소 키, 같은 레벨 공식을 지켜야 해요. 바꿀 때는 둘 다 고쳐요.
   소리: NY.sound.open(닫힐 때)로 음량 창을 열고, NY.sound.on((음악,효과음)=>…)으로 바뀔 때 알림을 받아요. NY.sound.bgm()·sfx()는 지금 크기(0~1).
   음량을 이걸로 바꾼 게임은 nyang-mute를 직접 읽고 쓰지 않아요. 단추 그림은 NY.sound.icon('vol'|'bgm'|'sfx'|'bgm0'|'sfx0'), 창이 떠 있는지는 NY.sound.isOpen.
   캣타워 단추: 타이틀 단추에 onclick을 달기 전에 NY.towerBtn('옛 단추 id') 한 줄. 뒤로가기: NY.back(()=>{게임 창을 닫거나 그만둘지 물었으면 return true; 타이틀이면 return false}) 한 줄 (부른 게임에서만 켜져요). */
(function(){
  const BETA=location.pathname.startsWith('/beta/');
  const KEY=BETA?'nyang-beta-v1':'nyang-puzzle-v1';
  // 레벨 L에서 L+1로 가려면 50+25(L-1) 경험치 (냥서치와 같아요)
  const lvAt=L=>50*(L-1)+25*(L-1)*(L-2)/2;
  const lvOf=x=>{let L=1;while(L<999&&lvAt(L+1)<=(x|0))L++;return L};
  const OLDT={"백 마리의 출근길": "백 번의 출근길", "대포 입문": "등반 입문", "대포 단골": "등반 단골", "포격 대장": "등반 대장", "달에 닿은 포수": "달에 닿은 등반가", "구름 위의 포수": "구름 위의 등반가", "퐁퐁 새내기": "맞추기 입문", "퐁퐁 콤보냥": "콤보 메이커", "퐁퐁 반짝냥": "2천점 돌파", "퐁퐁 단골손님": "맞추기 단골", "퐁퐁 폭탄냥": "폭발 전문가", "퐁퐁 콤보왕": "콤보 마스터", "퐁퐁 전설냥": "맞추기 명인", "새내기 뚱냥 집사": "키우기 입문", "말랑 뚱냥": "천점 돌파", "턱시도 뚱냥 집사": "턱시도 육성가", "성실한 뚱냥 집사": "꾸준한 집사", "포동포동 뚱냥": "3천점 돌파", "통통 뚱냥 박사": "노련한 육성가", "뚱냥왕의 친구": "왕을 키운 집사", "냥슝 새내기": "등반 입문", "거실 냥슝대장": "거실 정복자", "생선 되찾은 냥슝": "생선 탈환", "별 줍는 냥슝": "별 수집가", "와르르 별빛냥": "별빛 수집가", "한 방 냥슝": "한 발의 명수", "찍찍단 천적냥": "쥐잡이 명사수", "와르르 단골냥": "등반 단골", "첫 질주": "첫 100m", "골목 질주냥": "골목 러너", "바람 가르는 질주": "바람의 러너", "질주의 전설": "1km 러너", "생선 질주 수집가": "생선 수집가", "동네 한 바퀴 질주": "동네 한 바퀴", "쉬지 않는 질주냥": "장거리 러너", "매일매일 질주": "꾸준한 러너", "방 꾸미기 새내기": "첫 인테리어", "방 물건 수집가": "소품 수집가", "포근포근 방 장인": "인테리어 장인", "꿈의 방 건축냥": "드림 하우스", "방 손님 맞이꾼": "손님맞이", "손님 북적 방": "만석의 방", "방 밥당번": "성실한 밥당번"};
  function load(){
    let P={};try{P=JSON.parse(localStorage.getItem(KEY+'-prefs')||'{}')||{}}catch(e){}
    if(typeof P!=='object'||Array.isArray(P))P={};
    P.coins=P.coins|0;
    if(P.xp==null){let st=0;try{Object.values(P.sc||{}).forEach(v=>st+=v|0)}catch(e){}P.xp=(P.solved|0)*10+(P.perfect|0)*5+st*10}
    // 게임별 경험치: 처음에는 지금까지의 경험치를 모두 냥서치 것으로 쳐요
    if(!P.gxp||typeof P.gxp!=='object')P.gxp={search:P.xp|0};
    // 바뀐 칭호 이름(2026-12)
    if(P.gtitle&&OLDT[P.gtitle])P.gtitle=OLDT[P.gtitle];
    return P;
  }
  // 다른 게임의 변경을 덮어쓰지 않게, 저장 직전에 다시 읽고 바뀐 값만 더해요
  function update(fn){
    const P=load();fn(P);
    try{localStorage.setItem(KEY+'-prefs',JSON.stringify(P));localStorage.setItem(KEY+'-at',String(Date.now()))}catch(e){}
    return P;
  }
  // 경험치를 더하고, 레벨이 오르면 코인 보상(10+5L)을 줘요
  // 경험치는 종합 레벨과 그 게임 레벨에 함께 쌓여요
  // 짝꿍 보너스·켜 둔 공용 아이템·선물은 plus.js가 정해요. 돌려주는 값: bc 더 받은 코인, bx 더 받은 경험치, gift 선물(없으면 null), why 보너스 이유
  function reward(P,coins,xp,game,lost){
    const plus=window.NYP?NYP.game(P,coins,xp,game,lost):{bc:0,bx:0,gift:null,why:[]};coins+=plus.bc;xp+=plus.bx;
    const lv0=lvOf(P.xp);P.xp=(P.xp|0)+xp;const lv1=lvOf(P.xp);
    let up=0;for(let L=lv0+1;L<=lv1;L++)up+=10+5*L;
    let g0=0,g1=0,gup=0;
    if(game){P.gxp=P.gxp||{};g0=lvOf(P.gxp[game]);P.gxp[game]=(P.gxp[game]|0)+xp;g1=lvOf(P.gxp[game]);for(let L=g0+1;L<=g1;L++)gup+=5+2*L}
    P.coins=(P.coins|0)+coins+up+gup;
    if(game){P.gst=P.gst&&typeof P.gst==='object'?P.gst:{};const g=P.gst[game]=P.gst[game]&&typeof P.gst[game]==='object'?P.gst[game]:{};
      g.n=(g.n|0)+1;g.coins=(g.coins|0)+coins+gup;g.xp=(g.xp|0)+xp;g.last=Date.now()}   // 게임별 기록: 판 수, 번 코인, 경험치
    return{lv0,lv1,up,g0,g1,gup,...plus};
  }
  const xpInfo=x=>{const L=lvOf(x),a=lvAt(L),b=lvAt(L+1);return{L,cur:(x|0)-a,need:b-a,pct:Math.round(((x|0)-a)/(b-a)*100)}};
    const GAMES={search:'냥서치',pang:'골골 삼총사',merge:'말랑 뚱냥',room:'귤이네 방',jump:'폴짝 캣타워',run:'거기 서, 쥐!',factory:'낮잠 공장'};

  /* ---------- 캣타워 창: 냥서치의 출석·랭킹·선물함·옵션 화면을 투명한 창으로 띄워요 ----------
     kind: att | rank | gift | opt | notes, g: 랭킹 게임(total|search|pang|merge|jump|run|room) */
  function svc(kind,o={}){
    if(document.getElementById('nysvc'))return;
    const base=o.base!=null?o.base:'../';
    const w=document.createElement('div');w.id='nysvc';
    w.style.cssText='position:fixed;inset:0;z-index:9999;background:#2a160840;display:grid;place-items:center';
    w.innerHTML='<div style="font:400 18px Jua,sans-serif;color:#fff;text-shadow:0 2px 6px #0008">불러오는 중…</div>';
    const f=document.createElement('iframe');f.title='묘한오락실';f.src=base+'search/?svc='+kind+(o.g?'&g='+o.g:'')+(o.auto?'&auto=1':'');
    if(o.auto){w.style.background='transparent';w.style.pointerEvents='none';f.style.pointerEvents='none';w.firstChild.textContent=''}
    f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:transparent;opacity:0;transition:opacity .15s';
    f.setAttribute('allowtransparency','true');w.append(f);document.body.append(w);
    const done=()=>{removeEventListener('message',on);w.remove();o.onclose&&o.onclose()};
    const on=e=>{if(e.origin!==location.origin||e.source!==f.contentWindow)return;const m=e.data&&e.data.ny;
      if(m==='ready'){f.style.opacity='1';w.style.background='transparent';w.style.pointerEvents='';f.style.pointerEvents='';w.firstChild&&w.firstChild.remove()}
      if(m==='close')done()};
    addEventListener('message',on);w._done=done;
    setTimeout(()=>{if(w.isConnected&&f.style.opacity!=='1'){if(o.auto)return done();f.style.display='none';w.firstChild.textContent='열지 못했어요 · 눌러서 닫기';w.onclick=done}},12000);
  }

  /* ---------- 게임별 상점 · 칭호 · 기록 ----------
     NY.panel.init(game,{shop,ach,rec,dia:[{id,name,desc}]}) (dia는 상점 맨 아래 '준비 중' 상품) 뒤에 NY.panel.open('shop'|'ach'|'rec'), 상점 물건은 NY.inv / NY.use 로 써요.
     shop: [{id,name,desc,price,icon,kind:'cons'|'perm',max,(eff 한 줄 효과),(art 그림 svg)}]
     ach: [{id,title,desc,ok:P=>bool,coins,(prog:P=>[지금,목표])}]  rec: P=>[[이름,값],…]  괄호 안은 없어도 돼요 */
  const inv=(game,id,P)=>{P=P||load();return((P.inv||{})[game]||{})[id]|0};
  function use(game,id){let ok=false;update(P=>{const g=(P.inv=P.inv||{})[game]=P.inv[game]||{};if((g[id]|0)>0){g[id]--;ok=true}});return ok}
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let PC=null,PG='',pcb=null,cur='',more='',after=null;
  const RMQ=matchMedia('(prefers-reduced-motion:reduce)');
  /* 물건 그림: 테두리 #2a1608, 귤이 얼굴은 게임 속과 같은 모양을 작게 줄였어요 */
  const p_=(d,f='none',w=2.6,c='#2a1608')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
    o_=(x,y,r,f,w=2.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w?` stroke="#2a1608" stroke-width="${w}"`:''}/>`,
    cat_=(x,y,r,f='#ff9a2e',l='#d9600a',e=0)=>`<g transform="translate(${x} ${y}) scale(${r/50})">${p_('M-43 -8L-39 -52L-8 -40M43 -8L39 -52L8 -40',f,2.4*50/r)}<circle r="47" fill="${f}" stroke="#2a1608" stroke-width="${2.4*50/r}"/><path d="M-39 -12L-37 -44L-14 -38ZM39 -12L37 -44L14 -38Z" fill="${f}"/><path d="M0 -44v15M-14 -42l3 11M14 -42l-3 11" stroke="${l}" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="25" rx="20" ry="13" fill="#fff1dc"/>`+
      (e?'<path d="M-24 -4L-13 4L-24 11M24 -4L13 4L24 11" fill="none" stroke="#2a1608" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>':'<ellipse cx="-18" cy="4" rx="7" ry="9" fill="#2a1608"/><ellipse cx="18" cy="4" rx="7" ry="9" fill="#2a1608"/><circle cx="-15" cy="1" r="3" fill="#fff"/><circle cx="21" cy="1" r="3" fill="#fff"/>')+
      '<ellipse cx="-30" cy="18" rx="7" ry="4.5" fill="#ff4f7d" opacity=".45"/><ellipse cx="30" cy="18" rx="7" ry="4.5" fill="#ff4f7d" opacity=".45"/><path d="M-5 12h10l-5 5z" fill="#e2466c"/><path d="M-10 19q5 6 10 0q5 6 10 0" fill="none" stroke="#2a1608" stroke-width="4" stroke-linecap="round"/></g>',
    tag_=(t,f)=>`<rect x="24" y="29" width="23" height="16" rx="8" fill="${f}" stroke="#2a1608" stroke-width="2.4"/><text x="35.5" y="41.2" font-family="Jua,sans-serif" font-size="12" text-anchor="middle" fill="#fff">${t}</text>`,
    clock_=(f,t,b)=>p_('M8 15L10 4L19 8M36 15L34 4L25 8',f)+o_(22,23,17,f)+o_(22,23,12,'#fffdf6',0)+p_('M22 15V23L28 26')+tag_(t,b),
    fish_=(x,y,s,f='#7cc6e8')=>`<g transform="translate(${x} ${y}) scale(${s})">${p_('M9 0L17 -7L15 0L17 7ZM-14 0C-8 -9 6 -9 10 0C6 9 -8 9 -14 0Z',f,2.4/s)}<circle cx="-8" cy="-1" r="1.8" fill="#2a1608"/></g>`,
    pad_=(x,y,w,f='#8fe0c8')=>`<rect x="${x}" y="${y}" width="${w}" height="8" rx="4" fill="${f}" stroke="#2a1608" stroke-width="2.4"/>`,
    dots_=A=>A.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.3" fill="#fff" stroke="#2a1608" stroke-width="1.6"/>`).join('');
  const ITEM={ // '게임:물건' → [한 줄 효과, 그림]
    'pang:time10':['시작할 때 쓰면 70초 동안 놀아요',()=>clock_('#8fd8ff','+10','#e0457a')],
    'pang:time5':['남은 시간을 5초 늘려요',()=>clock_('#ffb7cd','+5','#2f8ea3')],
    'pang:yarn':['털실 뭉치 하나를 놓아요',()=>o_(22,24,17,'#ff8fbd')+p_('M9 14Q22 18 33 11M6 24Q22 32 38 20M11 36Q26 38 37 30M16 8Q12 24 20 41','none',2.2)+p_('M36 34Q46 34 43 42Q40 47 32 44')],
    'pang:shuffle':['판의 고양이를 새로 섞어요',()=>cat_(13,28,10)+cat_(35,24,10,'#5fa8f5','#2f78d0')+p_('M14 11Q24 3 34 9M34 9L28 10M34 9L32 3M34 39Q24 46 14 41M14 41L20 40M14 41L16 47')],
    'pang:hint':['힌트가 1.5초 만에 반짝여요',()=>p_('M24 4L29.5 16.5L43 18L33 27L36 41L24 34L12 41L15 27L5 18L18.500 16.500Z','#ffe05a')+p_('M19 22v2M29 22v2M21 28q3 3 6 0')+p_('M41 5v6M38 8h6','none',2.2,'#f0a500')],
    'merge:hammer':['가장 작은 고양이들을 콩 치워요',()=>p_('M10 42L27 21','none',9)+p_('M10 42L27 21','none',4,'#e0b06a')+`<g transform="rotate(-38 30 16)">${p_('M16 9Q16 6 19 6H41Q44 6 44 9V24Q44 27 41 27H19Q16 27 16 24Z','#ff8fbd')}${p_('M23 6V27M37 6V27','none',2.2)}</g>`+p_('M6 14l4 3M12 6l2 5','none',2.4,'#f0a500')],
    'merge:swap':['다음 고양이를 다른 고양이로 바꿔요',()=>cat_(24,25,11)+p_('M7 21A18 18 0 0 1 39 13M39 13L32 13M39 13L40 6M41 28A18 18 0 0 1 9 36M9 36L16 36M9 36L8 43')],
    'merge:shake':['판을 흔들어 엉킨 고양이를 풀어요',()=>`<g transform="rotate(-8 24 28)">${cat_(24,19,11)}${p_('M10 23H38L36 42H12Z','#e0ab6c')}${p_('M20 23V31H28V23','#ffe9b8',2.2)}</g>`+p_('M4 18Q1 24 4 30M44 16Q47 22 44 28','none',2.6)],
    'merge:sweep':['맨 위 고양이 1마리를 치워요',()=>p_('M37 5L22 26','none',7)+p_('M37 5L22 26','none',2.8,'#e0b06a')+p_('M15 21L29 31Q28 42 17 45L4 36Q10 31 15 21Z','#ffd84a')+p_('M11 39L17 31M17 43L22 35','none',2)+o_(39,34,3,'#fff',2)+o_(44,27,2,'#fff',1.8)],
    'merge:guide':['떨어질 자리가 미리 보여요',()=>cat_(24,13,10)+dots_([[24,28],[24,34]])+`<ellipse cx="24" cy="42" rx="13" ry="4" fill="#ffe27a" stroke="#2a1608" stroke-width="2.4"/>`],
    'run:revive':['부딪쳐도 한 번, 이어서 달려요',()=>p_('M4 34Q4 28 10 28H38Q44 28 44 34V38Q44 44 38 44H10Q4 44 4 38Z','#c3b1ff')+p_('M24 26C10 17 9 5 17 5Q22 5 24 10Q26 5 31 5C39 5 38 17 24 26Z','#ff5d8f')+p_('M16 9Q14 11 15 14','none',2.2,'#fff')],
    'run:shield':['한 번 부딪쳐도 그대로 달려요',()=>p_('M6 10Q24 24 42 10','none',8)+p_('M6 10Q24 24 42 10','none',3.4,'#e0243a')+p_('M24 15L38 19Q38 36 24 45Q10 36 10 19Z','#5fa8f5')+p_('M24 21V38M16 28H32','none',3,'#fff')],
    'run:magnet':['생선 코인이 더 자주, 끌려와요',()=>`<g transform="rotate(-30 20 22)">${p_('M6 10H15V24A5 5 0 0 0 25 24V10H34V24A14 14 0 0 1 6 24Z','#ff5a6e')}${p_('M6 10H15V16H6ZM25 10H34V16H25Z','#fff')}</g>`+fish_(35,37,.68,'#ffc93c')],
    'run:boost':['처음 100m를 두 배 빠르게 달려요',()=>`<g transform="rotate(35 24 24)">${p_('M17 36L12 43L13 31ZM31 36L36 43L35 31Z','#e0457a')}${p_('M24 3Q35 12 33 36H15Q13 12 24 3Z','#fff7ef')}${p_('M24 3Q29 7 31 13H17Q19 7 24 3Z','#ff5a6e',2.4)}${cat_(24,24,7)}${p_('M20 38Q24 50 28 38Z','#ffc93c',2.2)}</g>`],
    'jump:extra':['다 떨어지면 통통냥이 이어받아요',()=>cat_(21,27,17,'#ffd83f','#f0a81a')+p_('M40 4V16M34 10H46','none',7.5)+p_('M40 4V16M34 10H46','none',3.2,'#4fc3a1')],
    'jump:guide':['한 발 동안 착지할 곳까지 보여요',()=>dots_([[7,36],[10,26],[15,17],[22,11],[30,12],[35,20]])+pad_(23,35,23)+`<ellipse cx="35" cy="31" rx="8" ry="3" fill="#ffe27a" stroke="#e0457a" stroke-width="2.4"/>`],
    'jump:bomb':['상자를 치우고 생선을 모아요',()=>p_('M33 14Q38 6 43 9')+o_(43,9,4,'#ffe27a',2)+cat_(21,28,16,'#8ea3c4','#5b6b86',1)],
    'jump:aim':['조준 점선이 2.6배 길어져요',()=>`<g transform="rotate(45 12 36)">${p_('M5 26H19L17 45H7Z','#dba768')}${p_('M5 31H19V36H6Z','#ffd84a',2)}</g>`+dots_([[23,26],[28,21],[33,17],[38,13],[43,10]])]};
  const pic=it=>{const a=it.art||(ITEM[PG+':'+it.id]||[])[1];return a?`<svg viewBox="0 0 48 48" aria-hidden="true">${typeof a==='function'?a():a}</svg>`:`<i>${esc(it.icon||'🎁')}</i>`};
  // 업적 진행: 조건(ok)은 게임이 정하고, 여기는 막대에 보여 줄 숫자만 읽어요
  const n_=k=>P=>P[k]|0,rm=P=>P.room&&typeof P.room==='object'?P.room:{},ln=a=>Array.isArray(a)?a.length:0;
  const PROG={'pang:p1':[n_('pangPlays'),1],'pang:p2':[n_('pangCombo'),4],'pang:p3':[n_('pangBest'),2000],'pang:p4':[n_('pangPlays'),20],'pang:p5':[n_('pangSp'),50],'pang:p6':[n_('pangCombo'),7],'pang:p7':[n_('pangBest'),4500],
    'merge:p1':[n_('mergePlays'),1],'merge:s1000':[n_('mergeBest'),1000],'merge:t5':[n_('mergeTop'),5],'merge:p20':[n_('mergePlays'),20],'merge:s3000':[n_('mergeBest'),3000],'merge:t9':[n_('mergeTop'),9],'merge:king':[n_('mergeTop'),10],
    'run:d100':[n_('runBest'),100],'run:d300':[n_('runBest'),300],'run:d600':[n_('runBest'),600],'run:d1000':[n_('runBest'),1000],'run:c50':[n_('runCoinMax'),50],'run:t5k':[n_('runTotal'),5000],'run:t20k':[n_('runTotal'),20000],'run:p30':[n_('runPlays'),30],
    'room:r_first':[P=>ln(rm(P).own),3],'room:r_own10':[P=>ln(rm(P).own),10],'room:r_cozy100':[P=>rm(P).best|0,100],'room:r_cozy200':[P=>rm(P).best|0,200],'room:r_cozy300':[P=>rm(P).best|0,300],'room:r_feed7':[P=>rm(P).fedN|0,7]};
  const prog=(it,P)=>{try{const q=it.prog?it.prog(P):(m=>m&&[m[0](P),m[1]])(PROG[PG+':'+it.id]);return q&&q[1]>0?[Math.max(0,Math.min(q[1],q[0]|0)),q[1]]:null}catch(e){return null}};
  // 칭호 등급: 이름·그림·색과 기준(보상 코인)이 냥서치와 같아요
  const tier=c=>c>=300?'mythic':c>=200?'legendary':c>=100?'epic':c>=50?'rare':c>=25?'uncommon':'common',
    TKO={mythic:'신화',legendary:'전설',epic:'영웅',rare:'희귀',uncommon:'특별',common:'일반'},
    TCOL={mythic:'#7c4dff',legendary:'#ffd84a',epic:'#c495ff',rare:'#86c1ff',uncommon:'#a5df8a',common:'#e2cfb8'},
    TGL={common:'<path fill="currentColor" d="M2.5 13.5C2.5 7 6.5 2.5 13.5 2.5c0 7-4.5 11-11 11z"/><path fill="none" stroke="rgb(0 0 0/.28)" stroke-width="1.2" stroke-linecap="round" d="M3.6 12.4 10 6"/>',uncommon:'<g fill="currentColor"><ellipse cx="3.6" cy="7" rx="1.6" ry="1.9"/><ellipse cx="6.4" cy="4.1" rx="1.7" ry="2"/><ellipse cx="9.6" cy="4.1" rx="1.7" ry="2"/><ellipse cx="12.4" cy="7" rx="1.6" ry="1.9"/><path d="M8 7.8c2.5 0 4.3 2.3 4.3 4.1 0 1.5-1.2 2.3-2.5 2.3-.8 0-1.2-.4-1.8-.4s-1 .4-1.8.4c-1.3 0-2.5-.8-2.5-2.3 0-1.8 1.8-4.1 4.3-4.1z"/></g>',rare:'<path fill="currentColor" d="M4.4 2h7.2L15 6.2 8 14.6 1 6.2z"/><path fill="none" stroke="rgb(255 255 255/.7)" stroke-width="1" stroke-linejoin="round" d="M1.6 6.2h12.8M5.6 6.2 8 13.4l2.4-7.2M4.6 2.4l1 3.8M11.4 2.4l-1 3.8"/>',epic:'<path fill="currentColor" d="M8 .6 9.8 6.2 15.4 8 9.8 9.8 8 15.4 6.2 9.8.6 8 6.2 6.2z"/><circle cx="13.3" cy="2.7" r="1.3" fill="currentColor"/><circle cx="2.8" cy="13.2" r=".9" fill="currentColor"/>',legendary:'<path fill="currentColor" d="M1.2 4.6 4.8 7.6 8 2.2l3.2 5.4 3.6-3-1.5 8H2.7z"/><rect x="2.7" y="13" width="10.6" height="2" rx=".8" fill="currentColor"/><circle cx="8" cy="2" r="1.2" fill="currentColor"/><circle cx="1.3" cy="4.4" r="1" fill="currentColor"/><circle cx="14.7" cy="4.4" r="1" fill="currentColor"/>',mythic:'<path fill="currentColor" d="M11.2.8l1.1 2.5 2.7.3-2 1.9.6 2.7-2.4-1.4-2.4 1.4.6-2.7-2-1.9 2.7-.3z"/><path fill="currentColor" opacity=".9" d="M.8 15.2 7.6 7.6 9 9.1z"/><path fill="currentColor" opacity=".6" d="M1 11.4l4.8-5 .8 1z"/><path fill="currentColor" opacity=".6" d="M4.6 15l4.9-4.8.7 1.1z"/>'},
    tchip=(name,t)=>window.NYP?NYP.title(name,t):`<span class="tt t-${t}"><svg viewBox="0 0 16 16" aria-hidden="true">${TGL[t]}</svg><span>${esc(name)}</span></span>`;
  const FACE=`<svg viewBox="0 0 48 48" aria-hidden="true">${cat_(24,27,19)}</svg>`,CO='<i class="nco"></i>',
    medal=(k,t)=>`<svg viewBox="0 0 48 48" aria-hidden="true">${k==='can'?p_('M7 21H41V43H7Z','#ff8fbd')+p_('M4 14H44V22H4Z','#ffb7cd')+p_('M20 14V43M28 14V43','none',2.2)+p_('M24 14Q12 12 14 6Q18 2 24 14Q30 2 34 6Q36 12 24 14Z','#ffd84a')
      :p_('M9 3H20L27 19H17Z',k==='got'?'#ff6a94':'#e4dbd2',2.4,k==='got'?'#2a1608':'#a5968a')+p_('M39 3H28L21 19H31Z',k==='got'?'#ff94b2':'#eee5dc',2.4,k==='got'?'#2a1608':'#a5968a')+`<circle cx="24" cy="30" r="14.500" fill="${k==='got'?TCOL[t]||'#ffd84a':'#eee5dc'}" stroke="${k==='got'?'#2a1608':'#a5968a'}" stroke-width="2.6"/>`+(q=>`<g fill="${q}"><ellipse cx="24" cy="33.500" rx="5.600" ry="4.600"/><circle cx="16.800" cy="28.500" r="2.300"/><circle cx="21.500" cy="24.500" r="2.300"/><circle cx="26.500" cy="24.500" r="2.300"/><circle cx="31.200" cy="28.500" r="2.300"/></g>`)(k==='got'?t&&t!=='legendary'?'#2a1608':'#b36b00':'#c5b8ab')}</svg>`;
  function css(){if(document.getElementById('nypcss'))return;const st=document.createElement('style');st.id='nypcss';st.textContent=`
#nyp{position:fixed;inset:0;z-index:9000;display:none;place-items:center;background:#2a1608a6;padding:14px;color:#2a1608;touch-action:manipulation}
#nyp.on{display:grid}#nyp *{box-sizing:border-box;min-width:0}
#nyp .c{position:relative;width:min(430px,100%);height:min(660px,calc(100dvh - 34px));display:flex;flex-direction:column;overflow:hidden;background:#fff3e2;border-radius:26px;box-shadow:0 0 0 4px #e0a45c,0 0 0 7px #2a1608,0 18px 40px #0007;font:15px/1.4 "Gowun Dodum",system-ui,sans-serif;word-break:keep-all}
#nyp .hd{flex:none;display:flex;align-items:center;gap:8px;padding:9px 12px 9px 10px;background:linear-gradient(#ffb457,#ff9736);border-bottom:3px solid #2a1608}
#nyp .hd svg{width:42px;height:42px;flex:none;margin:-4px 0}
#nyp .back{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:center;width:36px;height:36px;flex:none;color:#2a1608;border-radius:10px;margin-right:0}#nyp .back svg{width:24px;height:24px}#nyp .back:active{background:#ffe9c4}
#nyp h2{flex:1;margin:0;font:400 21px/1.15 Jua,sans-serif;color:#2a1608;text-align:left}
#nyp .pill{flex:none;display:inline-flex;gap:6px;align-items:center;height:34px;padding:0 12px 0 7px;border-radius:17px;background:#2a1608;color:#fff7ef;font:400 17px Jua,sans-serif}
#nyp .nco{display:inline-block;flex:none;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#f0a500);box-shadow:inset 0 0 0 2px #a86a00;vertical-align:-3px}
#nyp .pill .nco{width:21px;height:21px}
#nyp .bd{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px 12px 6px;touch-action:pan-y}
#nyp .ft{flex:none;padding:8px 12px 12px;background:#fff3e2;box-shadow:0 -5px 9px #fff3e2}
#nyp .x{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;width:100%;height:48px;border-radius:16px;background:#2a1608;color:#fff7ef;font:400 19px Jua,sans-serif;box-shadow:0 4px 0 #0003}
#nyp .x:active,#nyp .bt:not(.off):active{transform:translateY(3px);box-shadow:none}
#nyp .sub{margin:0 0 10px;text-align:center;font-size:13.5px;color:#6a5230}
#nyp .nsec{display:flex;align-items:center;gap:8px;margin:12px 2px 7px;font:400 15px Jua,sans-serif;color:#7a5a34}#nyp .nsec:first-child{margin-top:0}#nyp .nsec::after{content:"";flex:1;height:2px;border-radius:1px;background:#e9cfa8}
#nyp .it{display:grid;grid-template-columns:58px minmax(0,1fr) auto;gap:10px;align-items:center;background:#fffdf9;border-radius:18px;padding:9px 10px;margin-bottom:9px;box-shadow:0 0 0 2px #ecd3ae,0 3px 0 2px #e0c08f66}
#nyp .ic{all:unset;position:relative;display:grid;place-items:center;width:58px;height:58px;border-radius:16px;background:#ffe9c4}
#nyp button.ic{cursor:pointer}#nyp .ic svg{width:48px;height:48px;overflow:visible}#nyp .ic i{font:normal 28px/1 system-ui}
#nyp .it b{display:block;font:400 17px/1.2 Jua,sans-serif}
#nyp .it small{display:block;font-size:13px;line-height:1.35;color:#5e4c3a}
#nyp .mo{all:unset;cursor:pointer;display:block;width:100%}
#nyp .mo em{font-style:normal;color:#b5651d;text-decoration:underline;text-underline-offset:2px;white-space:nowrap}
#nyp .pp{display:flex;align-items:center;gap:3px;margin-top:4px;font:400 12.5px/1 Jua,sans-serif;color:#7a5a34}
#nyp .pp i{width:7px;height:7px;border-radius:50%;background:#ecdcc6}#nyp .pp i.o{background:#ff9736}#nyp .pp span{margin-right:3px;white-space:nowrap}
#nyp .bt{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;align-content:center;gap:1px;min-width:80px;min-height:46px;padding:4px 9px;border-radius:14px;background:linear-gradient(#ffa94d,#f5821f);color:#2a1608;font:400 17px/1.15 Jua,sans-serif;text-align:center;white-space:nowrap;box-shadow:0 4px 0 #b3560c}
#nyp .bt span{display:inline-flex;align-items:center;gap:4px}#nyp .bt small{font:400 12px/1.1 Jua,sans-serif;color:inherit}
#nyp .bt.off{background:#eadfd2;color:#7d6c5b;box-shadow:none;cursor:default}#nyp .bt.off .nco{filter:grayscale(.8)}#nyp button.bt.off{cursor:pointer}#nyp .bt.off small{color:#c2264f}
#nyp .bt.get{background:linear-gradient(#ff7ba0,#e8366c);color:#fff;box-shadow:0 4px 0 #a51d4c}
#nyp .bt.all{width:100%;min-height:50px;margin-bottom:12px}#nyp .ntop>div{flex:1}#nyp .ntop u{background:#fff8}
#nyp .bt.eq{background:#fff;box-shadow:inset 0 0 0 2.5px #e0a45c;font-size:15px}
#nyp .bt.on{background:#3b9a62;color:#fff;box-shadow:none;font-size:15px}
#nyp .bt.full{background:#d8f0dc;color:#236b41;box-shadow:none;cursor:default;font-size:15px}
#nyp .it.dia .ic{background:#e3f7ef}#nyp .it .nydb svg{display:none}
#nyp .it.own{background:#f3fbf3;box-shadow:0 0 0 2px #a9d8b4}#nyp .it.own .ic{background:#d8f0dc}
#nyp .it.can{background:#fff0f5;box-shadow:0 0 0 3px #ff7ba0,0 3px 0 3px #ffc2d4}#nyp .it.can .ic{background:#ffdce7}#nyp .it.can .ic svg{animation:nypw 1.3s ease-in-out infinite}
@keyframes nypw{0%,60%,100%{transform:none}70%{transform:rotate(-9deg)}80%{transform:rotate(9deg)}90%{transform:rotate(-5deg)}}
#nyp .tt{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:3px 9px 3px 7px;border-radius:99px;border:1.5px solid #dccab4;background:#efe3d3;color:#6b5444;font:400 15px/1.25 Jua,sans-serif;vertical-align:middle}
#nyp .tt svg,#nyp .ntop .tt svg,#nyp .cg .tt svg{flex:none;width:15px;height:15px;margin:0}
#nyp .tt.t-uncommon{background:#dcf3cd;border-color:#7cc463;color:#2c5a1f}#nyp .tt.t-rare{background:linear-gradient(135deg,#d9efff,#9ccdff);border-color:#2f78d0;color:#0f3a73}
#nyp .tt.t-epic{background:linear-gradient(120deg,#efd6ff,#c9a0ff);border-color:#7a3bd6;color:#3c0f78}#nyp .tt.t-legendary{background:linear-gradient(115deg,#ffe58a,#ffc93d 30%,#fff1b0 50%,#ffc233);border-color:#8a4d00;color:#4a2600}
#nyp .tt.t-mythic{border:2px solid transparent;background:linear-gradient(100deg,#1a0b3d,#4a1a9a 50%,#1a0b3d) padding-box,linear-gradient(90deg,#ff5f9e,#ffb84d,#5cf0a0,#4cc8ff,#9b7bff) border-box;color:#fff}
#nyp .t-legendary::after,#nyp .t-mythic::after{content:"";position:absolute;inset:-2px;background:linear-gradient(105deg,transparent 38%,#ffffffb0 48%,transparent 58%);transform:translateX(-120%);animation:nyps 3.2s ease-out infinite}
@keyframes nyps{0%,55%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
#nyp .it.go .tt{filter:grayscale(1);opacity:.78}#nyp .it.go .tt::after{display:none}#nyp .it b .tt{margin-bottom:3px}
#nyp .rwd{flex-direction:column;gap:2px}#nyp .rwd span{display:inline-flex;align-items:center;gap:4px}#nyp .rwd small{font:400 12.5px/1 Jua,sans-serif;color:#6b5a48}
#nyp .it.go .ic{background:#f3ebe2}#nyp .it.got .ic{background:#fff0b8}
#nyp .nbr{display:flex;align-items:center;gap:7px;margin-top:5px;font:400 13px/1 Jua,sans-serif;color:#7a5a34}#nyp .nbr u{flex:1;height:10px;border-radius:5px;background:#ecdcc6;overflow:hidden}#nyp .nbr s{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#ff9736,#ffc93c)}
#nyp .rwd{display:inline-flex;align-items:center;gap:4px;justify-content:center;min-width:52px;font:400 16px Jua,sans-serif;color:#6b5a48}
#nyp .ntop{display:flex;align-items:center;gap:10px;margin-bottom:12px;padding:8px 12px;border-radius:18px;background:linear-gradient(135deg,#ffe58a,#ffbf47);box-shadow:0 0 0 2.5px #2a1608}#nyp .ntop svg{width:40px;height:40px;flex:none}#nyp .ntop small{display:block;font-size:13px;line-height:1.3}#nyp .ntop b{display:block;font:400 19px/1.2 Jua,sans-serif}
#nyp .ntop.no{background:#f3ebe2;box-shadow:0 0 0 2px #d8c7b3}
#nyp .rr{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:44px;padding:7px 14px;background:#fffdf9;border-radius:14px;margin-bottom:7px;box-shadow:0 0 0 2px #ecd3ae}
#nyp .rr span{color:#5e4c3a}#nyp .rr b{flex:none;font:400 18px Jua,sans-serif}
#nyp .lv{padding:10px 14px 12px;margin-bottom:12px;border-radius:18px;background:#e9ddff;box-shadow:0 0 0 2.5px #2a1608}#nyp .lv div{display:flex;justify-content:space-between;align-items:baseline;font:400 14px Jua,sans-serif;color:#4a2a9a}#nyp .lv b{font:400 24px Jua,sans-serif}#nyp .lv u{display:block;height:12px;margin-top:6px;border-radius:6px;background:#fff;overflow:hidden}#nyp .lv s{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#7c4dff,#2f9bff)}
#nyp button:focus-visible{outline:3px solid #7c4dff;outline-offset:2px}
#nyp .pf{position:absolute;z-index:3;left:0;top:0;pointer-events:none}
#nyp .cg{position:absolute;z-index:4;left:16px;right:16px;top:34%;padding:16px 12px 14px;border-radius:22px;background:#fffdf6;box-shadow:0 0 0 4px #ffd84a,0 0 0 7px #2a1608,0 12px 30px #0006;text-align:center;pointer-events:none}#nyp .cg svg{width:64px;height:64px}#nyp .cg b{display:block;font:400 25px/1.2 Jua,sans-serif}#nyp .cg>span{font:400 16px Jua,sans-serif;color:#a5480a}
@media(max-height:660px){#nyp .bd{padding-top:10px}#nyp .hd{padding-top:6px;padding-bottom:6px}#nyp .it{padding:7px 9px;margin-bottom:8px}#nyp .ft{padding-bottom:10px}#nyp .x{height:46px}}
@media(max-width:380px){#nyp h2{font-size:18.5px}#nyp .pp{gap:2px}#nyp .pp i{width:5px;height:5px}#nyp .bt{min-width:74px}}
@media(max-width:350px){#nyp .it{grid-template-columns:48px minmax(0,1fr) auto;gap:7px}#nyp .ic{width:48px;height:48px}#nyp .bt{min-width:70px}}
@media(prefers-reduced-motion:reduce){#nyp *{animation:none!important}}`;document.head.append(st)}
  /* 사고 받는 순간의 소리와 반응 (소리 끄기·움직임 줄이기를 지켜요) */
  let pac=null;const beep=(A,force)=>{try{const sv=sound.sfx();if(!sv||(!force&&!sound.used&&localStorage.getItem('nyang-mute')==='1'))return;pac=pac||new (window.AudioContext||window.webkitAudioContext)();if(pac.state!=='running')pac.resume();for(const[f,w,d,v0=.09]of A){const v=v0*sv/.8;const t=pac.currentTime+w,o=pac.createOscillator(),g=pac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(pac.destination);o.start(t);o.stop(t+d+.02)}}catch(e){}};
  const anim=(e,k,o)=>{if(e&&!RMQ.matches)return e.animate(k,o)};
  function bits(c,x,y,n,col){if(RMQ.matches)return;for(let i=0;i<n;i++){const e=document.createElement('i'),a=Math.random()*6.283,r=50+Math.random()*120,s=6+Math.random()*7;e.className='pf';e.style.cssText=`width:${s}px;height:${s*.65}px;border-radius:2px;background:${col[i%col.length]}`;c.append(e);
      e.animate([{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x+Math.cos(a)*r}px,${y+Math.sin(a)*r-40}px) rotate(${a*200}deg)`,opacity:1,offset:.6},{transform:`translate(${x+Math.cos(a)*r*1.15}px,${y+Math.sin(a)*r+70}px) rotate(${a*320}deg)`,opacity:0}],{duration:900+Math.random()*500,easing:'cubic-bezier(.15,.7,.4,1)',fill:'both'}).onfinish=()=>e.remove()}}
  function react(c){const a=after;after=null;if(!a)return;const it=c.querySelector(a.id?`[data-it="${a.id}"]`:'.ntop');if(!it)return;const A=c.getBoundingClientRect(),B=(it.querySelector('.ic')||it).getBoundingClientRect(),x=B.left-A.left+B.width/2,y=B.top-A.top+B.height/2;
    if(a.k==='no'){beep([[230,0,.1],[185,.1,.14]]);anim(it.querySelector('.bt'),[{transform:'none'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'none'}],{duration:260});return}
    if(a.k==='eq'){beep([[523,0,.12],[784,.07,.2]]);anim(it,[{transform:'none'},{transform:'scale(1.03)'},{transform:'none'}],{duration:240});anim(c.querySelector('.ntop'),[{transform:'scale(.96)'},{transform:'scale(1.03)'},{transform:'none'}],{duration:300});return}
    anim(it.querySelector('.ic svg'),[{transform:'none'},{transform:'scale(1.3,.8)'},{transform:'scale(.9,1.25)'},{transform:'none'}],{duration:420,easing:'ease-out'});anim(c.querySelector('.pill'),[{transform:'none'},{transform:'scale(1.14)'},{transform:'none'}],{duration:300});
    if(a.k==='buy'){beep([[1865,0,.06],[2794,.04,.18]]);bits(c,x,y,10,['#ffd84a','#ff9736','#fff'])}
    else{beep([[523,0,.2],[659,.08,.2],[784,.16,.2],[1047,.26,.5,.12]]);const g=document.createElement('div');g.className='cg';g.innerHTML=`${medal('got',a.r)}<b>${a.r?tchip(a.t,a.r):esc(a.t)}</b><span>${a.r?TKO[a.r]+' 등급! ':''}새 칭호와 코인 ${a.c}개를 받았어요!</span>`;c.append(g);bits(c,A.width/2,A.height*.42,34,['#ff5d8f','#ffc93c','#4fc3a1','#5fa8f5','#a06bf0']);
      const e=g.animate(RMQ.matches?[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.9},{opacity:0}]:[{transform:'scale(.5)',opacity:0},{transform:'scale(1.07)',opacity:1,offset:.13},{transform:'none',opacity:1,offset:.2},{transform:'none',opacity:1,offset:.88},{transform:'translateY(-14px)',opacity:0}],{duration:1700,easing:'ease-out',fill:'both'});e.onfinish=()=>g.remove()}}
  function pInit(game,cfg){PG=game;PC=cfg||{};css();
    if(!document.getElementById('nyp')){const d=document.createElement('div');d.id='nyp';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="c"></div>';
      d.addEventListener('click',e=>{if(e.target===d)close();const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b.dataset.id)});document.body.append(d)}
    if(location.hash==='#shop'&&cfg&&cfg.shop){try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}setTimeout(()=>open('shop'),450)}}   // 캣타워 상점에서 '게임 상점'을 고르면 바로 열어요
  function close(){const d=document.getElementById('nyp');if(d){d.classList.remove('on');if(d._esc_h)removeEventListener('keydown',d._esc_h)}cur='';pcb&&pcb()}
  const toast=m=>{let t=document.getElementById('nyptoast');if(!t){t=document.createElement('div');t.id='nyptoast';t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9100;width:max-content;background:#2a1608;color:#fff;padding:10px 16px;border-radius:14px;font:15px "Gowun Dodum",sans-serif;max-width:90vw;text-align:center;opacity:0;transition:opacity .2s;pointer-events:none';document.body.append(t)}
    t.textContent=m;t.style.opacity='1';clearTimeout(t._h);t._h=setTimeout(()=>t.style.opacity='0',1800)};
  function act(a,id){
    if(a==='close')return close();
    if(a==='all'){let n=0,c=0,last='';update(P=>{const g=(P.ach=P.ach||{})[PG]=P.ach[PG]||{};for(const it of PC.ach||[])if(!g[it.id]&&it.ok(P)){g[it.id]=Date.now();P.coins=(P.coins|0)+(it.coins|0);n++;c+=it.coins|0;last=it}});if(n)after={k:'claim',id:'',t:n>1?`칭호 ${n}개`:last.title,r:n>1?'':tier(last.coins),c};return render()}
    if(a==='more'){more=more===id?'':id;return render()}
    if(a==='buy'){const it=(PC.shop||[]).find(x=>x.id===id);if(!it)return;let msg='',done=0;
      update(P=>{const g=(P.inv=P.inv||{})[PG]=P.inv[PG]||{};const have=g[id]|0,max=it.kind==='perm'?1:(it.max||9);
        if(have>=max){msg=it.kind==='perm'?'이미 가지고 있어요':`${it.name}은(는) ${max}개까지 가질 수 있어요`;return}
        if((P.coins|0)<it.price){msg=`코인이 ${it.price-(P.coins|0)}개 모자라요`;return}
        P.coins-=it.price;g[id]=have+1;msg=`${it.name}, 이제 내 거예요!`;done=1});after={k:done?'buy':'no',id};toast(msg);render()}
    if(a==='claim'){const it=(PC.ach||[]).find(x=>x.id===id);if(!it)return;let msg='';
      update(P=>{const g=(P.ach=P.ach||{})[PG]=P.ach[PG]||{};if(g[id]||!it.ok(P))return;g[id]=Date.now();P.coins=(P.coins|0)+(it.coins|0);msg=`업적 달성! 코인 ${it.coins|0}개와 칭호 「${it.title}」을 받았어요`});if(msg)after={k:'claim',id,t:it.title,r:tier(it.coins),c:it.coins|0};render()}
    if(a==='equip'){const it=(PC.ach||[]).find(x=>x.id===id);if(!it)return;
      update(P=>{if(P.gtitle===it.title){P.gtitle=''}else{P.gtitle=it.title;P.eq=P.eq&&typeof P.eq==='object'?P.eq:{};P.eq.title=''}});
      toast(load().gtitle?`대표 칭호를 「${it.title}」(으)로 바꿨어요. 랭킹에 보여요`:'대표 칭호를 뗐어요');after={k:'eq',id};render()}
  }
  function render(){
    const d=document.getElementById('nyp');if(!d||!cur)return;const P=load(),c=d.firstChild,name=GAMES[PG]||'',old=c.querySelector('.bd'),keep=old&&c.dataset.k===cur?old.scrollTop:0;let h='',t='';
    if(cur==='shop'){t='상점';
      h=`<p class="sub">코인은 묘한오락실의 모든 게임이 같이 써요</p>`+([['판에서 직접 써요',x=>x.kind!=='perm'&&!x.auto],['가지고 있으면 저절로 도와줘요',x=>x.kind!=='perm'&&x.auto],['한 번 사면 계속 써요',x=>x.kind==='perm']].map(([nm,f])=>{const A=(PC.shop||[]).filter(f);return A.length?`<div class="nsec">${nm}</div>`+A.map(it=>{const have=inv(PG,it.id,P),perm=it.kind==='perm',max=perm?1:(it.max||9),full=have>=max,lack=it.price-(P.coins|0),eff=it.eff||(ITEM[PG+':'+it.id]||[])[0],op=!eff||more===it.id;
        return`<div class="it${full?' own':''}" data-it="${it.id}"><button class="ic" data-a="more" data-id="${it.id}" aria-label="${esc(it.name)} 설명">${pic(it)}</button><div><button class="mo" data-a="more" data-id="${it.id}" aria-expanded="${op}"><b>${esc(it.name)}</b><small>${esc(op?it.desc:eff)}${eff?` <em>${op?'접기':'자세히'}</em>`:''}</small></button>`+
          `<div class="pp"><span>${perm?(full?'계속 쓸 수 있어요':''):`가진 것 ${have}/${max}`}</span>${perm||max>9?'':Array.from({length:max},(_,i)=>`<i${i<have?' class="o"':''}></i>`).join('')}</div></div>`+
          (full?`<span class="bt full">${perm?'✓ 내 물건':'✓ 가득'}</span>`:`<button class="bt${lack>0?' off':''}" data-a="buy" data-id="${it.id}" aria-label="${esc(it.name)} ${it.price} 코인에 사기"><span>${CO}${it.price}</span><small>${lack>0?`${lack.toLocaleString()} 모자라요`:'사기'}</small></button>`)+'</div>'}).join(''):''}).join('')||'<p class="sub">아직 파는 물건이 없어요</p>')}
    if(cur==='shop'&&PC.dia&&NY.dia.show)h+=`<div class="nsec">한 번 사면 늘 켜져 있어요</div>`+PC.dia.map(x=>`<div class="it dia"><span class="ic">${NY.dia.art(40)}</span><div><b>${esc(x.name)}</b><small>${esc(x.desc)}</small></div>${NY.dia.btn({id:'shop:'+x.id,text:'준비 중',label:x.name+' 준비 중'})}</div>`).join('');
    if(cur==='ach'){t='칭호';const g=(P.ach||{})[PG]||{},L=(PC.ach||[]).map(it=>{const got=!!g[it.id],can=!got&&!!it.ok(P),q=got||can?null:prog(it,P);return{it,got,can,q,r:q?q[0]/q[1]:0}}),n=L.filter(x=>x.got).length,tt=typeof P.gtitle==='string'?P.gtitle.trim():'',tw=(PC.ach||[]).find(x=>x.title===tt);
      h=`<div class="ntop${tt?'':' no'}">${medal(tt?'got':'go',tw&&tier(tw.coins))}<div><small>지금 대표 칭호 · 랭킹에 보여요</small><b>${tw?tchip(tt,tier(tw.coins)):tt?esc(tt):'아직 없어요'}</b><div class="nbr"><u><s style="width:${L.length?n/L.length*100:0}%"></s></u>모은 칭호 ${n}/${L.length}</div></div></div>`;const cn=L.filter(x=>x.can);if(cn.length>1)h+=`<button class="bt get all" data-a="all"><span>보상 ${cn.length}개 모두 받기</span><small>코인 +${cn.reduce((a,x)=>a+(x.it.coins|0),0)}</small></button>`;
      const row=x=>{const{it,got,can,q}=x,tr=tier(it.coins),eq=got&&P.gtitle===it.title;return`<div class="it ${got?'got':can?'can':'go'}" data-it="${it.id}"><span class="ic">${medal(got?'got':can?'can':'go',tr)}</span><div><b>${tchip(it.title,tr)}</b><small>${esc(it.desc)}</small>${q?`<div class="nbr"><u><s style="width:${Math.min(q[0]>=q[1]?96:100,q[0]/q[1]*100).toFixed(1)}%"></s></u>${q[0].toLocaleString()}/${q[1].toLocaleString()}</div>`:''}</div>`+
        (got?`<button class="bt ${eq?'on':'eq'}" data-a="equip" data-id="${it.id}" aria-pressed="${eq}">${eq?'✓ 대표':'대표로'}</button>`:can?`<button class="bt get" data-a="claim" data-id="${it.id}"><span>받기</span><small>코인 +${it.coins|0}</small></button>`:`<span class="rwd"><small>${TKO[tr]}</small><span>${CO}${it.coins|0}</span></span>`)+'</div>'};
      for(const[nm,f]of[['받을 수 있어요',x=>x.can],['도전 중',x=>!x.can&&!x.got],[`받은 칭호 ${n}/${L.length}`,x=>x.got]]){const A=L.filter(f);if(!A.length)continue;if(nm==='도전 중')A.sort((a,b)=>b.r-a.r);h+=`<div class="nsec">${nm}</div>`+A.map(row).join('')}}
    if(cur==='rec'){t='기록';const st=(P.gst||{})[PG]||{},x=xpInfo((P.gxp||{})[PG]|0);
      h=`<div class="lv"><div><span>${esc(name)} 레벨</span><b>Lv.${x.L}</b></div><u><s style="width:${x.pct}%"></s></u><div style="margin-top:5px"><span>다음 레벨까지</span><span>${x.cur}/${x.need}</span></div></div>`+
        [...(PC.rec?PC.rec(P):[]),['이 게임에서 번 코인',(st.coins|0).toLocaleString()],['받은 경험치',(st.xp|0).toLocaleString()]].map(([k,v])=>`<div class="rr"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
    c.dataset.k=cur;d.setAttribute('aria-label',name+' '+t);
    c.innerHTML=`<div class="hd"><button class="back" data-a="close" aria-label="뒤로"><svg viewBox="0 0 24 24"><path d="M15 6L9 12L15 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></button><h2>${esc(name)} ${t}</h2><span class="pill" aria-label="코인">${CO}${(P.coins|0).toLocaleString()}</span></div><div class="bd">${h}</div>`;
    c.querySelector('.bd').scrollTop=keep;react(c)}
  function open(kind,cb){if(kind==='rank'){svc('rank',{g:PG,onclose:cb});return}pcb=cb||null;cur=kind;more='';after=null;const q=document.querySelector('#nyp .c');if(q)q.dataset.k='';render();const d=document.getElementById('nyp');d.classList.add('on');const esc_h=e=>{if(e.key==='Escape'&&d.classList.contains('on')){e.preventDefault();close()}};d._esc_h=esc_h;addEventListener('keydown',esc_h)}
  // 대표 칭호 목록 (냥서치 랭킹이 이 이름만 보여 줘요: 냥서치 index.html의 GT_NAMES와 같게)
  const panel={init:pInit,open,close,render,art:(g,id)=>{const m=ITEM[g+':'+id];return m?`<svg viewBox="0 0 48 48" aria-hidden="true">${m[1]()}</svg>`:''}};   // art: 게임 안 단추에도 상점과 같은 그림을 쓸 때
  /* ---------- 음량 창: 냥서치 '옵션 > 소리'와 같은 저장값(bgmVol·bgmOn·sfxVol·sfxOn)을 써서 모든 게임에 이어져요 ---------- */
  const sound=(()=>{
    const fns=[],cl=v=>Math.max(0,Math.min(100,v|0));let q=null,used=false,cb=null,back=null,st=0,test=null;
    // 처음 값: 냥서치 applyVol과 똑같이 (배경음악 60, 효과음 80 · 예전에 소리를 껐던 사람은 효과음 0)
    const fill=P=>{if(P.bgmVol==null)P.bgmVol=P.bgm===false?0:60;if(P.sfxVol==null){let m=0;try{m=localStorage.getItem('nyang-mute')==='1'}catch(e){}P.sfxVol=m?0:80}return P};
    const get=()=>q||(q=(({bgmVol,bgmOn,sfxVol,sfxOn})=>({bgmVol:cl(bgmVol),bgmOn,sfxVol:cl(sfxVol),sfxOn}))(fill(load())));
    const eff=k=>get()[k+'On']===false?0:get()[k+'Vol'],bgm=()=>eff('bgm')/100,sfx=()=>eff('sfx')/100;
    const tell=()=>{if(pac&&!bgm()&&!sfx())pac.suspend().catch(()=>{});for(const f of fns)try{f(bgm(),sfx())}catch(e){}};
    // 손을 뗄 때 한 번 저장하고, 소리는 움직이는 동안 바로 바뀌어요
    const save=()=>{clearTimeout(st);st=0;const v={...get()};update(P=>{fill(P);for(const k in v)if(v[k]!==undefined)P[k]=v[k]})};
    const again=()=>{if(st)return;const a=JSON.stringify(q);q=null;if(a!==JSON.stringify(get())){tell();draw()}};
    addEventListener('storage',again);addEventListener('pageshow',again);addEventListener('pagehide',()=>{if(st)save()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)again();else if(st)save()});
    const MU='<path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.8" fill="currentColor"/><circle cx="17.5" cy="16" r="2.8" fill="currentColor"/>',
      IC={bgm:MU,bgm0:`<g opacity=".5">${MU}</g><path d="M3 3l18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
        sfx:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        sfx0:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        vol:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="7" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="17" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/>'};
    const icon=(k='vol')=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]||IC.vol}</svg>`;
    const NM={bgm:'배경음악',sfx:'효과음'};
    function draw(){const d=document.getElementById('nyv');if(!d)return;for(const k in NM){const r=d.querySelector(`[data-k="${k}"]`),v=eff(k);r.classList.toggle('no',!v);r.querySelector('.vt').innerHTML=icon(v?k:k+'0')+`<span>${NM[k]}<small>${v?'켜짐':'꺼짐'}</small></span>`;r.querySelector('.vt').setAttribute('aria-pressed',String(v>0));
        const i=r.querySelector('input');i.value=v;i.style.setProperty('--v',v+'%');r.querySelector('b').textContent=v}}
    function set(k,v,on){const c=get();if(v!=null)c[k+'Vol']=cl(v);if(on!=null)c[k+'On']=on;tell();draw();clearTimeout(st);st=setTimeout(()=>{save();if(k==='sfx'&&sfx()>0)test?test():beep([[660,0,.09]],1)},250)}
    // 켜고 끄기: 냥서치 toggleSnd와 같아요 (0에서 켜면 처음 값으로)
    function toggle(k){const on=eff(k)>0;set(k,!on&&!(get()[k+'Vol']>0)?(k==='bgm'?60:80):null,!on)}
    function build(){if(document.getElementById('nyv'))return;const s=document.createElement('style');s.id='nyvcss';s.textContent=`
#nyv{position:fixed;inset:0;z-index:9050;display:none;place-items:center;background:#2a1608a6;padding:14px;color:#2a1608;touch-action:manipulation}#nyv.on{display:grid}#nyv *{box-sizing:border-box;min-width:0}
#nyv .c{width:min(430px,100%);max-height:calc(100dvh - 34px);overflow:auto;background:#fff3e2;border-radius:26px;box-shadow:0 0 0 4px #e0a45c,0 0 0 7px #2a1608,0 18px 40px #0007;font:15px/1.4 "Gowun Dodum",system-ui,sans-serif;word-break:keep-all}
#nyv h2{margin:0;padding:12px 18px;background:linear-gradient(#ffb457,#ff9736);border-bottom:3px solid #2a1608;font:400 21px/1.3 Jua,sans-serif;display:flex;align-items:center;gap:9px}#nyv h2 svg{width:26px;height:26px}
#nyv .vb{display:grid;gap:10px;padding:14px 12px 4px}
#nyv .vr{display:grid;grid-template-columns:112px minmax(0,1fr) 38px;gap:10px;align-items:center;min-height:62px;padding:6px 12px 6px 7px;border-radius:18px;background:#fffdf9;box-shadow:0 0 0 2px #ecd3ae}
#nyv .vt{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:7px;min-height:48px;padding:0 6px;border-radius:13px;background:#ffe9c4;font:400 15px/1.15 Jua,sans-serif;white-space:nowrap}#nyv .vt svg{width:24px;height:24px;flex:none}#nyv .vt small{display:block;font:400 12px/1.2 Jua,sans-serif;color:#a5480a}
#nyv .no .vt{background:#eadfd2;color:#6b5a48}#nyv .no .vt small{color:#6b5a48}
#nyv .vr b{font:400 19px Jua,sans-serif;text-align:right;font-variant-numeric:tabular-nums}
#nyv input{-webkit-appearance:none;appearance:none;width:100%;height:44px;margin:0;background:none;cursor:pointer;touch-action:none}
#nyv input::-webkit-slider-runnable-track{height:12px;border-radius:6px;background:linear-gradient(90deg,#ff9736 var(--v),#ecdcc6 var(--v));box-shadow:0 0 0 2px #2a1608}
#nyv input::-moz-range-track{height:12px;border-radius:6px;background:linear-gradient(90deg,#ff9736 var(--v),#ecdcc6 var(--v));box-shadow:0 0 0 2px #2a1608}
#nyv input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-8px;border-radius:50%;background:#fff7ef;border:3px solid #2a1608;box-shadow:0 2px 0 #0003}
#nyv input::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:#fff7ef;border:3px solid #2a1608}
#nyv p{margin:0;padding:8px 16px 10px;font-size:13.5px;color:#6a5230;text-align:center}
#nyv .x{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;width:calc(100% - 24px);height:48px;margin:0 12px 14px;border-radius:16px;background:#2a1608;color:#fff7ef;font:400 19px Jua,sans-serif;box-shadow:0 4px 0 #0003}#nyv .x:active{transform:translateY(3px);box-shadow:none}
#nyv button:focus-visible,#nyv input:focus-visible{outline:3px solid #7c4dff;outline-offset:2px;border-radius:12px}`;document.head.append(s);
      const d=document.createElement('div');d.id='nyv';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','소리');
      d.innerHTML=`<div class="c"><h2>${icon()}소리</h2><div class="vb">${Object.keys(NM).map(k=>`<div class="vr" data-k="${k}"><button class="vt" type="button"></button><input type="range" min="0" max="100" step="5" aria-label="${NM[k]} 크기"><b></b></div>`).join('')}</div><p>0으로 내리면 꺼져요. 모든 게임에 똑같이 이어져요.</p><button class="x" type="button">닫기</button></div>`;
      d.addEventListener('input',e=>{const k=e.target.closest('[data-k]').dataset.k,v=+e.target.value;set(k,v,v>0?true:null)});
      d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.x'))return close();const t=e.target.closest('.vt');if(t)toggle(t.parentNode.dataset.k)});
      document.body.append(d)}
    function close(){const d=document.getElementById('nyv');if(!d||!d.classList.contains('on'))return;if(st)save();d.classList.remove('on');try{back&&back.focus({preventScroll:true})}catch(e){}const f=cb;cb=null;if(f)f()}
    addEventListener('keydown',e=>{if(!document.getElementById('nyv')?.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key!=='Tab'&&!e.target.closest?.('#nyv'))e.preventDefault();e.stopImmediatePropagation()},true);
    return{open(f){used=true;build();again();cb=f||null;back=document.activeElement;draw();const d=document.getElementById('nyv');d.classList.add('on');d.querySelector('.x').focus({preventScroll:true})},close,bgm,sfx,on(f){used=true;fns.push(f)},icon,
      set test(f){test=f},get isOpen(){return!!document.getElementById('nyv')?.classList.contains('on')},get used(){return used}}})();
  /* 캣타워로 가는 단추: 냥서치 타이틀(#tpang)과 같은 자리·모양. 옛 단추(oldId)를 지우고 플레이 바로 아래 같은 id로 넣어요 */
  function towerBtn(oldId='thome'){
    if(!document.getElementById('nytcss')){const s=document.createElement('style');s.id='nytcss';s.textContent=`
@media(min-width:900px){.tinner .tsub{font-size:18px;color:#2a1608}}
.tmenu .tbtn.tower{grid-column:1/-1;min-height:58px;background:linear-gradient(135deg,#ff7eb0,#c58cff);color:#fff;box-shadow:0 5px 0 #a0407a}.tmenu .tbtn.tower:active{transform:translateY(4px);box-shadow:0 1px 0 #a0407a}
.tmenu .tbtn.tower .ti{width:36px;height:36px;border-radius:14px;background:#ffffff40;color:#fff}.tmenu .tbtn.tower b{font:400 18px Jua,sans-serif;color:#fff}.tmenu .tbtn.tower small{font-size:13px;color:#fff;opacity:.9}
@media(max-height:780px){.tmenu .tbtn.tower{min-height:52px;padding:7px 12px}}@media(max-height:640px){.tmenu .tbtn.tower{min-height:44px}.tmenu .tbtn.tower .ti{width:32px;height:32px}.tmenu .tbtn.tower small{display:none}}
@media(orientation:landscape) and (min-width:600px) and (max-height:540px){.tmenu .tbtn.tower{min-height:38px;padding:4px 10px}.tmenu .tbtn.tower .ti{width:28px;height:28px}.tmenu .tbtn.tower b{font-size:15px}}`;document.head.append(s)}
    document.getElementById(oldId)?.remove();const b=document.createElement('button');b.type='button';b.id=oldId;b.className='tbtn tower';
    b.innerHTML='<span class="ti"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="9" r="3.4" fill="currentColor"/><circle cx="16" cy="9" r="3.4" fill="currentColor" opacity=".7"/><circle cx="12" cy="16" r="3.4" fill="currentColor" opacity=".85"/></svg></span><span class="tl"><b>묘한오락실</b><small>고양이 게임 6개 더</small></span>';
    b.onclick=()=>goHome();document.querySelector('.tmenu .tbtn.play')?.after(b);return b}
  /* 뒤로가기(안드로이드 뒤로·Esc): 떠 있는 공통 창 닫기 → 게임의 fn() → 캣타워. fn은 무언가 닫거나 물었으면 true, 타이틀이라 할 게 없으면 false */
  let backFn=null,backT=0;
  const guard=()=>{try{if(!(history.state&&history.state.nyang))history.pushState({nyang:1},'')}catch(e){}};
  function backStep(){const s=document.getElementById('nysvc');if(s){s._done&&s._done();return true}if(sound.isOpen){sound.close();return true}
    if(document.getElementById('nyp')?.classList.contains('on')){close();return true}
    if(window.NYP&&NYP.back())return true;
    try{return!!backFn()}catch(e){return false}}
  function back(fn){const first=!backFn;backFn=fn;if(!first)return;
    // 한 번이라도 눌러야 브라우저가 이 기록을 건너뛰지 않아서, 누를 때마다 확인해 걸어요
    addEventListener('click',guard,true);addEventListener('pointerup',guard,true);
    addEventListener('popstate',()=>{if(backStep()){guard();return}
      if(SH){goHome();return}
      try{history.back()}catch(e){}backT=setTimeout(()=>{if(!document.hidden)location.href='../'},400)});   // 앞 화면이 없으면 캣타워로
    addEventListener('pagehide',()=>clearTimeout(backT));
    addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.repeat&&!e.defaultPrevented){e.preventDefault();backStep()}})}
  // 고양이 울음 (voice.js가 있을 때만): cat 0~5
  const meow=(cat=0,v=.7)=>{try{if(!sound.sfx()||!window.NYV||!pac||pac.state==='closed')return;const g=pac.createGain();g.gain.value=.5*sound.sfx();g.connect(pac.destination);NYV.meow(pac,[g],pac.currentTime+.01,1,v,cat)}catch(e){}};
  /* 캣타워 안(게임 창)에서는 타이틀·결과의 음악을 캣타워가 이어서 틀어요. 게임 음악이 나오는 동안만 캣타워 음악을 쉬게 해요 */
  const SH=(()=>{try{return parent!==window&&parent.NYSHELL||null}catch(e){return null}})();
  if(SH)for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,()=>SH.wake(),{capture:true,passive:true});
  const goHome=()=>{SH?location.replace('../?in=1'):location.href='../'};   // 게임 창에서는 바깥 화면과 주소가 달라야 막히지 않아요
  function tie(b){if(!SH)return b;const go=b.start,end=b.stop;
    b.start=function(m,...a){if(m==='title'){end.call(b,.4);SH.music(true);return}SH.music(false);return go.call(b,m,...a)};
    b.stop=function(s=.4,keep){end.call(b,Math.min(s,.4),keep);if(!keep)SH.music(true)};return b}
  /* 큰 수를 한국식으로, 언제나 내림. NY.big(n) 짧게 '1.23만' / NY.big(n,1) 간판 '34억 2,682만' (아래 단위는 늘 네 자리). 9,999무량대수에서 멈춰요 */
  const UNIT=['','만','억','조','경','해','자','양','구','간','정','재','극','항하사','아승기','나유타','불가사의','무량대수'];
  function big(n,sign){n=n>0?Math.floor(Math.min(n,9.9999e71)):0;let u=0;while(u<17&&n>=+('1e'+4*(u+1)))u++;const b=+('1e'+4*u),cm=x=>String(x).replace(/\B(?=(\d{3})+$)/g,',');
    if(!u)return cm(n);const v=n/b;
    if(sign){const a=Math.floor(v),z=String(Math.min(9999,Math.max(0,Math.floor((n-a*b)/(b/1e4))))).padStart(4,'0');return cm(a)+UNIT[u]+' '+z[0]+','+z.slice(1)+UNIT[u-1]}
    const d=v<10?2:v<100?1:0,f=Math.floor(v*10**d+1e-9)/10**d;return(d?f.toFixed(d):cm(f))+UNIT[u]}
  window.NY={shell:!!SH,tie,goHome,beep,meow,sound,towerBtn,back,GAMES,BETA,KEY,lvAt,lvOf,load,update,reward,xpInfo,home:'../',svc,panel,inv,use,big};
})();
/* ---------- 다이아 틀 (모든 게임이 함께 써요) ----------
   지금은 얻는 길도 쓰는 길도 없어요. 누르면 안내만 나와요. 수는 어디에도 저장하지 않아요(언제나 0)
   NY.dia.open  정식 출시 뒤 서버 확인까지 붙인 다음에만 true
   NY.dia.show  false면 다이아 단추·표시가 모두 사라져요 / NY.dia.ads  false면 광고 단추만 사라져요
   NY.dia.btn({id,text,label,ad}) 단추 글(HTML)을 돌려줘요. 숨길 때는 ''. 눌림은 여기서 한꺼번에 받아요
   NY.dia.chip() 다이아 수 표시 / NY.dia.art(크기) 그림 / NY.dia.say() 안내 글 / NY.dia.count() 0 */
NY.dia=(()=>{const INK='#2a1608',MSG='정식 출시 후에 추가되는 기능이에요',esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // 고양이 귀가 달린 다이아: 위쪽 두 모서리가 귀, 가운데 면이 얼굴 자리
  const art=(n=20)=>`<svg class="nydi" width="${n}" height="${n}" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 44.500L3.500 21L9.500 7L18 11H30L38.500 7L44.500 21Z" fill="#59dcb4"/><path d="M9.500 7L18 11L15 21H3.500Z" fill="#c9fbe9"/><path d="M38.500 7L30 11L33 21H44.500Z" fill="#36b993"/><path d="M15 21H33L24 44.500Z" fill="#8ff0d2"/><path d="M33 21H44.500L24 44.500Z" fill="#2fa684"/><path d="M3.500 21H44.500" stroke="${INK}" stroke-width="2" opacity=".45"/><path d="M24 44.500L3.500 21L9.500 7L18 11H30L38.500 7L44.500 21Z" fill="none" stroke="${INK}" stroke-width="3.600" stroke-linejoin="round"/></svg>`;
  const tv=n=>`<svg class="nydi" width="${n}" height="${n}" viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="9" width="40" height="28" rx="7" fill="#fff" stroke="${INK}" stroke-width="3.600"/><path d="M20 16.500v13l11-6.500z" fill="${INK}"/><path d="M16 43h16" stroke="${INK}" stroke-width="3.600" stroke-linecap="round"/></svg>`;
  let css=0,box=null,tm=0;
  const style=()=>{if(css)return;css=1;const s=document.createElement('style');s.textContent=`.nydb{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:44px;min-height:44px;padding:4px 10px;border-radius:14px;background:#fff7ef;color:${INK};box-shadow:inset 0 0 0 2px #2a160833;font:400 14px/1.15 Jua,sans-serif;text-align:center;word-break:keep-all;touch-action:manipulation}.nydb:active{transform:translateY(2px)}.nydb:focus-visible{outline:3px solid #7c4dff;outline-offset:2px}.nydi{flex:none;display:block}
.nydn{display:inline-flex;align-items:center;gap:5px;font:400 16px Jua,sans-serif}
#nydt{position:fixed;left:50%;top:50%;translate:-50% -50%;z-index:9300;box-sizing:border-box;width:max-content;max-width:calc(100vw - 40px);padding:14px 18px;border-radius:18px;background:#fffaf1;color:${INK};box-shadow:0 0 0 3px ${INK},0 10px 24px #0005;font:400 17px/1.35 Jua,sans-serif;text-align:center;word-break:keep-all;display:grid;justify-items:center;gap:6px;pointer-events:none}#nydt:empty{opacity:0}`;document.head.append(s)};
  // 떠 있는 창 안에 넣어야 화면 읽기가 안내를 읽어요. 빈 칸을 먼저 두고 글을 나중에 넣는 것도 같은 까닭이에요
  const say=b=>{style();const to=b&&b.closest&&b.closest('[aria-modal]')||document.body;if(!box){box=document.createElement('div');box.id='nydt';box.setAttribute('role','status')}if(box.parentNode!==to)to.append(box);
    box.textContent='';clearTimeout(tm);tm=setTimeout(()=>{box.innerHTML=art(34)+`<span>${MSG}</span>`;tm=setTimeout(()=>{box.textContent=''},2600)},40)};
  const D={open:false,show:true,ads:true,MSG,art,say,
    count:()=>0,   // 출시 뒤에는 서버가 알려 준 수. 이 기기나 구글 저장에서 읽지 않아요
    btn:({id='',text,label,ad}={})=>{if(!D.show||ad&&!D.ads)return'';style();return`<button type="button" class="nydb" data-dia="${esc(id)}"${ad?' data-ad="1"':''} aria-label="${esc(label||text)}">${ad?tv(20):art(24)}<span>${esc(text)}</span></button>`},
    chip:()=>{if(!D.show)return'';style();return`<button type="button" class="nydb nydn" data-dia="count" aria-label="다이아 ${D.count()}개">${art(20)}<b style="font-weight:400">${D.count()}</b></button>`}};
  // 캡처 단계에서 받아 게임의 누르기로 새지 않게 해요
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dia]');if(!b)return;e.stopPropagation();e.preventDefault();if(!D.open)say(b)},true);
  return D})();
try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}   // 아이폰: 듣던 노래를 끊지 않고 게임 소리를 섞어요
