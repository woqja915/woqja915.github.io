/* 캣타워 짝꿍·장신구·펫·공용 상점·임무·결과 창 (window.NYP). common.js 바로 뒤에 불러요.
   NYP.bonus() → {coin,xp,score} 비율(상한 .30/.30/.20)
   NYP.score(raw) → {total,add,pct}. 판이 끝날 때, NY.reward보다 먼저 한 번 불러요 (켜 둔 점수 부스터가 여기서 붙어요)
   NYP.mate({size,mood}) → 짝꿍 SVG 문자열 (장신구·펫 포함). mood: idle|press|pop|sad|wow   NYP.mateId() → 0~5   NYP.cat(k,mood) → 얼굴 그림(100×100 안쪽)
   NYP.end({...}) → 결과 창. {close(),skip()} 를 돌려줘요. 인수는 아래 end 위 설명
   NYP.shop() / NYP.wardrobe() → 상점·꾸미기 창. NYP.isOpen → 이 파일의 창이 떠 있는지
   저장은 P.plus 하나에만 해요 (구글 연결·기록 옮기기는 P를 통째로 옮겨서 함께 가요). 짝꿍은 옛 저장값 P.pangCat.pick 그대로예요.
   바뀌면 window에 'nyp' 이벤트를 보내요: 자기 P를 들고 있는 냥서치가 다시 읽어요 */
(function(){
const RM=matchMedia('(prefers-reduced-motion:reduce)'),$c=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),num=v=>typeof v==='number'?v.toLocaleString():String(v);
/* ---------- 고양이 그림: 캣타워 모든 게임이 함께 쓰는 그림체 ---------- */
const INK='#2a1608';
const KITTY=[
 {n:'치즈',c:'#ff9a2e',d:'#e8730c',hi:'#ffc069',eye:INK,ey:55,ex:17,my:67,
  p:'M12 46 L15 13 Q17 6 24 10 L41 23 Q50 21 59 23 L76 10 Q83 6 85 13 L88 46 Q99 63 87 79 Q75 94 50 94 Q25 94 13 79 Q1 63 12 46Z',
  ear:'M22 19 L23 34 L34 27Z M78 19 L77 34 L66 27Z',
  m:'<path d="M50 20v17M37 23l3 12M63 23l-3 12" stroke="#d9600a" stroke-width="6.5" stroke-linecap="round"/><path d="M6 60l12 2M8 73l11-2M94 60l-12 2M92 73l-11-2" stroke="#d9600a" stroke-width="6" stroke-linecap="round"/><ellipse cx="50" cy="75" rx="21" ry="14" fill="#fff1dc"/>'},
 {n:'접힌귀',c:'#5fa8f5',d:'#2f78d0',hi:'#a5d2ff',eye:INK,ey:54,ex:19,my:72,big:1,
  p:'M50 11 Q80 11 91 36 Q99 56 90 75 Q78 94 50 94 Q22 94 10 75 Q1 56 9 36 Q20 11 50 11Z',
  ear:'',
  m:'<path d="M50 14v18M39 17l2 12M61 17l-2 12" stroke="#2f78d0" stroke-width="6" stroke-linecap="round"/><path d="M4 62l10 1M7 74l10-3M96 62l-10 1M93 74l-10-3" stroke="#2f78d0" stroke-width="5.5" stroke-linecap="round"/><ellipse cx="50" cy="79" rx="20" ry="13" fill="#e6f3ff"/>',
  top:'<path d="M11 33Q12 12 27 9Q36 8 41 14L29 35Q27 38 23 36Z M89 33Q88 12 73 9Q64 8 59 14L71 35Q73 38 77 36Z" fill="#2f78d0" stroke="#2a1608" stroke-width="5" stroke-linejoin="round"/>'},
 {n:'삼색이',c:'#fffaf2',d:'#e6d3c4',hi:'#ffffff',eye:INK,ey:53,ex:16,my:65,
  p:'M17 38 L17 11 Q19 4 26 8 L43 22 Q50 20 57 22 L74 8 Q81 4 83 11 L83 38 Q86 44 87 49 L98 52 L91 61 L97 72 L86 75 L84 87 L72 85 Q63 94 50 94 Q37 94 28 85 L16 87 L14 75 L3 72 L9 61 L2 52 L13 49 Q14 44 17 38Z',
  ear:'M25 17 L26 31 L36 25Z M75 17 L74 31 L64 25Z',
  m:'<path d="M10 0H40L46 24Q46 47 27 49Q14 49 8 40Z" fill="#ff8a1f"/><path d="M90 0H62L56 24Q56 43 74 48Q88 47 94 38Z" fill="#4a3550"/>'},
 {n:'까망이',c:'#51407f',d:'#33265a',hi:'#8c78c4',eye:'#ffd83d',ey:54,ex:17,my:69,
  p:'M19 44 L9 7 Q9 0 17 4 L43 25 Q50 23 57 25 L83 4 Q91 0 91 7 L81 44 Q91 57 83 71 Q74 84 50 96 Q26 84 17 71 Q9 57 19 44Z',
  ear:'M20 15 L27 36 L37 28Z M80 15 L73 36 L63 28Z',ec:'#b58be0',
  m:'<path d="M50 24L56 40L50 60L44 40Z" fill="#fffaf2"/><path d="M50 60Q68 62 74 82L50 100L26 82Q32 62 50 60Z" fill="#fffaf2"/>'},
 {n:'분홍 큰귀',c:'#ff8fbd',d:'#e0528f',hi:'#ffc7dd',eye:INK,ey:60,ex:17,my:73,
  p:'M17 53 Q4 34 2 9 Q2 1 10 4 Q32 11 42 28 Q50 26 58 28 Q68 11 90 4 Q98 1 98 9 Q96 34 83 53 Q90 66 82 79 Q72 94 50 94 Q28 94 18 79 Q10 66 17 53Z',
  ear:'M10 13Q12 31 21 44Q27 36 35 31Q26 18 10 13Z M90 13Q88 31 79 44Q73 36 65 31Q74 18 90 13Z',ec:'#ffd9e8',
  m:'<path d="M50 48C36 39 41 30 50 36C59 30 64 39 50 48Z" fill="#e8246f"/>'},
 {n:'공룡 후드',c:'#4fc561',d:'#279343',hi:'#a2ec9f',eye:INK,ey:58,ex:14,my:70,
  p:'M50 17 Q63 17 73 23 L84 17 Q91 15 91 23 L90 40 Q98 56 91 74 Q80 94 50 94 Q20 94 9 74 Q2 56 10 40 L9 23 Q9 15 16 17 L27 23 Q37 17 50 17Z',
  ear:'',back:'<path d="M27 26 L30 8 L43 16 L50 2 L57 16 L70 8 L73 26Z" fill="#ffd23f" stroke="#2a1608" stroke-width="5" stroke-linejoin="round"/>',
  m:'<path d="M50 35Q80 35 80 61Q80 86 50 86Q20 86 20 61Q20 35 50 35Z" fill="#fff0d6" stroke="#1f7a36" stroke-width="4"/><path d="M34 37l5 8 5-9M56 36l5 9 5-8" fill="#fff" stroke="#1f7a36" stroke-width="2.6" stroke-linejoin="round"/>'}
];
const ST=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function catFace(k,mood='idle'){
  const s=KITTY[k],y=s.ey,l=50-s.ex,r=50+s.ex,ink=s.ink||INK,m=s.my;let e='',mo='';
  const nose=`<path d="M45.5 ${m-5.5}h9q1 1-4.5 5q-5.5-4-4.5-5z" fill="${k===3?'#ff8fb5':'#e2466c'}"/>`;
  if(mood==='press'){            // 눌림: 쓰다듬어 주는 듯 눈을 감아요
    e=ST(`M${l-7} ${y-1}q7 8 14 0M${r-7} ${y-1}q7 8 14 0`,k===3?s.eye:ink,5);
    mo=nose+ST(`M41 ${m+1}q4.5 5 9 0q4.5 5 9 0`,ink,3.6);
  }else if(mood==='pop'){        // 터지기 직전: > < 하고 활짝
    e=ST(`M${l-6} ${y-7}l11 7l-11 7M${r+6} ${y-7}l-11 7l11 7`,k===3?s.eye:ink,5.2);
    mo=`<path d="M38 ${m-3}Q50 ${m+1} 62 ${m-3}Q62 ${m+16} 50 ${m+16}Q38 ${m+16} 38 ${m-3}Z" fill="#8c1f3f" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M42.5 ${m+10}q7.5-6 15 0q-3 5-7.5 5t-7.5-5z" fill="#ff7d9c"/>`;
  }else if(mood==='wow'){        // 놀람: 동그란 눈, 작은 눈동자, 'o' 입
    e=[l,r].map(x=>`<circle cx="${x}" cy="${y-1}" r="10" fill="#fff" stroke="${INK}" stroke-width="3.2"/><circle cx="${x}" cy="${y-1}" r="4" fill="${INK}"/>`).join('');
    mo=`<ellipse cx="50" cy="${m+4}" rx="5.5" ry="6.5" fill="#8c1f3f" stroke="${INK}" stroke-width="3"/>`;
  }else{                         // 평소: 고양이마다 성격이 달라요
    if(k===1)e=[l,r].map(x=>`<circle cx="${x}" cy="${y}" r="12.5" fill="#ffe27a" stroke="${INK}" stroke-width="3.6"/><circle cx="${x}" cy="${y}" r="7.4" fill="${INK}"/><circle cx="${x+3}" cy="${y-3.5}" r="3" fill="#fff"/>`).join('');
    else if(k===3)e=[[l,1],[r,-1]].map(([x,q])=>`<path d="M${x-9*q} ${y-6}Q${x+2*q} ${y-8} ${x+9*q} ${y+1}Q${x+2*q} ${y+10} ${x-6*q} ${y+6}Q${x-10*q} ${y} ${x-9*q} ${y-6}Z" fill="${s.eye}"/><ellipse cx="${x}" cy="${y}" rx="2.8" ry="6" fill="${INK}"/>`).join('');
    else if(k===5)e=ST(`M${l-7} ${y+2}q7-10 14 0M${r-7} ${y+2}q7-10 14 0`,INK,5);
    else e=[l,r].map(x=>`<ellipse cx="${x}" cy="${y}" rx="6.8" ry="8.6" fill="${s.eye}"/><circle cx="${x+2.3}" cy="${y-3.2}" r="2.8" fill="#fff"/><circle cx="${x-2}" cy="${y+3.5}" r="1.4" fill="#fff" opacity=".8"/>`).join('');
    if(k===2)mo=`<path d="M44.5 ${m+3}h11v7q0 6-5.5 6t-5.5-6z" fill="#ff6f91" stroke="${INK}" stroke-width="3"/>`+nose+ST(`M39 ${m}q5.5 6 11 0q5.5 6 11 0`,ink,3.6);
    else if(k===3)mo=nose+ST(`M42 ${m+3}q8 5 17-1`,ink,3.4)+`<path d="M53 ${m+4.5}l3 6 3-7z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
    else mo=nose+ST(`M40.5 ${m}q4.7 6 9.5 0q4.7 6 9.5 0`,ink,3.6);
  }
  const by=y+12,bx=s.ex+(k===1?10:9);
  const blush=k===3?'':`<ellipse cx="${50-bx}" cy="${by}" rx="6" ry="3.8" fill="#ff4f7d" opacity=".42"/><ellipse cx="${50+bx}" cy="${by}" rx="6" ry="3.8" fill="#ff4f7d" opacity=".42"/>`;
  return blush+`<g class="eye">${e}</g>`+mo;
}
/* 젤리 느낌: 아래쪽 안그림자 + 위쪽 하이라이트. filter 는 안 써요(49칸이라 느려져요) */
function catBody(k,mood){const s=KITTY[k],id='nypk'+k;
  return `${s.back||''}<path d="${s.p}" fill="${s.c}"/><g clip-path="url(#${id})">${s.m}<path d="M-5 62Q10 88 50 88T105 62V105H-5Z" fill="${s.d}" opacity="${k===2?.6:.38}"/><path d="M-4 30Q50 -4 104 30L104 -9H-4Z" fill="${s.hi}" opacity=".34"/></g>`+
  `${s.ear?`<path d="${s.ear}" fill="${s.ec||'#ffc2c8'}"/>`:''}<path d="${s.p}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>${s.top||''}`+
  `<path d="${k===4?'M36 41q4-4 8-5':k===0?'M27 38q-6 4-8 11':'M25 44q-6 5-7 12'}" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="${k>1?0:.75}"/><g class="fc">${catFace(k,mood)}</g>`}
const CNAME=['귤이','바다','모찌','단추','벚이','콩이'];
const p=(d,f='none',w=3.4,c=INK)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
  o=(x,y,r,f,w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w?` stroke="${INK}" stroke-width="${w}"`:''}/>`,
  e=(x,y,a,b,f,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${w?` stroke="${INK}" stroke-width="${w}"`:''}/>`,
  l=(d,c,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
  mir=s=>s+`<g transform="scale(-1 1)">${s}</g>`,
  eyes=(x,y,g=5,r=1.9)=>o(x-g,y,r,INK,0)+o(x+g,y,r,INK,0)+`<circle cx="${x-g+.7}" cy="${y-.7}" r=".7" fill="#fff"/><circle cx="${x+g+.7}" cy="${y-.7}" r=".7" fill="#fff"/>`+l(`M${x-2.4} ${y+3.4}q1.2 1.5 2.4 0q1.2 1.5 2.4 0`,INK,1.5),
  star=(x,y,r,f,w=2.6)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return p(d+'Z',f,w)};
/* ---------- 장신구와 펫 ----------
   s 자리(hat 머리 · neck 목 · back 등 · pet 펫), r 등급, k 보너스 종류(coin·xp·score), v 값, d 설명, a 그림(그림마다 원점: 머리는 정수리, 목은 턱 밑, 등은 몸 가운데, 펫은 바닥), f 몸 앞에 그릴 것 */
const IT={
 ribbon:{s:'hat',n:'왕리본',r:'c',k:'coin',v:120,d:'달고 나가면 다들 한 번씩 돌아봐요',a:mir(p('M0 -7Q-20 -26 -27 -14Q-30 4 0 -5Z','#ff6a94')+l('M-6 -8Q-15 -13 -20 -12','#ffc2d4',2.6))+o(0,-7,5.5,'#ff94b2')},
 beanie:{s:'hat',n:'방울 털모자',r:'c',k:'xp',v:200,d:'귀 끝까지 따뜻해요',a:p('M-25 2Q-25 -27 0 -28Q25 -27 25 2Z','#5fa8f5')+l('M-11 -23Q-14 -12 -13 -4M0 -26V-6M11 -23Q14 -12 13 -4','#2f78d0',3)+p('M-28 -4Q0 -13 28 -4L28 6Q0 -3 -28 6Z','#fff')+o(0,-31,7,'#fff')},
 party:{s:'hat',n:'생일 고깔',r:'c',k:'score',v:280,d:'오늘이 생일이 아니어도 괜찮아요',a:p('M-16 2L0 -38L16 2Q0 8 -16 2Z','#ffd84a')+l('M-10 -10L7 -20M-13 0L13 -9','#ff6a94',4.4)+p('M-16 2L0 -38L16 2Q0 8 -16 2Z')+o(0,-39,5.5,'#ff8fbd')},
 straw:{s:'hat',n:'밀짚모자',r:'r',k:'coin',v:600,d:'텃밭에서 동전을 캐 본 적이 있대요',a:e(0,0,37,8.5,'#f2cf7a')+p('M-20 -2Q-20 -24 0 -25Q20 -24 20 -2Q0 5 -20 -2Z','#f9dd95')+p('M-20 -9Q0 -2 20 -9V-2Q0 5 -20 -2Z','#e0457a',2.6)+l('M-26 0h6M22 1h7M-9 -19h7','#c99a3c',2)},
 flower:{s:'hat',n:'들꽃 화관',r:'r',k:'xp',v:850,d:'산책하면서 하나씩 엮었어요',a:l('M-29 5Q0 -13 29 5','#3f8f3a',6)+[[-26,2,'#ffd84a'],[-14,-4,'#ff94b2'],[0,-7,'#fff'],[14,-4,'#c9a7ff'],[26,2,'#ffb27a']].map(([x,y,c])=>[0,1,2,3,4].map(i=>o(x+5*Math.cos(i*1.257-1.57),y+5*Math.sin(i*1.257-1.57),4.2,c,1.8)).join('')+o(x,y,3,c==='#ffd84a'?'#ff9736':'#ffd84a',1.4)).join('')},
 chef:{s:'hat',n:'요리사 모자',r:'r',k:'coin',v:1100,d:'생선구이는 이 집이 제일이에요',a:p('M-17 3L-18 -12Q-31 -18 -23 -30Q-14 -38 0 -34Q14 -38 23 -30Q31 -18 18 -12L17 3Q0 8 -17 3Z','#fff')+l('M-17 -6Q0 0 17 -6M-8 -14V-24M8 -14V-24','#c9b8a4',2.6)},
 wizard:{s:'hat',n:'별밤 마법 모자',r:'e',k:'xp',v:3000,d:'안쪽 주머니에 별가루가 들어 있어요',a:e(0,1,34,8,'#5b37b7')+p('M-21 0L-7 -38Q4 -50 19 -40Q8 -38 11 -28L21 0Q0 7 -21 0Z','#7c4dff')+p('M-20 -4Q0 4 20 -4L21 1Q0 8 -21 1Z','#ffd84a',2.6)+star(0,-17,6.5,'#ffe27a',2)+star(9,-31,3.4,'#ffe27a',1.4)},
 crown:{s:'hat',n:'황금 왕관',r:'l',k:'coin',v:6000,d:'캣타워 꼭대기의 주인이 써요',a:p('M-24 3L-28 -22L-13 -11L0 -31L13 -11L28 -22L24 3Q0 10 -24 3Z','#ffd23f')+l('M-22 -3Q0 4 22 -3','#fff3b8',3)+o(0,-7,4.6,'#ff4f7d',2.2)+o(-14,-6,3.2,'#4fc3f7',1.8)+o(14,-6,3.2,'#4fc561',1.8)+o(0,-33,4,'#fff3b8',2.2)+o(-28,-24,3.4,'#fff3b8',2)+o(28,-24,3.4,'#fff3b8',2)},
 laurel:{s:'hat',n:'개근 월계관',r:'e',k:'score',v:0,only:'출석 30일마다 받는 큰 보상이에요',d:'매일 찾아와 준 집사에게만 주는 관이에요',a:mir([[-29,3,-60],[-25,-7,-35],[-17,-14,-10],[-8,-18,15]].map(([x,y,t])=>`<g transform="translate(${x} ${y}) rotate(${t})">${p('M0 7Q-7 -1 0 -9Q7 -1 0 7Z','#6fd07a',2.4)}</g>`).join(''))+star(0,-19,8,'#ffd84a',2.4)},
 bell:{s:'neck',n:'방울 목걸이',r:'c',k:'coin',v:150,d:'걸을 때마다 딸랑딸랑',a:l('M-33 -7Q0 11 33 -7',INK,11)+l('M-33 -7Q0 11 33 -7','#e0243a',5.4)+o(0,9,9,'#ffd23f')+l('M-5 9h10M0 9v6',INK,2.4)},
 bandana:{s:'neck',n:'물방울 손수건',r:'c',k:'xp',v:180,d:'바닷가에서 바람에 날아온 걸 주웠어요',a:p('M-35 -9Q0 9 35 -9Q22 16 0 28Q-22 16 -35 -9Z','#4fc3a1')+[[-13,6],[0,16],[13,6],[-1,5]].map(([x,y])=>o(x,y,2.4,'#fff',0)).join('')},
 bow:{s:'neck',n:'나비넥타이',r:'c',k:'score',v:260,d:'중요한 판이 있는 날에 매요',a:mir(p('M0 6L-20 -4Q-25 7 -20 19Z','#7c4dff')+l('M-7 7L-15 5','#c9b3ff',2.4))+o(0,7,5.4,'#a58bff')},
 tie:{s:'neck',n:'출근 넥타이',r:'r',k:'xp',v:700,d:'월요일에도 귀여움은 쉬지 않아요',a:l('M-32 -8Q0 9 32 -8',INK,8)+l('M-32 -8Q0 9 32 -8','#fff',3.6)+p('M-5 9L5 9L10 28L0 36L-10 28Z','#2f5fb3')+l('M-6 20L6 14M-8 28L8 20','#8fb7ff',2.8)+p('M-6 2H6L4 11H-4Z','#4b82e0')},
 scarf:{s:'neck',n:'줄무늬 목도리',r:'r',k:'coin',v:950,d:'한 코 한 코 떠 준 거예요',a:p('M12 10L24 34L10 38L3 14Z','#ff8a3d')+l('M10 27l10 -4M12 34l11 -4','#fff1dc',2.8)+p('M-37 -10Q0 11 37 -10L36 4Q0 25 -36 4Z','#ff8a3d')+l('M-24 0l-1 9M-9 5v10M8 5v10M24 0l1 9','#fff1dc',4)},
 pearl:{s:'neck',n:'달빛 진주',r:'e',k:'coin',v:3200,d:'달이 물에 비친 밤에만 주울 수 있대요',a:[-33,-25,-16,-6,6,16,25,33].map((x,i)=>o(x,8-x*x*.0145,5,'#fff6ec',2.4)+`<circle cx="${x-1.5}" cy="${6.4-x*x*.0145}" r="1.5" fill="#fff"/>`).join('')+o(0,12,7,'#bfe6ff',2.6)+`<circle cx="-2" cy="10" r="2" fill="#fff"/>`},
 medal:{s:'neck',n:'챔피언 메달',r:'l',k:'score',v:5000,d:'뒷면에 짝꿍 이름이 새겨져 있어요',a:p('M-30 -10L-3 18L6 14L-20 -8Z','#e0243a')+p('M30 -10L3 18L-6 14L20 -8Z','#2f78d0')+o(0,23,13,'#ffd23f')+o(0,23,8.6,'#ffe98a',1.6)+star(0,23,6,'#ff9736',1.4)},
 bag:{s:'back',n:'소풍 가방',r:'c',k:'xp',v:220,d:'간식 반, 털실 반',a:p('M-47 -10Q-50 -26 -34 -26H34Q50 -26 47 -10L50 30Q50 42 38 42H-38Q-50 42 -50 30Z','#ff9f6a')+l('M-49 12h14M49 12h-14','#c9602c',4),f:l('M-27 -12Q-33 8 -28 24M27 -12Q33 8 28 24',INK,8.6)+l('M-27 -12Q-33 8 -28 24M27 -12Q33 8 28 24','#ff9f6a',3.8)},
 balloon:{s:'back',n:'하트 풍선',r:'c',k:'coin',v:300,d:'놓치지 않게 꼬리에 묶었어요',a:l('M-28 26Q-62 6 -76 -44',INK,2.4)+p('M-76 -46C-98 -62 -92 -84 -80 -82Q-75 -80 -74 -74Q-72 -80 -67 -81C-54 -82 -54 -60 -76 -46Z','#ff5d8f')+l('M-86 -72q0 -4 3 -5','#fff',2.6)},
 cape:{s:'back',n:'영웅 망토',r:'r',k:'score',v:1300,d:'소파에서 식탁까지 한 번에 날아요',a:p('M-30 -20Q-58 8 -72 44Q-36 34 0 44Q36 34 72 44Q58 8 30 -20Z','#e0243a')+l('M-40 6Q-50 22 -56 34M40 6Q50 22 56 34','#a5122a',3)},
 shell:{s:'back',n:'거북 등딱지',r:'r',k:'coin',v:1200,d:'느긋하게 모으면 언젠가 부자예요',a:p('M-60 34Q-66 -26 0 -30Q66 -26 60 34Q0 46 -60 34Z','#7ccf6b')+l('M-58 10L-44 2L-40 -20M58 10L44 2L40 -20M-44 2L-46 34M44 2L46 34','#3f8f3a',3.4)},
 butter:{s:'back',n:'나비 날개',r:'e',k:'xp',v:3500,d:'꽃밭에서 하루 빌린 날개예요',a:mir(p('M-20 4Q-52 -46 -80 -30Q-90 2 -24 14Z','#6fc7ff')+p('M-22 12Q-72 6 -70 34Q-52 50 -20 24Z','#c9a7ff')+o(-64,-16,6,'#fff',2)+o(-54,28,4.4,'#ffe27a',2))},
 jet:{s:'back',n:'로켓 가방',r:'e',k:'score',v:3300,d:'연료는 참치 통조림이에요',a:mir(p('M-60 28Q-64 46 -52 56Q-40 46 -44 28Z','#ffb02e')+p('M-56 28Q-56 40 -52 45Q-48 40 -48 28Z','#fff3b8',0)+p('M-66 28V-6Q-66 -26 -52 -30Q-38 -26 -38 -6V28Z','#dfe7f2')+p('M-66 -4Q-65 -26 -52 -30Q-39 -26 -38 -4Z','#ff5a6e')+o(-52,8,5,'#7cc6e8',2.4))},
 wings:{s:'back',n:'구름 날개',r:'l',k:'xp',v:6000,d:'깃털 하나하나가 구름 조각이에요',a:mir(p('M-18 18Q-34 40 -58 34Q-54 28 -58 24Q-74 26 -80 10Q-72 8 -74 0Q-90 -4 -86 -22Q-58 -20 -44 -8Q-28 2 -18 6Z','#fff')+l('M-74 0Q-56 0 -44 4M-58 24Q-46 22 -36 16','#a9c7ea',3))},
 mouse:{s:'pet',n:'태엽 쥐',r:'c',k:'coin',v:160,d:'태엽을 감으면 동전을 물어 와요',a:l('M14 -5Q24 -4 21 -14',INK,2.8)+p('M-19 -2Q-17 -22 2 -22Q17 -20 16 -2Z','#b9c4d6')+o(-6,-22,5.6,'#ffb7cd',2.4)+o(-19,-4,2.2,'#e2466c',1.6)+o(-10,-11,1.9,INK,0)+p('M4 -22V-29M-1 -29H9','none',3)+l('M-12 0h4M6 0h4',INK,3.4)},
 yarn:{s:'pet',n:'살아 있는 털실',r:'c',k:'xp',v:200,d:'굴러다니다가 자기 이름을 배웠어요',a:o(0,-16,16,'#ff8fbd')+l('M-13 -24Q0 -18 12 -26M-15 -10Q-4 -4 8 -2M-4 -32Q-9 -26 -9 -20','#e0457a',2.4)+eyes(0,-15)+l('M14 -6Q24 -6 21 0',INK,2.6)},
 top:{s:'pet',n:'비틀비틀 팽이',r:'c',k:'score',v:240,d:'멈출 것 같은데 안 멈춰요',a:p('M-18 -22H18L3 -2H-3Z','#4fc3a1')+p('M-18 -27H18V-20H-18Z','#ffd84a',2.8)+p('M-3 -34H3V-27H-3Z','#fff',2.4)+eyes(0,-15,4.4,1.7)},
 duck:{s:'pet',n:'욕조 오리',r:'c',k:'coin',v:300,d:'물이 무서운 고양이의 용감한 친구',a:p('M-17 -14Q-20 0 -4 0H8Q20 -2 19 -18Q10 -14 5 -16Q8 -34 -5 -34Q-16 -33 -15 -22Q-15 -18 -12 -16Z','#ffd83f')+p('M-15 -25L-23 -22L-14 -19Z','#ff8a3d',2.4)+o(-8,-26,2,INK,0)+l('M4 -9Q9 -6 13 -9','#c98a00',2.6)},
 boat:{s:'pet',n:'종이배 선장',r:'r',k:'xp',v:600,d:'세탁실 바다를 건너온 이야기를 들려줘요',a:p('M-22 -12H22L13 0H-13Z','#fff')+p('M0 -36L13 -13H-13Z','#fff')+l('M0 -34V-14','#c9b8a4',2)+eyes(0,-6.5,5,1.6)+p('M0 -36L10 -32L0 -29Z','#e0243a',2)},
 chick:{s:'pet',n:'알 깬 병아리',r:'r',k:'coin',v:900,d:'태어나서 처음 본 게 짝꿍이에요',a:o(0,-20,14,'#ffe14d')+eyes(0,-22,5,1.8)+p('M-3 -20L3 -20L0 -16Z','#ff8a3d',1.6)+p('M-16 -14L-10 -9L-5 -15L0 -9L5 -15L10 -9L16 -14Q17 0 0 0Q-17 0 -16 -14Z','#fff')},
 fish:{s:'pet',n:'나무 물고기',r:'r',k:'score',v:1200,d:'바퀴가 달려서 헤엄 대신 굴러요',a:p('M12 -17L23 -27V-7Z','#ff8a3d')+p('M-22 -16Q-10 -33 6 -28Q18 -22 15 -16Q15 -6 2 -5Q-12 -4 -22 -16Z','#7cc6e8')+o(-11,-18,2,INK,0)+l('M-1 -25Q3 -17 -1 -8','#2f78a8',2.6)+o(-8,-3,4,'#ffd84a',2.2)+o(8,-3,4,'#ffd84a',2.2)},
 robot:{s:'pet',n:'깡통 로봇',r:'e',k:'xp',v:3000,d:'고양이 말을 3개 국어로 해요',a:p('M0 -38V-31','none',3)+o(0,-39,3,'#ff5a6e',2)+p('M-15 -31H15V-13H-15Z','#cfd9e6')+p('M-11 -27H11V-17H-11Z','#2a3350',2)+l('M-5 -23v2M5 -23v2','#7df0d0',3)+p('M-11 -13H11V-2H-11Z','#8fb7ff')+l('M-7 0h3M4 0h3M-11 -9L-18 -5M11 -9L18 -12',INK,3.4)},
 bear:{s:'pet',n:'기운 곰 인형',r:'e',k:'coin',v:3200,d:'주머니를 꿰매다 동전을 넣어 뒀대요',a:o(-10,-32,5,'#c98b5a',2.6)+o(10,-32,5,'#c98b5a',2.6)+e(0,-7,12,8.500,'#c98b5a')+o(0,-23,13,'#c98b5a')+e(0,-18,6,4.4,'#ffe9c4',0)+eyes(0,-23,5.4,1.9)+p('M-5 -9H5V-2H-5Z','#ff94b2',2)+l('M-11 -29l4 2',INK,1.6)},
 snow:{s:'pet',n:'안 녹는 눈사람',r:'e',k:'score',v:3500,d:'밀어도 밀어도 다시 일어나요',a:o(0,-11,12,'#fff')+o(0,-27,9.5,'#fff')+eyes(0,-28,3.8,1.6)+p('M-9 -19Q0 -14 9 -19V-15Q0 -10 -9 -15Z','#e0243a',2)+p('M-8 -35H8M-5 -35V-42H5V-35','#51407f',2.6)+o(0,-7,1.6,INK,0)},
 rocket:{s:'pet',n:'꼬마 우주선',r:'l',k:'score',v:5500,d:'매일 밤 달에 다녀와서 간식을 달래요',a:p('M-5 -5Q0 7 5 -5Z','#ffb02e',2.4)+p('M-10 -14L-18 -3L-8 -6ZM10 -14L18 -3L8 -6Z','#7c4dff')+p('M0 -44Q14 -30 10 -5H-10Q-14 -30 0 -44Z','#fff')+p('M0 -44Q7 -38 9 -30H-9Q-7 -38 0 -44Z','#ff5a6e')+o(0,-20,6.4,'#bfe6ff',2.4)+l('M-2 -21v1M2 -21v1',INK,2)},
 comet:{s:'pet',n:'길 잃은 아기별',r:'l',k:'coin',v:6000,d:'집에 가기 싫어서 길을 잃은 척해요',a:l('M8 -28Q20 -30 23 -42M12 -20Q22 -20 27 -28','#ffb02e',3)+star(0,-19,20,'#ffe14d',3.2)+eyes(0,-19,5,2)+e(-8,-14,2.6,1.6,'#ff4f7d88',0)+e(8,-14,2.6,1.6,'#ff4f7d88',0)}};
const VAL={c:{coin:[2,2.5,3,3.5,4],score:[1,1.25,1.5,1.75,2]},r:{coin:[3,4,5,6,7],score:[1.5,2,2.5,3,3.5]},e:{coin:[5,6,7,8,9],score:[2.5,3,3.5,4,4.5]},l:{coin:[8,8.5,9,10,11],score:[4,4.25,4.5,5,5.5]}},   // 1~5단계 보너스(%). 경험치는 코인과 같아요
  UPM=[.25,.35,.45,.6],RKO={c:'일반',r:'희귀',e:'영웅',l:'전설'},KKO={coin:'코인',xp:'경험치',score:'점수'},SKO={hat:'머리',neck:'목',back:'등',pet:'펫'},
  MATE=[{coin:3},{xp:3},{coin:1.5,xp:1.5},{score:1.5},{xp:2,score:.5},{coin:2,score:.5}],CAP={coin:30,xp:30,score:20};
const val=(id,lv)=>{const t=IT[id];return VAL[t.r][t.k==='score'?'score':'coin'][Math.max(1,Math.min(5,lv))-1]},
  r10=v=>Math.round(v/10)*10,upCost=(id,lv)=>r10((IT[id].v||3000)*UPM[lv-1]),   // lv단계에서 다음 단계로
  shCost=c=>Math.max(2,Math.ceil(c/100));   // 장신구 조각으로 낼 때
/* ---------- 공용 아이템 ---------- */
const chest=(b,t)=>p('M7 22H41V42H7Z',b,2.8)+p('M5 12H43V23H5Z',t,2.8)+p('M20 12H28V42H20Z','#ffd84a',2.4)+p('M24 12Q11 10 14 4Q19 1 24 12Q29 1 34 4Q37 10 24 12Z','#ffd84a',2.4),
  coinA=(x,y,r)=>o(x,y,r,'#ffc93c',2.6)+l(`M${x-r*.35} ${y+r*.1}q${r*.35} ${-r*.5} ${r*.7} 0`,'#a86a00',2),
  tagA=(t,f)=>`<rect x="23" y="28" width="24" height="17" rx="8.500" fill="${f}" stroke="${INK}" stroke-width="2.4"/><text x="35" y="41" font-family="Jua,sans-serif" font-size="13" text-anchor="middle" fill="#fff">${t}</text>`;
const USE={
 coin2:{n:'코인 두 배 사료',p:60,on:1,t:'다음 한 판 코인이 두 배. 코인을 60개 넘게 버는 판에서 이득이에요',d:'판이 끝날 때 기본 코인만큼 한 번 더 받아요.',a:coinA(17,18,11)+coinA(28,24,12)+tagA('×2','#e0457a')},
 xp2:{n:'경험치 두 배 책',p:40,on:1,t:'다음 한 판에서 받는 경험치가 두 배',d:'판이 끝날 때 기본 경험치만큼 한 번 더 받아요.',a:p('M24 12Q14 5 5 9V38Q14 34 24 41Q34 34 43 38V9Q34 5 24 12Z','#c9b3ff',2.8)+l('M24 12V40M10 16q5 -1 9 2M10 23q5 -1 9 2','#5b37b7',2.4)+tagA('×2','#7c4dff')},
 score:{n:'점수 방울',p:80,on:1,t:'다음 한 판의 최종 점수 +10%',d:'점수가 있는 게임에서 한 판 동안 써요. 거리와 별 개수에는 붙지 않아요.',a:star(22,22,18,'#ffe14d',2.8)+tagA('+10','#2f8ea3')},
 luck:{n:'선물 부르는 방울',p:60,on:3,t:'세 판 동안 선물 상자가 두 배로 자주',d:'한 판에 20%이던 선물 상자 확률이 40%가 돼요.',a:p('M24 5Q38 8 38 26L43 35H5L10 26Q10 8 24 5Z','#ffd23f',2.8)+o(24,39,5,'#ff8a3d',2.6)+l('M17 14Q14 18 14 24','#fff3b8',3)},
 party:{n:'파티 도시락',p:240,on:5,t:'다섯 판 동안 코인·경험치 +50%, 점수 +5%',d:'오래 놀 날에 열어요. 두 배 아이템과 같이 켜면 더 큰 쪽만 붙어요.',a:p('M5 20H43V40Q43 43 40 43H8Q5 43 5 40Z','#ff8fbd',2.8)+p('M5 20H43V13Q43 10 40 10H8Q5 10 5 13Z','#fff7ef',2.8)+o(15,31,5.500,'#fff',2.2)+o(15,31,2.4,'#ffb02e',0)+p('M25 27H37V36H25Z','#9be15d',2.2)},
 box:{n:'행운 상자',p:180,open:1,t:'바로 열어요. 코인·아이템·조각이 나와요',d:'무엇이 나올지는 아래 확률표에 모두 적혀 있어요.',a:chest('#7c4dff','#a58bff')},
 reroll:{n:'임무 바꾸기 쪽지',p:50,t:'오늘의 임무 하나를 다른 것으로 바꿔요',d:'첫 화면의 임무 옆에서 써요.',a:p('M8 6H40V42H8Z','#fffdf6',2.8)+l('M14 15h12M14 22h8','#c9b8a4',3)+p('M20 33A8 8 0 1 1 26 39M20 33L16 28M20 33L25 29','none',3)}};
/* 선물 표: 확률은 화면(상점 → 아이템)에 그대로 보여요. p의 합은 100 */
const GIFT={
 game:[{p:52,k:'coin',a:20,b:50,t:'코인 20~50개'},{p:26,k:'use',l:['coin2','xp2','score','luck','reroll'],t:'공용 아이템 1개'},{p:20,k:'sh',a:1,b:3,t:'장신구 조각 1~3개'},{p:2,k:'coin',a:200,b:200,t:'코인 200개'}],
 box:[{p:44,k:'coin',a:60,b:140,t:'코인 60~140개'},{p:26,k:'use',l:['coin2','xp2','score','luck'],n:2,t:'공용 아이템 2개'},{p:26,k:'sh',a:2,b:5,t:'장신구 조각 2~5개'},{p:4,k:'coin',a:500,b:500,t:'코인 500개'}]};
const GP=20,GPITY=8,TODAY_X=.4,TODAY_N=5,EXTRA=[1.5,1.5],COINX=100;   // 선물 확률 %, 늦어도 몇 판째에, 오늘의 게임 +40%·하루 5판, 더 받는 코인·경험치의 상한(기본의 배수), 한 판에 더 받는 코인의 상한(개)
/* 결과 창 테두리 */
const FRAME={base:{n:'나무 액자',v:0},paw:{n:'발자국 길',v:200},candy:{n:'막대사탕',v:500},ocean:{n:'파도 물결',v:900},star:{n:'별 헤는 밤',v:1500},gold:{n:'황금 조각',v:3500},aurora:{n:'오로라 커튼',v:6000}};
/* ---------- 저장 (P.plus) ---------- */
const pad=n=>String(n).padStart(2,'0'),dkey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,
  wkey=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return dkey(d)},ob=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
function st(P){const S=P.plus=ob(P.plus);S.v=1;for(const k of['own','eq','inv','on','fr','tot','d','w'])S[k]=ob(S[k]);S.sh=S.sh|0;for(const k of['fc','fx'])if(typeof S[k]!=='number'||!(S[k]>=0&&S[k]<1))S[k]=0;
  const d=dkey(),w=wkey();if(S.d.k!==d)S.d={k:d};if(S.w.k!==w)S.w={k:w};for(const q of[S.d,S.w]){q.g=ob(q.g);q.got=ob(q.got)}
  return S}
const load=()=>NY.load(),mateOf=P=>{const k=ob(P.pangCat).pick;return Number.isInteger(k)&&k>=0&&k<6?k:0};
const tell=()=>dispatchEvent(new Event('nyp'));
const upd=f=>{const P=NY.update(P=>f(P,st(P)));tell();return P};
function sum(P){const S=st(P),q={coin:0,xp:0,score:0};for(const k in MATE[mateOf(P)])q[k]+=MATE[mateOf(P)][k];
  for(const s of['hat','neck','back','pet']){const id=S.eq[s];if(id&&IT[id]&&IT[id].s===s&&(S.own[id]|0)>0)q[IT[id].k]+=val(id,S.own[id])}
  for(const k in q)q[k]=Math.min(CAP[k],q[k]);return q}
const bonus=P=>{const q=sum(P||load());return{coin:q.coin/100,xp:q.xp/100,score:q.score/100}};
let scored=false;
function score(raw){const P=load(),S=st(P),pc=sum(P).score+((S.on.score|0)>0?10:(S.on.party|0)>0?5:0),r=Math.max(0,Math.round(+raw||0)),add=Math.round(r*pc/100);scored=true;return{total:r+add,add,pct:pc/100}}
/* 오늘의 게임: 날짜로 정해서 어느 기기에서나 같아요 */
const TG=['pang','search','merge','jump','run'],dnum=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)},
  todayGame=()=>TG[(dnum()*2+(dnum()/5|0))%5],todayLeft=P=>Math.max(0,TODAY_N-(st(P||load()).d.tg|0));
function giveGift(P,S,T){let x=Math.random()*100,q=T[T.length-1];for(const r of T){if(x<r.p){q=r;break}x-=r.p}
  if(q.k==='coin'){const n=q.a+Math.floor(Math.random()*(q.b-q.a+1));P.coins=(P.coins|0)+n;return{k:'coin',n,text:`코인 ${n}개`,art:coinA(24,24,17)}}
  if(q.k==='sh'){const n=q.a+Math.floor(Math.random()*(q.b-q.a+1));S.sh+=n;return{k:'shard',n,text:`장신구 조각 ${n}개`,art:SHARD}}
  const id=q.l[Math.random()*q.l.length|0],n=q.n||1;S.inv[id]=(S.inv[id]|0)+n;return{k:'item',id,n,text:`${USE[id].n} ${n}개`,art:USE[id].a}}
const SHARD=p('M24 4L38 17L32 40L15 43L8 19Z','#8fe3ff',2.8)+l('M24 4L22 20L8 19M22 20L38 17M22 20L15 43M22 20L32 40','#fff',2.4)+p('M24 4L38 17L32 40L15 43L8 19Z','none',2.8);
/* 한 판이 끝났을 때 (NY.reward와 냥서치가 불러요). P를 그 자리에서 고치고 {bc,bx,gift,why}를 돌려줘요. 기본 코인·경험치는 부른 쪽이 더해요 */
function game(P,c,x,g,lost){const S=st(P),q=sum(P),R={bc:0,bx:0,gift:null,why:[]};let pc=q.coin,px=q.xp;
  if(pc||px)R.why.push('짝꿍');
  if(g!=='room'){
    const w=S.on,tk=k=>(w[k]|0)>0&&(w[k]--,w[k]||delete w[k],true);
    if(g===todayGame()&&(S.d.tg|0)<TODAY_N&&c>0&&!lost){S.d.tg=(S.d.tg|0)+1;pc+=TODAY_X*100;px+=TODAY_X*100;R.why.push('오늘의 게임')}
    // 진 판(lost)이나 코인이 없는 판에는 아이템을 쓰지 않아요 (경험치 책은 경험치를 10 넘게 받으면 써요)
    if(g!=='factory'&&!lost&&(c>0||x>=10)){const pt=c>0&&tk('party')?50:0,c2=c>0&&tk('coin2')?100:0,x2=x>0&&tk('xp2')?100:0;pc+=Math.max(pt,c2);px+=Math.max(pt,x2);if(pt)R.why.push('파티');if(c2||x2)R.why.push('두 배')}
    if(scored&&g!=='factory')tk('score')}
  scored=false;
  // 작은 보너스도 버려지지 않게 소수점은 모아 뒀다가 줘요. 여러 보너스가 겹쳐도 기본의 1.5배, 코인은 100개까지만 더 받아요
  const fc=S.fc+Math.min(COINX,c*Math.min(EXTRA[0],pc/100)),fx=S.fx+x*Math.min(EXTRA[1],px/100);R.bc=Math.floor(fc+1e-6);R.bx=Math.floor(fx+1e-6);S.fc=+(fc-R.bc).toFixed(3);S.fx=+(fx-R.bx).toFixed(3);
  if(g!=='room'&&c+x>0){
    for(const m of[S.d,S.w]){m.n=(m.n|0)+1;m.g[g]=(m.g[g]|0)+1;m.c=(m.c|0)+c+R.bc;m.x=(m.x|0)+x+R.bx}
    S.tot.n=(S.tot.n|0)+1;
    const now=Date.now(),luck=g!=='factory'&&(S.on.luck|0)>0;
    if(c>0&&Math.abs(now-(S.gt||0))>20000){S.gt=now;S.gp=(S.gp|0)+1;if(luck&&!--S.on.luck)delete S.on.luck;   // 너무 짧은 판을 되풀이해서는 상자가 안 나와요
      if(S.gp>=GPITY||Math.random()*100<GP*(luck?2:1)){S.gp=0;S.tot.gift=(S.tot.gift|0)+1;R.gift=giveGift(P,S,GIFT.game)}}}
  return R}
/* ---------- 임무 ---------- */
const GN={search:'냥서치',pang:'고양이 맞추기',merge:'고양이 키우기',jump:'폴짝 캣타워',run:'거기 서, 쥐!'},
  MA=[['n',4,'아무 게임이나 4판 하기',50],['c',150,'게임에서 코인 150개 벌기',60],['x',120,'게임에서 경험치 120 모으기',50],['n',6,'아무 게임이나 6판 하기',70]],
  MB=[['g:pang',2],['g:merge',1],['g:jump',2],['g:run',2],['g:search',1]].map(([k,n])=>[k,n,`${GN[k.slice(2)]} ${n}판 하기`,50]),
  MC=[['kinds',2,'서로 다른 게임 2가지 하기',40],['tg',1,'오늘의 게임 한 판 하기',40],['kinds',3,'서로 다른 게임 3가지 하기',70],['tg',3,'오늘의 게임 3판 하기',70]],
  MW=[['n',25,'이번 주에 25판 하기',200],['c',900,'이번 주에 게임에서 코인 900개 벌기',250],['dm',9,'오늘의 임무 9개 끝내기',300]],
  MDAY=[[3,'조각 5개와 코인 150개',(P,S)=>{S.sh+=5;P.coins+=150}],[7,'조각 15개와 코인 500개',(P,S)=>{S.sh+=15;P.coins+=500}]];
const mval=(m,k)=>k==='kinds'?Object.keys(m.g).length:k==='tg'?m.g[todayGame()]|0:k.startsWith('g:')?m.g[k.slice(2)]|0:m[k]|0;
function missions(P){P=P||load();const S=st(P),n=dnum(),rr=ob(S.d.rr),D=[MA,MB,MC].map((A,i)=>A[(n*(i+1)+(n/A.length|0)+(rr[i]|0))%A.length]);
  const f=(m,A)=>A.map(([k,g,t,c],i)=>({i,t,c,g,v:Math.min(g,mval(m,k)),done:mval(m,k)>=g,got:!!m.got[i]}));
  return{day:f(S.d,D),all:!!S.d.all,week:f(S.w,MW),run:(S.md|0)%7,runGot:S.mdg|0,MDAY,reroll:S.inv.reroll|0}}
// 받기: kind 'day'|'week'(i번째) | 'all'(오늘 3개를 다 한 상자. 선물 창도 띄워요). 받은 것의 글을 돌려줘요
function claim(kind,i){let R='',G=null,B='';upd((P,S)=>{const M=missions(P);
  if(kind==='all'){if(S.d.all||!M.day.every(m=>m.got))return;S.d.all=1;const g=G=giveGift(P,S,GIFT.box);R='임무 상자에서 '+g.text;
    const a=(S.md|0)%7+1;S.md=(S.md|0)+1;const b=MDAY.find(b=>b[0]===a);if(b){P.coins|=0;b[2](P,S);B=`${a}일 채운 보너스! ${b[1]}`;R+=' · '+B}return}
  const m=M[kind][i];if(!m||!m.done||m.got)return;(kind==='day'?S.d:S.w).got[i]=1;P.coins=(P.coins|0)+m.c;R=`코인 ${m.c}개`;S.tot.m=(S.tot.m|0)+1;if(kind==='day')S.w.dm=(S.w.dm|0)+1});if(G)pop(G,B);return R}
function reroll(i){let ok=false;upd((P,S)=>{if(!(S.inv.reroll>0)||S.d.got[i])return;S.inv.reroll--;S.d.rr=ob(S.d.rr);S.d.rr[i]=(S.d.rr[i]|0)+1;ok=true});return ok}
/* 누적 출석 큰 보상: 하루 놓쳐도 이어져요. 냥서치의 출석 도장이 자기 P로 불러요 */
const ATTB=[[7,'코인 200개와 행운 상자 1개',(P,S)=>{P.coins+=200;S.inv.box=(S.inv.box|0)+1}],[14,'코인 500개와 장신구 조각 10개',(P,S)=>{P.coins+=500;S.sh+=10}],[21,'파티 도시락 1개와 조각 10개',(P,S)=>{S.inv.party=(S.inv.party|0)+1;S.sh+=10}],[30,'코인 1,500개와 개근 월계관',(P,S)=>{P.coins+=1500;S.own.laurel=Math.min(5,(S.own.laurel|0)+1)}]];
function attBonus(P){const S=st(P);S.att=(S.att|0)+1;const d=(S.att-1)%30+1,b=ATTB.find(b=>b[0]===d);if(b){P.coins|=0;b[2](P,S)}return b?b[1]:''}
const attInfo=P=>{const a=st(P||load()).att|0,d=a>0?(a-1)%30+1:0;return{d,list:ATTB.map(b=>({n:b[0],t:b[1],got:d>=b[0]}))}};
/* ---------- 짝꿍 그림: 몸 + 얼굴 + 장신구 + 펫 ---------- */
const BODY=[['#ff9a2e','#d9600a','#fff1dc'],['#5fa8f5','#2f78d0','#e6f3ff'],['#fffaf2','#ff8a1f','#fffaf2'],['#51407f','#33265a','#fffaf2'],['#ff8fbd','#e0528f','#ffe3ee'],['#4fc561','#279343','#fff0d6']],TOP=[23,13,22,25,28,18];
let UID=0;
function catFull(k,mood,eq={}){
  const[c,d,b]=BODY[k],g=s=>{const t=IT[eq[s]];return t&&t.s===s?t:null},hat=g('hat'),neck=g('neck'),back=g('back'),pet=g('pet'),sad=mood==='sad';
  const tail='M46 172q-34 4 -30-24q2-12 12-9';
  return (back?`<g transform="translate(80 ${/wings|butter/.test(eq.back)?128:146})"><g class="nm-k">${back.a}</g></g>`:'')+
  `<g class="nm-t">${l(tail,INK,15)}${l(tail,c,8.6)}</g>`+
  `<g class="nm-b">${p('M38 182Q32 134 80 126Q128 134 122 182Z',c,5)}${k===2?'<path d="M41 176Q38 144 62 131Q70 152 58 178Z" fill="#ff8a1f"/><path d="M119 176Q122 146 100 132Q94 150 104 178Z" fill="#4a3550"/>':k===0||k===1||k===5?l('M41 158l11 1M41 170l11-1M119 158l-11 1M119 170l-11-1',d,5):''}`+
  `<path d="M58 180Q56 142 80 138Q104 142 102 180Z" fill="${b}"/>${e(65,178,13,8.5,k===3?'#fffaf2':k===2?'#fffaf2':b)}${e(95,178,13,8.5,k===3?'#fffaf2':k===2?'#fffaf2':b)}${l('M62 180v4M68 180v4M92 180v4M98 180v4',INK,2)}${k===2?p('M38 182Q32 134 80 126Q128 134 122 182','none',5):''}${back&&back.f?`<g transform="translate(80 148)">${back.f}</g>`:''}`+
  `<g class="nm-h"><g transform="translate(23 34) scale(1.14)">${catBody(k,sad?'wow':mood).replace(/<g class="fc">.*<\/g>$/s,`<g class="fc">${sad?sadFace(k):catFace(k,mood)}</g>`)}${hat?`<g transform="translate(50 ${TOP[k]}) scale(.94)">${hat.a}</g>`:''}</g></g>${neck?`<g class="nm-n" transform="translate(80 143)">${neck.a}</g>`:''}</g>`+
  (pet?`<g transform="translate(148 184) scale(1.05)"><g class="nm-p">${pet.a}</g></g>`:'')}
// 시무룩: 처진 눈썹, 글썽한 눈, 작은 입
function sadFace(k){const s=KITTY[k],y=s.ey,a=50-s.ex,b=50+s.ex,m=s.my;return`<g class="eye">${[a,b].map(x=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="8" fill="${k===3?s.eye:INK}"/><circle cx="${x+2}" cy="${y-3}" r="2.6" fill="#fff"/><path d="M${x-6} ${y+5}q6 4 12 0v4q-6 4-12 0z" fill="#9fdcff"/>`).join('')}</g>`+l(`M${a-7} ${y-10}l11-4M${b+7} ${y-10}l-11-4`,k===3?'#c9b8f0':INK,3.4)+`<path d="M45.5 ${m-5.5}h9q1 1-4.5 5q-5.5-4-4.5-5z" fill="#e2466c"/>`+l(`M44 ${m+6}q6-6 12 0`,INK,3.4)}
function mate({size,mood='idle',k,eq,still}={}){defs();css();const P=k==null||!eq?load():null;if(k==null)k=mateOf(P);if(!eq)eq=st(P).eq;
  return`<svg class="nymate${still?' still':''}" viewBox="-18 -8 196 200"${size?` width="${size}" height="${Math.round(size*200/196)}"`:''} aria-hidden="true">${catFull(k,mood,eq)}</svg>`}
const catSvg=(k,mood='idle')=>(defs(),`<svg viewBox="-3 -4 106 104" aria-hidden="true">${catBody(k,mood)}</svg>`);
let defd=0;function defs(){if(defd)return;defd=1;document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+KITTY.map((s,k)=>`<clipPath id="nypk${k}"><path d="${s.p}"/></clipPath>`).join('')+'</defs></svg>')}
const art=(a,vb='0 0 48 48')=>`<svg viewBox="${vb}" aria-hidden="true">${a}</svg>`,VB={hat:'-40 -46 80 60',neck:'-42 -20 84 64',back:'-98 -86 196 150',pet:'-30 -48 60 54'},itArt=id=>art(IT[id].a+(IT[id].f||''),IT[id].s==='back'&&id!=='balloon'?'-94 -52 188 124':VB[IT[id].s]);

/* ---------- 결과 창 ----------
   NYP.end({game,kind:'win'|'over',title,sub,
     stars:0~3|null, score:숫자(보너스 전 점수. 글자를 주면 그대로 보여요)|null, scoreLabel:'점수', unit:'점', best:이전 최고(숫자), isNew:true|false, low:true(작을수록 좋은 기록), note:'기록 문구를 직접 쓸 때', score2:NYP.score 결과,
     rows:[[이름,값,{hot:true}]] 또는 [{k,v,hot}], coins,xp(보너스 전), res:NY.reward 결과,
     goal:{text,done}, next:{text,now,max}, extra:'짧은 덧붙임 HTML', dia:false(다이아 단추를 빼요), line:'짝꿍이 할 말(없으면 무작위)', buttons:[{id,text,main,on,keep}], onclose})
   단추를 누르면 창을 닫고 on()을 불러요 (keep:true면 안 닫아요). 화면을 누르면 연출을 건너뛰어요. 뒤로가기는 onclose, 없으면 마지막 단추 */
const LINES={win:['역시 우리 집사!','봤지? 우리가 해냈어!','한 판만 더 할래?','나 지금 꼬리 섰어!'],rec:['신기록이야, 신기록!','오늘 우리 전설이다!','이거 자랑해도 돼?'],over:['괜찮아, 옆에 있을게','거의 다 왔었어!','다음엔 꼭 되겠다','간식 먹고 다시 하자']};
let E=null;
function end(q){css();closeEnd();
  const RD=RM.matches,win=q.kind!=='over',P=load(),S=st(P),r=q.res||{},rec=!!q.isNew,wow=win||rec,hasS=q.score!=null,isN=typeof q.score==='number';
  const s2=isN&&q.score2?q.score2:null,raw=isN?(s2?s2.total-s2.add:q.score):0,tot=isN?(s2?s2.total:q.score):0,best=+q.best||0,u=q.unit||'';
  const cAll=(q.coins|0)+(r.bc|0),xAll=(q.xp|0)+(r.bx|0),lup=(r.up|0)+(r.gup|0),leveled=r.lv1>r.lv0||r.g1>r.g0,fr=FRAME[S.fr.on]?S.fr.on:'base';
  const cmp=()=>{if(!isN||!best)return'';if(q.low)return rec?`지난 기록보다 ${num(best-tot)}${u} 줄였어요`:`신기록까지 ${num(tot-best)}${u}`;
    if(tot>best){const v=Math.round((tot/best-1)*100);return v>0?`지난 기록보다 ${v}% 올랐어요`:`지난 기록보다 ${num(tot-best)}${u} 더!`}
    return tot===best?'최고 기록과 똑같아요!':`신기록까지 ${num(best-tot+1)}${u}`};
  const rows=(q.rows||[]).map(w=>Array.isArray(w)?{k:w[0],v:w[1],...(w[2]||{})}:w);
  const plain=rows.filter(w=>!w.hot),odd=plain.length%2?plain.at(-1):null;rows.sort((a,b)=>!!b.hot-!!a.hot);
  const d=$c('div');d.id='nye';d.className=(wow?'win':'over')+(win?'':' lost')+(rec?' rec':'');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',q.title||'결과');
  d.innerHTML=`<div class="ray"></div><div class="in"><div class="tp"><h2>${esc(q.title||(win?'해냈어요!':'아쉬워요'))}</h2>${q.sub?`<p class="sb">${esc(q.sub)}</p>`:''}</div>
  <div class="stg">${q.stars!=null?`<div class="sts" role="img" aria-label="별 ${q.stars}개">${[1,2,3].map(i=>`<i class="s${i}">${art(star(24,25,20,i<=q.stars?'#ffd23f':'#0000001f',i<=q.stars?3:0))}</i>`).join('')}</div>`:''}<div class="mt">${mate({mood:wow?'pop':'sad'})}</div><b class="bub h"></b></div>
  <div class="pn f-${fr}"><div class="fb"></div><div class="pi">
  ${hasS?`<div class="sc"><small>${esc(q.scoreLabel||'점수')}</small><div class="nm"><b class="v">${isN?'0':esc(q.score)}</b>${isN&&u?`<i>${esc(u)}</i>`:''}</div>${s2&&s2.add>0?`<span class="bn h">보너스 +${Math.round(s2.pct*1e4)/100}%<b>+${num(s2.add)}</b></span>`:''}${rec?'<span class="stp h">신기록</span>':''}</div>`:rec?'<div class="sc"><span class="stp h" style="position:static">신기록</span></div>':''}
  ${leveled?`<div class="lu h">${art(star(24,25,20,'#ffd23f',3))}<span><b>레벨 업!</b><small>${[r.lv1>r.lv0&&`종합 Lv.${r.lv1}`,r.g1>r.g0&&`${esc(NY.GAMES[q.game]||'게임')} Lv.${r.g1}`].filter(Boolean).join(' · ')}</small></span><em>코인 +${num(lup)}</em></div>`:''}
  ${r.gift?`<div class="gf h"><span class="bx">${art(chest('#ff7ba0','#ffb7cd'))}</span><span class="gt"><b>선물 상자가 나왔어요!</b><small>무엇이 들었을까요?</small></span></div>`:''}
  ${hasS?`${isN&&best&&!q.low?`<div class="bb"><u><s></s></u></div>`:''}${q.note||isN&&(best||rec)?`<p class="cm"><b class="h">${esc(q.note||cmp()||'첫 기록을 남겼어요!')}</b>${isN&&best?`<em>최고 ${num(rec?tot:best)}${u}</em>`:''}</p>`:''}`:''}
  ${rows.length?`<div class="rs">${rows.map(w=>`<div class="rw h${w.hot?' hot':w===odd?' w':''}"><span>${esc(w.k)}</span><b>${esc(typeof w.v==='number'?num(w.v):w.v)}</b></div>`).join('')}</div>`:''}
  ${cAll||xAll?`<div class="gs h"><div class="g c1">${art(coinA(24,24,18))}<span><b>+<i class="cv">0</i></b><small>${r.bc?`코인 · 덤 ${num(r.bc)}`:'코인'}</small></span></div><div class="g c2">${art(star(24,24,19,'#a58bff',2.8))}<span><b>+<i class="xv">0</i></b><small>${r.bx?`경험치 · 덤 ${num(r.bx)}`:'경험치'}</small></span></div></div>${r.why&&r.why.length&&(r.bc||r.bx)?`<p class="wy h">${r.why.join(' · ')} 보너스가 붙었어요</p>`:''}<div class="xb h"><span class="lv">Lv.${r.lv0||NY.lvOf(P.xp)}</span><u><s></s></u><em></em></div>`:''}
  ${q.extra?`<div class="ex h">${q.extra}</div>`:''}
  ${q.goal?`<div class="gl h${q.goal.done?' ok':''}"><i>${q.goal.done?'✓':''}</i><span>${esc(q.goal.text)}</span><b>${q.goal.done?'달성!':'다음에 꼭'}</b></div>`:''}
  ${q.next?`<div class="nx h"><span>${esc(q.next.text)}</span>${q.next.max?`<b>${num(q.next.now|0)}/${num(q.next.max)}</b><u><s style="width:${Math.min(100,(q.next.now||0)/q.next.max*100)}%"></s></u>`:''}</div>`:''}
  </div></div><div class="bs${(q.buttons||[]).length>3?' many':''}">${(q.buttons||[]).map((b,i)=>`<button type="button" data-i="${i}"${b.id?` id="${esc(b.id)}"`:''} class="${b.main?'m':''}">${esc(b.text)}</button>`).join('')}</div></div>`;
  document.body.append(d);
  const f=x=>d.querySelector(x),fa=x=>[...d.querySelectorAll(x)],pn=f('.pn'),pi=f('.pi'),born=performance.now();
  if(q.dia!==false&&(cAll||xAll)&&NY.dia.show)f('.stg').insertAdjacentHTML('beforeend',`<div class="dx">${NY.dia.btn({id:'end:'+q.game,text:'보상 더 받기',label:'다이아로 보상 더 받기'})}</div>`);
  const more=()=>pn.classList.toggle('more',pi.scrollHeight-pi.clientHeight-pi.scrollTop>8);pi.addEventListener('scroll',more,{passive:true});new ResizeObserver(more).observe(pi);   // 아래에 더 있으면 화살표
  let skip=RD,gone=false;const wt=new Set();
  const W=ms=>skip||gone?null:new Promise(r=>{const t=setTimeout(()=>{wt.delete(g);r()},ms),g=()=>{clearTimeout(t);wt.delete(g);r()};wt.add(g)});
  const go=()=>{if(skip)return;skip=true;[...wt].forEach(g=>g())};
  const an=(e,k,o)=>{if(e&&!RD&&!gone)return e.animate(k,{easing:'cubic-bezier(.34,1.56,.64,1)',duration:320,...o})},snd=A=>{if(!gone)NY.beep(A)};
  const show=(e,big)=>{if(!e)return;e.classList.remove('h');if(!skip){an(e,big?[{transform:'scale(.4)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'none',opacity:1}]:[{transform:'translateY(10px)',opacity:0},{transform:'none',opacity:1}],{duration:big?360:240});const b=pi.getBoundingClientRect(),c=e.getBoundingClientRect(),y=c.bottom>b.bottom?c.bottom-b.bottom+8:c.top<b.top?c.top-b.top-8:0;if(y)pi.scrollBy({top:y,behavior:RD?'auto':'smooth'})}};
  const quake=a=>an(pn,[{transform:'none'},{transform:`translate(${-a}px,${a*.6}px) rotate(-.4deg)`},{transform:`translate(${a}px,${-a*.5}px) rotate(.3deg)`},{transform:`translate(${-a*.5}px,0)`},{transform:'none'}],{duration:260,easing:'linear'});
  const stamp=e=>{if(!e)return;e.classList.remove('h');an(e,[{transform:'rotate(-20deg) scale(2.8)',opacity:0},{transform:'rotate(-9deg) scale(.88)',opacity:1,offset:.6},{transform:'rotate(-9deg) scale(1)',opacity:1}],{duration:300,easing:'ease-in'});setTimeout(()=>{if(!gone){quake(7);snd([[130,0,.16,.2],[523,.05,.3,.07],[659,.12,.3,.07],[784,.19,.3,.07],[1047,.27,.6,.09]])}},skip?0:170)};
  const mood=m=>{const g=f('.mt .fc');if(g)g.innerHTML=m==='sad'?sadFace(mateOf(P)):catFace(mateOf(P),m)};
  const hop=h=>an(f('.mt'),[{transform:'none'},{transform:'scale(1.12,.84)'},{transform:`translateY(${-h}px) scale(.94,1.1)`},{transform:'scale(1.08,.9)'},{transform:'none'}],{duration:480,easing:'ease-out'});
  const count=(e,a,b,ms,fn)=>new Promise(r=>{if(!e)return r();const t0=performance.now();let last=-1;const z=t=>{const k=skip||gone?1:Math.min(1,Math.max(0,(t-t0)/ms)),v=Math.round(a+(b-a)*(1-(1-k)**2.4));e.textContent=num(v);fn&&fn(v,k);const n=k*ms/55|0;if(n!==last&&k<1){last=n;snd([[420+520*k,0,.035,.035]])}k<1?requestAnimationFrame(z):r()};z(t0)});
  const conf=(n,x,y)=>{if(RD||gone)return;const C=['#ff5d8f','#ffd23f','#4fc3a1','#5fa8f5','#a06bf0','#fff'],w=d.clientWidth;for(let i=0;i<n;i++){const b=$c('span','cf'),a=-Math.PI/2+(Math.random()-.5)*2.7,v=90+Math.random()*190,s=7+Math.random()*7,dx=Math.cos(a)*v,dy=Math.sin(a)*v;b.style.cssText=`left:${x}px;top:${y}px;width:${s}px;height:${s*(i%3?.6:1)}px;background:${C[i%6]};border-radius:${i%3?2:s}px`;d.append(b);
    b.animate([{transform:'none',opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${a*260}deg)`,opacity:1,offset:.4,easing:'ease-in'},{transform:`translate(${dx*1.25}px,${dy+300}px) rotate(${a*620}deg)`,opacity:0}],{duration:1200+Math.random()*700,easing:'cubic-bezier(.1,.8,.4,1)',fill:'both'}).onfinish=()=>b.remove()}};
  const at=(e,k=.5)=>{const a=d.getBoundingClientRect(),b=e.getBoundingClientRect();return[b.left-a.left+b.width/2,b.top-a.top+b.height*k]};
  const say=t=>{const b=f('.bub');b.textContent=t;show(b,1)},pick=a=>a[Math.random()*a.length|0];
  const bar=v=>{const s=f('.bb s');if(s)s.style.width=Math.min(100,v/Math.max(1,best)*100)+'%'};
  (async()=>{
    an(f('h2'),[{transform:'scale(.3) rotate(-6deg)',opacity:0},{transform:'scale(1.15) rotate(2deg)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:420});
    an(f('.mt'),[{transform:'translateY(60px) scale(.7)',opacity:0},{transform:'translateY(-16px) scale(1.05,.98)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:460});an(pn,[{transform:'translateY(50px)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'ease-out'});
    snd(wow?[[523,0,.18],[659,.09,.18],[784,.18,.32]]:[[392,0,.24,.07],[330,.18,.4,.07]]);if(wow)conf(18,...at(f('.mt')));
    await W(380);
    const stars=(async()=>{if(q.stars!=null)for(let i=1;i<=q.stars;i++){const s=f('.s'+i);s.classList.add('on');an(s,[{transform:'scale(0) rotate(-120deg)'},{transform:'scale(1.4) rotate(12deg)',offset:.65},{transform:'none'}],{duration:340});snd([[[659,784,1047][i-1],0,.3,.1],[[1319,1568,2093][i-1],.03,.3,.04]]);if(i===3){conf(16,...at(s));hop(24)}await W(230)}
    fa('.sts i').forEach((s,i)=>s.classList.toggle('on',i<q.stars))})();
    let hit=false;const passed=v=>{bar(v);if(rec&&best&&!q.low&&v>best&&!hit){hit=true;f('.bb')?.classList.add('ov')}};
    if(isN){const v=f('.sc .v');await count(v,0,raw,Math.min(700,240+Math.log10(raw+1)*110),passed);an(v,[{transform:'none'},{transform:'scale(1.22)'},{transform:'none'}],{duration:240});
      if(s2&&s2.add>0){await W(120);const b=f('.bn');b.classList.remove('h');an(b,[{transform:'scale(2.4) rotate(9deg)',opacity:0},{transform:'scale(.9) rotate(-4deg)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:260,easing:'ease-in'});snd([[165,.12,.12,.16],[880,.14,.2,.07]]);await W(170);if(!skip)quake(4);await W(200);await count(v,raw,tot,320,passed);an(v,[{transform:'none'},{transform:'scale(1.3)',color:'#e8366c'},{transform:'none'}],{duration:300});snd([[1047,0,.12],[1568,.05,.24]])}
      passed(tot)}
    await stars;
    if(rec){await W(120);stamp(f('.stp'));mood('pop');hop(30);if(!skip)setTimeout(()=>{if(!gone){const a=f('.stp');if(a)conf(26,...at(a))}},180);await W(420)}
    show(f('.cm .h'));say(q.line||pick(rec?LINES.rec:win?LINES.win:LINES.over));if(!skip)NY.meow&&NY.meow(mateOf(P),wow?.7:.45);
    for(const w of fa('.rw')){show(w,w.classList.contains('hot'));if(w.classList.contains('hot')){snd([[784,0,.1],[1175,.05,.22]]);if(!skip)quake(3);await W(180)}else{snd([[587,0,.05,.05]]);await W(70)}}
    if(f('.gs')){show(f('.gs'));snd([[1865,.1,.06],[2794,.14,.18]]);
      const x1=NY.xpInfo(P.xp),x0=NY.xpInfo(Math.max(0,(P.xp|0)-xAll)),s=f('.xb s'),w=v=>s.style.transform=`scaleX(${v/100})`;f('.lv').textContent='Lv.'+x0.L;w(x0.pct);show(f('.xb'));show(f('.wy'));
      await Promise.all([count(f('.cv'),0,cAll,360),count(f('.xv'),0,xAll,360)]);
      if(x1.L>x0.L){w(100);await W(300);s.style.transition='none';w(0);void s.offsetWidth;s.style.transition=''}w(x1.pct);f('.lv').textContent='Lv.'+x1.L;f('.xb em').textContent=`${x1.cur}/${x1.need}`}
    if(leveled){await W(120);show(f('.lu'),1);snd([[523,0,.14],[659,.08,.14],[784,.16,.14],[1047,.24,.5,.12]]);if(!skip)conf(20,...at(f('.lu')));hop(26);mood('pop');await W(360)}
    if(r.gift){await W(100);show(f('.gf'),1);const b=f('.bx');
      if(!skip){an(b,[0,-9,9,-9,9,-5,0].map(a=>({transform:`rotate(${a}deg)`})),{duration:480,easing:'linear'});snd([[330,0,.05],[370,.12,.05],[415,.24,.05],[466,.36,.05]]);await W(500)}
      b.innerHTML=art(r.gift.art);f('.gt').innerHTML=`<b>${esc(r.gift.text)}</b><small>선물 상자에서 나왔어요</small>`;an(b,[{transform:'scale(.2) rotate(-30deg)'},{transform:'scale(1.4) rotate(8deg)',offset:.6},{transform:'none'}],{duration:380});snd([[784,0,.12],[1047,.07,.12],[1568,.14,.4,.1]]);if(!skip)conf(18,...at(b));await W(220)}
    for(const c of['.ex','.gl','.nx']){const x=f(c);if(x){show(x);if(c==='.gl'&&q.goal.done)snd([[784,0,.1],[1175,.06,.2]]);await W(90)}}
    d.classList.add('fin');if(pi.scrollTop>4)pi.scrollTo({top:0,behavior:RD?'auto':'smooth'});E&&(E.fin=true);if(!RD&&!gone)f('.bs .m')?.classList.add('beat');
    if(!wow&&!gone){await new Promise(r=>setTimeout(r,900));if(!gone)mood('idle')}
  })();
  const btn=b=>{if(!b.keep)closeEnd();try{b.on&&b.on()}catch(x){console.error(x)}};
  // 놀이 중 누르던 손가락이 바로 단추를 누르지 않게 잠깐 기다려요
  d.addEventListener('click',ev=>{if(performance.now()-born<450)return;const b=ev.target.closest('.bs button');if(b){const o=q.buttons[+b.dataset.i];if(o.id==='ach')b.textContent='칭호 보기';return btn(o)}go()});
  const esc_=ev=>{if(isTop()&&ev.key==='Tab'){const B=fa('.bs button,.dx button'),i=B.indexOf(document.activeElement);ev.preventDefault();B[(i+(ev.shiftKey?B.length-1:1))%B.length]?.focus()}};
  addEventListener('keydown',esc_);const isTop=()=>!document.getElementById('nyx')?.classList.contains('on');
  E={el:d,fin:RD,skip:go,back(){if(!this.fin)return go();const b=(q.buttons||[]).at(-1);if(q.onclose){closeEnd();q.onclose()}else if(b)btn(b);else closeEnd()},off(){gone=true;[...wt].forEach(g=>g());removeEventListener('keydown',esc_);d.remove()}};
  setTimeout(()=>{if(!gone)(f('.bs .m')||f('.bs button'))?.focus({preventScroll:true})},460);
  return{close:closeEnd,skip:go,el:d}}
function closeEnd(){if(E){const x=E;E=null;x.off()}}
/* ---------- 모양 ---------- */
function css(){if(document.getElementById('nypluscss'))return;const s=$c('style');s.id='nypluscss';s.textContent=`
.nymate{display:block;overflow:visible}.nymate g{transform-box:view-box}.nymate g[class^=nm-]{transform-box:fill-box}
.nm-b{transform-origin:50% 100%;animation:nmB 3.2s ease-in-out infinite}.nm-h{transform-origin:50% 90%;animation:nmH 6.4s ease-in-out infinite}.nm-t{transform-origin:100% 100%;animation:nmT 2.6s ease-in-out infinite}.nm-p{transform-origin:50% 100%;animation:nmP 1.9s ease-in-out infinite}.nm-k{transform-origin:50% 60%;animation:nmK 2.8s ease-in-out infinite}
.nymate .eye{transform-origin:50% 50%;animation:nmE 4.6s linear infinite}.nymate.still g{animation:none!important}
@keyframes nmB{50%{transform:scale(1.015,.975)}}@keyframes nmH{30%{transform:rotate(-2.5deg)}70%{transform:rotate(2.5deg)}}@keyframes nmT{50%{transform:rotate(11deg)}}@keyframes nmP{0%,60%,100%{transform:none}70%{transform:translateY(-7px) rotate(-6deg)}85%{transform:scale(1.08,.9)}}@keyframes nmK{50%{transform:scale(1.03,.98)}}@keyframes nmE{0%,95%,100%{transform:none}97.5%{transform:scaleY(.08)}}
.nyt{--a:#f4eadb;--b:#e6d6c0;--c:#8a6b4a;--m:#fffaf1;position:relative;display:inline-flex;align-items:center;max-width:100%;min-height:26px;margin-left:5px;padding:2px 12px 2px 24px;border-radius:7px 13px 13px 7px;border:1.6px solid var(--c);background:linear-gradient(180deg,var(--a),var(--b));color:#4a3420;font:400 14.500px/1.25 Jua,sans-serif;vertical-align:middle;box-sizing:border-box;isolation:isolate}
.nyt>b{position:relative;z-index:1;font:inherit!important;color:inherit!important;overflow-wrap:anywhere}.nyt>i{position:absolute;z-index:2;left:-6px;top:50%;width:26px;height:26px;margin-top:-13px;display:grid;place-items:center;border-radius:50%;border:1.8px solid var(--c);background:var(--m);color:var(--c);box-sizing:border-box}.nyt>i svg{width:15px!important;height:15px!important;margin:0!important;display:block;flex:none}
.nyt.lg{font-size:19px;min-height:34px;padding:4px 17px 4px 33px;margin-left:7px}.nyt.lg>i{width:35px;height:35px;margin-top:-17.500px;left:-7px}.nyt.lg>i svg{width:21px!important;height:21px!important}
.n-common{border-style:dashed}.n-common>i{border-style:solid}
.n-uncommon{--a:#e6f8d6;--b:#b8e59a;--c:#3f8f3a;--m:#f6fff0;color:#1f4a18;border-radius:7px 3px 14px 7px}.n-uncommon>i{border-radius:3px 50% 50% 50%}
.n-rare{--a:#e2f2ff;--b:#8fc6ff;--c:#1f5fb0;--m:#fff;color:#0c3264;background:linear-gradient(115deg,transparent 46%,#ffffffa0 46% 54%,transparent 54%) 0 0/34px 100%,linear-gradient(180deg,var(--a),var(--b));border-radius:4px 9px 9px 4px}.n-rare>i{border-radius:9px;rotate:45deg}.n-rare>i svg{rotate:-45deg}
.n-epic{--a:#a46bff;--b:#6a2fd0;--c:#3a1280;--m:#ffe9ff;color:#fff;box-shadow:inset 0 0 0 1.5px #e3c6ff;padding-right:18px;clip-path:none}.n-epic>i{color:#7a2fe0;box-shadow:0 0 0 1.500px #e3c6ff}.n-epic::after{content:"";position:absolute;right:5px;top:50%;width:8px;height:8px;margin-top:-4px;background:#ffe27a;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:nytT 1.8s ease-in-out infinite}
.n-legendary{--c:#8a4d00;--m:#fff6c4;color:#4a2600;background:linear-gradient(105deg,#ffd23f,#fff3b0 26%,#ffbf2b 48%,#ffe98a 72%,#f0a000);box-shadow:inset 0 0 0 1.5px #fff6c4;padding-right:20px;padding-right:13px;margin-right:12px;border-radius:7px 2px 2px 7px}.n-legendary::before{content:"";position:absolute;z-index:-1;right:-12px;top:3px;bottom:3px;width:12px;background:#c97800;clip-path:polygon(0 0,100% 0,66% 50%,100% 100%,0 100%)}.n-legendary>i{color:#b86a00;box-shadow:0 0 0 1.500px #ffd23f,0 0 8px #ffb300}.n-legendary::after{content:"";position:absolute;inset:0;z-index:0;background:linear-gradient(105deg,transparent 40%,#fff 50%,transparent 60%) no-repeat -120% 0/60% 100%;animation:nytS 3s ease-in-out infinite}
.n-mythic{--c:#fff3b8;--m:#1a0b3d;color:#fff;border:2px solid transparent;background:radial-gradient(circle at 30% 14%,#fff .8px,transparent 1.4px) 0 0/27px 100% padding-box,radial-gradient(circle at 80% 88%,#ffe98a .8px,transparent 1.4px) 0 0/35px 100% padding-box,linear-gradient(100deg,#1a0b3d,#5a1fb8 50%,#1f1050) padding-box,linear-gradient(90deg,#ff5f9e,#ffd24d,#5cf0a0,#4cc8ff,#9b7bff,#ff5f9e) 0 0/200% 100% border-box;box-shadow:0 0 10px #9b5bff90;padding-right:16px;text-shadow:0 1px 0 #1a0b3d,0 0 4px #1a0b3d;animation:nytR 4s linear infinite}.n-mythic>i{border-color:#ffd24d;color:#ffe98a;box-shadow:0 0 9px #ffd24d}
@keyframes nytT{50%{transform:scale(1.5) rotate(45deg)}}@keyframes nytS{0%,50%{background-position:-120% 0}100%{background-position:260% 0}}@keyframes nytR{to{background-position:0 0,0 0,0 0,-200% 0}}
#nye{position:fixed;inset:0;z-index:8500;display:grid;grid-template-rows:minmax(0,1fr);place-items:center;overflow:hidden;color:#2a1608;font:15px/1.4 "Gowun Dodum",system-ui,sans-serif;word-break:keep-all;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;animation:nyeI .2s}
#nye *,#nyx *{box-sizing:border-box;min-width:0}@keyframes nyeI{from{opacity:0}}
#nye.win{background:radial-gradient(circle at 50% 26%,#ffe9a0,#ffb547 48%,#f0773a)}#nye.over{background:radial-gradient(circle at 50% 24%,#8a7ad0,#4b3f8c 50%,#2b2358)}#nye.rec{background:radial-gradient(circle at 50% 26%,#fff0b0,#ff9ec4 46%,#a24bd6)}
#nye .ray{position:absolute;left:50%;top:26%;width:190vmax;height:190vmax;margin:-95vmax;border-radius:50%;background:repeating-conic-gradient(#ffffff38 0 9deg,transparent 9deg 24deg);-webkit-mask:radial-gradient(#000,transparent 62%);mask:radial-gradient(#000,transparent 62%);animation:nyeR 40s linear infinite}@keyframes nyeR{to{transform:rotate(1turn)}}
#nye.over .ray{animation:none;width:100%;height:60%;left:0;top:0;margin:0;border-radius:0;-webkit-mask:none;mask:none;background:radial-gradient(circle,#fff 1.4px,transparent 2px) 0 0/68px 74px,radial-gradient(circle,#fff9 1px,transparent 1.6px) 30px 40px/52px 60px;opacity:.55}
#nye .in{position:relative;width:min(420px,100%);max-height:100dvh;padding:max(10px,env(safe-area-inset-top)) 16px max(12px,env(safe-area-inset-bottom));display:flex;flex-direction:column}
#nye .tp{flex:none;text-align:center}#nye h2{margin:0;font:400 clamp(28px,9vw,38px)/1.12 Jua,sans-serif;color:#fff;-webkit-text-stroke:7px #2a1608;paint-order:stroke fill;text-shadow:0 5px 0 #0003}
#nye .sb{margin:3px 0 0;font-size:14.5px;color:#2a1608}#nye.over .sb{color:#efeaff}
#nye .stg{flex:0 1 auto;position:relative;display:grid;justify-items:center;margin-top:2px}
#nye .mt{position:relative;width:min(168px,25vh);transform-origin:50% 100%;margin-bottom:-11px;z-index:2;filter:drop-shadow(0 5px 0 #0002)}#nye .mt svg{width:100%;height:auto}
#nye .sts{display:flex;align-items:flex-end;gap:4px;height:58px;margin-bottom:-8px}#nye .sts i{width:48px;height:48px}#nye .sts .s2{width:60px;height:60px;margin-bottom:6px}#nye .sts svg{display:block;width:100%}#nye .sts i:not(.on) svg{filter:grayscale(1) brightness(.5);opacity:.32}
#nye .bub{position:absolute;left:calc(50% + min(52px,9vh));bottom:58%;max-width:max(92px,calc(50% - 46px));padding:6px 11px;border-radius:15px 15px 15px 4px;background:#fff;font:400 14.5px/1.25 Jua,sans-serif;box-shadow:0 3px 0 #0002;transform-origin:0 100%}#nye .sts~.bub{bottom:auto;top:60px}
#nye .h{visibility:hidden}#nye .rw.h,#nye .xb.h{visibility:visible;opacity:.45}#nye .rw.h>*,#nye .xb.h>*{visibility:hidden}#nye .gs.h,#nye .lu.h,#nye .gf.h{visibility:visible;opacity:.45}#nye .gs.h .g>*,#nye .lu.h>*,#nye .gf.h>*{visibility:hidden}#nye .lu.h,#nye .gf.h{background:#f1ebe2;box-shadow:none}
#nye .pn{position:relative;flex:0 1 auto;min-height:0;display:flex;border-radius:26px;background:#fffaf1;box-shadow:0 0 0 5px var(--f1,#e0a45c),0 0 0 8px #2a1608,0 14px 26px #0004}
#nye .pi{flex:1;overflow:auto;overscroll-behavior:contain;padding:13px 14px 12px;display:grid;gap:8px;align-content:start;scrollbar-width:none}
#nye .pn::after{content:"";position:absolute;left:0;right:0;bottom:0;height:44px;border-radius:0 0 26px 26px;pointer-events:none;opacity:0;transition:opacity .2s;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 14'%3E%3Cpath d='M4 3l8 8 8-8' fill='none' stroke='%232a1608' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") 50% calc(100% - 5px)/22px no-repeat,linear-gradient(#fffaf100,#fffaf1 72%)}#nye .pn.more::after{opacity:1}
#nye .fb{position:absolute;inset:-9px;border-radius:33px;pointer-events:none;z-index:1}
#nye .sc{position:relative;text-align:center;padding-top:1px}#nye .sc small{display:block;font:400 14px/1.2 Jua,sans-serif;color:#80613a}
#nye .nm{display:flex;align-items:baseline;justify-content:center;gap:4px;font:400 54px/1 Jua,sans-serif;font-variant-numeric:tabular-nums}#nye .nm .v{display:inline-block;font-weight:400}#nye .nm i{font:400 20px Jua,sans-serif;color:#80613a}
#nye .bn{display:inline-flex;gap:8px;align-items:center;margin-top:5px;padding:4px 7px 4px 12px;border-radius:12px;background:#e8366c;color:#fff;font:400 14.5px/1.25 Jua,sans-serif;box-shadow:0 3px 0 #a51d4c}#nye .bn b{padding:1px 8px;border-radius:8px;background:#fff;color:#c2264f;font-weight:400}
#nye .stp{position:absolute;right:-3px;top:-5px;padding:4px 11px 3px;border:3.5px solid #e0243a;border-radius:12px;color:#e0243a;background:#fffaf1e6;font:400 21px/1.1 Jua,sans-serif;transform:rotate(-9deg);box-shadow:inset 0 0 0 2px #fffaf1,inset 0 0 0 3.5px #e0243a}
#nye .bb{display:grid;gap:2px}#nye .bb u,#nye .nx u,#nye .xb u{display:block;height:10px;border-radius:5px;background:#ecdcc6;overflow:hidden}#nye .bb s,#nye .nx s{display:block;height:100%;width:0;border-radius:5px;background:linear-gradient(90deg,#ff9736,#ffc93c)}#nye .bb.ov s{background:linear-gradient(90deg,#e8366c,#a06bf0)}
#nye .cm{margin:-3px 0 0;display:flex;justify-content:space-between;align-items:baseline;gap:8px;color:#b0481a}#nye .cm b{font:400 16.500px/1.25 Jua,sans-serif}#nye .cm em{flex:none;font:400 13px/1.2 Jua,sans-serif;color:#80613a}#nye.rec .cm{color:#c2264f}
#nye .rs{display:grid;grid-template-columns:1fr 1fr;gap:6px}#nye .rw{margin:0;display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:34px;padding:4px 11px;border-radius:12px;background:#f7ead6;font-size:14px;line-height:1.2}#nye .rw b{font:400 17px Jua,sans-serif;white-space:nowrap}#nye .rw.w{grid-column:1/-1}#nye .rw.hot{grid-column:1/-1;min-height:41px;background:linear-gradient(100deg,#ffd23f,#ff9ec4);box-shadow:0 0 0 2.5px #2a1608}#nye .rw.hot span{font:400 16px Jua,sans-serif}#nye .rw.hot b{font-size:clamp(17px,5.9vw,24px)}
#nye .gs{display:grid;grid-template-columns:1fr 1fr;gap:6px}#nye .g{display:flex;align-items:center;gap:8px;padding:6px 9px;border-radius:14px;background:#fff0c2}#nye .g.c2{background:#ebe2ff}#nye .g svg{width:34px;flex:none}#nye .g b{display:block;font:400 21px/1.05 Jua,sans-serif}#nye .g b i{font-style:normal}#nye .g small{display:block;font-size:12.5px;line-height:1.2}
#nye .wy{margin:-3px 0 -1px;text-align:center;font-size:13px;color:#6a4a20}
#nye .xb{display:flex;align-items:center;gap:8px;font:400 13.5px Jua,sans-serif;color:#4a2a9a}#nye .xb u{flex:1;background:#e2d8ff}#nye .xb s{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#7c4dff,#2f9bff);transform-origin:0 50%;transition:transform .32s ease-out}#nye .xb em{font-style:normal;min-width:52px;text-align:right}
#nye .lu,#nye .gf{display:flex;align-items:center;gap:9px;padding:7px 12px 7px 8px;border-radius:16px;background:linear-gradient(110deg,#7c4dff,#c45cf0);color:#fff;box-shadow:0 3px 0 #4a2a9a}#nye .lu svg,#nye .gf svg{display:block;width:42px;height:42px;flex:none}#nye .lu span,#nye .gf .gt{flex:1}#nye .lu b,#nye .gf b{display:block;font:400 18px/1.2 Jua,sans-serif}#nye .lu small,#nye .gf small{font-size:13px;line-height:1.2}#nye .lu em{font:400 16px Jua,sans-serif}
#nye .gf{background:linear-gradient(110deg,#ffdce7,#ffeec2);color:#2a1608;box-shadow:0 0 0 2.5px #ff7ba0}
#nye .gl{display:flex;align-items:center;gap:8px;padding:7px 11px;border-radius:13px;background:#f1ebe2;font-size:14px;line-height:1.25}#nye .gl i{flex:none;width:22px;height:22px;border-radius:50%;border:2.5px solid #b9a78f;font:700 14px/17px system-ui;text-align:center;color:#fff}#nye .gl span{flex:1}#nye .gl b{font:400 14.5px Jua,sans-serif;color:#6b5a48;white-space:nowrap}#nye .gl.ok{background:#dcf5e0}#nye .gl.ok i{background:#3b9a62;border-color:#3b9a62}#nye .gl.ok b{color:#1f6b3e}
#nye .nx{display:grid;grid-template-columns:1fr auto;gap:3px 8px;font-size:14px;line-height:1.3;color:#5e4526}#nye .nx b{font:400 14px Jua,sans-serif}#nye .nx u{grid-column:1/-1}
#nye .ex{text-align:center;font-size:14px}
#nye .bs{flex:none;display:flex;gap:9px;margin-top:20px}#nye .bs button{all:unset;box-sizing:border-box;cursor:pointer;flex:1;min-height:52px;padding:6px 8px;border-radius:18px;background:#fff7ef;color:#2a1608;font:400 17px/1.15 Jua,sans-serif;text-align:center;box-shadow:0 0 0 3px #2a1608,0 6px 0 3px #0003}#nye .bs .m{flex:1.7;font-size:21px;background:linear-gradient(#ffd84a,#ff9736)}#nye .bs.many{display:grid;grid-template-columns:repeat(3,1fr);gap:13px 9px}#nye .bs.many .m{grid-column:1/-1}#nye .bs.many button:not(.m){font-size:15px}#nye .bs button:active{transform:translateY(4px);box-shadow:0 0 0 3px #2a1608,0 2px 0 3px #0003}#nye .bs button:focus-visible{outline:4px solid #7c4dff;outline-offset:4px}#nye .bs .beat{animation:nyeB 1.5s ease-in-out infinite}@keyframes nyeB{0%,60%,100%{transform:none}75%{transform:scale(1.045)}}
#nye .dx{position:absolute;left:0;bottom:22px;z-index:3}#nye .dx .nydb{flex-direction:column;gap:1px;width:78px;min-height:58px;padding:5px 4px;font-size:13.5px}
#nye .cf{position:absolute;z-index:5;pointer-events:none}
#nye .f-paw,.fpv.f-paw{--f1:#ff94b2}#nye .f-candy{--f1:#fff}#nye .f-ocean{--f1:#5fc4e8}#nye .f-star{--f1:#33408c}#nye .f-gold{--f1:#ffd23f}#nye .f-aurora{--f1:#5cf0c0}
.f-paw>.fb,.f-candy>.fb,.f-ocean>.fb,.f-star>.fb,.f-gold>.fb,.f-aurora>.fb{padding:11px;-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);border:0}
.f-paw>.fb{background:#ff94b2 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22'%3E%3Cg fill='%23fff'%3E%3Cellipse cx='11' cy='13' rx='4' ry='3.2'/%3E%3Ccircle cx='6' cy='9' r='1.7'/%3E%3Ccircle cx='9.500' cy='6.500' r='1.7'/%3E%3Ccircle cx='13.500' cy='7' r='1.7'/%3E%3Ccircle cx='16.500' cy='10' r='1.7'/%3E%3C/g%3E%3C/svg%3E")}
.f-candy>.fb{background:repeating-linear-gradient(45deg,#ff4f7d 0 11px,#fff 11px 22px)}.f-ocean>.fb{background:radial-gradient(circle at 50% 100%,#e6fbff 34%,#2f9bd0 36% 48%,#5fc4e8 50%) 0 0/22px 11px}
.f-star>.fb{background:radial-gradient(circle,#ffe27a 1.8px,transparent 2.4px) 0 0/17px 17px,radial-gradient(circle,#fff 1px,transparent 1.5px) 8px 8px/13px 13px,#26307a}.f-gold>.fb{background:linear-gradient(115deg,#ffe98a,#e09b00 22%,#fff6c4 38%,#ffc21f 56%,#b87400 74%,#ffe98a)}
.f-aurora>.fb{background:linear-gradient(100deg,#5cf0c0,#4cc8ff,#9b7bff,#ff7ad0,#ffd84a,#5cf0c0) 0 0/300% 100%;animation:nyeA 6s linear infinite}@keyframes nyeA{to{background-position:-300% 0}}
@media(max-height:720px){#nye .mt{width:min(116px,18vh)}#nye .sts~.bub{top:50px}#nye .sts{height:48px}#nye .sts i{width:40px;height:40px}#nye .sts .s2{width:50px;height:50px}#nye .nm{font-size:44px}#nye .pi{gap:6px;padding:10px 12px}#nye h2{font-size:28px}#nye .bs{margin-top:17px}#nye .bs button{min-height:48px}}
@media(orientation:landscape) and (max-height:540px){#nye .mt:first-child~.bub{left:calc(50% + 11px)}#nye .in{width:min(760px,100%);display:grid;grid-template-columns:210px 1fr;gap:4px 18px;align-items:center}#nye .pn{grid-column:2;grid-row:1/3;max-height:calc(100dvh - 90px)}#nye .bs{grid-column:2;margin-top:8px}#nye .bs.many{grid-template-columns:1.7fr repeat(3,1fr)}#nye .bs.many .m{grid-column:auto}#nye .stg .mt{width:min(104px,25vh)}#nye .dx{position:static;margin-top:15px}#nye .dx .nydb{flex-direction:row;width:auto;min-height:44px}}
@media(prefers-reduced-motion:reduce){.nyt,.nyt::after,.nymate g,.nymate .eye,#nye *,#nyx *{animation:none!important;transition:none!important}}
#nyx{position:fixed;inset:0;z-index:9200;display:none;place-items:center;background:#2a1608a6;padding:10px;color:#2a1608;font:15px/1.4 "Gowun Dodum",system-ui,sans-serif;word-break:keep-all;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#nyx.on{display:grid}#nyx button:where(:not(.nydb)){all:unset;box-sizing:border-box;cursor:pointer}#nyx button:focus-visible{outline:3px solid #7c4dff;outline-offset:2px}#nyx h3{margin:14px 2px 8px;font:400 17px/1.2 Jua,sans-serif}
#nyx .c{place-items:stretch;place-content:normal;width:min(460px,100%);height:min(780px,calc(100dvh - 24px));display:flex;flex-direction:column;overflow:hidden;background:#fff3e2;border-radius:26px;box-shadow:0 0 0 4px #e0a45c,0 0 0 7px #2a1608,0 18px 40px #0007}
#nyx .hd{flex:none;display:flex;align-items:center;gap:6px;padding:8px 12px 8px 8px;background:linear-gradient(#ffb457,#ff9736);border-bottom:3px solid #2a1608}#nyx .bk{width:44px;height:44px;display:grid;place-items:center;border-radius:12px}#nyx .bk svg{width:26px}#nyx h2{flex:1;margin:0;font:400 22px/1.15 Jua,sans-serif}
#nyx .pl{display:inline-flex;gap:6px;align-items:center;height:34px;padding:0 13px 0 8px;border-radius:17px;background:#2a1608;color:#fff7ef;font:400 17px Jua,sans-serif}#nyx .pl b{font-weight:400}
#nyx .cn{display:inline-block;flex:none;width:17px;height:17px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#f0a500);box-shadow:inset 0 0 0 2px #a86a00;vertical-align:-3px;margin-right:4px}
#nyx .st{flex:none;display:flex;align-items:center;gap:12px;padding:8px 14px 0 22px;background:linear-gradient(#ffe0a3,#ffc985);border-bottom:3px solid #c98b5a}#nyx .mw{width:min(150px,38%);flex:none;margin-bottom:-4px;transform-origin:50% 100%}#nyx .mw svg{width:100%;height:auto}#nyx .bi{flex:1}#nyx .bi>b{font:400 23px/1.1 Jua,sans-serif}
#nyx .ch{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}#nyx .ch span{padding:3px 9px;border-radius:9px;background:#fffdf6;font-size:13.5px;line-height:1.3}#nyx .ch b{font:400 15px Jua,sans-serif}#nyx .ch em{margin-left:4px;font:400 12px Jua,sans-serif;color:#c2264f}
#nyx .k-coin b,#nyx small.k-coin{color:#8a4d00}#nyx .k-xp b,#nyx small.k-xp{color:#4a2a9a}#nyx .k-score b,#nyx small.k-score{color:#a51d4c}
#nyx .sh{display:flex;align-items:center;gap:5px;font-size:13.5px;margin-bottom:6px}#nyx .sh svg{width:20px}#nyx .sh b{font:400 16px Jua,sans-serif}
#nyx .tb{flex:none;margin:0;border-radius:0;box-shadow:none;display:flex;gap:4px;padding:8px 8px 0;background:#ffe5c0}#nyx .tb button{flex:1;padding:10px 2px 9px;text-align:center;border-radius:13px 13px 0 0;font:400 15.500px/1.2 Jua,sans-serif;color:#7a5226}#nyx .tb [aria-selected=true]{background:#fff3e2;color:#2a1608}
#nyx .bd{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:10px 12px 16px;touch-action:pan-y}#nyx .nt{margin:0 2px 10px;font-size:13.5px;color:#6a4a20}
#nyx .gd3{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
#nyx .mc,#nyx .ic,#nyx .fr{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding:9px 5px 8px;border-radius:18px;background:#fffdf9;box-shadow:0 0 0 2px #ecd3ae}#nyx .mc svg{width:74%}#nyx .mc b,#nyx .ic b,#nyx .fr b{font:400 15px/1.2 Jua,sans-serif;margin-top:4px}#nyx .mc small,#nyx .ic small,#nyx .fr small{font-size:13px;line-height:1.3}#nyx .mc.on,#nyx .fr.on{background:#fff0b8;box-shadow:0 0 0 3px #2a1608}#nyx .mc:active,#nyx .ic:active,#nyx .fr:active{transform:scale(.96)}
#nyx .ic{padding-top:20px;background:linear-gradient(var(--t),#fffdf9 58%);box-shadow:0 0 0 2px var(--e)}#nyx .ic svg{width:76%;height:66px;overflow:visible}#nyx .r-c{--t:#f1e6d6;--e:#dccab4}#nyx .r-r{--t:#cfe8ff;--e:#86bdf0}#nyx .r-e{--t:#e6d3ff;--e:#b487f5}#nyx .r-l{--t:#ffe27a;--e:#e0a100}
#nyx .ic.sel{box-shadow:0 0 0 3.5px #2a1608}#nyx .ic i{font-style:normal}#nyx .rk,#nyx .wn{position:absolute;top:6px;left:8px;font:400 12px/1.2 Jua,sans-serif;color:#5e4526}#nyx .wn{left:auto;right:6px;padding:1px 7px;border-radius:7px;background:#2e7d4c;color:#fff}
#nyx .pr{margin-top:auto;padding-top:4px;font:400 15px/1.2 Jua,sans-serif}#nyx .pp{display:flex;gap:3px;margin-top:auto;padding-top:7px}#nyx .pp i{width:9px;height:9px;border-radius:50%;background:#e3d3bd}#nyx .pp .o{background:#ff8a2a}
#nyx .dt{flex:none;padding:10px 14px 12px;background:#fffdf9;border-top:3px solid #2a1608}#nyx .dt b{font:400 19px/1.2 Jua,sans-serif}#nyx .lvl{padding:1px 8px;border-radius:7px;background:#2a1608;color:#fff7ef;font:400 13px Jua,sans-serif}#nyx .dt small{display:block;font-size:13.5px;color:#5e4c3a}#nyx .dt p{margin:3px 0 8px;font-size:14.5px}#nyx .dt p b{font-size:17px;color:#b0481a}#nyx .bb2{display:flex;gap:7px}
#nyx .b{display:flex;align-items:center;justify-content:center;min-height:46px;padding:4px 12px;border-radius:14px;background:#efe0ca;font:400 16px/1.15 Jua,sans-serif;text-align:center;box-shadow:0 3px 0 #cdb592}#nyx .b:active{transform:translateY(3px);box-shadow:none}#nyx .b.m{background:linear-gradient(#ffb457,#f5821f);box-shadow:0 3px 0 #b3560c}#nyx .b.g{background:#3b9a62;color:#fff;box-shadow:0 3px 0 #236b41}#nyx .b.s{background:#c9ecfb;box-shadow:0 3px 0 #7fb8cf}#nyx .b.off{background:#eadfd2;color:#6b5a48;box-shadow:none}#nyx .bb2 .b{flex:1}#nyx .on1{align-self:center;font-size:14px}
#nyx .ur{display:grid;grid-template-columns:54px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 10px;margin-bottom:9px;border-radius:18px;background:#fffdf9;box-shadow:0 0 0 2px #ecd3ae}#nyx .ua{display:grid;place-items:center;height:54px;border-radius:14px;background:#ffe9c4}#nyx .ua svg{width:44px}#nyx .ur b{display:block;font:400 16.500px/1.2 Jua,sans-serif}#nyx .ur small{display:block;font-size:13px;line-height:1.35;color:#5e4c3a}#nyx .ur em{display:block;margin-top:2px;font:400 13px/1.25 Jua,sans-serif;color:#a5480a}#nyx .ub{display:grid;gap:7px}#nyx .ub .b{min-width:78px;min-height:40px}
#nyx .ow{display:block;width:100%;padding:11px;border-radius:14px;background:#ffe5c0;text-align:center;font:400 15px Jua,sans-serif}#nyx .od{margin:8px 0 12px;padding:2px 12px 10px;border-radius:14px;background:#fffdf9;font-size:13.5px}#nyx .od p{margin:0 0 6px}#nyx .od ul{margin:0;padding:0;list-style:none}#nyx .od li{display:flex;justify-content:space-between;padding:4px 2px;border-bottom:1px solid #ecd9bd}#nyx .od li b{font:400 15px Jua,sans-serif}#nyx .ow+.nt{margin-top:10px}
#nyx .ur .nydb svg{display:none}
.fpv{position:relative;display:grid;place-items:center;width:84%;height:58px;border-radius:12px;background:#fffaf1;box-shadow:0 0 0 1.5px #2a1608,inset 0 0 0 7px #e0a45c}.fpv .fb{position:absolute;inset:0;border-radius:12px;padding:7px!important}.fpv u{text-decoration:none;font:400 15px Jua,sans-serif}
#nyx .gl{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;width:100%;min-height:50px;padding:8px 14px;margin-bottom:8px;border-radius:15px;background:#fffdf9;box-shadow:0 0 0 2px #ecd3ae}#nyx .gl b{font:400 17px Jua,sans-serif}#nyx .gl small{font-size:13px;color:#5e4c3a}#nyx .gl i{font:400 22px Jua,sans-serif}
#nyx .ms{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:3;width:max-content;max-width:88vw;padding:11px 17px;border-radius:15px;background:#2a1608;color:#fff;text-align:center;opacity:0;pointer-events:none;transition:opacity .18s}#nyx .ms.on{opacity:1}
.nygp{position:fixed;inset:0;z-index:9300;display:grid;place-items:center;outline:0;background:#2a160899;color:#2a1608;font:15px/1.4 "Gowun Dodum",system-ui,sans-serif;word-break:keep-all;cursor:pointer}.nygp div{box-sizing:border-box;display:grid;justify-items:center;gap:6px;width:250px;padding:24px 18px 18px;border-radius:26px;background:#fffaf1;box-shadow:0 0 0 5px #ffd23f,0 0 0 8px #2a1608}.nygp svg{width:110px}.nygp b{font:400 23px/1.2 Jua,sans-serif;text-align:center}.nygp em{padding:7px 12px;border-radius:13px;background:#ffe7a8;font:400 17px/1.3 Jua,sans-serif;text-align:center}
@media(max-height:700px){#nyx .mw{width:104px}#nyx .bk{height:38px}#nyx .ch{margin:3px 0}#nyx .dt{padding:7px 12px 9px}#nyx .dt small{display:none}}@media(max-width:380px){#nyx .b{padding:4px 8px;font-size:15px}#nyx .ub .b{min-width:68px}#nyx .tb button{font-size:14.500px}}
`;document.head.append(s)}
/* ---------- 상점·꾸미기 창 (한 창에 탭 다섯 개) ---------- */
const TABS=[['mate','짝꿍'],['wear','장신구'],['pet','펫'],['use','아이템'],['more','더보기']],GL=[['search','냥서치','도구·고양이 옷·음악'],['pang','고양이 맞추기','시간·힌트·폭죽'],['merge','고양이 키우기','망치·바꾸기·흔들기'],['jump','폴짝 캣타워','조준·폭탄·연장'],['run','거기 서, 쥐!','방패·자석·이어달리기'],['factory','낮잠 공장','콧방울·모자·잠옷'],['room','고양이 방','가구와 소품']];
let X=null;
const cur=()=>{const P=load();return{P,S:st(P)}},coinI='<i class="cn"></i>',pct=v=>`+${v}%`,
  slotOf=id=>IT[id].s,wearIds=s=>Object.keys(IT).filter(id=>s==='pet'?IT[id].s==='pet':IT[id].s!=='pet');
function openX(tab,o={}){css();if(!X){const d=$c('div');d.id='nyx';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="c"></div>';document.body.append(d);X={d,c:d.firstChild};
    d.addEventListener('click',e=>{if(e.target===d)return closeX();const b=e.target.closest('[data-x]');if(b)actX(b.dataset.x,b.dataset.v,b)});
    addEventListener('keydown',e=>{if(!d.classList.contains('on')||document.querySelector('.nygp'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeX()}
      if(e.key==='Tab'){const B=[...d.querySelectorAll('button:not([disabled])')],i=B.indexOf(document.activeElement);e.preventDefault();B[(i+(e.shiftKey?B.length-1:1))%B.length]?.focus()}},true)}
  X.tab=tab;X.sel='';X.try={};X.cb=o&&o.onclose;X.from=document.activeElement;X.odds=false;X.d.classList.add('on');drawX(1);X.c.querySelector('.bk').focus({preventScroll:true})}
function closeX(){if(!X||!X.d.classList.contains('on'))return;X.d.classList.remove('on');X.d.querySelector('.c').innerHTML='';try{X.from&&X.from.focus({preventScroll:true})}catch(e){}const f=X.cb;X.cb=null;f&&f()}
const chips=(P,ov)=>{const q=sum(P);return['coin','xp','score'].map(k=>`<span class="k-${k}">${KKO[k]} <b>${pct(q[k])}</b>${q[k]>=CAP[k]?'<em>최대</em>':''}</span>`).join('')};
function drawX(top){const{P,S}=cur(),c=X.c,t=X.tab,old=c.querySelector('.bd'),keep=top?0:old?old.scrollTop:0,m=mateOf(P),wear={...S.eq,...X.try};let h='',ft='';
  const stage=t==='mate'||t==='wear'||t==='pet';
  if(t==='mate')h=`<p class="nt">짝꿍은 모든 게임에 함께 나와요. 고양이마다 도와주는 게 조금씩 달라요. 장신구와 펫은 첫 화면·결과 창·방에서 보여요.</p><div class="gd3">${CNAME.map((n,k)=>`<button type="button" class="mc${k===m?' on':''}" data-x="mate" data-v="${k}" aria-pressed="${k===m}">${catSvg(k,k===m?'pop':'idle')}<b>${n}</b><small>${Object.entries(MATE[k]).map(([a,v])=>`${KKO[a]} ${pct(v)}`).join('<br>')}</small></button>`).join('')}</div>`;
  if(t==='wear'||t==='pet'){const A=wearIds(t==='pet'?'pet':''),own=A.filter(i=>S.own[i]>0).length;
    h=`<p class="nt">모은 ${t==='pet'?'펫':'장신구'} ${own}/${A.length} · 눌러서 먼저 입혀 볼 수 있어요</p>`+(t==='pet'?['pet']:['hat','neck','back']).map(s=>`${t==='pet'?'':`<h3>${SKO[s]}</h3>`}<div class="gd3">${A.filter(i=>IT[i].s===s).map(i=>{const it=IT[i],lv=S.own[i]|0,on=S.eq[s]===i&&lv;return`<button type="button" class="ic r-${it.r}${lv?' own':''}${X.sel===i?' sel':''}" data-x="sel" data-v="${i}" aria-label="${it.n}"><i class="rk">${RKO[it.r]}</i>${on?'<i class="wn">입음</i>':''}${itArt(i)}<b>${it.n}</b><small class="k-${it.k}">${KKO[it.k]} ${pct(val(i,lv||1))}</small>${lv?`<span class="pp">${[1,2,3,4,5].map(n=>`<i${n<=lv?' class="o"':''}></i>`).join('')}</span>`:`<span class="pr">${it.only?'출석 보상':coinI+num(it.v)}</span>`}</button>`}).join('')}</div>`).join('');
    if(X.sel){const i=X.sel,it=IT[i],lv=S.own[i]|0,on=S.eq[it.s]===i&&lv,cost=lv?upCost(i,lv):it.v,sh=shCost(cost),max=lv>=5,B=(a,v,h,cl='',off)=>`<button type="button" class="b ${cl}${off?' off':''}" data-x="${a}" data-v="${v}">${h}</button>`;
      ft=`<div class="dt"><div><b>${it.n}</b> <span class="lvl">${lv?`${lv}단계`:RKO[it.r]}</span><small>${it.d}</small><p>${KKO[it.k]} <b>${pct(val(i,lv||1))}</b>${lv&&!max?` → 다음 단계 <b>${pct(val(i,lv+1))}</b>`:max?' · 끝까지 강화했어요':''}</p></div><div class="bb2">${lv?B('wear',i,on?'벗기':'입히기',on?'':'g'):''}${max?'':it.only&&!lv?`<span class="on1">${it.only}</span>`:B('buy',i,`${lv?'강화':'사기'} ${coinI}${num(cost)}`,'m',P.coins<cost)+B('shard',i,`조각 ${sh}개로`,'s',S.sh<sh)}</div></div>`}}
  if(t==='use'){const f=(id,it)=>{const n=S.inv[id]|0,on=S.on[id]|0;return`<div class="ur"><span class="ua">${art(it.a)}</span><div><b>${it.n}</b><small>${it.t}</small><em>${on?`켜졌어요 · 남은 판 ${on}`:`가진 것 ${n}개`}</em></div><div class="ub">${n?it.on?`<button type="button" class="b g" data-x="on" data-v="${id}">켜기</button>`:it.open?`<button type="button" class="b g" data-x="open" data-v="${id}">열기</button>`:'':''}<button type="button" class="b m${P.coins<it.p?' off':''}" data-x="ubuy" data-v="${id}">${coinI}${it.p}</button></div></div>`};
    const od=T=>`<ul>${T.map(r=>`<li><span>${r.t}</span><b>${r.p}%</b></li>`).join('')}</ul>`;
    h=`<p class="nt">게임이 같이 쓰는 아이템이에요. 놀기 전에 켜 두면 다음 판에 저절로 쓰여요. 고양이 방과 낮잠 공장에서는 안 쓰여요.</p>${Object.entries(USE).map(([k,v])=>f(k,v)).join('')}
    <button type="button" class="ow" data-x="odds" aria-expanded="${X.odds}">상자에서 나오는 것과 확률 ${X.odds?'접기':'보기'}</button>${X.odds?`<div class="od"><h3>한 판이 끝나고 나오는 선물 상자</h3><p>코인을 받는 판마다 ${GP}% (선물 부르는 방울을 켜면 ${GP*2}%), 늦어도 ${GPITY}판 안에는 꼭 나와요. 20초 안에 다시 끝난 판은 세지 않아요.</p>${od(GIFT.game)}<h3>행운 상자 · 임무 상자</h3>${od(GIFT.box)}</div>`:''}
    <p class="nt">짝꿍·오늘의 게임·두 배 아이템이 겹치면 기본의 ${EXTRA[0]*100}%까지, 코인은 한 판에 ${COINX}개까지만 더 받아요. 진짜 돈으로 사는 것은 없어요.</p>${NY.dia.show?`<div class="ur"><span class="ua">${NY.dia.art(40)}</span><div><b>다이아 ${NY.dia.count()}개</b><small>게임에서 코인을 더 받을 때 써요</small></div>${NY.dia.btn({id:'shop:dia',text:'준비 중',label:'다이아 준비 중'})}</div>`:''}`}
  if(t==='more')h=`<div class="ur nk"><span class="ua">${art(p('M5 14H43V36H5Z','#fff',2.8)+o(13,25,4,'#ff9f4a',2)+l('M21 21h15M21 28h10',INK,2.8))}</span><div><b>닉네임 변경권</b><small>${!P.nick||P.nickAuto?'처음 정하는 이름은 무료예요':'랭킹에 보이는 이름을 한 번 바꿔요'}</small><em>지금 이름 ${esc(P.nick||'아직 없어요')} · 변경권 ${P.nickTix|0}장</em></div><div class="ub"><button type="button" class="b g" data-x="nick">이름 바꾸기</button><button type="button" class="b m${P.coins<3000?' off':''}" data-x="tix">${coinI}3,000</button></div></div>
    <h3>결과 창 테두리</h3><div class="gd3">${Object.entries(FRAME).map(([k,f])=>{const own=!f.v||S.fr[k],on=(S.fr.on||'base')===k;return`<button type="button" class="fr${on?' on':''}" data-x="frame" data-v="${k}" aria-pressed="${on}"><span class="fpv f-${k}"><i class="fb"></i><u>12,340</u></span><b>${f.n}</b><small>${on?'쓰는 중':own?'고르기':coinI+num(f.v)}</small></button>`}).join('')}</div>
    <h3>게임마다 다른 상점</h3>${GL.map(([k,n,d])=>`<button type="button" class="gl" data-x="game" data-v="${k}"><b>${n}</b><small>${d}</small><i>›</i></button>`).join('')}`;
  c.innerHTML=`<div class="hd"><button type="button" class="bk" data-x="close" aria-label="뒤로">${art('<path d="M15 6L9 12L15 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>','0 0 24 24')}</button><h2>${stage?'짝꿍 꾸미기':'묘한오락실 상점'}</h2><span class="pl">${coinI}<b>${num(P.coins|0)}</b></span></div>
  ${stage?`<div class="st"><div class="mw">${mate({k:m,eq:wear,mood:X.mood||'idle'})}</div><div class="bi"><b>${CNAME[m]}</b><div class="ch">${chips(P)}</div><span class="sh">${art(SHARD)}장신구 조각 <b>${S.sh}</b></span></div></div>`:''}
  <div class="tb" role="tablist">${TABS.map(([k,n])=>`<button type="button" role="tab" aria-selected="${k===t}" data-x="tab" data-v="${k}">${n}</button>`).join('')}</div><div class="bd">${h}</div>${ft}`;
  c.querySelector('.bd').scrollTop=keep;X.d.setAttribute('aria-label','묘한오락실 상점')}
let xt=0;function msg(t){let e=X.d.querySelector('.ms');if(!e){e=$c('div','ms');e.setAttribute('role','status');X.d.append(e)}e.textContent=t;e.classList.add('on');clearTimeout(xt);xt=setTimeout(()=>e.classList.remove('on'),2200)}
const jump=(sel,k)=>{const e=X.c.querySelector(sel);if(e&&!RM.matches)e.animate(k||[{transform:'none'},{transform:'scale(1.14,.84)'},{transform:'translateY(-14px) scale(.94,1.1)'},{transform:'scale(1.06,.93)'},{transform:'none'}],{duration:460,easing:'ease-out'})};
const no=(b,t)=>{NY.beep([[230,0,.1],[185,.1,.14]]);if(!RM.matches)b.animate([{transform:'none'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:220});msg(t)};
const lack=c=>`코인이 ${num(c-(load().coins|0))}개 모자라요`,OKS=[[1865,0,.06],[2794,.04,.18]],UPS=[[523,0,.14],[659,.07,.14],[784,.14,.16],[1047,.22,.4]];
function cheer(){X.mood='pop';drawX();X.mood='idle';jump('.mw');clearTimeout(X.mt);X.mt=setTimeout(()=>{const g=X.c.querySelector('.mw .fc');if(g)g.innerHTML=catFace(mateOf(load()),'idle')},900)}
function actX(a,v,b){const{P,S}=cur();
  if(a==='close')return closeX();
  if(a==='tab'){X.tab=v;X.sel='';X.try={};NY.beep([[660,0,.05,.05]]);return drawX(1)}
  if(a==='mate'){const k=+v;upd(P=>{P.pangCat={...ob(P.pangCat),pick:k}});NY.meow(k);cheer();return}
  if(a==='sel'){const same=X.sel===v;X.sel=same?'':v;X.try=same?{}:{[slotOf(v)]:v};NY.beep([[587,0,.06,.06]]);drawX();if(!same){jump('.mw');X.c.querySelector(`[data-v="${v}"]`)?.scrollIntoView({block:'nearest'})}return}
  if(a==='wear'){const s=slotOf(v);upd((P,S)=>{S.eq[s]=S.eq[s]===v?'':v});X.try={};X.sel=v;NY.beep([[523,0,.12],[784,.07,.2]]);return cheer()}
  if(a==='buy'||a==='shard'){const it=IT[v],lv=S.own[v]|0,cost=lv?upCost(v,lv):it.v,sh=shCost(cost);if(lv>=5||it.only&&!lv)return;
    if(a==='buy'&&P.coins<cost)return no(b,lack(cost));if(a==='shard'&&S.sh<sh)return no(b,`장신구 조각이 ${sh-S.sh}개 모자라요. 선물 상자와 임무에서 나와요`);
    let ok=false;upd((P,S)=>{if((S.own[v]|0)!==lv)return;if(a==='buy'){if(P.coins<cost)return;P.coins-=cost}else{if(S.sh<sh)return;S.sh-=sh}S.own[v]=lv+1;S.tot.up=(S.tot.up|0)+1;if(!lv)S.eq[it.s]=v;ok=true});if(!ok)return drawX();
    X.try={};NY.beep(lv?UPS:OKS);msg(lv?`${it.n} ${lv+1}단계! ${KKO[it.k]} ${pct(val(v,lv+1))}`:`${it.n}, 바로 입혀 줬어요`);if(!lv)NY.meow(mateOf(P));return cheer()}
  if(a==='ubuy'){const it=USE[v];if(P.coins<it.p)return no(b,lack(it.p));if((S.inv[v]|0)>=99)return no(b,'99개까지 가질 수 있어요');upd((P,S)=>{if(P.coins<it.p)return;P.coins-=it.p;S.inv[v]=(S.inv[v]|0)+1});NY.beep(OKS);msg(`${it.n} 1개를 샀어요`);return drawX()}
  if(a==='on'){upd((P,S)=>{if(!(S.inv[v]>0))return;S.inv[v]--;S.on[v]=(S.on[v]|0)+USE[v].on});NY.beep(UPS);msg(`켰어요! ${USE[v].t}`);return drawX()}
  if(a==='open'){let g=null;upd((P,S)=>{if(!(S.inv.box>0))return;S.inv.box--;S.tot.gift=(S.tot.gift|0)+1;g=giveGift(P,S,GIFT.box)});if(!g)return;drawX();NY.beep(UPS);pop(g);return}
  if(a==='odds'){X.odds=!X.odds;drawX();if(X.odds)X.c.querySelector('.od').scrollIntoView({block:'start',behavior:RM.matches?'auto':'smooth'});return}
  if(a==='tix'){if(P.coins<3000)return no(b,lack(3000));if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='정말 살까요?';return}upd(P=>{if(P.coins<3000)return;P.coins-=3000;P.nickTix=(P.nickTix|0)+1});NY.beep(OKS);msg('닉네임 변경권을 샀어요. 이름 바꾸기에서 쓸 수 있어요');return drawX()}
  if(a==='nick'){const cb=X.cb;X.cb=null;closeX();dispatchEvent(new CustomEvent('nyp-nick',{cancelable:true}))&&NY.svc('nick',{base:NYP.base,onclose:()=>{tell();cb&&cb()}});return}
  if(a==='frame'){const f=FRAME[v];if(f.v&&!S.fr[v]){if(P.coins<f.v)return no(b,lack(f.v));upd((P,S)=>{if(P.coins<f.v)return;P.coins-=f.v;S.fr[v]=1;S.fr.on=v});NY.beep(OKS);msg(`${f.n} 테두리로 바꿨어요. 다음 결과 창부터 보여요`)}else{upd((P,S)=>{S.fr.on=v});NY.beep([[523,0,.12],[784,.07,.2]])}return drawX()}
  if(a==='game'){const to=v==='room'?'room/':v+'/#shop',here=new RegExp('/'+v+'/(index\\.html)?$').test(location.pathname);if(here){closeX();if(NY.panel&&v!=='search'&&v!=='room')NY.panel.open('shop');else dispatchEvent(new Event('nyp-shop'));return}if(window.NYSHELL){closeX();NYSHELL.open(to)}else location.href=NYP.base+to}}
// 상자에서 나온 것 (t: 같이 받은 보너스)
function pop(g,t){css();const e=$c('div','nygp',`<div>${art(g.art)}<b>${esc(g.text)}</b>${t?`<em>${esc(t)}</em>`:''}<small>눌러서 닫기</small></div>`),from=document.activeElement;e.tabIndex=-1;e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',g.text+(t?', '+t:''));document.body.append(e);
  e.onclick=()=>{e.remove();from&&from.isConnected&&from.focus({preventScroll:true})};e.onkeydown=ev=>{ev.preventDefault();ev.stopPropagation();if(ev.key!=='Tab')e.onclick()};e.focus({preventScroll:true});if(!RM.matches)e.firstChild.animate([{transform:'scale(.2) rotate(-14deg)'},{transform:'scale(1.12) rotate(3deg)',offset:.6},{transform:'none'}],{duration:420,easing:'ease-out'})}
function back(){const g=document.querySelector('.nygp');if(g){g.onclick();return true}if(X&&X.d.classList.contains('on')){closeX();return true}if(E){E.back();return true}return false}
/* ---------- 칭호 이름표: 등급마다 재질이 다르고, 이름에 맞는 문장이 붙어요 ---------- */
const TG_={paw:'<ellipse cx="8" cy="10.6" rx="3.6" ry="3"/><circle cx="3.6" cy="7.4" r="1.6"/><circle cx="6.4" cy="4.6" r="1.6"/><circle cx="9.6" cy="4.6" r="1.6"/><circle cx="12.4" cy="7.4" r="1.6"/>',fish:'<path d="M1.5 8C4 3.800 9 3.500 11 7L15 4.200V11.800L11 9C9 12.500 4 12.200 1.500 8Z"/>',crown:'<path d="M1.800 4.500L5 7.500L8 2.500L11 7.500L14.200 4.500L12.800 13H3.200Z"/>',star:'<path d="M8 1.200L10 5.800L15 6.200L11.200 9.500L12.400 14.400L8 11.800L3.600 14.400L4.800 9.500L1 6.200L6 5.800Z"/>',fire:'<path d="M8.500 1C9 4 13 6 13 10a5 5 0 0 1-10 .300C3 8 4.500 7 5 5c1 .5 1.500 1.300 1.600 2.200C8 6 8.700 3.500 8.500 1Z"/>',bolt:'<path d="M9.500 1L3 9h4l-1 6 7-8.500H8.800Z"/>',heart:'<path d="M8 14C-1 8 2 2 5 2.500Q7 2.800 8 5Q9 2.800 11 2.500C14 2 17 8 8 14Z"/>',moon:'<path d="M11 1.500A6.800 6.800 0 1 0 14.500 10.500A5.600 5.600 0 0 1 11 1.500Z"/>',gem:'<path d="M4 2.500H12L15 6.300L8 14.500L1 6.300Z"/>',home:'<path d="M8 1.500L15 7.500H13V14H9.800V10H6.200V14H3V7.500H1Z"/>',eye:'<path fill-rule="evenodd" d="M1 8Q8 .5 15 8Q8 15.500 1 8ZM8 5A3 3 0 1 0 8 11A3 3 0 1 0 8 5Z"/>',time:'<path fill-rule="evenodd" d="M8 1A7 7 0 1 0 8 15A7 7 0 1 0 8 1ZM7 4H9V7.500L11.500 9.500L10.300 11L7 8.500Z"/>',boot:'<path d="M4 1.500H9V7.500L14 9.500Q15 10 15 13H2.500V9Z"/>',gift:'<path d="M1.500 5H14.500V8H13.500V14.500H2.500V8H1.500ZM8 5C3 5 3 1 5.500 1Q7.500 1 8 4Q8.500 1 10.500 1C13 1 13 5 8 5Z"/>',shield:'<path d="M8 1L14 3Q14.500 11 8 15Q1.500 11 2 3Z"/>'},
  TK=[['fish','생선|물고기|배달|낚'],['crown','왕|지배|주인|재벌|신$|창시|전설|대장|명인'],['fire','콤보|연쇄|피버|폭|불|포격|대포|연승'],['heart','하트|단짝|사랑|상처|회복|물약|짝꿍'],['moon','달|밤|별빛|구름|은하|하늘'],['star','별|스타|빛|마스터|완벽|무결'],['time','시간|초|개근|하루|한 달|한달|출석|매일|약속|꾸준'],['boot','등반|달리|러너|질주|발걸음|100m|바퀴|바람|산책|km'],['bolt','번개|날쌘|질주|빠른|손'],['eye','눈|투시|천리안|힌트|보기|명사수|백발'],['home','방|집|인테리어|가구|하우스|타워|은신처'],['shield','철벽|방석|지킴|수호|불굴|도전'],['gift','선물|캔|상점|수집|옷장|컬렉|심부름|임무'],['gem','장인|박사|전문|달인|강화|코인|부자|금고']];
const glyph=n=>{for(const[g,r]of TK)if(new RegExp(r).test(n))return TG_[g];return TG_.paw};
function titleHTML(n,t='common',big){css();return`<span class="nyt n-${t}${big?' lg':''}"><i><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${glyph(n)}</svg></i><b>${esc(n)}</b></span>`}
const isOpen=()=>!!E||!!document.querySelector('.nygp')||!!document.getElementById('nyx')?.classList.contains('on');
window.NYP={bonus,score,mate,mateId:()=>mateOf(load()),cat:catSvg,catBody,catFace,KITTY,names:CNAME,end,game,todayGame,todayLeft,missions,claim,reroll,attBonus,attInfo,state:P=>st(P||load()),CAP,GIFT,USE,ITEMS:IT,art,
  base:'../',shop:o=>openX('use',o),wardrobe:o=>openX('mate',o),back,close:closeEnd,title:titleHTML,pets:Object.keys(IT).filter(i=>IT[i].s==='pet'),get isOpen(){return isOpen()},get ending(){return!!E}};
})();
