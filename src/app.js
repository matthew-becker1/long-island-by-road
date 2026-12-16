(()=>{
'use strict';
const M=MAP,NS='http://www.w3.org/2000/svg';
const SOUND='#b3d2db',OCEAN='#5d8ea6',PAPER='#f5f1e8',INK='#1f1d1a',TAG='#3d4a3f';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CLS=M.cls.map(s=>{const [fam,sty,size,fill,ls,op]=s.split('|');return {fam,sty,size:+size,fill,ls:+ls,op:+op}});
const LOD={0:'ex',1:'ex',3:'ex',2:'ex',16:'pl',13:'town',9:'wsm',11:'wsm'};

/* ---------- road metadata ---------- */
const RM={
 'Long Island Expressway (I-495)':['lie','Long Island Expressway','LIE','x','I-495'],
 'Northern State Parkway':['nsp','Northern State Parkway','Northern State','p'],
 'Southern State Parkway':['ssp','Southern State Parkway','Southern State','p'],
 'Sunrise Highway (NY 27)':['ny27','Sunrise Highway','Sunrise','r','NY 27'],
 'NY 25A (Northern Blvd / North Country Rd)':['a25','Route 25A','25A','r','Northern Blvd / North Country Rd'],
 'NY 347 (Nesconset–Port Jefferson Hwy)':['ny347','Route 347','347','r','Nesconset–Port Jefferson Hwy'],
 'NY 25 to the North Fork':['nf','Route 25','Route 25','r','to the North Fork'],
 'Heckscher State Parkway':['hk','Heckscher Parkway','Heckscher','p'],
 'Ocean Parkway':['oc','Ocean Parkway','Ocean Pkwy','p'],
 'Cross Island Parkway':['cip','Cross Island Parkway','Cross Island','p'],
 'Meadowbrook State Parkway':['mb','Meadowbrook Parkway','Meadowbrook','p'],
 'Wantagh State Parkway':['wt','Wantagh Parkway','Wantagh','p'],
 'Seaford–Oyster Bay Expressway (NY 135)':['ny135','Route 135','135','x','Seaford–Oyster Bay Expressway'],
 'NY 110':['ny110','Route 110','110','r','Broadway / Broad Hollow Rd'],
 'Robert Moses Causeway':['rmc','Robert Moses Causeway','Robert Moses','p'],
 'Sagtikos / Sunken Meadow State Parkway':['sag','Sagtikos / Sunken Meadow Pkwy','Sagtikos','p'],
 'Nicolls Road (CR 97)':['cr97','Nicolls Road','Nicolls','r','CR 97'],
 'NY 112':['ny112','Route 112','112','r','Medford Ave / Patchogue–Port Jefferson'],
 'William Floyd Parkway (CR 46)':['wf','William Floyd Parkway','Wm Floyd','r','CR 46 · a county road; trucks allowed'],
 'CR 111':['cr111','CR 111','CR 111','r','Manorville–Eastport'],
 'NY 24':['ny24','Route 24','24','r','Nugent Dr / Flanders Rd']};
const TYPE={x:'Expressway',p:'Parkway',r:'Route'};
const SHIELD={lie:['i','495'],nsp:['p'],ssp:['p'],ny27:['s','27'],a25:['s','25A'],ny347:['s','347'],nf:['s','25'],hk:['p'],oc:['p'],cip:['p'],mb:['p'],wt:['p'],ny135:['s','135'],ny110:['s','110'],rmc:['p'],sag:['p'],cr97:['c','97'],ny112:['s','112'],wf:['c','46'],cr111:['c','111'],ny24:['s','24']};

/* ---------- render the Figma primitives ---------- */
let clipN=0,defs='';
const ff=f=>f==='Inter'?"Inter,'Helvetica Neue',Arial,sans-serif":"Arimo,Arial,'Helvetica Neue',Helvetica,sans-serif";
const PAL=new Map();const VC=h=>{if(!h)return 'none';h=h.toLowerCase();if(!PAL.has(h))PAL.set(h,PAL.size);return `var(--k${PAL.get(h)})`};
const css=CLS.map((c,i)=>`.c${i}{font-family:${ff(c.fam)};font-size:${c.size}px;fill:${VC(c.fill)};${c.sty.includes('Bold')?'font-weight:700;':''}${c.sty.includes('Italic')?'font-style:italic;':''}${c.ls?`letter-spacing:${c.ls}px;`:''}${c.op<1?`opacity:${c.op};`:''}}`).join('');
function prim(p){
 const t=p[0];
 if(t==='r'){const [,x,y,w,h,rx,fill,st,op]=p;return `<rect x="${x}" y="${y}" width="${w}" height="${h}"${rx?` rx="${rx}"`:''}${!rx&&(w>200||h>200)?' shape-rendering="crispEdges"':''} style="fill:${fill?VC(fill):'none'}${st?`;stroke:${VC(st[0])}`:''}"${st?` stroke-width="${st[1]}"${st[2]?` stroke-dasharray="${st[2]}"`:''}`:''}${op!=null?` opacity="${op}"`:''}/>`}
 if(t==='e'){const [,cx,cy,rx,ry,fill,st]=p;return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" style="fill:${fill?VC(fill):'none'}${st?`;stroke:${VC(st[0])}`:''}"${st?` stroke-width="${st[1]}"`:''}/>`}
 if(t==='p'){const [,x,y,d,s,sw,dash,round,fill,op]=p;return `<path transform="translate(${x} ${y})" d="${d}" style="fill:${fill?VC(fill):'none'}${s?`;stroke:${VC(s)}`:''}"${s?` stroke-width="${sw}"`:''}${dash?` stroke-dasharray="${dash}"`:''} stroke-linecap="${round?'round':'butt'}" stroke-linejoin="round"${op!=null?` opacity="${op}"`:''}/>`}
 if(t==='t'){const [,x,y,s,c,pl]=p;const l=LOD[c];const er={0:'lie',1:'nsp',3:'ssp',2:'ny347'}[c];return `<text x="${x}" y="${y}" class="c${c}${l?' l-'+l:''}"${pl?` data-place="${pl}"`:''}${er?` data-r="${er}"`:''}>${esc(s)}</text>`}
 if(t==='clip'){const id='k'+(clipN++);defs+=`<clipPath id="${id}">${prim(p[1]).replace(/ style="[^"]*"/,'')}</clipPath>`;return `<g clip-path="url(#${id})">${p[2].map(prim).join('')}</g>`}
 if(t==='g'){const name=p[1];const m=name.match(/^([ABCD]) · (\S+)/);
   if(RM[name])return `<g class="road" data-r="${RM[name][0]}">${p[2].map(prim).join('')}</g>`;
   if(m)return `<g class="mk mk${m[1]}" data-m="${m[2]}">${p[2].map(prim).join('')}</g>`;
   return `<g>${p[2].map(prim).join('')}</g>`}
 return ''}
function shieldG(k,t,x,y,w,h,key){
 const cx=x+w/2,cy=y+h/2;
 if(k==='p')return `<use href="#shC-${key}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
 let g,dw;
 if(k==='i'){dw=30;const hh=15;g=`<path d="M${-hh} -10 Q${-hh/2} -14 0 -11 Q${hh/2} -14 ${hh} -10 L${hh} 2 Q${hh} 10 0 13 Q${-hh} 10 ${-hh} 2 Z" fill="#003f87" stroke="#fff" stroke-width="1.5"/><path d="M${-hh+1} -9.3 Q${-hh/2} -13 0 -10 Q${hh/2} -13 ${hh-1} -9.3 L${hh-1} -4 L${-hh+1} -4 Z" fill="#c8102e"/><text class="shn" x="0" y="6" fill="#fff">${t}</text>`}
 else if(k==='s'){dw=t.length>2?30:24;g=`<rect x="${-dw/2}" y="-11" width="${dw}" height="22" rx="3" fill="#fff" stroke="#111" stroke-width="1.8"/><text class="shn" x="0" y="4.5" fill="#111">${t}</text>`}
 else {dw=t.length>2?30:24;g=`<path d="M${-dw/2} -11 H${dw/2} V3 L0 12 L${-dw/2} 3 Z" fill="#003f87" stroke="#ffd200" stroke-width="1.2"/><text class="shn" x="0" y="3" fill="#ffd200">${t}</text>`}
 const s=Math.min(w/(dw+2),h/26);return `<g transform="translate(${cx} ${cy}) scale(${s})">${g}</g>`}
function tagG(name,x,y,w,h){return `<g class="dest" data-d="${esc(name)}" tabindex="0" role="button" aria-label="${esc(name)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" style="fill:${VC(TAG)}"/><text x="${x+w/2}" y="${y+h/2+4}" class="tagt" style="fill:${VC('#ffffff')}">${esc(name)}</text></g>`}

let body=M.body.map(prim).join('');
let inst='';for(const e of INST){if(e[0]==='D')inst+=tagG(e[1],e[2],e[3],e[4],e[5]);else{const [n,x,y,w,h,lab,k]=e;inst+=`<g class="sh">${shieldG(k,lab,x,y,w,h,n)}</g>`}}
const mixP=(h,k)=>{const n=parseInt(h.slice(1,7),16),P=[0xf5,0xf1,0xe8];const c=[(n>>16)&255,(n>>8)&255,n&255].map((v,i)=>Math.round(v+(P[i]-v)*k));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')};
const OFF=[...PAL.keys()].map(h=>[h,mixP(h,0.76)]);
const palCSS=`:root{${OFF.map(([h],i)=>`--k${i}:${h}`).join(';')}}body.spotting .road:not(.on),body.routing .road:not(.on),body.spotting .mk:not(.on),body.routing .mk:not(.on),body.spotting .l-ex:not(.on),body.routing .l-ex:not(.on),body.routing .dest:not(.on),body.spotting .dest:not(.on){${OFF.map(([,o],i)=>`--k${i}:${o}`).join(';')}}`;
window.__PAL=OFF;
const BIG=40000;
const water=`<rect x="${-BIG}" y="${-BIG}" width="${2*BIG}" height="${2*BIG}" fill="${SOUND}"/><rect x="${-BIG}" y="1060" width="${2*BIG}" height="${BIG}" fill="${OCEAN}"/>`;

const svg=document.getElementById('map');
svg.innerHTML=`<defs>${SYMS}${defs}<filter id="lift" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-opacity=".35"/></filter></defs><style>${css}${palCSS}</style><g id="world">${water}<g id="art">${body}${inst}</g><g id="hits"></g><g id="route"></g><g id="pins"></g><g id="hov"></g></g>`;
const world=svg.querySelector('#world'),art=svg.querySelector('#art'),hits=svg.querySelector('#hits'),routeG=svg.querySelector('#route'),pinsG=svg.querySelector('#pins'),hovG=svg.querySelector('#hov');

/* ---------- geometry ---------- */
const parseD=(d,ox,oy)=>{const n=d.match(/-?[\d.]+/g).map(Number),pts=[];for(let i=0;i<n.length;i+=2)pts.push([ox+n[i],oy+n[i+1]]);return pts};
const ROADS={};
for(const p of M.body){if(p[0]!=='g'||!RM[p[1]])continue;const line=p[2].filter(q=>q[0]==='p').pop();const [key,full,short,type,aka]=RM[p[1]];
 const pts=parseD(line[3],line[1],line[2]);const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 ROADS[key]={key,full,short,type,aka,color:line[4],w:line[5],pts,len,total:len[len.length-1]}}
function project(r,x,y){let best={d:1e9};for(let i=0;i<r.pts.length-1;i++){const [ax,ay]=r.pts[i],[bx,by]=r.pts[i+1];const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1;let u=((x-ax)*dx+(y-ay)*dy)/L;u=Math.max(0,Math.min(1,u));const px=ax+u*dx,py=ay+u*dy,d=Math.hypot(x-px,y-py);if(d<best.d)best={d,t:r.len[i]+u*Math.sqrt(L),px,py,seg:i,horiz:Math.abs(dy)<0.01}}return best}
function sub(r,t0,t1){const rev=t0>t1;let a=Math.min(t0,t1),b=Math.max(t0,t1);const at=t=>{for(let i=0;i<r.pts.length-1;i++){if(t<=r.len[i+1]+1e-6){const u=(t-r.len[i])/((r.len[i+1]-r.len[i])||1);return [r.pts[i][0]+u*(r.pts[i+1][0]-r.pts[i][0]),r.pts[i][1]+u*(r.pts[i+1][1]-r.pts[i][1])]}}return r.pts[r.pts.length-1]};
 const out=[at(a)];for(let i=1;i<r.pts.length-1;i++)if(r.len[i]>a&&r.len[i]<b)out.push(r.pts[i]);out.push(at(b));return rev?out.reverse():out}

/* ---------- nodes ---------- */
const NODES=[];
const nodeAt=(x,y,tol=6)=>NODES.find(n=>Math.hypot(n.x-x,n.y-y)<tol);
function addNode(x,y,o={}){let n=nodeAt(x,y);if(!n){n={id:NODES.length,x,y,roads:new Set(),exits:{},names:[]};NODES.push(n)}Object.assign(n,o);for(const k in ROADS){if(project(ROADS[k],n.x,n.y).d<6)n.roads.add(k)}return n}
const MARK={};
for(const p of M.body){if(p[0]!=='g')continue;const m=p[1].match(/^([ABCD]) · (\S+)/);if(!m)continue;
 const f=p[2][0];let cx,cy,texts=[];const walk=a=>{for(const q of a){if(q[0]==='t')texts.push(q);if(q[0]==='clip')walk(q[2])}};walk(p[2]);
 if(f[0]==='clip'){const s=f[1];if(s[0]==='r'){cx=s[1]+s[3]/2;cy=s[2]+s[4]/2}else{cx=s[1];cy=s[2]}}else{cx=f[1]+f[3]/2;cy=f[2]+f[4]/2}
 const n=addNode(cx,cy,{marker:m[2],sit:m[1]});MARK[m[2]]=n;
 const roads=[...n.roads];const horiz=roads.filter(k=>project(ROADS[k],cx,cy).horiz);const other=roads.filter(k=>!horiz.includes(k));
 for(const t of texts){const isBand=m[1]==='C'||Math.abs(t[2]-4-cy)<5;const target=isBand?(horiz[0]||roads[0]):(other[0]||roads[0]);if(target&&!n.exits[target])n.exits[target]=t[3]}}
// endpoints and junctions
for(const k in ROADS){const r=ROADS[k];for(const [x,y] of [r.pts[0],r.pts[r.pts.length-1]]){const n=addNode(x,y);if(n.roads.size===1)n.end=true}}
// ramps
const RAMPS=[];
{const a=MARK['lie_38'],b=MARK['nsp_29a'];RAMPS.push({a,b,ra:'lie',rb:'nsp',two:true,d:'M835 514C862.5 514 857.5 580 885 580',name:'Roslyn ramp (LIE 38 ⇄ Northern State 29A)'})}
{const a=MARK['lie_42'],b=addNode(1012,586);RAMPS.push({a,b,ra:'lie',rb:'nsp',two:false,d:'M1052 514C1030 514 1034 580 1012 580',name:'Jericho ramp (LIE 42 → Northern State, one-way)'})}
// towns on 25A (ticks become nodes); places at crossings
const TOWNS=[];for(const p of M.body){if(p[0]==='t'&&p[4]===13){const x=p[1]+p[3].length*2.9;TOWNS.push({name:p[3],x})}}
const ticks=M.body.filter(p=>p[0]==='p'&&p[4]==='#5aa596'&&p[5]===3).map(p=>p[1]);
for(const tw of TOWNS){const a25=ROADS.a25;const cands=[...ticks.map(x=>({x,tick:1})),...NODES.filter(n=>n.roads.has('a25')).map(n=>({x:n.x,n}))];let best=cands.reduce((a,c)=>Math.abs(c.x-tw.x)<Math.abs(a.x-tw.x)?c:a);const n=best.n||addNode(best.x,346);n.names.push(tw.name);tw.node=n}
const PLACES=[];for(const p of M.body){if(p[0]==='t'&&p[5]){const n=MARK[p[5]];if(n){n.names.unshift(p[3]);PLACES.push({name:p[3],node:n})}}}
// destinations
const DESTS={};for(const e of INST){if(e[0]!=='D')continue;const [,name,x,y,w,h]=e;const cx=x+w/2,cy=y+h/2;let best=null,bd=1e9;if(/Br$/.test(name)){best=nodeAt(665,162,8);(DESTS[name]=DESTS[name]||[]).push(best);best.dest=best.dest||name;best.names.push(name);continue}for(const n of NODES){const d=Math.hypot(n.x-cx,n.y-cy)*(n.end?0.7:1);if(d<bd){bd=d;best=n}}(DESTS[name]=DESTS[name]||[]).push(best);best.dest=best.dest||name;if(!best.names.includes(name))best.names.push(name);if(name==='Jones Beach'){const w=nodeAt(1095,1006);if(w){DESTS[name].push(w);w.dest=name;w.names.push(name)}}}
// edges along roads
const ADJ=NODES.map(()=>[]);
for(const k in ROADS){const r=ROADS[k];const on=NODES.filter(n=>n.roads.has(k)).map(n=>({n,t:project(r,n.x,n.y).t})).sort((a,b)=>a.t-b.t);r.nodes=on;for(let i=0;i<on.length-1;i++){const a=on[i],b=on[i+1],L=b.t-a.t;if(L<0.5)continue;ADJ[a.n.id].push({to:b.n.id,road:k,cost:L,t0:a.t,t1:b.t});ADJ[b.n.id].push({to:a.n.id,road:k,cost:L,t0:b.t,t1:a.t})}}
for(const r of RAMPS){ADJ[r.a.id].push({to:r.b.id,road:'ramp',from:r.ra,into:r.rb,cost:90,ramp:r});if(r.two)ADJ[r.b.id].push({to:r.a.id,road:'ramp',from:r.rb,into:r.ra,cost:90,ramp:r,rev:true})}
// faint exits per road (for "passes N exits")
const FAINT={lie:[],nsp:[],ssp:[]};for(const p of M.body){if(p[0]==='t'&&[0,1,3].includes(p[4])){const k={0:'lie',1:'nsp',3:'ssp'}[p[4]];FAINT[k].push({n:p[3],t:project(ROADS[k],p[1]+5,p[2]-3).t})}}

/* ---------- real-world anchors (approximate lat, lon of each junction) ---------- */
const GEO={cip_25a:[40.764,-73.756],cip_lie:[40.754,-73.7445],cip_nsp:[40.742,-73.719],cip_ssp:[40.68,-73.729],nsp_37a:[40.807,-73.47],
mb_nsp:[40.75,-73.588],mb_ssp:[40.681,-73.576],mb_27:[40.663,-73.569],mb_oc:[40.597,-73.515],wt_nsp:[40.758,-73.546],wt_ssp:[40.688,-73.513],wt_27:[40.672,-73.51],wt_oc:[40.595,-73.505],
'135_lie':[40.793,-73.499],'135_nsp':[40.78,-73.495],'135_ssp':[40.692,-73.48],'135_27':[40.67,-73.483],
'110_25a':[40.87,-73.426],'110_nsp':[40.795,-73.414],'110_lie':[40.786,-73.413],'110_ssp':[40.703,-73.416],'110_27':[40.681,-73.417],
rmc_ssp:[40.718,-73.29],rmc_27:[40.703,-73.289],rmc_oc:[40.64,-73.27],sag_25a:[40.892,-73.262],sag_nsp:[40.824,-73.269],sag_lie:[40.802,-73.273],sag_ssp:[40.728,-73.282],hk_27:[40.72,-73.205],
'97_25a':[40.916,-73.12],'97_347':[40.864,-73.11],'97_lie':[40.805,-73.072],'97_27':[40.758,-73.056],'112_25a':[40.93,-73.048],'112_347':[40.906,-73.048],'112_lie':[40.808,-73.001],'112_27':[40.774,-73.001],
'347_25a':[40.933,-73.011],wf_25a:[40.941,-72.892],wf_lie:[40.815,-72.886],wf_27:[40.77,-72.867],'111_lie':[40.846,-72.79],'111_27':[40.806,-72.74],'24_lie':[40.918,-72.693],'24_27':[40.87,-72.528],
lie_end:[40.925,-72.67],'25a_end':[40.919,-72.66],lie_38:[40.778,-73.642],nsp_29a:[40.772,-73.645],lie_42:[40.783,-73.562],
'd:Blue Point':[40.745,-73.056],'d:Patchogue':[40.765,-73.015],'d:Smith Point':[40.733,-72.862],'d:Eastport':[40.801,-72.73],'d:Hampton Bays':[40.869,-72.517],'d:Amityville':[40.67,-73.415],
'd:Hauppauge':[40.824,-73.2],'d:Syosset':[40.815,-73.501],'d:Seaford':[40.662,-73.486],'d:Ocean Beaches':[40.63,-73.262],'d:Kings Park':[40.911,-73.258],'d:Whitestone Br':[40.792,-73.805],
'd:East Islip':[40.708,-73.188],'d:Montauk':[41.036,-71.955],'d:Orient Point':[41.158,-72.24],'d:Riverhead':[40.919,-72.66],'d:Jones Beach':[40.597,-73.515],
'ny:a25':[40.762,-73.775],'ny:lie':[40.745,-73.78],'ny:nsp':[40.738,-73.76],'ny:ssp':[40.673,-73.76],'ny:ny27':[40.661,-73.76],
'x:1012,586':[40.78,-73.565],'t:Manhasset':[40.797,-73.699],'t:Roslyn':[40.799,-73.651],'t:Brookville':[40.813,-73.568],'t:Centerport':[40.887,-73.374],'t:Northport':[40.9,-73.342],'t:Smithtown':[40.856,-73.2],'t:Wading River':[40.95,-72.842]};
function geoKey(n){if(n.marker)return n.marker;if(n.dest==='New York')return 'ny:'+[...n.roads][0];if(n.dest)return 'd:'+n.dest;if(!n.marker&&n.names[0]&&!n.dest)return 't:'+n.names[0];return 'x:'+Math.round(n.x)+','+Math.round(n.y)}
const KM=(a,b)=>{const dy=(a[0]-b[0])*111.2,dx=(a[1]-b[1])*111.2*Math.cos(40.8*Math.PI/180);return Math.hypot(dx,dy)};
for(const n of NODES)n.geo=GEO[geoKey(n)]||null;
const SPEED={lie:.75,ny135:.8,nsp:.8,ssp:.8,hk:.8,oc:.85,cip:.8,mb:.8,wt:.8,rmc:.8,sag:.8,ny27:.9,nf:1.15,a25:1.45,ny347:1,ny110:1.15,ny112:1.1,cr97:.95,wf:.95,cr111:.9,ny24:1.1};
// travel cost in real distance (18 units ≈ 1 km) wherever both ends are placed
for(let i=0;i<ADJ.length;i++)for(const e of ADJ[i]){const A=NODES[i].geo,B=NODES[e.to].geo;if(e.road==='ramp'){e.cost=30;continue}if(A&&B)e.cost=Math.max(KM(A,B)*18*(SPEED[e.road]??1),4)}
function nearestRoad(ll,noPk){let best=null;
 for(const k in ROADS){if(noPk&&ROADS[k].type==='p')continue;const ns=ROADS[k].nodes.map(o=>o.n).filter(n=>n.geo);
  for(let i=0;i<ns.length-1;i++){const A=ns[i].geo,B=ns[i+1].geo;const c=Math.cos(40.8*Math.PI/180);const ax=A[1]*c,ay=A[0],bx=B[1]*c,by=B[0],px=ll[1]*c,py=ll[0];
   const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1e-12;let u=((px-ax)*dx+(py-ay)*dy)/L;u=Math.max(0,Math.min(1,u));const q=[ay+u*dy,(ax+u*dx)/c];const d=KM(ll,q);
   if(!best||d<best.d)best={road:k,a:ns[i],b:ns[i+1],u,d}}}
 return best}
const MI=km=>km*0.621371;
// how far along the road from the point nearest the address to one end of its stretch, so the route drives to the nearer interchange
const alongKm=(nr,id)=>KM(nr.a.geo,nr.b.geo)*(id===nr.a.id?nr.u:1-nr.u);
/* address lookup: inside Claude, the page asks Claude; on the web it asks /api/geocode (OpenStreetMap, via a small server function) */
let SAMPLE=null;const IN_CLAUDE=!!(window.claude&&claude.use);const WEB_GEO=!IN_CLAUDE&&/^https?:$/.test(location.protocol);
let CANGEO=WEB_GEO;if(IN_CLAUDE)claude.use('sample').then(s=>{SAMPLE=s;CANGEO=!!s;document.body.classList.toggle('canaddr',!!s)}).catch(()=>{});
document.body.classList.toggle('canaddr',CANGEO);{const c=document.getElementById('credit');if(c)c.hidden=!WEB_GEO}
const GC=new Map();
const inLI=r=>r&&typeof r.lat==='number'&&r.precision!=='unknown'&&r.lat>=40.5&&r.lat<=41.3&&r.lon>=-74.05&&r.lon<=-71.8;
async function geocodeWeb(q){let r;try{r=await fetch('/api/geocode?q='+encodeURIComponent(q),{headers:{Accept:'application/json'}})}catch(e){throw {code:'network'}}
 if(r.status===404){const j=await r.json().catch(()=>({}));throw {code:j.error==='notfound'?'notfound':'noapi'}}if(!r.ok)throw {code:'network'};const j=await r.json();if(!inLI(j))throw {code:'notfound'};return j}
async function geocode(q){if(GC.has(q))return GC.get(q);
 if(!SAMPLE){if(!WEB_GEO)throw {code:'none'};const r=await geocodeWeb(q);GC.set(q,r);return r}
 const prompt=`You are a geocoder for Long Island, New York (Nassau and Suffolk counties) and eastern Queens.
Find the approximate latitude and longitude of this place or address: "${q.replace(/"/g,"'")}"
Answer with JSON only, no prose: {"lat": number, "lon": number, "label": "short cleaned-up name, e.g. 12 Main St, Smithtown", "precision": "address" | "street" | "town" | "unknown"}
Use your knowledge of streets, ZIP codes and hamlets. If the place is not on Long Island or in Queens, or you cannot place it, use precision "unknown" and lat/lon 0.`;
 const r=await SAMPLE.json(prompt,{modelTier:'default',cache:true});
 if(!inLI(r))throw {code:'notfound'};
 GC.set(q,r);return r}

/* ---------- routing ---------- */
const SWITCH=70;
function route(fromNodes,toNodes,noPk,fromCost={},toCost={},opt={}){const avoid=opt.avoid||new Set(),via=opt.via||null;
 const allowed=k=>!(noPk&&ROADS[k]&&ROADS[k].type==='p')&&!avoid.has(k);
 const key=(n,r,f)=>n+'|'+r+'|'+f,dist=new Map(),prev=new Map(),pq=[];const push=(s,c)=>{let lo=0,hi=pq.length;while(lo<hi){const m=(lo+hi)>>1;if(pq[m][0]<c)lo=m+1;else hi=m}pq.splice(lo,0,[c,s])};
 const relax=(s2,c2,from)=>{if(c2<(dist.get(s2)??1e18)){dist.set(s2,c2);prev.set(s2,from);push(s2,c2)}};
 for(const n of fromNodes)for(const r of NODES[n].roads)if(allowed(r)){const s=key(n,r,via?0:1),c0=fromCost[n]||0;if(c0<(dist.get(s)??1e18)){dist.set(s,c0);push(s,c0)}}
 const goal=new Set(toNodes);let end=null,bestEnd=1e18;
 while(pq.length){const [c,s]=pq.shift();if(c>dist.get(s))continue;if(c>=bestEnd)break;const [n,r,fs]=s.split('|');const ni=+n,f=+fs;
  if(f&&goal.has(ni)){const tot=c+(toCost[ni]||0);if(tot<bestEnd){bestEnd=tot;end=s}}
  for(const r2 of NODES[ni].roads)if(r2!==r&&allowed(r2))relax(key(ni,r2,f),c+SWITCH,{s,e:null});
  for(const e of ADJ[ni]){if(e.road==='ramp'){if(e.from!==r||!allowed(e.into))continue;relax(key(e.to,e.into,f),c+e.cost,{s,e});continue}
   if(e.road!==r)continue;relax(key(e.to,r,f||(via&&r===via)?1:0),c+e.cost,{s,e})}}
 if(!end)return null;const steps=[];let s=end;while(prev.has(s)){const p=prev.get(s);if(p.e)steps.unshift({...p.e,fromNode:+p.s.split('|')[0]});s=p.s}
 const legs=[];for(const st of steps){const last=legs[legs.length-1];if(st.road==='ramp'){legs.push({ramp:st.ramp,rev:st.rev,a:st.fromNode,b:st.to});continue}
  if(last&&last.road===st.road&&!last.ramp){last.b=st.to;last.t1=st.t1}else legs.push({road:st.road,a:st.fromNode,b:st.to,t0:st.t0,t1:st.t1})}
 legs.cost=bestEnd;return legs}
const nm=n=>{const N=NODES[n];return N.names[0]||(N.marker?'':'')};
const exitOf=(n,r)=>NODES[n].exits[r];
function dirWord(leg){const r=ROADS[leg.road];const a=NODES[leg.a],b=NODES[leg.b];const dx=b.x-a.x,dy=b.y-a.y;return Math.abs(dx)>=Math.abs(dy)?(dx>0?'east':'west'):(dy>0?'south':'north')}
function passes(leg){const f=FAINT[leg.road];if(!f)return 0;const lo=Math.min(leg.t0,leg.t1),hi=Math.max(leg.t0,leg.t1);return f.filter(e=>e.t>lo+6&&e.t<hi-6).length}

/* ---------- view: pan / zoom ---------- */
const LAND={x:345,y:140,w:2880,h:970};
// keep 960px in step with the phone-layout media query in shell.html
const NARROW=matchMedia('(max-width:960px)');
let V={k:1,x:0,y:0};
// true while the view is the automatic whole-island fit; panning or zooming by hand turns it off until the next fit
let autoFit=true;
const W=()=>svg.clientWidth,H=()=>svg.clientHeight;
function apply(){world.setAttribute('transform',`translate(${V.x} ${V.y}) scale(${V.k})`);sizeX();const k=V.k;
 document.body.dataset.z=k<0.5?'0':k<0.75?'1':k<1.3?'2':'3';document.getElementById('zr').textContent=Math.round(k*100)+'%';if(!autoFit)headTop()}
// Whole island, edge to edge. On a narrow screen the margins shrink and the island sits high, so the spare height
// goes to the ocean below instead of a band of empty Sound above.
function fit(anim=true,box=LAND,pad){autoFit=true;const narrow=NARROW.matches;if(pad==null)pad=narrow?Math.max(8,W()*0.02):40;
 const k=Math.min((W()-pad*2)/box.w,(H()-pad*2)/box.h);const x=(W()-box.w*k)/2-box.x*k,y=pad+(H()-pad*2-box.h*k)*(narrow?0.2:0.5)-box.y*k;go({k,x,y},anim);headFit=true;headLater(anim?480:0)}
/* centre the title and search boxes in the open water between the top of the page and the "Long Island Sound" label.
   Measured only after the map is fitted; dropped back to the top while a route or card is showing, or once the map is zoomed or panned.
   While a route is showing the title and boxes sit at the top, and the route line (with its modify route box) is centred
   in the water between the boxes and that label instead. */
let headD=0,headT=0,headFit=false;
const setHd=d=>{const hd=document.getElementById('sound');hd.style.setProperty('--hd',d+'px');hd.classList.toggle('lifted',d>0)};
/* zoomed or panned by hand: the header and route line go back to the top of the page so they stay clear of the map */
const headTop=()=>{const hd=document.getElementById('sound');if(hd.classList.contains('lifted'))setHd(0);if(parseFloat(hd.style.getPropertyValue('--od'))>0)hd.style.setProperty('--od','0px')};
function centerHead(){const hd=document.getElementById('sound'),kk=hd.querySelector('.kicker'),fm=document.getElementById('rform'),ob=document.getElementById('out'),op=document.getElementById('opts');
 const busy=ob.innerHTML.trim()!==''||!document.getElementById('info').hidden;
 const set=setHd;
 const setO=d=>{hd.style.setProperty('--od',d+'px')};
 const ty=e=>new DOMMatrix(getComputedStyle(e).transform).m42;
 const lab=[...document.querySelectorAll('#map text')].find(t=>/^\s*Long Island Sound\s*$/i.test(t.textContent));
 if(busy){set(0);if(!state.route||!document.getElementById('info').hidden||!lab){setO(0);return}if(!autoFit){setO(0);return}
  const fb=fm.getBoundingClientRect().bottom-ty(fm),top=ob.getBoundingClientRect().top-ty(ob),bot=(op.hidden?ob:op).getBoundingClientRect().bottom-ty(op.hidden?ob:op),L=lab.getBoundingClientRect().top;
  setO(Math.max(0,Math.round(fb+(L-fb-(bot-top))/2-top)));return}
 setO(0);if(!autoFit){set(0);return}if(!headFit){set(headD);return}headFit=false;if(!lab)return;
 const top=kk.getBoundingClientRect().top-ty(kk),bot=fm.getBoundingClientRect().bottom-ty(fm),L=lab.getBoundingClientRect().top;
 headD=Math.max(0,Math.round((L-(bot-top))/2-top));set(headD)}
function headLater(ms){clearTimeout(headT);headT=setTimeout(centerHead,Math.max(ms,animEnd-performance.now()+40))}
let raf=null,animEnd=0;function go(T,anim=true){if(!anim||matchMedia('(prefers-reduced-motion: reduce)').matches){V=T;apply();return}cancelAnimationFrame(raf);const S={...V},t0=performance.now(),D=420;animEnd=t0+D;const step=now=>{let u=Math.min(1,(now-t0)/D);u=1-Math.pow(1-u,3);V={k:S.k+(T.k-S.k)*u,x:S.x+(T.x-S.x)*u,y:S.y+(T.y-S.y)*u};apply();if(u<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
/* once zoomed in past the whole island, the Sound above the land is locked off: zooming or dragging by hand
   can't pull the land down and open a band of empty water under the header */
function lockTop(T){const top=LAND.y*T.k+T.y;if(top>0&&LAND.w*T.k>W())T.y-=top;return T}
function zoomAt(f,cx,cy,anim){autoFit=false;const k=Math.max(0.15,Math.min(8,V.k*f));const r=k/V.k;go(lockTop({k,x:cx-(cx-V.x)*r,y:cy-(cy-V.y)*r}),anim)}
function focus(x,y,k=1.6){autoFit=false;go({k,x:W()/2-x*k,y:H()/2-y*k})}
function focusBox(pts){autoFit=false;const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const b={x:Math.min(...xs)-60,y:Math.min(...ys)-80,w:Math.max(...xs)-Math.min(...xs)+120,h:Math.max(...ys)-Math.min(...ys)+160};const side=0;const top=24,bottom=56;let k=Math.min((W()-side-60)/b.w,(H()-top-bottom)/b.h,2.2);go({k,x:side+(W()-side-b.w*k)/2-b.x*k,y:top+((H()-top-bottom)-b.h*k)/2-b.y*k})}
svg.addEventListener('wheel',e=>{e.preventDefault();const f=Math.exp(-e.deltaY*(e.ctrlKey?0.01:0.0022));zoomAt(f,e.offsetX,e.offsetY,false)},{passive:false});
const ptrs=new Map();let drag=null,moved=0;
svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;if(ptrs.size===1)drag={x:e.clientX,y:e.clientY,vx:V.x,vy:V.y};else if(ptrs.size===2){const [a,b]=[...ptrs.values()];drag={pinch:Math.hypot(a.x-b.x,a.y-b.y),k:V.k,vx:V.x,vy:V.y,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2}}});
svg.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId)){hover(e);return}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!drag)return;
 if(ptrs.size===2&&drag.pinch){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const k=Math.max(0.15,Math.min(8,drag.k*d/drag.pinch));const r=k/drag.k;const cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;V=lockTop({k,x:cx-(drag.cx-drag.vx)*r,y:cy-(drag.cy-drag.vy)*r});apply();autoFit=false;moved=99;return}
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved>4){autoFit=false;V=lockTop({k:V.k,x:drag.vx+dx,y:drag.vy+dy});apply();svg.classList.add('dragging')}});
const end=e=>{ptrs.delete(e.pointerId);if(ptrs.size===0){drag=null;svg.classList.remove('dragging')}else if(ptrs.size===1){const [a]=[...ptrs.values()];drag={x:a.x,y:a.y,vx:V.x,vy:V.y}}};
svg.addEventListener('pointerup',e=>{const was=moved;end(e);if(was<=4)click(e)});svg.addEventListener('pointercancel',end);
svg.addEventListener('dblclick',e=>{e.preventDefault();zoomAt(1.8,e.offsetX,e.offsetY,true)});


/* ---------- hit targets for roads ---------- */
for(const k in ROADS){const r=ROADS[k];hits.insertAdjacentHTML('beforeend',`<polyline class="hit" data-r="${k}" points="${r.pts.map(p=>p.join(',')).join(' ')}"/>`)}
const roadEls={};art.querySelectorAll('.road').forEach(g=>roadEls[g.dataset.r]=g);
{const ms=art.querySelectorAll('.mk');const last=ms[ms.length-1];art.insertBefore(routeG,last.nextSibling)}
const exEls=[...art.querySelectorAll('text[data-r]')];const setEx=set=>exEls.forEach(t=>t.classList.toggle('on',set.has(t.dataset.r)));
const markEls={};art.querySelectorAll('.mk').forEach(g=>{markEls[g.dataset.m]=g;g.setAttribute('tabindex','0');g.setAttribute('role','button')});

/* ---------- tooltip + spotlight ---------- */
const tip=document.getElementById('tip');let hoverR=null;
/* what a pointer is on. Interchange symbols are small and sit on the roads' own (wider) hit lines,
   so the nearest one within a fingertip wins over the road under it. */
function target(e){const under=document.elementsFromPoint(e.clientX,e.clientY);for(const x of under){const d=x.closest&&x.closest('.pinx');if(d)return d}for(const x of under){const d=x.closest&&x.closest('.dest');if(d)return d}
 const b=svg.getBoundingClientRect(),wx=(e.clientX-b.left-V.x)/V.k,wy=(e.clientY-b.top-V.y)/V.k;let best=null,bd=(e.pointerType==='touch'?22:12)/V.k;
 for(const m in MARK){if(!markEls[m])continue;const d=Math.hypot(MARK[m].x-wx,MARK[m].y-wy);if(d<bd){bd=d;best=markEls[m]}}
 return best||e.target.closest('.hit,.mk,.dest')}
/* hovering something a click would add to the trip shows a faint pin where it would go (dark for the start, red for the end)
   and says so; hovering a pin's × lifts it */
let hovKey=null;
function preview(el){let key=null,name=null,n=null;
 if(el&&el.classList.contains('mk')){n=MARK[el.dataset.m];name=placeOf(n)}else if(el&&el.classList.contains('dest')){name=el.dataset.d;n=(DESTS[name]||[])[0]}
 let which=null;if(name&&n){const f=fIn.value.trim(),t=tIn.value.trim();if(!same(f,name)&&!same(t,name))which=f?'to':'from'}
 if(which)key=n.id+which;if(key===hovKey)return which;hovKey=key;
 hovG.innerHTML=which?endMark([n.x,n.y],n.id,which,'hovp'):'';return which}
function hover(e){if(drag)return;const el=target(e);const which=preview(el);if(!el){tip.hidden=true;if(hoverR&&!state.spot){unspot()}hoverR=null;svg.style.cursor='';return}
 svg.style.cursor='pointer';let label='';
 if(el.classList.contains('hit')){const k=el.dataset.r;label=`${ROADS[k].full}`;if(!state.route&&!state.spot&&hoverR!==k){spot(k,true)}hoverR=k}
 else if(el.classList.contains('mk')){const n=MARK[el.dataset.m];label=(n.names[0]?n.names[0]+' · ':'')+[...n.roads].map(r=>ROADS[r].short+(n.exits[r]?' '+n.exits[r]:'')).join(' × ')}
 else if(el.classList.contains('pinx'))label=el.getAttribute('aria-label');else label=el.dataset.d;
 const verb=which?(which==='from'?'start here':fIn.value.trim()&&tIn.value.trim()?'end here instead':'end here'):el.classList.contains('hit')?'about this road':'';
 tip.innerHTML=(verb?`<span class="tv${which==='to'?' end':''}">${verb}</span>`:'')+esc(label);tip.hidden=false;tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+14)+'px'}
svg.addEventListener('pointerleave',()=>{tip.hidden=true;preview(null);if(!state.spot)unspot()});
function spot(k,soft){document.body.classList.add('spotting');setEx(new Set([k]));for(const r in roadEls)roadEls[r].classList.toggle('on',r===k);for(const m in markEls)markEls[m].classList.toggle('on',MARK[m].roads.has(k));document.body.dataset.spot=k}
function unspot(){if(state.route)return;document.body.classList.remove('spotting');delete document.body.dataset.spot;for(const r in roadEls)roadEls[r].classList.remove('on');for(const m in markEls)markEls[m].classList.remove('on')}

/* ---------- map symbols reused in the text ---------- */
const MARKPRIM={};for(const p of M.body){if(p[0]==='g'){const m=p[1].match(/^([ABCD]) · (\S+)/);if(m)MARKPRIM[m[2]]=p}}
function primBox(p){const f=p[2][0];const s=f[0]==='clip'?f[1]:f;if(s[0]==='r')return [s[1],s[2],s[3],s[4]];if(s[0]==='e')return [s[1]-s[3],s[2]-s[4],s[3]*2,s[4]*2];return null}
function miniMark(nodeId,h){const n=NODES[nodeId];if(!n||!n.marker||!MARKPRIM[n.marker])return '';const p=MARKPRIM[n.marker];const b=primBox(p);if(!b)return '';
 const pad=2,save=defs;defs='';const body=p[2].map(prim).join('');const d=defs;defs=save;const H=h||(b[3]>40?30:b[3]>20?20:14);const k=H/(b[3]+pad*2);
 return `<svg class="mm" width="${((b[2]+pad*2)*k).toFixed(1)}" height="${H}" viewBox="${b[0]-pad} ${b[1]-pad} ${b[2]+pad*2} ${b[3]+pad*2}" aria-hidden="true"><defs>${d}</defs>${body}</svg>`}
/* ---------- cards ---------- */
const card=document.getElementById('info');const state={route:null,spot:null};
function shieldHTML(k,px=30){const s=SHIELD[k];if(!s)return '';if(s[0]==='p'){const asp=k==='cip'?1.25:1.4871;return `<svg width="${px*asp}" height="${px}" aria-hidden="true"><use href="#sh${px>=64?'F':'C'}-${k}" width="${px*asp}" height="${px}"/></svg>`}
 return `<svg width="${px*1.15}" height="${px}" viewBox="-17 -14 34 28" aria-hidden="true">${shieldG(s[0],s[1],-15,-13,30,26,k)}</svg>`}
const ends=k=>{const r=ROADS[k];const nn=[r.nodes[0].n,r.nodes[r.nodes.length-1].n];return nn.map(n=>n.dest||n.names[0]||'')};
function openCard(html){card.innerHTML=html+`<button class="x" aria-label="Close">×</button>`;card.hidden=false;card.querySelector('.x').onclick=closeCard;
 card.querySelectorAll('[data-from]').forEach(b=>b.onclick=()=>{setEnd('from',b.dataset.from);});card.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{setEnd('to',b.dataset.to)});
 card.querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>{const k=b.dataset.spot;if(state.spot===k){state.spot=null;unspot();b.textContent='Spotlight this road'}else{state.spot=k;spot(k);b.textContent='Clear spotlight';const r=ROADS[k];focusBox(r.pts)}})}
function closeCard(){card.hidden=true;if(state.spot&&!state.route){state.spot=null;unspot()}}
function roadCard(k){const r=ROADS[k];const [a,b]=ends(k);const n=r.nodes.filter(o=>o.n.marker&&o.n.exits[k]).length;
 openCard(`<span class="ico">${shieldHTML(k,26)}</span><h2>${esc(r.full)}</h2><span class="meta">${TYPE[r.type]}${r.aka?' · '+esc(r.aka):''}</span>
 <div class="row">Runs ${esc(a)} to ${esc(b)} · ${r.type==='p'?'cars only, no trucks':'trucks allowed'}${n?` · ${n} numbered interchanges on the map`:''}<span class="acts"><button data-spot="${k}">${state.spot===k?'clear spotlight':'spotlight it'}</button></span></div>`)}
function click(e){preview(null);const el=target(e);if(!el){if(!card.hidden)closeCard();return}tip.hidden=true;
 if(el.classList.contains('pinx')){unpick(el.dataset.end);return}
 if(el.classList.contains('dest'))pick(el.dataset.d);else if(el.classList.contains('mk'))pick(placeOf(MARK[el.dataset.m]));else roadCard(el.dataset.r)}
svg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const el=e.target.closest('.mk,.dest');if(el){e.preventDefault();pick(el.classList.contains('dest')?el.dataset.d:placeOf(MARK[el.dataset.m]))}}});

/* ---------- searchable places ---------- */
const PL=new Map();const addPl=(name,nodes,kind)=>{const p=PL.get(name)||{name,nodes:[],kind};for(const n of nodes)if(!p.nodes.includes(n.id))p.nodes.push(n.id);PL.set(name,p)};
for(const k in DESTS)addPl(k,DESTS[k],'Destination');
const ALIAS={'Robert Moses State Park':'Ocean Beaches','Robert Moses':'Ocean Beaches','Fire Island':'Ocean Beaches','Jones Beach State Park':'Jones Beach','Sunken Meadow':'Kings Park','Sunken Meadow State Park':'Kings Park','Montauk Point':'Montauk','Smith Point Beach':'Smith Point','Orient':'Orient Point','Captree State Park':'Ocean Beaches','Heckscher State Park':'East Islip'};
for(const [k,v] of Object.entries(ALIAS))if(DESTS[v])addPl(k,DESTS[v],'Destination');for(const p of PLACES)addPl(p.name,[p.node],'Place');for(const t of TOWNS)addPl(t.name,[t.node],'Town on 25A');
for(const n of NODES)for(const r in n.exits){const lab=`${ROADS[r].short} exit ${n.exits[r]}`;addPl(lab,[n],'Exit')}
const dl=document.getElementById('places');dl.innerHTML=[...PL.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(p=>`<option value="${esc(p.name)}">${p.kind}</option>`).join('')+Object.values(ROADS).map(r=>`<option value="${esc(r.full)}">Road</option>`).join('');
function find(q){q=q.trim().toLowerCase();if(!q)return null;for(const [k,p] of PL)if(k.toLowerCase()===q)return {p};for(const k in ROADS)if(ROADS[k].full.toLowerCase()===q||ROADS[k].short.toLowerCase()===q)return {r:k};
 const m=q.match(/^(lie|i-?495|nsp|northern state|ssp|southern state|sunrise|ny ?27)\s*(?:exit\s*)?([0-9]+[a-z]?)$/);if(m){const key={lie:'lie','i495':'lie','i-495':'lie',nsp:'nsp','northern state':'nsp',ssp:'ssp','southern state':'ssp',sunrise:'ny27','ny27':'ny27','ny 27':'ny27'}[m[1]];const num=m[2].toUpperCase();
  for(const n of NODES)if(n.exits[key]===num)return {p:{name:`${ROADS[key].short} exit ${num}`,nodes:[n.id]}};const f=(FAINT[key]||[]).find(e=>e.n===num);if(f){const r=ROADS[key];const pt=sub(r,f.t,f.t)[0];return {pt,label:`${ROADS[key].full} exit ${num}`}}}
 for(const [k,p] of PL)if(k.toLowerCase().startsWith(q))return {p};for(const [k,p] of PL)if(k.toLowerCase().includes(q))return {p};for(const k in ROADS)if(ROADS[k].full.toLowerCase().includes(q))return {r:k};return null}

/* ---------- building a trip by clicking the map ----------
   Clicking an exit, interchange or destination tag fills From, then To (the trip is drawn), then replaces To.
   Each end gets an × on the map that takes it off again. */
const placeOf=n=>{if(!n)return null;const own=k=>PL.has(k)&&PL.get(k).nodes.includes(n.id);if(n.names[0]&&own(n.names[0]))return n.names[0];
 for(const [k,p] of PL)if(p.nodes.length===1&&p.nodes[0]===n.id)return k;for(const [k,p] of PL)if(p.nodes.includes(n.id))return k;return null};
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
function pick(name){if(!name)return;closeCard();const f=fIn.value.trim(),t=tIn.value.trim();
 if(same(f,name)||same(t,name))return;
 if(!f)fIn.value=name;else tIn.value=name;
 if(fIn.value.trim()&&tIn.value.trim())run(true);else{dirty=true;showClr();endPins()}}
/* take one end off: the route goes, the other end stays pinned */
function unpick(which){runId++;(which==='from'?fIn:tIn).value='';clearRoute();state.alts=[];out.innerHTML='';drawVia();dirty=true;showClr();endPins();fit()}
/* the × beside a pin keeps the same size on screen at any zoom */
/* each end of the trip is a pin with an × in it: the start dark, the end red. Clicking the pin takes that end off.
   It keeps the same size on screen at any zoom. */
/* the outline drawn around an end: it hugs the interchange symbol (or a small dot where there is none),
   so exit numbers and names under it stay readable */
const markBox=(p,id)=>{const n=id!=null?NODES[id]:null;const b=n&&n.marker&&MARKPRIM[n.marker]?primBox(MARKPRIM[n.marker]):null;return b||[p[0]-5,p[1]-5,10,10]};
function endMark(p,id,which,cls){const [x,y,w,h]=markBox(p,id),pd=5,dot=!(id!=null&&NODES[id].marker);
 return `<g class="${cls}${which==='to'?' end':''}">${dot?`<circle class="dot" cx="${p[0]}" cy="${p[1]}" r="5"/>`:''}<rect class="ol" x="${x-pd}" y="${y-pd}" width="${w+pd*2}" height="${h+pd*2}" rx="${Math.min(w,h)/2+pd}" vector-effect="non-scaling-stroke"/></g>`}
/* each end of the trip: an outline (dark for the start, red for the end) and a small × just off its top right corner
   that takes that end off. The × keeps the same size on screen at any zoom. */
function XPIN(p,which,id){const [x,y,w,h]=markBox(p,id),pd=5;const b=[x-pd,y-pd,x+w+pd,y+h+pd];
 return endMark(p,id,which,'endm')+`<g class="pinx${which==='to'?' end':''}" data-end="${which}" data-b="${b.join(',')}" role="button" aria-label="Remove ${which==='from'?'start':'destination'}"><circle r="7.5"/><path d="M-2.6 -2.6L2.6 2.6M2.6 -2.6L-2.6 2.6"/></g>`}
/* the × sits just off a corner of its outline, on whichever corner covers no label, number or symbol at this zoom */
let BOXES=null;const boxes=()=>BOXES||(BOXES=[...art.querySelectorAll('text,.sh,.mk,.dest')].map(e=>{try{const b=e.getBBox();return b.width?[b.x,b.y,b.x+b.width,b.y+b.height]:null}catch(_){return null}}).filter(Boolean));
function sizeX(){const sc=NARROW.matches&&V.k<0.4?0.75:1,k=V.k/sc,r=10/k;for(const g of world.querySelectorAll('.pinx')){const [x0,y0,x1,y1]=g.dataset.b.split(',').map(Number);
 const C=[[x1+r*.75,y0-r*.75],[x0-r*.75,y0-r*.75],[x1+r*.75,y1+r*.75],[x0-r*.75,y1+r*.75]];
 const hit=([cx,cy])=>boxes().some(([a,b,c,d])=>cx+r>a&&cx-r<c&&cy+r>b&&cy-r<d&&!(a>=x0-1&&c<=x1+1&&b>=y0-1&&d<=y1+1));
 const [cx,cy]=C.find(c=>!hit(c))||C[0];g.setAttribute('transform',`translate(${cx} ${cy}) scale(${1/k})`)}}
/* pins for ends chosen without a trip yet */
function endPins(){pinsG.innerHTML='';for(const [i,which] of [[fIn,'from'],[tIn,'to']]){const p=exact(i.value);if(!p||!p.nodes.length)continue;const n=NODES[p.nodes[0]];
 pinsG.insertAdjacentHTML('beforeend',XPIN([n.x,n.y],which,n.id))}sizeX()}

/* ---------- route UI ---------- */
const fIn=document.getElementById('from'),tIn=document.getElementById('to'),trk=document.getElementById('truck'),out=document.getElementById('out');
function setEnd(which,name){(which==='from'?fIn:tIn).value=name;closeCard();dirty=true;showClr();(which==='from'?tIn:fIn).value?run(true):(which==='from'?tIn:fIn).focus()}
document.getElementById('swap').onclick=()=>{[fIn.value,tIn.value]=[tIn.value,fIn.value];if(fIn.value.trim()&&tIn.value.trim())run();else endPins()};
/* the → search button turns into a × once a trip is showing; editing either box turns it back */
const goB=document.getElementById('go');let dirty=false,xDown=false;
const showClr=()=>{const x=!dirty&&(!!state.route||out.innerHTML.trim()!=='');goB.classList.toggle('x',x);goB.type=x?'button':'submit';goB.setAttribute('aria-label',x?'Clear both boxes and reset the map':'Show the way');goB.title=x?'Clear':''};
function resetAll(){runId++;state.optOpen=false;fIn.value='';tIn.value='';pref.via=null;pref.avoid.clear();state.trip=null;state.spot=null;clearRoute();unspot();state.alts=[];out.innerHTML='';drawVia();closeCard();fit();dirty=false;showClr();fIn.focus()}
/* a blur-triggered search can flip the button mid-click; that same click must not clear */
goB.addEventListener('pointerdown',()=>{xDown=goB.classList.contains('x')});
goB.addEventListener('click',e=>{if(goB.classList.contains('x')){e.preventDefault();if(xDown||e.detail===0)resetAll()}xDown=false});
[fIn,tIn].forEach(i=>i.addEventListener('input',()=>{dirty=true;showClr();if(!state.route)endPins()}));
new MutationObserver(showClr).observe(out,{childList:true});
document.getElementById('rform').onsubmit=e=>{e.preventDefault();run(true)};trk.onchange=()=>run();
[fIn,tIn].forEach(i=>i.addEventListener('change',()=>{if(exact(i.value))run()}));
setTimeout(()=>document.querySelector('.hint')?.classList.add('gone'),8000);
function drawVia(){const el=document.getElementById('via'),op=document.getElementById('opts'),ob=document.getElementById('optb'),pn=document.getElementById('optp');const alts=(state.alts||[]).filter(k=>k!==pref.via);
 const add=k=>`<button type="button" class="vb" data-via="${k}" title="Take ${esc(ROADS[k].full)}" aria-label="Take ${esc(ROADS[k].full)}">${shieldHTML(k,22)}<span class="pl">+</span></button>`;
 const back=k=>`<button type="button" class="vb off" data-unavoid="${k}" title="Allow ${esc(ROADS[k].full)} again" aria-label="Allow ${esc(ROADS[k].full)} again">${shieldHTML(k,22)}<span class="pl">+</span></button>`;
 el.innerHTML=alts.map(add).join('')+[...pref.avoid].map(back).join('');
 document.getElementById('none').hidden=!!(alts.length||pref.avoid.size);
 const open=!!state.optOpen&&!!state.route;pn.hidden=!open;ob.setAttribute('aria-expanded',open);document.body.classList.toggle('modding',open);
 op.hidden=!(state.route||pref.via||pref.avoid.size);ob.hidden=!state.route;
 el.querySelectorAll('[data-via]').forEach(b=>b.onclick=()=>{const k=b.dataset.via;pref.via=k;pref.avoid.delete(k);run(true)});
 el.querySelectorAll('[data-unavoid]').forEach(b=>b.onclick=()=>{pref.avoid.delete(b.dataset.unavoid);run(true)})}
document.getElementById('optb').onclick=()=>{state.optOpen=!state.optOpen;drawVia()};
/* the × that shows on each road of the trip while modifying the route (tapping the shield removes that road) */
const XB=(x,y)=>`<g class="sx" aria-hidden="true"><circle cx="${x}" cy="${y}" r="6.5"/><path d="M${x-2.4} ${y-2.4}L${x+2.4} ${y+2.4}M${x+2.4} ${y-2.4}L${x-2.4} ${y+2.4}"/></g>`;
function bindPref(){out.querySelectorAll('[data-avoid]').forEach(b=>{const f=()=>{const k=b.dataset.avoid;pref.avoid.add(k);if(pref.via===k)pref.via=null;run(true)};b.onclick=f;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
 out.querySelectorAll('.smk[data-node]').forEach(g=>{g.onclick=()=>{const n=NODES[+g.dataset.node];focus(n.x,n.y,1.8)}})}
const planEl2=null;const resolve=v=>{const f=find(v||'');if(!f)return null;if(f.p)return f.p;if(f.r)return roadEnds(f.r);return null};
const roadEnds=k=>{const r=ROADS[k];const e=r.nodes.filter(o=>o.n.end||o.n.dest).map(o=>o.n.id);return {name:r.full,nodes:e.length?e:r.nodes.map(o=>o.n.id)}};
const exact=v=>{const q=(v||'').trim().toLowerCase();if(!q)return null;for(const [k,p] of PL)if(k.toLowerCase()===q)return p;for(const k in ROADS)if(ROADS[k].full.toLowerCase()===q)return roadEnds(k);return null};
async function resolveAny(v,noPk){const e=exact(v);if(e)return e;
 if(CANGEO&&/\d|,|\b(rd|road|st|street|ave|avenue|ln|lane|dr|drive|blvd|pl|ct|hwy|ny|tpke|turnpike)\b/i.test(v)){const g=await geocode(v.trim());const nr=nearestRoad([g.lat,g.lon],noPk);if(!nr)return null;
   const r=ROADS[nr.road];const px=nr.a.x+(nr.b.x-nr.a.x)*nr.u,py=nr.a.y+(nr.b.y-nr.a.y)*nr.u;
   const nodes=nr.u<0.15?[nr.a.id]:nr.u>0.85?[nr.b.id]:[nr.a.id,nr.b.id];
   const cand=NODES.filter(n=>n.geo&&[...n.roads].some(k=>!(noPk&&ROADS[k].type==='p'))).map(n=>({n,d:KM([g.lat,g.lon],n.geo)})).filter(o=>o.d<9).sort((x,y)=>x.d-y.d).slice(0,10);
   const cost={};for(const o of cand)cost[o.n.id]=o.d*18*2.5;for(const id of nodes)cost[id]=Math.min(cost[id]??1e9,(nr.d+alongKm(nr,id))*18*2.5+18);
   return {name:g.label||v,nodes:[...new Set([...nodes,...cand.map(o=>o.n.id)])],cost,addr:{label:g.label||v,road:nr.road,d:nr.d,pt:[px,py],prec:g.precision}}}
 const f=resolve(v);if(f)return f;
 if(CANGEO){try{const g=await geocode(v.trim());const nr=nearestRoad([g.lat,g.lon],noPk);if(nr){const px=nr.a.x+(nr.b.x-nr.a.x)*nr.u,py=nr.a.y+(nr.b.y-nr.a.y)*nr.u;const nodes=nr.u<0.15?[nr.a.id]:nr.u>0.85?[nr.b.id]:[nr.a.id,nr.b.id];const cost={};for(const id of nodes)cost[id]=(nr.d+alongKm(nr,id))*18*2.5+18;return {name:g.label||v,nodes,cost,addr:{label:g.label||v,road:nr.road,d:nr.d,pt:[px,py],prec:g.precision}}}}catch(e){}}
 return null}
function clearRoute(){state.route=null;state.drawn=null;{const e=document.getElementById('sum');if(e)e.textContent=''}routeG.innerHTML='';pinsG.innerHTML='';document.body.classList.remove('routing','spotting');for(const r in roadEls)roadEls[r].classList.remove('on');for(const m in markEls)markEls[m].classList.remove('on')}
let runId=0;const pref={via:null,avoid:new Set()};
const roadOf=s=>{const f=find(s.replace(/^the\s+/i,''));return f&&f.r?f.r:null};
function intent(v){let via=null,avoid=[];v=v.replace(/\s+(?:instead of|not|avoid(?:ing)?|skip(?:ping)?)\s+(?:the\s+)?([^,;]+?)(?=\s+(?:via|using|taking|take)\s+|$)/i,(m,r)=>{const k=roadOf(r);if(k)avoid.push(k);return ''});
 v=v.replace(/\s+(?:via|using|taking|take|by way of)\s+(?:the\s+)?([^,;]+?)(?=\s+(?:instead of|not|avoid)\s+|$)/i,(m,r)=>{const k=roadOf(r);if(k)via=k;return ''});return {v:v.trim(),via,avoid}}
async function run(explicit){const id=++runId;dirty=false;
 if(!tIn.value.trim()&&/\s+to\s+/i.test(fIn.value)){const [x,...y]=fIn.value.split(/\s+to\s+/i);fIn.value=x;tIn.value=y.join(' to ')}
 const I1=intent(fIn.value),I2=intent(tIn.value);const tk=I1.v.toLowerCase()+'|'+I2.v.toLowerCase();if(state.trip&&tk!==state.trip&&tk.split('|').sort().join('|')!==state.trip.split('|').sort().join('|')){pref.via=null;pref.avoid.clear()}state.trip=tk;if(I1.via||I2.via){pref.via=I1.via||I2.via}for(const k of [...I1.avoid,...I2.avoid])pref.avoid.add(k);
 if(I1.v!==fIn.value.trim())fIn.value=I1.v;if(I2.v!==tIn.value.trim())tIn.value=I2.v;drawVia();
 const fv=fIn.value,tv=tIn.value;if(fv.trim()&&!tv.trim()){if(explicit)tIn.focus();return}if(!fv.trim()||!tv.trim()){if(explicit)out.innerHTML=`<p class="warn">${!fv.trim()?'Add a starting place or address':'Add a destination or address'}.</p>`;return}
 const needs=!exact(fv)||!exact(tv);if(needs&&CANGEO)out.innerHTML='<p class="sm warn" style="color:var(--wt)">Finding the nearest main road…</p>';
 let A,B;try{[A,B]=await Promise.all([resolveAny(fv,trk.checked),resolveAny(tv,trk.checked)])}catch(e){if(id!==runId)return;clearRoute();state.alts=[];drawVia();out.innerHTML=`<p class="warn">${e&&e.code==='not_granted'?'Address lookup needs permission to ask Claude. Pick a place from the list instead.':e&&e.code==='rate_limited'?'Too many lookups just now. Try again in a minute.':e&&(e.code==='network'||e.code==='noapi')?'Address lookup isn’t available right now. Pick a place from the list instead.':'Couldn’t place that address on Long Island. Try adding the town, or pick a place from the list.'}</p>`;return}
 if(id!==runId)return;
 if(!A||!B){clearRoute();state.alts=[];drawVia();out.innerHTML=`<p class="warn">${!A?'Couldn’t find the start':'Couldn’t find the destination'}. ${CANGEO?'Try adding the town, or pick':'Pick'} a place from the list.</p>`;return}
 if(A.nodes.some(n=>B.nodes.includes(n))){clearRoute();state.alts=[];drawVia();out.innerHTML='<p class="warn">You’re already there.</p>';return}
 const legs=route(A.nodes,B.nodes,trk.checked,A.cost||{},B.cost||{},{via:pref.via,avoid:pref.avoid});clearRoute();
 if(!legs){document.getElementById('sum').textContent='';out.innerHTML=`<p class="warn">No way there on this map${pref.via?` by way of ${esc(ROADS[pref.via].full)}`:''}${pref.avoid.size?` without ${[...pref.avoid].map(k=>esc(ROADS[k].full)).join(' or ')}`:''}${trk.checked?' without parkways':''}.</p>`;state.alts=[];drawVia();document.getElementById('opts').hidden=false;return}
 state.route=legs;document.body.classList.add('routing');closeCard();
 let svgR='',pts=[];const used=new Set();let km=0;
 const startN=legs[0].a,endN=legs[legs.length-1].b;

 let rCas='',rLin='';legs.forEach(L=>{if(L.ramp){rCas+=`<path class="rcase" d="${L.ramp.d}" style="stroke-width:15"/>`;rLin+=`<path class="rline" d="${L.ramp.d}" style="stroke:#5f5a54;stroke-width:6"/>`;return}
  const r=ROADS[L.road];used.add(L.road);const seg=sub(r,L.t0,L.t1);pts.push(...seg);const d='M'+seg.map(p=>p.join(' ')).join(' L');
  const ga=NODES[L.a].geo,gb=NODES[L.b].geo;if(ga&&gb)km+=KM(ga,gb);
  rCas+=`<path class="rcase" d="${d}" style="stroke-width:${r.w+8}"/>`;rLin+=`<path class="rline" d="${d}" style="stroke:${r.color};stroke-width:${r.w+2}"/>`});
 // outline first, then the coloured line, then the interchange symbols where you change roads, so the route reads cleanly over everything
 svgR=rCas+rLin+[...new Set(legs.flatMap(L=>[L.a,L.b]))].map(n=>NODES[n]&&NODES[n].marker&&markEls[NODES[n].marker]&&!markEls[NODES[n].marker].classList.contains('mkD')?markEls[NODES[n].marker].outerHTML.replace('class="mk ','class="mkc ').replace(/ tabindex="0"| role="button"/g,''):'').join('');
 // other roads worth offering: ones that give a real route, not much longer, and change the trip
 const alts=[];const sig=ls=>ls.filter(L=>!L.ramp).map(L=>L.road).join('>');const seen=new Set([sig(legs)]);
 for(const k of Object.keys(SHIELD)){if(used.has(k)||pref.avoid.has(k)||(trk.checked&&ROADS[k].type==='p'))continue;
  const alt=route(A.nodes,B.nodes,trk.checked,A.cost||{},B.cost||{},{via:k,avoid:pref.avoid});if(!alt||alt.cost>legs.cost*1.25+60)continue;const g=sig(alt);if(seen.has(g))continue;seen.add(g);alts.push([k,alt.cost])}
 alts.sort((p,q)=>p[1]-q[1]);state.alts=alts.slice(0,3).map(p=>p[0]);state.usesPk=[...used].some(k=>ROADS[k].type==='p');
 const changes=legs.length-1-legs.filter(L=>L.ramp).length*0;state.drawn={legs,A,B};drawStrip();document.getElementById('sum').textContent=`${changes?changes+' change'+(changes>1?'s':''):'no changes'}${km?` · about ${Math.round(MI(km))} mi`:''}`;
 drawVia();
 const flat=[];legs.forEach(L=>{if(!L.ramp)flat.push(...sub(ROADS[L.road],L.t0,L.t1))});
 const motion=flat.length?'M'+flat.map(p=>p.join(' ')).join(' L'):'';
 routeG.innerHTML=svgR+(motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches?`<circle r="6" class="car"><animateMotion dur="${Math.max(2.5,flat.length*0.35)}s" repeatCount="indefinite" path="${motion}"/></circle>`:'');
 for(const r in roadEls)roadEls[r].classList.toggle('on',used.has(r));setEx(used);
 const onIds=new Set();legs.forEach(L=>{onIds.add(L.a);onIds.add(L.b)});for(const m in markEls)markEls[m].classList.toggle('on',onIds.has(MARK[m].id));art.querySelectorAll('.dest').forEach(d=>d.classList.toggle('on',(DESTS[d.dataset.d]||[]).some(n=>onIds.has(n.id))));
 const a=NODES[startN],b=NODES[endN];const pa=A.addr?A.addr.pt:[a.x,a.y],pb=B.addr?B.addr.pt:[b.x,b.y];
 const stub=(p,n)=>Math.hypot(p[0]-n.x,p[1]-n.y)>3?`<line class="stub" x1="${p[0]}" y1="${p[1]}" x2="${n.x}" y2="${n.y}"/>`:'';

 pinsG.innerHTML=stub(pa,a)+stub(pb,b)+XPIN(pa,'from',A.addr?null:startN)+XPIN(pb,'to',B.addr?null:endN);sizeX();
 fit()}

/* ---------- the trip as a strip map: the map's own lines, exits and interchange symbols, laid out horizontally ---------- */
const EXCLS={lie:0,nsp:1,ssp:3},SHOWPASS=false;
const roadName=k=>{const r=ROADS[k];return k==='lie'?'Long Island Expressway':k==='ny27'?'Sunrise Highway':r.type==='p'?r.short:r.full};
function markAt(nodeId,cx,cy){const n=NODES[nodeId];if(!n||!n.marker||!MARKPRIM[n.marker])return null;const p=MARKPRIM[n.marker];const b=primBox(p);if(!b)return null;
 const pad=2,save=defs;defs='';const body=p[2].map(prim).join('');const d=defs;defs=save;const w=b[2]+pad*2,h=b[3]+pad*2;
 return {w,h,s:`<svg x="${(cx-w/2).toFixed(1)}" y="${(cy-h/2).toFixed(1)}" width="${w}" height="${h}" viewBox="${b[0]-pad} ${b[1]-pad} ${w} ${h}" overflow="visible"><defs>${d}</defs>${body}</svg>`}}
function shieldAt(k,cx,cy,px){const s=shieldHTML(k,px);if(!s)return {w:0,s:''};const w=+s.match(/width="([\d.]+)"/)[1];return {w,s:s.replace('<svg ',`<svg x="${(cx-w/2).toFixed(1)}" y="${(cy-px/2).toFixed(1)}" `)}}
const tw=(s,px,bold)=>s.length*px*(bold?0.6:0.53);
const clip=(s,n)=>s.length>n?s.slice(0,n-1).trimEnd()+'…':s;

// one chip per change: the exit you actually use, in the colour of the road it belongs to
function exitChip(n,inR,outR,cx,cy){const N=NODES[n];const road=[inR,outR].find(r=>r&&N.exits[r]);if(!road){if(!N.marker)return null;return {w:18,h:18,s:`<circle cx="${cx}" cy="${cy}" r="8" style="fill:${VC('#ffffff')};stroke:${VC(INK)}" stroke-width="2.5"/>`}}
 const ex=N.exits[road],w=Math.max(22,tw(ex,11,1)+10),h=17,c=ROADS[road].color;
 return {w,h,road,ex,s:`<rect x="${cx-w/2}" y="${cy-h/2}" width="${w}" height="${h}" rx="3" style="fill:${VC(c)};stroke:${VC(PAPER)}" stroke-width="2"/><text x="${cx}" y="${cy+4}" text-anchor="middle" class="sex">${esc(ex)}</text>`}}
const chipHalf=n=>{const N=NODES[n];const e=Object.values(N.exits);if(!e.length)return N.marker?9:0;return Math.max(...e.map(x=>Math.max(22,tw(x,11,1)+10)))/2};
function stripMap(legs,A,B){
 const LY=44,H=78,stubW=58;let x=18,o='',lines='',ex='',marks='',labs='',tops='';
 const shortName=v=>clip(String(v).split(',')[0],26);
 // start: the place in words, then a dot or the map's destination tag, then a dashed stub to the first road
 const sNode=legs[0].a,eNode=legs[legs.length-1].b;const sDest=!A.addr&&!!(DESTS[A.name]||NODES[sNode].dest&&!NODES[sNode].marker),eDest=!B.addr&&!!(DESTS[B.name]||NODES[eNode].dest&&!NODES[eNode].marker);
 const sName=A.addr?shortName(A.name):A.name,eName=B.addr?shortName(B.name):B.name;const tagW=n=>tw(n,11.5,1)+14;
 let sx=null;if(A.addr){x+=tw(sName,12.5,1)+12;sx=x;x+=stubW}else if(sDest){sx=x+tagW(A.name)/2;x+=tagW(A.name)+stubW*0.6}
 if(sx===null){const n0=NODES[sNode].names[0]||A.name;x=Math.max(x,tw(clip(n0,22),11.5)/2+8)}
 const hm=n=>chipHalf(n);
 const legW=L=>{if(L.ramp)return 46;const ga=NODES[L.a].geo,gb=NODES[L.b].geo;const km=ga&&gb?KM(ga,gb):10;const need=Math.max(hm(L.a)+hm(L.b)+shieldAt(L.road,0,0,24).w+40,tw(roadName(L.road),13,1)+24);return Math.max(need,110+Math.min(km,70)*3.6)};
 const X=[x];legs.forEach(L=>{x+=legW(L);X.push(x)});
 let ex0=null,endX=x+(B.addr||eDest?0:tw(clip(NODES[eNode].names[0]||B.name,22),11.5)/2-10);if(B.addr){ex0=x+stubW;endX=ex0+12+tw(eName,12.5,1)}else if(eDest){ex0=x+stubW*0.6+tagW(B.name)/2;endX=ex0+tagW(B.name)/2}
 // lines
 const halfMark=i=>{const n=legs[i]?legs[i].a:eNode;return Object.keys(NODES[n].exits).length?chipHalf(n)+6:(i===0||i===legs.length?2:chipHalf(n)+6)};
 legs.forEach((L,i)=>{const x0=X[i],x1=X[i+1];
  if(L.ramp){lines+=`<path d="M${x0} ${LY} L${x1} ${LY}" stroke="${PAPER}" stroke-width="9" stroke-linecap="round"/><path d="M${x0} ${LY} L${x1} ${LY}" stroke="#5f5a54" stroke-width="5" stroke-linecap="round" ${L.ramp.one?'stroke-dasharray="4 4"':''}/>`;return}
  const r=ROADS[L.road];lines+=`<path d="M${x0} ${LY} L${x1} ${LY}" style="stroke:${VC(PAPER)}" stroke-width="${r.w+4}"/><path d="M${x0} ${LY} L${x1} ${LY}" style="stroke:${VC(r.color)}" stroke-width="${r.w}"/>`;
  // the road's shield sits on its own line where you get on; name + direction ride just above the line beside it
  {const sh=shieldAt(L.road,0,0,24),dw=dirWord(L),nmL=roadName(L.road);const mid=(x0+x1)/2,sx=mid-sh.w/2;
  tops+=`<g class="shb" data-avoid="${L.road}" role="button" tabindex="0" aria-label="${esc(r.full)}, ${dw}. Avoid this road."><title>${esc(r.full)} · tap to take it off the route</title><rect x="${sx-2}" y="${LY-13}" width="${sh.w+4}" height="26" rx="3" style="fill:${VC(PAPER)}"/>${shieldAt(L.road,mid,LY,24).s}${XB(mid,LY-Math.max(r.w/2,14)-28)}<text x="${mid}" y="${LY-Math.max(r.w/2,14)-6}" text-anchor="middle" class="sname">${esc(nmL)}</text><text x="${mid}" y="${LY+25}" text-anchor="middle" class="sdir">${dw}</text></g>`}
  if(SHOWPASS){
  // interchanges passed through
  for(const on of r.nodes){if(on.t<=lo+3||on.t>=hi-3||on.n.id===L.a||on.n.id===L.b)continue;const px=x0+(on.t-L.t0)/(L.t1-L.t0)*(x1-x0);const m=markAt(on.n.id,px,LY);
   if(m){if(placed.some(([a,b])=>px+m.w/2>a-4&&px-m.w/2<b+4))continue;placed.push([px-m.w/2-4,px+m.w/2+4]);marks+=`<g class="smk" data-node="${on.n.id}" opacity=".9"><title>${esc(on.n.names[0]||'Interchange')}</title>${m.s}</g>`;
    const nm2=on.n.names[0];if(nm2){const w2=tw(nm2,9.5);labs+=`<text x="${px}" y="${LY+m.h/2+12}" class="c16" text-anchor="middle" data-w="${w2}">${esc(nm2)}</text>`}}
   else if(!EXCLS[L.road]&&on.n.names[0]){/* town tick on a route */}}
  }
  if(SHOWPASS&&EXCLS[L.road]!==undefined){const cl=EXCLS[L.road];for(const e of FAINT[L.road]){if(e.t<=lo+6||e.t>=hi-6)continue;const px=x0+(e.t-L.t0)/(L.t1-L.t0)*(x1-x0),w=tw(e.n,9,1)+8;
   if(placed.some(([a,b])=>px+w/2>a&&px-w/2<b))continue;placed.push([px-w/2-3,px+w/2+3]);ex+=`<text x="${px.toFixed(1)}" y="${LY+3.3}" class="c${cl}" text-anchor="middle">${esc(e.n)}</text>`}}
 });
 // stubs, dots and tags at the two ends
 const dot=(cx,end)=>`<circle cx="${cx}" cy="${LY}" r="8" class="spin${end?' end':''}"/>`;
 const tag=(cx,name)=>{const w=tagW(name);return `<rect x="${cx-w/2}" y="${LY-11}" width="${w}" height="22" rx="3" style="fill:${VC(TAG)}"/><text x="${cx}" y="${LY+4}" class="tagt" style="fill:${VC('#ffffff')}">${esc(name)}</text>`};
 const stub=(xa,xb,mi)=>`<line x1="${xa}" y1="${LY}" x2="${xb}" y2="${LY}" class="sstub"/>${mi?`<text x="${(xa+xb)/2}" y="${LY-10}" class="sml" text-anchor="middle">${mi}</text>`:''}`;
 const miles=v=>v.addr&&MI(v.addr.d)>=0.3?'≈'+MI(v.addr.d).toFixed(1)+' mi':'';
 if(A.addr)o+=stub(sx,X[0]-halfMark(0)+4,miles(A))+dot(sx)+`<text x="${sx-13}" y="${LY+4.5}" class="send" text-anchor="end">${esc(sName)}</text>`;
 else if(sDest)o+=stub(sx+tagW(A.name)/2,X[0]-halfMark(0)+4,'')+tag(sx,A.name);
 const XL=X[X.length-1];
 if(B.addr)o+=stub(XL+halfMark(legs.length)-4,ex0,miles(B))+dot(ex0,1)+`<text x="${ex0+13}" y="${LY+4.5}" class="send">${esc(eName)}</text>`;
 else if(eDest)o+=stub(XL+halfMark(legs.length)-4,ex0-tagW(B.name)/2,'')+tag(ex0,B.name);
 // junction markers + names
 const jn=[legs[0].a,...legs.map(L=>L.b)];let jl='';
 jn.forEach((n,i)=>{const cx=X[i],N=NODES[n];const inR=i>0?[...legs.slice(0,i)].reverse().find(L=>!L.ramp)?.road:null,outR=legs.slice(i).find(L=>!L.ramp)?.road;const edge=(i===0&&(A.addr||sDest))||(i===jn.length-1&&(B.addr||eDest));let m=exitChip(n,inR,outR,cx,LY);if(m&&!m.road&&edge)m=null;
  if(m)marks+=`<g class="smk" data-node="${n}" role="button" tabindex="0"><title>${esc((N.names[0]||'Interchange')+(m.road?' · '+ROADS[m.road].short+' exit '+m.ex:''))}</title>${m.s}</g>`;
  else if(!(i===0&&(A.addr||sDest))&&!(i===jn.length-1&&(B.addr||eDest)))marks+=`<circle cx="${cx}" cy="${LY}" r="9" style="fill:${VC('#ffffff')};stroke:${VC(INK)}" stroke-width="2.5"/>`;
  let name=N.names[0]||N.dest||'';if(i===0&&!A.addr&&!sDest&&!N.names[0])name=A.name;if(i===jn.length-1&&!B.addr&&!eDest&&!N.names[0])name=B.name;
  if(name&&!(i===0&&sDest)&&!(i===jn.length-1&&eDest)){const y=LY+(m?m.h/2:10)+15;jl+=`<text x="${cx}" y="${y}" class="sjn" text-anchor="middle">${esc(clip(name,22))}</text>`}});
 // keep intermediate names only where they don't hit junction names
 const W=endX+18;const car=matchMedia('(prefers-reduced-motion: reduce)').matches?'':`<circle r="5" class="scar"><animateMotion dur="${Math.max(3,(endX-18)/160)}s" repeatCount="indefinite" path="M${A.addr?sx:X[0]} ${LY} L${B.addr?ex0:XL} ${LY}"/></circle>`;
 return {W,H,s:`<svg class="strip" viewBox="0 0 ${W} ${H}" data-w="${W}" role="img" aria-label="Route strip map">${o}${lines}${ex}${car}${marks}${tops}<g class="slabs">${labs}</g>${jl}</svg>`}}
/* phone: the same strip, turned to run down the screen */
function stripMapV(legs,A,B){
 const LX=34,W=Math.max(280,Math.min(out.clientWidth||340,560));let y=12,lines='',marks='',labs='',o='';
 const shortName=v=>clip(String(v).replace(/,\s*(NY|New York).*$/i,''),30);
 const sNode=legs[0].a,eNode=legs[legs.length-1].b;const sDest=!A.addr&&!!(DESTS[A.name]||NODES[sNode].dest&&!NODES[sNode].marker),eDest=!B.addr&&!!(DESTS[B.name]||NODES[eNode].dest&&!NODES[eNode].marker);
 const tagW=n=>tw(n,11.5,1)+14;
 let sy=null;if(A.addr||sDest){sy=y+11;y=sy+46}else y+=8;
 const legH=L=>{if(L.ramp)return 36;const ga=NODES[L.a].geo,gb=NODES[L.b].geo;const km=ga&&gb?KM(ga,gb):10;return 84+Math.min(km,70)*1.1};
 const Y=[y];legs.forEach(L=>{y+=legH(L);Y.push(y)});const YL=Y[Y.length-1];
 let ey=null;if(B.addr||eDest){ey=YL+46;y=ey+16}else y+=16;
 const half=n=>{const N=NODES[n];return Object.keys(N.exits).length?11:2};
 legs.forEach((L,i)=>{const y0=Y[i],y1=Y[i+1];
  if(L.ramp){lines+=`<path d="M${LX} ${y0} L${LX} ${y1}" style="stroke:${VC(PAPER)}" stroke-width="9"/><path d="M${LX} ${y0} L${LX} ${y1}" stroke="#5f5a54" stroke-width="5" ${L.ramp.one?'stroke-dasharray="4 4"':''}/>`;return}
  const r=ROADS[L.road];lines+=`<path d="M${LX} ${y0} L${LX} ${y1}" style="stroke:${VC(PAPER)}" stroke-width="${r.w+4}"/><path d="M${LX} ${y0} L${LX} ${y1}" style="stroke:${VC(r.color)}" stroke-width="${r.w}"/>`;
  const mid=(y0+y1)/2,sh=shieldAt(L.road,0,0,22);
  labs+=`<g class="shb" data-avoid="${L.road}" role="button" tabindex="0" aria-label="${esc(r.full)}, ${dirWord(L)}. Avoid this road."><title>${esc(r.full)} · tap to take it off the route</title><rect x="${LX-sh.w/2-2}" y="${mid-12}" width="${sh.w+4}" height="24" rx="3" style="fill:${VC(PAPER)}"/>${shieldAt(L.road,LX,mid,22).s}${XB(LX+sh.w/2+3,mid-13)}<text x="${LX+sh.w/2+12}" y="${mid-1}" class="sname">${esc(roadName(L.road))}</text><text x="${LX+sh.w/2+12}" y="${mid+14}" class="sdir">${dirWord(L)}</text></g>`});
 const jn=[legs[0].a,...legs.map(L=>L.b)];
 jn.forEach((n,i)=>{const N=NODES[n],cy=Y[i];const inR=i>0?[...legs.slice(0,i)].reverse().find(L=>!L.ramp)?.road:null,outR=legs.slice(i).find(L=>!L.ramp)?.road;
  const edge=(i===0&&(A.addr||sDest))||(i===jn.length-1&&(B.addr||eDest));let m=exitChip(n,inR,outR,LX,cy);if(m&&!m.road&&edge)m=null;
  if(m)marks+=`<g class="smk" data-node="${n}" role="button" tabindex="0"><title>${esc(N.names[0]||'Interchange')}</title>${m.s}</g>`;
  let name=N.names[0]||'';if(i===0&&!A.addr&&!sDest&&!name)name=A.name;if(i===jn.length-1&&!B.addr&&!eDest&&!name)name=B.name;
  if(name&&!(i===0&&sDest)&&!(i===jn.length-1&&eDest))labs+=`<text x="${LX+(m?m.w/2:10)+10}" y="${cy+4.5}" class="sjn">${esc(clip(name,30))}</text>`});
 const vstub=(ya,yb,mi)=>`<line x1="${LX}" y1="${ya}" x2="${LX}" y2="${yb}" class="sstub"/>${mi?`<text x="${LX+14}" y="${(ya+yb)/2+4}" class="sml">${mi}</text>`:''}`;
 const miles=v=>v.addr&&MI(v.addr.d)>=0.3?'≈'+MI(v.addr.d).toFixed(1)+' mi':'';
 const tag=(cy,name)=>{const w=tagW(name);return `<rect x="${LX-11}" y="${cy-11}" width="${w}" height="22" rx="3" style="fill:${VC(TAG)}"/><text x="${LX-11+w/2}" y="${cy+4}" class="tagt" style="fill:${VC('#ffffff')}">${esc(name)}</text>`};
 if(A.addr)o+=vstub(sy,Y[0]-half(sNode),miles(A))+`<circle cx="${LX}" cy="${sy}" r="8" class="spin"/><text x="${LX+16}" y="${sy+4.5}" class="send">${esc(shortName(A.name))}</text>`;
 else if(sDest)o+=vstub(sy+11,Y[0]-half(sNode),'')+tag(sy,A.name);
 if(B.addr)o+=vstub(YL+half(eNode),ey,miles(B))+`<circle cx="${LX}" cy="${ey}" r="8" class="spin end"/><text x="${LX+16}" y="${ey+4.5}" class="send">${esc(shortName(B.name))}</text>`;
 else if(eDest)o+=vstub(YL+half(eNode),ey-11,'')+tag(ey,B.name);
 const car=matchMedia('(prefers-reduced-motion: reduce)').matches?'':`<circle r="4.5" class="scar"><animateMotion dur="${Math.max(3,(YL-Y[0])/120)}s" repeatCount="indefinite" path="M${LX} ${Y[0]} L${LX} ${YL}"/></circle>`;
 return {s:`<svg class="strip vstrip" viewBox="0 0 ${W} ${y}" width="${W}" height="${y}" role="img" aria-label="Route strip map">${o}${lines}${car}${marks}${labs}</svg>`}}
/* phone: north-up route diagram. The line turns the way you drive; labels are placed by rule and never overlap. */
const _cv=document.createElement('canvas').getContext('2d');
const mtw=(s,px,style)=>{_cv.font=`${style||''} ${px}px Arimo, Arial, sans-serif`;return _cv.measureText(s).width};
function stripCompass(legs,A,B,W){W=W||Math.min(out.clientWidth||360,520);const DV={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0]};
 const boxes=[],els={line:'',top:'',lab:''};let minY=Infinity,maxY=-Infinity;const PADX=6;
 const hit=(a,b)=>a[0]<b[2]+2&&a[2]>b[0]-2&&a[1]<b[3]+2&&a[3]>b[1]-2;const free=r=>r[0]>=PADX&&r[2]<=W-PADX&&!boxes.some(b=>hit(r,b));const take=r=>{boxes.push(r);minY=Math.min(minY,r[1]);maxY=Math.max(maxY,r[3])};
 const sNode=legs[0].a,eNode=legs[legs.length-1].b;const sDest=!A.addr&&!!(DESTS[A.name]||NODES[sNode].dest&&!NODES[sNode].marker),eDest=!B.addr&&!!(DESTS[B.name]||NODES[eNode].dest&&!NODES[eNode].marker);
 const D=legs.map(L=>DV[dirWord(L)]);
 // geometry: lengths evened out, lightly weighted by miles; ramps are short
 const lens=legs.map(L=>{if(L.ramp)return .28;const ga=NODES[L.a].geo,gb=NODES[L.b].geo;const mi=ga&&gb?MI(KM(ga,gb)):6;return .8+.2*Math.min(mi,40)/40});
 const pts=[[0,0]];legs.forEach((L,i)=>pts.push([pts[i][0]+D[i][0]*lens[i],pts[i][1]+D[i][1]*lens[i]]));
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys);
 const bw=W-140,bh=Math.max(130,Math.min(300,(innerHeight||800)*.46-140));const s=Math.min(bw/Math.max(.01,maxx-minx),bh/Math.max(.01,maxy-miny),170);
 const ox=70+(bw-(maxx-minx)*s)/2-minx*s,oy=60-miny*s;const Q=pts.map(p=>[ox+p[0]*s,oy+p[1]*s]);
 const rw=L=>L.ramp?5:ROADS[L.road].w,rc=L=>L.ramp?'#5f5a54':ROADS[L.road].color;
 for(const pass of [0,1])legs.forEach((L,i)=>{const w=pass?rw(L):rw(L)+4,e=pass?w/2:rw(L)/2+2,[a,b]=[Q[i],Q[i+1]];const r=a[1]===b[1]?[Math.min(a[0],b[0])-e,a[1]-w/2,Math.abs(b[0]-a[0])+2*e,w]:[a[0]-w/2,Math.min(a[1],b[1])-e,w,Math.abs(b[1]-a[1])+2*e];
  els.line+=`<rect x="${r[0].toFixed(1)}" y="${r[1].toFixed(1)}" width="${r[2].toFixed(1)}" height="${r[3].toFixed(1)}" style="fill:${VC(pass?rc(L):PAPER)}"/>`;if(!pass)take([r[0],r[1],r[0]+r[2],r[1]+r[3]])});
 // exit chips (or rings) where you change
 const jn=[legs[0].a,...legs.map(L=>L.b)];const CH=[];
 jn.forEach((n,i)=>{const [x,y]=Q[i];const inR=i>0?[...legs.slice(0,i)].reverse().find(L=>!L.ramp)?.road:null,outR=legs.slice(i).find(L=>!L.ramp)?.road;const edge=(i===0&&(A.addr||sDest))||(i===jn.length-1&&(B.addr||eDest));
  let m=exitChip(n,inR,outR,x,y);if(m&&!m.road&&edge)m=null;CH[i]=m;if(m){els.top+=`<g class="smk" data-node="${n}">${m.s}</g>`;take([x-m.w/2-2,y-m.h/2-2,x+m.w/2+2,y+m.h/2+2])}});
 // ends
 const tagW=n=>mtw(n,11.5,'bold')+14;
 const stubSeg=(a,b)=>{els.line+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="sstub"/>`;take([Math.min(a[0],b[0])-3,Math.min(a[1],b[1])-3,Math.max(a[0],b[0])+3,Math.max(a[1],b[1])+3])};
 const tagAt=(x,y,name)=>{const w=tagW(name);els.top+=`<rect x="${x}" y="${y}" width="${w}" height="22" rx="3" style="fill:${VC(TAG)}"/><text x="${x+w/2}" y="${y+15}" class="tagt" style="fill:${VC('#ffffff')}">${esc(name)}</text>`;take([x-2,y-2,x+w+2,y+24])};
 const endTag=(p,d,name)=>{const w=tagW(name);let a=[p[0]+d[0]*10,p[1]+d[1]*10],b=[p[0]+d[0]*30,p[1]+d[1]*30];let tx=d[0]>0?b[0]+2:d[0]<0?b[0]-2-w:b[0]-11,ty=d[1]>0?b[1]+2:d[1]<0?b[1]-24:b[1]-11;
  if(tx<PADX||tx+w>W-PADX){a=[p[0],p[1]+10];b=[p[0],p[1]+30];tx=Math.min(W-PADX-w,Math.max(PADX,p[0]-11));ty=b[1]+2}stubSeg(a,b);tagAt(tx,ty,name)};
 const endDot=(p,d,name,mi,end)=>{const a=[p[0]+d[0]*44,p[1]+d[1]*44];stubSeg([p[0]+d[0]*10,p[1]+d[1]*10],a);els.top+=`<circle cx="${a[0]}" cy="${a[1]}" r="8" class="spin${end?' end':''}"/>`;take([a[0]-9,a[1]-9,a[0]+9,a[1]+9]);
  const w=mtw(name,12.5,'bold');for(const [x,y] of [[a[0]+14,a[1]-8],[a[0]-14-w,a[1]-8],[a[0]-w/2,a[1]+12],[a[0]-w/2,a[1]-28]]){const r=[x,y,x+w,y+16];if(free(r)){els.lab+=`<text x="${x}" y="${y+12}" class="send">${esc(name)}</text>`;take(r);break}}
  if(mi){const m=[(a[0]+p[0])/2,(a[1]+p[1])/2],w2=mtw(mi,9,'italic');const r=d[1]?[m[0]+8,m[1]-6,m[0]+8+w2,m[1]+5]:[m[0]-w2/2,m[1]-16,m[0]+w2/2,m[1]-5];if(free(r)){els.lab+=`<text x="${r[0]}" y="${r[3]-1}" class="scap" style="font-size:9px">${mi}</text>`;take(r)}}};
 const miles=v=>v.addr&&MI(v.addr.d)>=0.3?'≈'+MI(v.addr.d).toFixed(1)+' mi':'';const shortName=v=>clip(String(v).split(',')[0],24);
 const d0=D[0],dn=D[D.length-1];
 if(B.addr)endDot(Q[Q.length-1],dn,shortName(B.name),miles(B),1);else if(eDest)endTag(Q[Q.length-1],dn,B.name);
 if(A.addr)endDot(Q[0],[-d0[0],-d0[1]],shortName(A.name),miles(A),0);else if(sDest)endTag(Q[0],[-d0[0],-d0[1]],A.name);
 // north–south roads: shield on the line, name beside, tiny direction under it
 legs.forEach((L,i)=>{if(L.ramp)return;const a=Q[i],b=Q[i+1];if(a[1]===b[1])return;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],sh=shieldAt(L.road,0,0,22),dw=dirWord(L).toUpperCase();
  const sb=[m[0]-sh.w/2-4,m[1]-14,m[0]+sh.w/2+4,m[1]+14];els.top+=`<g class="shb" data-avoid="${L.road}"><title>${esc(ROADS[L.road].full)} · tap to take it off the route</title><rect x="${m[0]-sh.w/2-2}" y="${m[1]-12}" width="${sh.w+4}" height="24" rx="3" style="fill:${VC(PAPER)}"/>${shieldAt(L.road,m[0],m[1],22).s}${XB(m[0]+sh.w/2+3,m[1]-13)}</g>`;take(sb);
  const nm=roadName(L.road),nw=mtw(nm,13,'bold');for(const side of [1,-1]){const x=side>0?m[0]+sh.w/2+10:m[0]-sh.w/2-10-nw;const r=[x-2,m[1]-16,x+nw+2,m[1]+14];if(free(r)){els.lab+=`<text x="${x}" y="${m[1]-3}" class="sname">${esc(nm)}</text><text x="${side>0?x:x+nw}" y="${m[1]+10}" class="scap" text-anchor="${side>0?'start':'end'}">${dw}</text>`;take(r);break}}});
 // place names: on the outside of a corner; straight through, above and reading forward
 jn.forEach((n,i)=>{const N=NODES[n];let name=N.names[0]||'';if(i===0&&!A.addr&&!sDest&&!name)name=A.name;if(i===jn.length-1&&!B.addr&&!eDest&&!name)name=B.name;if(!name||(i===0&&(A.addr||sDest)&&!N.names[0])||(i===jn.length-1&&(eDest||B.addr)&&!N.names[0]))return;if(i===jn.length-1&&eDest)return;
  if(name===A.name&&(sDest||A.addr)||name===B.name&&(eDest||B.addr)||(i===0&&sDest&&name===NODES[sNode].dest)||(i===jn.length-1&&eDest))return;name=clip(name,22);const [x,y]=Q[i],w=mtw(name,11.5),cw=CH[i]?CH[i].w/2:9;const din=i>0?D[i-1]:null,dout=i<legs.length?D[i]:null;const f=din&&dout?[din[0]-dout[0],din[1]-dout[1]]:dout?[-dout[0],-dout[1]]:[din[0],din[1]];
  const AL=[x-cw,y-28],AR=[x+cw-w,y-28],BR=[x+cw+6,y-7],BL=[x-cw-6-w,y-7],BE=[x-w/2,y+13],BLR=[x+cw+6,y+8],BLL=[x-cw-6-w,y+8],AB=[x-w/2,y-28];
  let order;if(f[1]<0&&f[0]<0)order=[AR,BL,AL,BR,BE];else if(f[1]<0&&f[0]>0)order=[AL,BR,AR,BL,BE];else if(f[1]>0&&f[0]<0)order=[BLL,BL,BE,AR,BR];else if(f[1]>0&&f[0]>0)order=[BLR,BR,BE,AL,BL];else if(f[0]>0)order=[BR,AL,AR,BE,BL];else if(f[0]<0)order=[BL,AR,AL,BE,BR];else if(f[1]<0)order=[AB,AL,AR,BR,BL];else if(f[1]>0)order=[BE,BLR,BLL,AL,AR];else order=[AL,AR,BR,BL,BE];
  for(const [px,py] of order){const r=[px-1,py-1,px+w+1,py+14];if(free(r)){els.lab+=`<text x="${px}" y="${py+11}" class="sjn">${esc(name)}</text>`;take(r);return}}});
 // east–west roads: shield floats above its stretch with the direction over it; slides along to find room; drops below if it must
 legs.forEach((L,i)=>{if(L.ramp)return;const a=Q[i],b=Q[i+1];if(a[1]!==b[1])return;const sh=shieldAt(L.road,0,0,22),dw=dirWord(L).toUpperCase(),cw=mtw(dw,7.5,'italic'),hw=Math.max(sh.w,cw)/2;const lo=Math.min(a[0],b[0]),hi=Math.max(a[0],b[0]),r=ROADS[L.road];
  const cands=[];for(let f=.5;f<=1.0001;f+=.0625){cands.push(lo+(hi-lo)*f);cands.push(lo+(hi-lo)*(1-f))}const lt=a[1]-(r.w+7)/2,lb=a[1]+(r.w+7)/2;
  const put=(cx,sy,cy)=>{els.top+=`<g class="shb" data-avoid="${L.road}"><title>${esc(ROADS[L.road].full)} · tap to take it off the route</title>${shieldAt(L.road,cx,sy,22).s}${XB(cx+sh.w/2+2,sy-12)}</g>`;els.lab+=`<text x="${cx}" y="${cy}" class="scap" text-anchor="middle">${dw}</text>`};
  for(const cx of cands){const rr=[cx-hw-2,lt-40,cx+hw+2,lt-4];if(free(rr)){put(cx,lt-17,lt-31);take(rr);return}}
  for(const cx of cands){const rr=[cx-hw-2,lb+4,cx+hw+2,lb+42];if(free(rr)){put(cx,lb+17,lb+38);take(rr);return}}
  // no room above or below: the shield sits on its own line (north-up already says which way)
  {const cx=(lo+hi)/2;els.top+=`<g class="shb" data-avoid="${L.road}"><title>${esc(ROADS[L.road].full)} · tap to take it off the route</title><rect x="${cx-sh.w/2-2}" y="${a[1]-12}" width="${sh.w+4}" height="24" rx="3" style="fill:${VC(PAPER)}"/>${shieldAt(L.road,cx,a[1],22).s}${XB(cx+sh.w/2+3,a[1]-13)}</g>`}});
 const pad=8,y0=Math.floor(minY-pad),H=Math.ceil(maxY-minY+2*pad);
 return {s:`<svg class="strip cstrip" viewBox="0 ${y0} ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Route diagram">${els.line}${els.top}${els.lab}</svg>`}}

/* The trip strip always fits the width it has. Narrow windows (the same breakpoint as the phone header in shell.html),
   and trips too long to read at STRIP_MIN scale, get the north-up phone diagram instead. */
const STRIP_MIN=0.72;
function drawStrip(){const t=state.drawn;if(!t)return;const {legs,A,B}=t;
 let sm=NARROW.matches?null:stripMap(legs,A,B);
 if(sm){out.innerHTML=`<div class="stripw">${sm.s}</div>`;if((out.clientWidth-8)/sm.W<STRIP_MIN)sm=null}
 if(!sm)out.innerHTML=`<div class="stripw">${stripCompass(legs,A,B).s}</div>`;
 fitStrip();bindPref()}
function fitStrip(){const s=out.querySelector('.strip');if(!s||s.classList.contains('vstrip')||s.classList.contains('cstrip'))return;const W=+s.dataset.w,av=out.clientWidth-8;const k=Math.min(1,av/W);s.style.width=(W*k)+'px';s.style.height=(+s.viewBox.baseVal.height*k)+'px';
 // drop intermediate names that collide with junction names or each other
 const keep=[];s.querySelectorAll('.sjn').forEach(t=>{try{const b=t.getBBox();keep.push([b.x-6,b.x+b.width+6,b.y,b.y+b.height])}catch(e){}});
 s.querySelectorAll('.slabs text').forEach(t=>{try{const b=t.getBBox();const hit=keep.some(([a,c,y0,y1])=>b.x<c&&b.x+b.width>a&&b.y<y1&&b.y+b.height>y0);t.style.display=hit?'none':'';if(!hit)keep.push([b.x-6,b.x+b.width+6,b.y,b.y+b.height])}catch(e){}})}
let rz=0,lastOutW=0;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{if(!state.drawn||!out.firstChild)return;const w=out.clientWidth;if(w!==lastOutW){lastOutW=w;drawStrip()}})});

/* ---------- controls ---------- */
document.getElementById('zin').onclick=()=>zoomAt(1.5,W()/2,H()/2,true);
document.getElementById('zout').onclick=()=>zoomAt(1/1.5,W()/2,H()/2,true);
document.getElementById('zfit').onclick=()=>fit();
addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='+'||e.key==='=')zoomAt(1.4,W()/2,H()/2,true);else if(e.key==='-')zoomAt(1/1.4,W()/2,H()/2,true);else if(e.key==='0')fit();else if(e.key==='Escape'){closeCard();clearRoute();state.alts=[];out.innerHTML='';drawVia()}else if(e.key==='/'){e.preventDefault();fIn.focus()}});
document.querySelectorAll('[data-demo]').forEach(b=>{const go=()=>{const [f,t,tr]=b.dataset.demo.split('|');fIn.value=f;tIn.value=t;trk.checked=tr==='1';run(true)};b.onclick=go;b.onkeydown=e=>{if(e.key==='Enter')go()}});
fit(false);
state.alts=[];drawVia();
new ResizeObserver(()=>{if(autoFit)fit(false)}).observe(svg);
new MutationObserver(()=>{const busy=out.innerHTML.trim()!==''||!card.hidden;if(busy)centerHead();else headLater(0)}).observe(document.getElementById('sound'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
window.__LI={ROADS,NODES,route,DESTS,PL,stripCompass,stripMap,resolveAny,dbg:async v=>{const r=await resolveAny(v,false);return r&&{name:r.name,nodes:r.nodes,addr:r.addr&&{road:r.addr.road,d:r.addr.d}}}};
})();
