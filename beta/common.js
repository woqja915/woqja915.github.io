/* 냥서치 게임방 공통 코드: 모든 게임이 같은 코인·경험치·레벨을 써요.
   냥서치(index.html)와 같은 저장소 키, 같은 레벨 공식을 지켜야 해요. 바꿀 때는 둘 다 고쳐요. */
(function(){
  const BETA=location.pathname.startsWith('/beta/');
  const KEY=BETA?'nyang-beta-v1':'nyang-puzzle-v1';
  // 레벨 L에서 L+1로 가려면 50+25(L-1) 경험치 (냥서치와 같아요)
  const lvAt=L=>50*(L-1)+25*(L-1)*(L-2)/2;
  const lvOf=x=>{let L=1;while(L<999&&lvAt(L+1)<=(x|0))L++;return L};
  const OLDT={"퐁퐁 새내기": "맞추기 입문", "퐁퐁 콤보냥": "콤보 메이커", "퐁퐁 반짝냥": "2천점 돌파", "퐁퐁 단골손님": "맞추기 단골", "퐁퐁 폭탄냥": "폭발 전문가", "퐁퐁 콤보왕": "콤보 마스터", "퐁퐁 전설냥": "맞추기 명인", "새내기 뚱냥 집사": "키우기 입문", "말랑 뚱냥": "천점 돌파", "턱시도 뚱냥 집사": "턱시도 육성가", "성실한 뚱냥 집사": "꾸준한 집사", "포동포동 뚱냥": "3천점 돌파", "통통 뚱냥 박사": "노련한 육성가", "뚱냥왕의 친구": "왕을 키운 집사", "냥슝 새내기": "대포 입문", "거실 냥슝대장": "거실 정복자", "생선 되찾은 냥슝": "생선 탈환", "별 줍는 냥슝": "별 수집가", "와르르 별빛냥": "별빛 수집가", "한 방 냥슝": "한 발의 명수", "찍찍단 천적냥": "쥐잡이 명사수", "와르르 단골냥": "대포 단골", "첫 질주": "첫 100m", "골목 질주냥": "골목 러너", "바람 가르는 질주": "바람의 러너", "질주의 전설": "1km 러너", "생선 질주 수집가": "생선 수집가", "동네 한 바퀴 질주": "동네 한 바퀴", "쉬지 않는 질주냥": "장거리 러너", "매일매일 질주": "꾸준한 러너", "방 꾸미기 새내기": "첫 인테리어", "방 물건 수집가": "소품 수집가", "포근포근 방 장인": "인테리어 장인", "꿈의 방 건축냥": "드림 하우스", "방 손님 맞이꾼": "손님맞이", "손님 북적 방": "만석의 방", "방 밥당번": "성실한 밥당번"};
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
  function reward(P,coins,xp,game){
    const lv0=lvOf(P.xp);P.xp=(P.xp|0)+xp;const lv1=lvOf(P.xp);
    let up=0;for(let L=lv0+1;L<=lv1;L++)up+=10+5*L;
    let g0=0,g1=0,gup=0;
    if(game){P.gxp=P.gxp||{};g0=lvOf(P.gxp[game]);P.gxp[game]=(P.gxp[game]|0)+xp;g1=lvOf(P.gxp[game]);for(let L=g0+1;L<=g1;L++)gup+=5+2*L}
    P.coins=(P.coins|0)+coins+up+gup;
    if(game){P.gst=P.gst&&typeof P.gst==='object'?P.gst:{};const g=P.gst[game]=P.gst[game]&&typeof P.gst[game]==='object'?P.gst[game]:{};
      g.n=(g.n|0)+1;g.coins=(g.coins|0)+coins+gup;g.xp=(g.xp|0)+xp;g.last=Date.now()}   // 게임별 기록: 판 수, 번 코인, 경험치
    return{lv0,lv1,up,g0,g1,gup};
  }
  const xpInfo=x=>{const L=lvOf(x),a=lvAt(L),b=lvAt(L+1);return{L,cur:(x|0)-a,need:b-a,pct:Math.round(((x|0)-a)/(b-a)*100)}};
    const GAMES={search:'냥서치',pang:'고양이 맞추기',merge:'고양이 키우기',room:'고양이 방',jump:'고양이 대포',run:'골목 달리기'};

  /* ---------- 캣타워 창: 냥서치의 출석·랭킹·선물함·옵션 화면을 투명한 창으로 띄워요 ----------
     kind: att | rank | gift | opt | notes, g: 랭킹 게임(total|search|pang|merge|jump|run|room) */
  function svc(kind,o={}){
    if(document.getElementById('nysvc'))return;
    const base=o.base!=null?o.base:'../';
    const w=document.createElement('div');w.id='nysvc';
    w.style.cssText='position:fixed;inset:0;z-index:9999;background:#2a160840;display:grid;place-items:center';
    w.innerHTML='<div style="font:400 18px Jua,sans-serif;color:#fff;text-shadow:0 2px 6px #0008">불러오는 중…</div>';
    const f=document.createElement('iframe');f.title='캣타워';f.src=base+'search/?svc='+kind+(o.g?'&g='+o.g:'')+(o.auto?'&auto=1':'');
    if(o.auto){w.style.background='transparent';w.style.pointerEvents='none';f.style.pointerEvents='none';w.firstChild.textContent=''}
    f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:transparent;opacity:0;transition:opacity .15s';
    f.setAttribute('allowtransparency','true');w.append(f);document.body.append(w);
    const done=()=>{removeEventListener('message',on);w.remove();o.onclose&&o.onclose()};
    const on=e=>{if(e.origin!==location.origin||e.source!==f.contentWindow)return;const m=e.data&&e.data.ny;
      if(m==='ready'){f.style.opacity='1';w.style.background='transparent';w.style.pointerEvents='';f.style.pointerEvents='';w.firstChild&&w.firstChild.remove()}
      if(m==='close')done()};
    addEventListener('message',on);
    setTimeout(()=>{if(w.isConnected&&f.style.opacity!=='1'){if(o.auto)return done();f.style.display='none';w.firstChild.textContent='열지 못했어요 · 눌러서 닫기';w.onclick=done}},12000);
  }

  /* ---------- 게임별 상점 · 칭호 · 기록 ----------
     NY.panel.init(game,{shop,ach,rec}) 뒤에 NY.panel.open('shop'|'ach'|'rec'), 상점 물건은 NY.inv / NY.use 로 써요.
     shop: [{id,name,desc,price,icon,kind:'cons'|'perm',max}]  ach: [{id,title,desc,ok:P=>bool,coins}]  rec: P=>[[이름,값],…] */
  const inv=(game,id,P)=>{P=P||load();return((P.inv||{})[game]||{})[id]|0};
  function use(game,id){let ok=false;update(P=>{const g=(P.inv=P.inv||{})[game]=P.inv[game]||{};if((g[id]|0)>0){g[id]--;ok=true}});return ok}
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let PC=null,PG='',pcb=null;
  function css(){if(document.getElementById('nypcss'))return;const st=document.createElement('style');st.id='nypcss';st.textContent=`
#nyp{position:fixed;inset:0;z-index:9000;display:none;place-items:center;background:#2a160866;padding:16px}
#nyp.on{display:grid}
#nyp .c{width:min(440px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#fff7ef;color:#2a1608;border-radius:24px;padding:18px 16px 14px;box-shadow:0 10px 0 #0002,0 20px 40px #0004;font:15px/1.45 "Gowun Dodum",system-ui,sans-serif}
#nyp h2{margin:0 0 4px;font:400 24px Jua,sans-serif;text-align:center}
#nyp .sub{margin:0 0 12px;text-align:center;font-size:13px;opacity:.75}
#nyp .it{display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center;background:#fff;border-radius:16px;padding:10px;margin-bottom:8px;box-shadow:0 2px 0 #0001}
#nyp .ic{width:44px;height:44px;border-radius:12px;background:#ffe9c7;display:grid;place-items:center;font-size:24px}
#nyp .it b{display:block;font:400 17px Jua,sans-serif}
#nyp .it small{display:block;font-size:12.5px;opacity:.75}
#nyp .bt{all:unset;cursor:pointer;min-width:70px;text-align:center;padding:8px 10px;border-radius:12px;background:#ff9f4a;color:#fff;font:400 15px Jua,sans-serif;white-space:nowrap}
#nyp .bt.off{background:#2a160826;color:#2a160899;cursor:default}
#nyp .bt.on{background:#3aa55a}
#nyp .it.got{opacity:.6}
#nyp .rr{display:flex;justify-content:space-between;gap:10px;padding:9px 12px;background:#fff;border-radius:12px;margin-bottom:6px}
#nyp .rr span{opacity:.75}#nyp .rr b{font:400 17px Jua,sans-serif}
#nyp .x{all:unset;cursor:pointer;display:block;width:100%;box-sizing:border-box;text-align:center;margin-top:10px;padding:12px;border-radius:16px;background:#2a1608;color:#fff;font:400 18px Jua,sans-serif}
#nyp .pill{display:inline-flex;gap:6px;align-items:center;padding:4px 12px;border-radius:999px;background:#2a1608;color:#fff;font:400 15px Jua,sans-serif}
#nyp .ttl{display:inline-block;padding:1px 8px;border-radius:999px;background:linear-gradient(135deg,#ffd36b,#ff9f4a);color:#2a1608;font-size:12px;margin-left:4px}`;document.head.append(st)}
  function pInit(game,cfg){PG=game;PC=cfg||{};css();
    if(!document.getElementById('nyp')){const d=document.createElement('div');d.id='nyp';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="c"></div>';
      d.addEventListener('click',e=>{if(e.target===d)close();const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b.dataset.id)});document.body.append(d)}}
  let cur='';
  function close(){const d=document.getElementById('nyp');if(d)d.classList.remove('on');cur='';pcb&&pcb()}
  const toast=m=>{let t=document.getElementById('nyptoast');if(!t){t=document.createElement('div');t.id='nyptoast';t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9100;background:#2a1608;color:#fff;padding:10px 16px;border-radius:14px;font:15px "Gowun Dodum",sans-serif;max-width:90vw;text-align:center;opacity:0;transition:opacity .2s;pointer-events:none';document.body.append(t)}
    t.textContent=m;t.style.opacity='1';clearTimeout(t._h);t._h=setTimeout(()=>t.style.opacity='0',1800)};
  function act(a,id){
    if(a==='close')return close();
    if(a==='buy'){const it=(PC.shop||[]).find(x=>x.id===id);if(!it)return;let msg='';
      update(P=>{const g=(P.inv=P.inv||{})[PG]=P.inv[PG]||{};const have=g[id]|0,max=it.kind==='perm'?1:(it.max||9);
        if(have>=max){msg=it.kind==='perm'?'이미 가지고 있어요':`${it.name}은(는) ${max}개까지 가질 수 있어요`;return}
        if((P.coins|0)<it.price){msg=`코인이 ${it.price-(P.coins|0)}개 모자라요`;return}
        P.coins-=it.price;g[id]=have+1;msg=`${it.name}을(를) 샀어요!`});toast(msg);render()}
    if(a==='claim'){const it=(PC.ach||[]).find(x=>x.id===id);if(!it)return;let msg='';
      update(P=>{const g=(P.ach=P.ach||{})[PG]=P.ach[PG]||{};if(g[id]||!it.ok(P))return;g[id]=Date.now();P.coins=(P.coins|0)+(it.coins|0);msg=`업적 달성! 코인 ${it.coins|0}개와 칭호 「${it.title}」을 받았어요`});if(msg)toast(msg);render()}
    if(a==='equip'){const it=(PC.ach||[]).find(x=>x.id===id);if(!it)return;
      update(P=>{if(P.gtitle===it.title){P.gtitle=''}else{P.gtitle=it.title;P.eq=P.eq&&typeof P.eq==='object'?P.eq:{};P.eq.title=''}});
      toast(load().gtitle?`대표 칭호를 「${it.title}」(으)로 바꿨어요. 랭킹에 보여요`:'대표 칭호를 뗐어요');render()}
  }
  function render(){
    const d=document.getElementById('nyp');if(!d||!cur)return;const P=load(),c=d.firstChild,name=GAMES[PG]||'';let h='';
    if(cur==='shop'){
      h=`<h2>${esc(name)} 상점</h2><p class="sub"><span class="pill">🪙 ${(P.coins|0).toLocaleString()}</span> · 코인은 캣타워의 모든 게임이 같이 써요</p>`;
      h+=(PC.shop||[]).map(it=>{const have=inv(PG,it.id,P),max=it.kind==='perm'?1:(it.max||9),full=have>=max;
        return`<div class="it"><span class="ic">${it.icon||'🎁'}</span><div><b>${esc(it.name)}</b><small>${esc(it.desc)}${it.kind==='perm'?(have?' · 가지고 있어요':''):` · 보유 ${have}/${max}`}</small></div>`+
          (full?`<span class="bt off">${it.kind==='perm'?'보유 중':'가득'}</span>`:`<button class="bt${(P.coins|0)<it.price?' off':''}" data-a="buy" data-id="${it.id}">🪙${it.price}</button>`)+'</div>'}).join('')||'<p class="sub">아직 파는 물건이 없어요</p>';
    }
    if(cur==='ach'){const g=(P.ach||{})[PG]||{};const n=(PC.ach||[]).filter(x=>g[x.id]).length;
      h=`<h2>${esc(name)} 칭호 · 업적</h2><p class="sub">업적을 이루면 코인과 칭호를 받아요 (${n}/${(PC.ach||[]).length}) · 대표 칭호는 랭킹에 보여요</p>`;
      h+=(PC.ach||[]).map(it=>{const got=!!g[it.id],can=!got&&it.ok(P),eq=P.gtitle===it.title;
        const bt=got?`<button class="bt${eq?' on':''}" data-a="equip" data-id="${it.id}">${eq?'대표 칭호':'칭호 걸기'}</button>`:can?`<button class="bt" data-a="claim" data-id="${it.id}">받기 🪙${it.coins|0}</button>`:`<span class="bt off">🪙${it.coins|0}</span>`;
        return`<div class="it${got?'':' '}"><span class="ic">${got?'🏅':can?'🎁':'🔒'}</span><div><b>${esc(it.title)}</b><small>${esc(it.desc)}</small></div>${bt}</div>`}).join('');
    }
    if(cur==='rec'){const st=(P.gst||{})[PG]||{},x=xpInfo((P.gxp||{})[PG]|0);
      const rows=[[name+' 레벨',`Lv.${x.L} (${x.cur}/${x.need})`],...(PC.rec?PC.rec(P):[]),['이 게임에서 번 코인',(st.coins|0).toLocaleString()],['받은 경험치',(st.xp|0).toLocaleString()]];
      h=`<h2>${esc(name)} 기록</h2><p class="sub">이 기기에 저장된 내 기록이에요</p>`+rows.map(([k,v])=>`<div class="rr"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('');
    }
    c.innerHTML=h+'<button class="x" data-a="close">닫기</button>';
  }
  function open(kind,cb){if(kind==='rank'){svc('rank',{g:PG,onclose:cb});return}pcb=cb||null;cur=kind;render();document.getElementById('nyp').classList.add('on')}
  // 대표 칭호 목록 (냥서치 랭킹이 이 이름만 보여 줘요: 냥서치 index.html의 GT_NAMES와 같게)
  const panel={init:pInit,open,close,render};
  window.NY={GAMES,BETA,KEY,lvAt,lvOf,load,update,reward,xpInfo,home:'../',svc,panel,inv,use};
})();
