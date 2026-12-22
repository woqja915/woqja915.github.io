/* 냥서치 게임방 공통 코드: 모든 게임이 같은 코인·경험치·레벨을 써요.
   냥서치(index.html)와 같은 저장소 키, 같은 레벨 공식을 지켜야 해요. 바꿀 때는 둘 다 고쳐요. */
(function(){
  const BETA=location.pathname.startsWith('/beta/');
  const KEY=BETA?'nyang-beta-v1':'nyang-puzzle-v1';
  // 레벨 L에서 L+1로 가려면 50+25(L-1) 경험치 (냥서치와 같아요)
  const lvAt=L=>50*(L-1)+25*(L-1)*(L-2)/2;
  const lvOf=x=>{let L=1;while(L<999&&lvAt(L+1)<=(x|0))L++;return L};
  function load(){
    let P={};try{P=JSON.parse(localStorage.getItem(KEY+'-prefs')||'{}')||{}}catch(e){}
    if(typeof P!=='object'||Array.isArray(P))P={};
    P.coins=P.coins|0;
    if(P.xp==null){let st=0;try{Object.values(P.sc||{}).forEach(v=>st+=v|0)}catch(e){}P.xp=(P.solved|0)*10+(P.perfect|0)*5+st*10}
    // 게임별 경험치: 처음에는 지금까지의 경험치를 모두 냥서치 것으로 쳐요
    if(!P.gxp||typeof P.gxp!=='object')P.gxp={search:P.xp|0};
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
    return{lv0,lv1,up,g0,g1,gup};
  }
  const xpInfo=x=>{const L=lvOf(x),a=lvAt(L),b=lvAt(L+1);return{L,cur:(x|0)-a,need:b-a,pct:Math.round(((x|0)-a)/(b-a)*100)}};
    const GAMES={search:'냥서치',pang:'냥이 퐁퐁',merge:'뚱냥 만들기',room:'냥이네 방',jump:'냥슝 와르르',run:'냥냥 질주'};
  window.NY={GAMES,BETA,KEY,lvAt,lvOf,load,update,reward,xpInfo,home:'../'};
})();
