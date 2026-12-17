{
const $=id=>document.getElementById(id);
const V={cover:$('vCover'),business:$('vBusiness'),research:$('vResearch'),curiosity:$('vCuriosity')},I={cover:$('iCover')};
const ICO={air:$('icoAir'),dis:$('icoDis'),rem:$('icoRem'),mig:$('icoMig'),tur:$('icoTur'),chat:$('icoChat')};
const nfm=new Intl.NumberFormat('en-US');
const LV={d:{},trend(){const x=this.d.trends;return x&&x.temas&&x.temas[0]&&x.temas[0].tema||null},wiki(){const x=this.d.wikipedia;return x&&x.articulos&&x.articulos[0]&&x.articulos[0].titulo||null},
 sky(){const x=this.d.opensky;return x&&x.mexico!=null?nfm.format(x.mexico):null},
 quake(){const m=this.d.sismos&&this.d.sismos.mayor;return m&&m.mag?'El mayor de la semana: M'+Number(m.mag).toFixed(1)+', '+m.lugar:null},
 oa(){const p=this.d.openalex&&this.d.openalex.por_anio;return p&&p.length?p[p.length-1][1]:null},oaY(){const p=this.d.openalex.por_anio;return p[p.length-1][0]}};
async function load(){try{const r=await fetch('../data.json',{cache:'no-store'});if(r.ok){LV.d=await r.json();LV.v=(LV.v||0)+1}}catch(e){}}
load();setInterval(load,15*60e3);
const PI=Math.PI,TAU=PI*2,D2R=PI/180,sin=Math.sin,cos=Math.cos;
const COL={cy:'#3cc8ea',ice:'#9fe8ff',vio:'#a89bff',mag:'#e27bff',amb:'#ffb547',wh:'#f2f5f8',mu:'#8b95a3',up:'#35d07f',dn:'#ff6b5e',tec:'#0039A6'};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const rgba=(h,a)=>{const [r,g,b]=rgb(h);return `rgba(${r},${g},${b},${a})`};
const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`};
const SP={};
function spr(col){if(SP[col])return SP[col];const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(col,1));r.addColorStop(.18,rgba(col,.75));r.addColorStop(.45,rgba(col,.18));r.addColorStop(1,rgba(col,0));g.fillStyle=r;g.fillRect(0,0,64,64);return SP[col]=s}
function glow(c,x,y,r,col,a=1){c.globalAlpha=a;c.globalCompositeOperation='lighter';c.drawImage(spr(col),x-r,y-r,r*2,r*2);c.globalCompositeOperation='source-over';c.globalAlpha=1}
function T(c,s,x,y,font,col,al='left',halo=1){c.font=font;c.textAlign=al;if(halo){c.lineJoin='round';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.8)';c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}
const AR=(w,s)=>`${w} ${s}px Archivo, Inter, sans-serif`,IN=(w,s,i='')=>`${i} ${w} ${s}px Inter, sans-serif`;
function head(c,o,big,line,src,col){T(c,big,56,110,AR(900,82),col||'#fff');T(c,line,58,152,IN(600,26),COL.wh);T(c,src,58,184,IN(400,18),COL.mu);
 if(!o.hero){T(c,o.en,1548,66,AR(800,28),COL.cy,'right');T(c,o.q,1548,96,IN(400,18,'italic'),COL.mu,'right')}}
function stars(n,seed){const r=rng(seed);return Array.from({length:n},()=>[r()*1600,r()*900,r()*1.4+.3,r()*6])}
function drawStars(c,S,t){c.fillStyle='#fff';for(const [x,y,s,p] of S){c.globalAlpha=.25+.35*(.5+.5*sin(t*.8+p));c.fillRect(x,y,s,s)}c.globalAlpha=1}
const eq=(lon,lat)=>[100+(lon+180)/360*1400,170+(78-lat)/134*616];
function off(w,h,f){const o=document.createElement('canvas');o.width=w;o.height=h;f(o.getContext('2d'));return o}
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const LC={cur:COL.cy,neg:'#7fb2ff',con:COL.vio,mov:COL.amb,pla:COL.ice,inv:COL.mag};

const NASA=c=>T(c,'Imágenes: NASA Earth Observatory / Goddard Space Flight Center · Black Marble (Suomi NPP VIIRS)',1548,884,IN(400,14),'#8b95a3','right');
/* Regla del Monitor v2: todo lo que se mueve, cambia de tamaño o de color sale de un dato real
   de data.json (actualizar_datos.py). Si falta el dato, ese elemento no se dibuja. */
const DNR={ // Reuters Institute, Digital News Report 2026: % que confía en la mayoría de las noticias la mayor parte del tiempo
 'Kenya':68,'Nigeria':68,'Finland':63,'Denmark':55,'Norway':53,'Sweden':52,'Portugal':51,'South Africa':50,'Netherlands':49,'Thailand':47,'Germany':46,'Australia':43,'Ireland':42,'Switzerland':42,'Japan':41,'Austria':39,'Belgium':39,'India':39,'Poland':39,'Canada':37,'Brazil':36,'Chile':34,'Spain':33,'Indonesia':32,'Italy':32,'Peru':32,'Czechia':31,'Mexico':31,'Malaysia':30,'South Korea':30,'United Kingdom':30,'Croatia':29,'France':29,'Morocco':28,'Philippines':28,'Turkey':28,'Argentina':26,'Colombia':25,'Taiwan':25,'United States of America':25,'Romania':23,'Serbia':22,'Bulgaria':21,'Slovakia':19,'Greece':18,'Hungary':17};
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const ym=s=>{const [y,m]=String(s).split('-');return MES[+m-1]+' '+y};
const fM=n=>n>=1e8?nfm.format(Math.round(n/1e6))+' M':n>=1e6?(n/1e6).toFixed(1)+' M':nfm.format(Math.round(n));
const memo=f=>{let v=-1,r=null;return ()=>{if(v!==LV.v){v=LV.v;try{r=f(LV.d||{})}catch(e){r=null}}return r}};
const ok=k=>{const x=LV.d&&LV.d[k];return x&&(x.ok||x.actualizado)?x:null};
const hsh=i=>{const x=Math.sin(i*12.9898)*43758.5453;return x-Math.floor(x)}; // reparte fases de animación (no datos)
const qb=(a,m,b,u)=>(1-u)*(1-u)*a+2*(1-u)*u*m+u*u*b;

/* ---------- Carátula: mundo de noche (NASA) con temas en vivo ---------- */
function Cover(){const S=stars(260,3);
 const TP=[['cur',()=>LV.trend()&&'México busca: '+LV.trend(),'mx'],['neg',()=>'Gasto en IA: +49.5% en 2026'],['con',()=>'Confianza en noticias: 37%'],['mov',()=>{const o=ok('opensky');return o&&o.mundo?nfm.format(o.mundo)+' aviones en el aire ahora':null}],['pla',()=>{const x=ok('co2');return x&&x.ultimo?'CO₂: '+x.ultimo[1].toFixed(1)+' ppm ('+ym(x.ultimo[0])+')':null}],['inv',()=>'88% de las empresas ya usa IA'],['cur',()=>'45 inscripciones a cursos de IA por minuto'],['neg',()=>'Agentes de IA: +77.3% de gasto'],['con',()=>'10% se informa con chatbots'],['mov',()=>{const x=ok('remesas');return x&&x.millones_usd?'Remesas a México: $'+nfm.format(Math.round(x.millones_usd))+' M USD en '+ym(x.mes):null}],['pla',()=>LV.quake()],['inv',()=>LV.oa()&&nfm.format(LV.oa())+' artículos sobre IA en negocios en '+LV.oaY()],['mov',()=>LV.sky()&&LV.sky()+' aviones sobre México ahora','mx']];
 const NM={cur:'Human Curiosity Index',neg:'Future of Business Tracker',con:'Global Conversation Index',mov:'Humanity in Motion',pla:'Planet Pulse',inv:'Business Research Index'};
 const ANG=[-2.5,-.75,-.25,.85,-1.95,.3,-2.9,.55],cx=800,cy=470,R=300,k=R*1.1/387;
 const lista=memo(()=>TP.map(([l,f,sp])=>[l,f(),sp]).filter(x=>x[1]));
 return function(c,t,o){c.fillStyle='#000';c.fillRect(0,0,1600,900);drawStars(c,S,t);
  glow(c,cx,cy,R*1.8,COL.cy,.3);
  c.save();c.beginPath();c.arc(cx,cy,R,0,TAU);c.clip();
  const src=V.cover.readyState>=2?V.cover:I.cover;try{c.drawImage(src,cx-642*k,cy-360*k,1280*k,720*k)}catch(_){}
  const g=c.createRadialGradient(cx,cy,R*.8,cx,cy,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(cx-R,cy-R,R*2,R*2);c.restore();c.strokeStyle=rgba(COL.ice,.35);c.lineWidth=3;c.beginPath();c.arc(cx,cy,R+2,0,TAU);c.stroke();
  const TL=lista()||[],per=2.6,life=7.8,kk=Math.floor(t/per);
  for(let m=kk-2;m<=kk&&TL.length;m++){if(m<0)continue;const age=t-m*per,al=smooth(0,.7,age)*(1-smooth(life-1,life,age));if(al<=0)continue;const [ln,txt,sp]=TL[m%TL.length];
   let x0,y0,x1,y1,dir;if(sp=='mx'){x0=cx+(620-642)*k;y0=cy+(405-360)*k;x1=cx-R*.55;y1=cy+R*.6;dir=-1}else{const an=ANG[m%ANG.length];x0=cx+cos(an)*R*.8;y0=cy+sin(an)*R*.8;x1=cx+cos(an)*R*1.3;y1=cy+sin(an)*R*1.3;dir=cos(an)>=0?1:-1}
   const x2=x1+dir*40;c.globalAlpha=al;c.strokeStyle=rgba(LC[ln],.9);c.lineWidth=2;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineTo(x2,y1);c.stroke();
   glow(c,x0,y0,26,LC[ln],al);c.globalAlpha=al;c.fillStyle='#fff';c.beginPath();c.arc(x0,y0,5,0,TAU);c.fill();
   const al2=dir>0?'left':'right',tx=x2+dir*10;T(c,NM[ln],tx,y1-12,AR(700,17),LC[ln],al2);let fs=23;c.font=IN(600,fs);const room=dir>0?1590-tx:tx-10;while(fs>15&&c.measureText(txt).width>room){fs--;c.font=IN(600,fs)}T(c,txt,tx,y1+16,IN(600,fs),'#fff',al2);c.globalAlpha=1}
  T(c,'El pulso del mundo, hoy',56,830,AR(900,46),'#fff');T(c,'Seis lentes · datos de fuentes abiertas · se actualiza cada hora',58,866,IN(400,20),COL.mu);
  NASA(c);
  if(LV.d&&LV.d.generado){c.fillStyle=COL.up;c.globalAlpha=.4+.6*(.5+.5*sin(t*3));c.beginPath();c.arc(1440,846,8,0,TAU);c.fill();c.globalAlpha=1;T(c,'En vivo',1462,854,IN(600,22),COL.wh,'left',0)}}}

/* ---------- Curiosity: visitas reales a Wikipedia por idioma ---------- */
function Curiosity(){const SH=[['Europa',['de','fr','it'],'alemán, francés e italiano'],['Egipto y el Nilo',['ar'],'árabe'],['Norte de la India',['hi'],'hindi'],['Corea del Sur',['ko'],'coreano'],['Este de Estados Unidos',['en'],'inglés']],per=3;
 const idx=lt=>Math.min(SH.length-1,Math.floor(lt/per));
 const WK=memo(d=>{const w=d.wiki_idiomas;if(!w||!w.idiomas)return null;return SH.map(([,ls])=>{const it=ls.map(l=>w.idiomas[l]).filter(Boolean);if(!it.length)return null;const v=it.reduce((a,x)=>a+x.vistas,0),top=(it.slice().sort((a,b)=>((b.top||[])[1]||0)-((a.top||[])[1]||0))[0]||{}).top;return {v,ps:v/86400,top,dia:w.dia}})});
 const f=function(c,t,o){const i=idx(o.lt),u=(o.lt-i*per)/per,[name,,lang]=SH[i],fd=Math.min(1,u*5,(1-u)*5),w=(WK()||[])[i];
  if(w){const ps=w.ps,lg=Math.log10(Math.max(10,ps)),period=Math.max(.35,2.8-.55*lg),sz=14+lg*12,x=800,y=520;
   for(let j=0;j<3;j++){const ph=((t+j*period/3)%period)/period;c.strokeStyle=rgba(COL.cy,(1-ph)*fd*.9);c.lineWidth=3;c.beginPath();c.arc(x,y,sz*.5+ph*sz*6,0,TAU);c.stroke()}
   glow(c,x,y,sz*2.4,COL.cy,.55*fd);
   c.fillStyle='rgba(2,8,20,.82)';c.strokeStyle='rgba(60,200,234,.6)';c.lineWidth=1.5;c.beginPath();c.roundRect(940,744,600,112,14);c.fill();c.stroke();c.globalAlpha=fd;
   T(c,'Wikipedia en '+lang+' · '+nfm.format(Math.round(ps))+' visitas por segundo',964,782,IN(600,18),COL.mu,'left',0);
   if(w.top)T(c,('Lo más leído: '+w.top[0]).slice(0,40),964,822,AR(800,26),'#fff','left',0);
   T(c,'Wikimedia, '+w.dia+' · el latido acelera con las visitas',964,848,IN(400,14),COL.mu,'left',0);c.globalAlpha=1}
  c.globalAlpha=fd;T(c,name,58,236,AR(800,30),COL.cy);c.globalAlpha=1;
  const tr=LV.trend();if(tr){c.fillStyle='rgba(2,8,20,.82)';c.strokeStyle='rgba(60,200,234,.6)';c.lineWidth=1.5;c.beginPath();c.roundRect(56,744,560,112,14);c.fill();c.stroke();
   T(c,'México busca ahora',80,782,IN(600,19),COL.mu,'left',0);T(c,tr.slice(0,34),80,826,AR(800,32),'#fff','left',0);T(c,'Google Trends · en vivo',80,850,IN(400,15),COL.mu,'left',0)}
  head(c,o,'1 de cada 8','personas usa ChatGPT cada semana: 1,000 M','OpenAI, 2026 · latido: visitas a Wikipedia en el idioma de cada región');
  NASA(c)};
 f.bg=lt=>({el:V.curiosity,w:1280,h:720,z:1.02+.03*(lt%per)/per,a:.9});f.vid=V.curiosity;
 return f}

/* ---------- Business: constelación (Gartner, sep 2026) ---------- */
function Business(){const S=stars(200,8);
 // Gartner, sep 2026: gasto mundial en IA por mercado, millones USD (2026) y crecimiento vs 2025
 const SEG=[['Infraestructura de IA',1484397,51.2,COL.cy],['Servicios de IA',576481,32.8,COL.ice],['Software de IA',461637,60.2,COL.vio],['Ciberseguridad con IA',51347,98.1,COL.mag],['Agentes y asistentes',29219,77.3,COL.mag],['Modelos generativos',28266,117,COL.cy],['Plataformas de datos y ML',26445,36.3,COL.ice],['Desarrollo de apps de IA',9541,38.6,COL.vio],['Datos para IA',3126,278.5,COL.amb]];
 const money=v=>v>=1e6?'$'+(v/1e6).toFixed(2)+' bill.':v>=1e5?'$'+Math.round(v/1e3)+' mil M':'$'+(v/1e3).toFixed(1)+' mil M';
 const K=125/Math.sqrt(2670460),N=[['Gasto mundial en IA',2670460,49.5,COL.cy,1],...SEG].map(([n,v,g,c,core])=>({n,v,g,c,core,r:Math.max(7,K*Math.sqrt(v)),lab:money(v)+' · +'+(g%1?g.toFixed(1):g)+'%'}));
 const SL=[0,0,3,6,1,4,7,2,5,8];const P=N.map((_,i)=>{if(!i)return [0,0,0];const a=SL[i]/9*TAU+.3,rad=1+.08*(i%3);return [cos(a)*rad,(SL[i]%2?.3:-.3),sin(a)*rad]});
 const E=[...N.keys()].slice(1).map(i=>[0,i]); // cada mercado es parte del total: solo núcleo → mercado
 return function(c,t,o){if(!o.bgd){c.fillStyle='#01040a';c.fillRect(0,0,1600,900)}drawStars(c,S,t);
  const a=t*.05,tl=.62,cx=800,cy=545,R=290,Dc=3.4;
  const Q=P.map(([x,y,z])=>{const X=x*cos(a)+z*sin(a),Z=-x*sin(a)+z*cos(a),Y=y*cos(tl)-Z*sin(tl),Z2=y*sin(tl)+Z*cos(tl),s=Dc/(Dc-Z2);return [cx+X*R*s*1.8,cy-Y*R*s*1.05,Z2,s]});
  for(const [i,j] of E){const A=Q[i],Bq=Q[j],z=(A[2]+Bq[2])/2,al=.15+.3*(z+1)/2;const gr=c.createLinearGradient(A[0],A[1],Bq[0],Bq[1]);gr.addColorStop(0,rgba(N[i].c,al));gr.addColorStop(1,rgba(N[j].c,al));c.strokeStyle=gr;c.lineWidth=1.6;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(Bq[0],Bq[1]);c.stroke();
   const u=((t*N[j].g/400+j/9)%1);glow(c,A[0]+(Bq[0]-A[0])*u,A[1]+(Bq[1]-A[1])*u,10,N[j].c,.9*(.4+.6*(z+1)/2))}
  const ord=[...Q.keys()].sort((p,q)=>Q[p][2]-Q[q][2]);
  for(const i of ord){const [x,y,z,s]=Q[i],n=N[i],d=n.core?1:.5+.5*(z+1)/2,rr=n.r*s;
   if(n.core){glow(c,x,y,rr*2.4,COL.cy,.7);const g=c.createRadialGradient(x,y,rr*.2,x,y,rr);g.addColorStop(0,'rgba(2,8,18,.92)');g.addColorStop(.72,'rgba(4,20,40,.85)');g.addColorStop(1,rgba(COL.cy,.55));c.fillStyle=g;c.beginPath();c.arc(x,y,rr,0,TAU);c.fill();
    c.strokeStyle=COL.cy;c.lineWidth=3;c.beginPath();c.arc(x,y,rr,0,TAU);c.stroke();
    T(c,n.n,x,y-30,IN(600,20),COL.ice,'center',0);T(c,money(n.v),x,y+10,AR(900,40),'#fff','center',0);T(c,'+49.5% vs 2025',x,y+42,AR(700,20),COL.cy,'center',0);continue}
   glow(c,x,y,rr*2.2+14,n.c,.6*d);c.globalAlpha=d;const g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'rgba(2,8,18,.6)');g.addColorStop(.8,'rgba(2,8,18,.85)');g.addColorStop(1,rgba(n.c,.6));c.fillStyle=g;c.strokeStyle=n.c;c.lineWidth=2;c.beginPath();c.arc(x,y,rr,0,TAU);c.fill();c.stroke();
   const ly=y+rr+24;T(c,n.n,x,ly,IN(600,Math.round(15+3*s)),'#fff','center');T(c,n.lab,x,ly+24,AR(800,Math.round(17+3*s)),n.c,'center');c.globalAlpha=1}
  const [x0,y0]=Q[0];T(c,'2027: $3.64 bill.',x0,y0+N[0].r+76,AR(700,19),COL.ice,'center');
  T(c,'Tamaño del círculo: gasto 2026 por mercado · velocidad del pulso: su crecimiento',58,872,IN(400,16),COL.mu,'left',0);
  head(c,o,'+49.5%','crece el gasto mundial en IA; la economía, 3.1%','Gartner, sep 2026 (gasto por mercado) · FMI, 2026');if(o.bgd)NASA(c)}}

/* ---------- Conversation: confianza por país (Reuters Institute) + temas en vivo (Google Trends) ---------- */
const ES={'United States of America':'Estados Unidos','Canada':'Canadá','Mexico':'México','Brazil':'Brasil','Argentina':'Argentina','Colombia':'Colombia','Peru':'Perú','Chile':'Chile','Russia':'Rusia','China':'China','India':'India','Australia':'Australia','Germany':'Alemania','France':'Francia','Spain':'España','United Kingdom':'Reino Unido','Nigeria':'Nigeria','South Africa':'Sudáfrica','Egypt':'Egipto','Saudi Arabia':'Arabia Saudita','Japan':'Japón','Indonesia':'Indonesia','Kenya':'Kenia','Turkey':'Turquía','Iran':'Irán','Kazakhstan':'Kazajistán','Algeria':'Argelia','Dem. Rep. Congo':'R. D. Congo','Finland':'Finlandia','Greenland':'Groenlandia','Mongolia':'Mongolia','Venezuela':'Venezuela','Italy':'Italia','Poland':'Polonia','Ukraine':'Ucrania','Pakistan':'Pakistán','Ethiopia':'Etiopía','Philippines':'Filipinas','Norway':'Noruega','Sweden':'Suecia','Thailand':'Tailandia','South Korea':'Corea del Sur','Malaysia':'Malasia','Morocco':'Marruecos','Greece':'Grecia','Hungary':'Hungría','Romania':'Rumania','Portugal':'Portugal'};
function Conversation(){const S=stars(120,5);const C=CT.map(x=>({...x,v:DNR[x.n],p:new Path2D(x.d)}));const by=n=>C.find(x=>x.n==n);
 const tc=v=>(v-17)/(68-17); // 17% (mínimo) a 68% (máximo) del informe
 const bg=off(1600,900,g=>{g.fillStyle='#02040a';g.fillRect(0,0,1600,900);
  for(const x of C){if(x.v!=null){g.fillStyle=mix('#5a3fd0','#2aa8d8',tc(x.v));g.globalAlpha=.25+.45*tc(x.v)}else{g.fillStyle='#1a2230';g.globalAlpha=.5}g.fill(x.p);g.globalAlpha=1;g.strokeStyle=x.v!=null?'rgba(60,200,234,.55)':'rgba(120,135,155,.25)';g.lineWidth=1;g.stroke(x.p)}
  for(const x of C){const s=ES[x.n];if(!s||x.a<2500&&!['Mexico','Japan','United Kingdom','Spain','Germany','France','Italy','Kenya','Finland','Philippines','South Korea','Nigeria'].includes(x.n))continue;T(g,s,x.c[0],x.c[1]+(x.v!=null?-2:5),IN(600,x.a>20000?16:13),'rgba(230,236,242,.85)','center');if(x.v!=null)T(g,x.v+'%',x.c[0],x.c[1]+16,AR(800,x.a>20000?16:13),'#fff','center')}});
 const TPC=memo(d=>{const p=d.trends_paises&&d.trends_paises.paises;if(!p)return null;return Object.entries(p).map(([n,[w]])=>[by(n),w]).filter(x=>x[0])});
 return function(c,t,o){c.drawImage(bg,0,0);
  for(const x of C)if(x.v!=null&&x.a>2500)glow(c,x.c[0],x.c[1],14+40*tc(x.v),COL.cy,.22);
  const L=TPC()||[],per=1.9,life=5.6,k=Math.floor(t/per);
  for(let m=k-2;m<=k&&L.length;m++){if(m<0)continue;const age=t-m*per,al=smooth(0,.5,age)*(1-smooth(life-.8,life,age)),[ct,w0]=L[m%L.length],w=w0.length>26?w0.slice(0,25)+'…':w0;if(al<=0)continue;const x=ct.c[0],y=ct.c[1]-28-age*6;
   c.globalAlpha=al;c.font=IN(700,20);const tw=c.measureText(w).width+28;c.fillStyle='rgba(6,20,46,.9)';c.strokeStyle=COL.cy;c.lineWidth=1.5;c.beginPath();c.roundRect(x-tw/2,y-22,tw,34,17);c.fill();c.stroke();T(c,w,x,y+1,IN(700,20),'#fff','center',0);c.globalAlpha=1}
  const lg=c.createLinearGradient(58,0,318,0);lg.addColorStop(0,'#5a3fd0');lg.addColorStop(1,'#2aa8d8');c.fillStyle=lg;c.fillRect(58,826,260,10);T(c,'Confianza en las noticias por país',58,812,IN(600,17),COL.wh);T(c,'17%',58,860,IN(400,15),COL.mu);T(c,'68%',318,860,IN(400,15),COL.mu,'right');
  c.fillStyle='#1a2230';c.fillRect(340,826,26,10);T(c,'fuera del estudio',372,836,IN(400,15),COL.mu,'left');
  if(L.length)T(c,'Globos: búsqueda n.º 1 de cada país ahora (Google Trends)',58,884,IN(400,15),COL.cy,'left');
  {const im=ICO.chat;if(im&&im.complete&&im.naturalWidth)c.drawImage(im,1110,796,50,50);T(c,'10% se informa con chatbots de IA',1172,818,IN(700,18),'#fff','left');T(c,'cada semana · Reuters Institute, 2026',1172,844,IN(400,15),COL.mu,'left')}
  head(c,o,'37%','confía en las noticias, el mínimo desde 2015','Reuters Institute, Digital News Report 2026 (48 mercados) · temas: Google Trends, en vivo','#ff6b5e')}}

/* ---------- Motion: aviones, desplazados, remesas, migrantes y turistas reales ---------- */
function icon(c,k,x,y,s,col){c.save();c.translate(x,y);c.scale(s/24,s/24);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=2;c.lineCap='round';c.lineJoin='round';c.beginPath();
 if(k=='air'){c.moveTo(12,2);c.lineTo(14,9);c.lineTo(22,13);c.lineTo(22,15);c.lineTo(14,13);c.lineTo(13.5,19);c.lineTo(16,21);c.lineTo(16,22);c.lineTo(12,21);c.lineTo(8,22);c.lineTo(8,21);c.lineTo(10.5,19);c.lineTo(10,13);c.lineTo(2,15);c.lineTo(2,13);c.lineTo(10,9);c.closePath();c.fill()}
 else if(k=='dis'){c.arc(12,4.5,2.5,0,TAU);c.fill();c.beginPath();c.moveTo(12,8);c.lineTo(11,14);c.lineTo(7,21);c.moveTo(11,14);c.lineTo(15,21);c.moveTo(12,9);c.lineTo(16,12);c.moveTo(12,9);c.lineTo(8,12);c.moveTo(17,6);c.lineTo(21,6);c.moveTo(19,4);c.lineTo(21,6);c.lineTo(19,8);c.stroke()}
 else if(k=='rem'){c.arc(12,12,9,0,TAU);c.stroke();c.font='700 13px Inter';c.textAlign='center';c.fillText('$',12,16.5)}
 else if(k=='mig'){c.arc(8,6,2.5,0,TAU);c.fill();c.beginPath();c.arc(16,6,2.5,0,TAU);c.fill();c.beginPath();c.moveTo(4,20);c.lineTo(4,14);c.quadraticCurveTo(8,9,12,14);c.lineTo(12,20);c.moveTo(12,14);c.quadraticCurveTo(16,9,20,14);c.lineTo(20,20);c.stroke()}
 else if(k=='tur'){c.roundRect(4,8,16,12,2);c.stroke();c.beginPath();c.moveTo(9,8);c.lineTo(9,5);c.lineTo(15,5);c.lineTo(15,8);c.moveTo(4,13);c.lineTo(20,13);c.stroke()}
 c.restore()}
function Motion(){const bg=off(1600,900,g=>{g.fillStyle='#02050b';g.fillRect(0,0,1600,900);g.fillStyle='#0e2242';for(const [lo,la] of G3){const [x,y]=eq(lo,la);g.beginPath();g.arc(x,y,3,0,TAU);g.fill()}});
 const TRAIL=30; // minutos de vuelo que dibuja cada estela, a la velocidad y rumbo reales del avión
 const M=memo(d=>{const out={air:[],fl:[],idp:[],rem:[],arr:[]};
  const o=d.opensky;if(o&&o.muestra)out.air=o.muestra.map(([lo,la,tr,v])=>{const km=v*TRAIL*60/1000,a=tr*D2R,la2=la+km*cos(a)/111,lo2=lo+km*sin(a)/(111*Math.max(.2,cos(la*D2R)));return [...eq(lo,la),...eq(lo2,la2)]});
  const u=d.acnur;if(u&&u.flujos)for(const [,,n,lo1,la1,lo2,la2] of u.flujos){const nd=Math.round(n/1e5);if(!nd)continue;const A=eq(lo1,la1),B=eq(lo2,la2),dd=Math.hypot(B[0]-A[0],B[1]-A[1]),Mx=[(A[0]+B[0])/2,(A[1]+B[1])/2-dd*.22];for(let i=0;i<nd;i++)out.fl.push([A,Mx,B,i/nd])}
  if(u&&u.internos)for(const [,n,lo,la] of u.internos){const nd=Math.round(n/1e5),[x,y]=eq(lo,la);for(let i=0;i<nd;i++)out.idp.push([x,y,5+18*Math.sqrt(i/nd),i/nd*TAU*7])}
  const r=d.remesas;if(r&&r.millones_usd){const nd=Math.round(r.millones_usd/100),A=eq(-98.5,37),B=eq(-101.5,21.5);for(let i=0;i<nd;i++){const off=(i/nd-.5)*60;out.rem.push([[A[0]+off,A[1]],[(A[0]+B[0])/2+off+40,(A[1]+B[1])/2],[B[0]+off*.3,B[1]],i/nd])}}
  for(const [key,per,col,rad] of [['migrantes',2e6,COL.vio,80],['turistas',5e6,COL.ice,55]]){const w=d[key];if(!w||!w.paises)continue;for(const [,v,,lo,la] of w.paises){const nd=Math.round(v/per),[x,y]=eq(lo,la);for(let i=0;i<nd;i++)out.arr.push([x,y,i/nd*TAU+hsh(x+i),rad,i/nd,col])}}
  return out});
 const LG=memo(d=>{const L=[],o=d.opensky,u=d.acnur,r=d.remesas,mg=d.migrantes,tu=d.turistas;
  if(o&&o.mundo&&o.muestra)L.push(['air',nfm.format(o.mundo)+' aviones en el aire','OpenSky, ahora · estela = '+TRAIL+' min de vuelo',COL.wh]);
  if(u&&u.flujos)L.push(['dis',fM(u.total_fuera+u.total_internos)+' desplazados','ACNUR, '+u.anio+' · 1 punto = 100,000',COL.dn]);
  if(r&&r.millones_usd)L.push(['rem','$'+nfm.format(Math.round(r.millones_usd))+' M USD remesas','Banxico, '+ym(r.mes)+' · 1 punto = $100 M',COL.up]);
  if(mg&&mg.paises){const w=mg.mundo;L.push(['mig',(w?fM(w[0]):'')+' migrantes','Banco Mundial'+(w?', '+w[1]:'')+' · 1 punto = 2 M',COL.vio])}
  if(tu&&tu.paises){const w=tu.mundo;L.push(['tur',(w?fM(w[0]):'Principales destinos:')+' turistas','Banco Mundial'+(w?', '+w[1]:'')+' · 1 punto = 5 M',COL.ice])}
  return L});
 return function(c,t,o){c.drawImage(bg,0,0);const m=M();
  if(m){
   // aviones: posición real; la cabeza recorre los próximos 30 min de su ruta (rumbo y velocidad reales)
   c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=1;c.beginPath();for(const [x1,y1,x2,y2] of m.air){c.moveTo(x1,y1);c.lineTo(x2,y2)}c.stroke();
   c.fillStyle='#fff';m.air.forEach(([x1,y1,x2,y2],i)=>{const u=(t/4+hsh(i))%1;c.globalAlpha=.4+.6*(1-u);c.fillRect(x1+(x2-x1)*u-1,y1+(y2-y1)*u-1,2.2,2.2)});c.globalAlpha=1;
   for(const [A,Mx,B,ph] of m.fl){const u=(t/45+ph)%1,fd=smooth(0,.06,u)*(1-smooth(.92,1,u));glow(c,qb(A[0],Mx[0],B[0],u),qb(A[1],Mx[1],B[1],u),9,COL.dn,.85*fd)}
   for(const [x,y,rd,ph] of m.idp){const an=ph+t*.25;glow(c,x+cos(an)*rd,y+sin(an)*rd*.7,7,COL.dn,.7)}
   for(const [A,Mx,B,ph] of m.rem){const u=(t/18+ph)%1,fd=smooth(0,.08,u)*(1-smooth(.9,1,u));glow(c,qb(A[0],Mx[0],B[0],u),qb(A[1],Mx[1],B[1],u),9,COL.up,.9*fd)}
   for(const [x,y,an,rad,ph,col] of m.arr){const u=(t/16+ph)%1,rr=rad*(1-u),a2=an+u*1.5;glow(c,x+cos(a2)*rr,y+sin(a2)*rr*.7,7,col,.8*smooth(0,.15,u)*(1-smooth(.9,1,u)))}}
  c.fillStyle='rgba(2,5,11,.86)';c.fillRect(0,784,1600,116);
  (LG()||[]).forEach(([k,a,b,col],i)=>{const x=58+i*304;const im=ICO[k];if(im&&im.complete&&im.naturalWidth)c.drawImage(im,x-4,808,42,42);else icon(c,k,x,818,30,col);glow(c,x+54,820,14,col,1);c.fillStyle=col;c.beginPath();c.arc(x+54,820,5,0,TAU);c.fill();T(c,a,x+66,826,IN(700,17),col,'left',0);T(c,b,x+46,852,IN(400,13),COL.mu,'left',0)});
  T(c,'Cada color es un tipo de movimiento:',58,804,IN(600,14),COL.wh,'left',0);
  head(c,o,'118.2 M','personas desplazadas por la fuerza; el mundo nunca se había movido tanto','ACNUR, 2026 · cada punto del mapa sale de OpenSky, ACNUR, Banxico y Banco Mundial','#ff6b5e')}}

/* ---------- Planet: anomalía real por latitud, CO₂ mensual, franjas anuales y sismos ---------- */
function Planet(){const S=stars(240,12);
 const ZB=la=>la>=64?0:la>=44?1:la>=24?2:la>=0?3:la>=-24?4:la>=-44?5:la>=-64?6:7;
 const cA=a=>a<0?mix('#3a6fd8','#9fe8ff',Math.max(0,1+a/.6)):a<1?mix('#9fe8ff','#ffb547',a):mix('#ffb547','#ff6b5e',Math.min(1,a-1));
 const DOT=memo(d=>{const m=d.gistemp_malla,z=d.gistemp&&d.gistemp.zonas;return G2.map(([lo,la])=>{let a=null;if(m&&m.decimas){const i=Math.round((la-m.lat0)/m.paso),j=Math.round((lo-m.lon0)/m.paso),r=m.decimas[Math.max(0,Math.min(m.decimas.length-1,i))];const v=r&&r[Math.max(0,Math.min(r.length-1,j))];if(v!=null)a=v/10}if(a==null&&z)a=z[ZB(la)][1];return [lo*D2R,la*D2R,a==null?COL.ice:cA(a)]})});
 const CO=memo(d=>{const m=d.co2&&d.co2.meses;if(!m||m.length<12)return null;const y=m.slice(-12),vs=y.map(x=>x[1]),lo=Math.min(...vs),hi=Math.max(...vs);return {y,lo,hi,ult:d.co2.ultimo}});
 const QK=memo(d=>{const p=d.sismos&&d.sismos.puntos;return p?p.filter(x=>x[2]>=4.5||x[4]).map(([lo,la,mg,tm,mx])=>[lo*D2R,la*D2R,mg,hsh(tm||lo),mx]):[]});
 return function(c,t,o){c.fillStyle='#000';c.fillRect(0,0,1600,900);drawStars(c,S,t);
  const cx=800,cy=490,R=285,rot=o.lt*TAU/30-1.75,tl=.38,co=CO();
  // respiración: 1 segundo por mes medido en Mauna Loa (últimos 12 meses)
  let br=0,mi=-1;if(co){const f=t%12;mi=Math.floor(f);const a=co.y[mi][1],b=co.y[(mi+1)%12][1],v=a+(b-a)*(f-mi);br=(v-co.lo)/Math.max(.1,co.hi-co.lo)}
  for(let i=0;i<6;i++){const a=-.9+i*.12;c.strokeStyle=rgba(COL.cy,.05);c.lineWidth=30;c.beginPath();c.moveTo(cx+cos(a)*R*.3,cy-R);c.lineTo(cx+cos(a)*R*2.2+(i-3)*90,-80);c.stroke()}
  glow(c,cx,cy,R*(1.55+.12*br),COL.cy,.45);
  const g=c.createRadialGradient(cx-R*.3,cy-R*.3,R*.1,cx,cy,R);g.addColorStop(0,'#0a2350');g.addColorStop(1,'#020814');c.fillStyle=g;c.beginPath();c.arc(cx,cy,R,0,TAU);c.fill();
  c.strokeStyle=rgba(COL.ice,.35+.3*br);c.lineWidth=3+3*br;c.beginPath();c.arc(cx,cy,R*(1.03+.03*br),0,TAU);c.stroke();
  const P=(lo,la)=>{const l=lo+rot,x=cos(la)*sin(l),y=sin(la),z=cos(la)*cos(l),Y=y*cos(tl)-z*sin(tl),Z=y*sin(tl)+z*cos(tl);return [cx+x*R,cy-Y*R,Z]};
  for(const [lo,la,cl] of DOT()||[]){const [x,y,Z]=P(lo,la);if(Z<0)continue;c.globalAlpha=.25+.75*Z;c.fillStyle=cl;c.fillRect(x-1.8,y-1.8,3.6,3.6)}c.globalAlpha=1;
  for(const [lo,la,mg,ph,mx] of QK()||[]){const [x,y,Z]=P(lo,la);if(Z<.05)continue;const rr=6*Math.pow(1.7,mg-4.5),q=(t/3+ph)%1,col=mx?'#ffffff':COL.amb;glow(c,x,y,rr*1.6,col,.7*Z);c.strokeStyle=rgba(col,(1-q)*Z*.9);c.lineWidth=1.6;c.beginPath();c.ellipse(x,y,rr*(.4+q*2.2),rr*(.4+q*2.2)*.6,0,0,TAU);c.stroke()}
  {const [px,py,Z]=P(-99*D2R,19*D2R);if(Z>.1&&LV.quake())T(c,LV.quake(),px+18,py-16,IN(600,18),'#fff')}
  if(co){T(c,`CO₂: ${co.ult[1].toFixed(1)} ppm`,cx+R*1.05,cy-R*.9,AR(800,26),COL.ice);T(c,'medido en '+ym(co.ult[0])+' · NOAA, Mauna Loa',cx+R*1.05,cy-R*.9+26,IN(400,17),COL.mu);
   T(c,'el halo respira con los últimos 12 meses medidos: '+ym(co.y[mi][0]),cx+R*1.05,cy-R*.9+48,IN(400,15),COL.mu)}
  const gs=ok('gistemp');if(gs&&gs.anual&&gs.anual.length){const A=gs.anual,w=1484/A.length;A.forEach(([,v],i)=>{c.fillStyle=cA(v);c.fillRect(58+i*w,840,w+.5,22)});const L=A[A.length-1];
   T(c,String(A[0][0]),58,884,IN(500,15),COL.mu,'left',0);T(c,L[0]+' · '+(L[1]>0?'+':'')+L[1].toFixed(2)+' °C',1542,884,IN(700,15),COL.dn,'right',0);T(c,'Una franja por año: temperatura global vs 1951–1980 (NASA GISTEMP)',800,884,IN(400,15),COL.mu,'center',0);
   const mm=ok('gistemp_malla');T(c,mm?'Color de cada punto: cuánto se calentó ese lugar en '+mm.anio+' vs 1951–1980 (NASA)':'Color de cada punto: cuánto se calentó su franja de latitud en '+gs.zonas_anio+' (NASA)',58,226,IN(400,18),COL.mu);
   [-0.5,0,1,2,3].forEach((v,i)=>{const x=58+i*62;c.fillStyle=cA(v);c.fillRect(x,276,54,10);T(c,(v>0?'+':'')+v+' °C',x+27,304,IN(500,13),COL.mu,'center',0)})}
  if((QK()||[]).length)T(c,'Ondas: sismos reales de los últimos 7 días (M4.5+ en el mundo, todos en México) · USGS',58,250,IN(400,16),COL.amb);
  head(c,o,'+1.75 °C','el octubre más cálido jamás registrado','Copernicus, 2026 · NASA · NOAA · USGS en vivo','#ff6b5e')}}

/* ---------- Research: convergencia (OpenAlex, conteos reales del año) ---------- */
const SUB={'Accounting':'Contabilidad','Business and International Management':'Negocios internacionales','Industrial relations':'Relaciones laborales','Management Information Systems':'Sistemas de información','Management of Technology and Innovation':'Tecnología e innovación','Marketing':'Mercadotecnia','Organizational Behavior and Human Resource Management':'Comportamiento organizacional y RH','Strategy and Management':'Estrategia y dirección','Tourism, Leisure and Hospitality Management':'Turismo y hospitalidad','General Business, Management and Accounting':'Negocios en general'};
function Research(){const S=stars(160,14),CL=[COL.ice,COL.vio,COL.mag];
 const FX=1180,FY=540,X0=560,bz=(p0,p1,p2,p3,u)=>{const m=1-u;return m*m*m*p0+3*m*m*u*p1+3*m*u*u*p2+u*u*u*p3};
 // Ranking: % de los artículos de negocios del año (OpenAlex) por rama; "IA en negocios" atraviesa todas las ramas
 const L=memo(d=>{const s=d.openalex_subcampos;if(!s||!s.subcampos)return null;const tot=s.subcampos.reduce((a,x)=>a+x[1],0);if(!tot)return null;
  const TP=s.subcampos.map(([n,v])=>[SUB[n]||n,v,0]);if(LV.oa())TP.push(['IA en negocios',LV.oa(),1]);
  TP.sort((a,b)=>b[1]-a[1]);const top=TP.slice(0,8);if(LV.oa()&&!top.some(x=>x[2]))top[7]=TP.find(x=>x[2]);
  const mx=top[0][1],n=top.length,gap=Math.min(80,532/Math.max(1,n-1));
  return {tot,anio:s.anio,rows:top.map(([nm,v,ai],i)=>{const y=252+i*gap,k=Math.max(2,Math.round(2+v/mx*30));return {n:nm,v,ai,pct:100*v/tot,c:ai?COL.cy:CL[i%3],y,ln:Array.from({length:k},(_,j)=>({o:(j-(k-1)/2),ph:hsh(i*50+j)*TAU,u:hsh(i*70+j+.5),sp:.05+.05*hsh(i*90+j+.3)}))}})}});
 return function(c,t,o){if(!o.bgd){c.fillStyle='#01040a';c.fillRect(0,0,1600,900)}drawStars(c,S,t);const D=L(),B=D?D.rows:[];
  c.globalCompositeOperation='lighter';
  B.forEach((b,i)=>{const main=b.ai;for(const l of b.ln){const x0=X0,y0=b.y+l.o*(main?3.2:2.4),x1=820,y1=b.y+l.o*(main?9:7)*(1+.5*sin(t*.35+l.ph)),x2=1060,y2=FY+l.o*4+(b.y-FY)*.18+18*sin(t*.3+i+l.ph*.3),x3=FX,y3=FY;
   c.strokeStyle=rgba(b.c,main?.5:.22);c.lineWidth=main?2:1.3;c.beginPath();c.moveTo(x0,y0);c.bezierCurveTo(x1,y1,x2,y2,x3,y3);c.stroke();
   const u=(t*l.sp+l.u)%1;glow(c,bz(x0,x1,x2,x3,u),bz(y0,y1,y2,y3,u),main?10:7,b.c,.9)}});
  c.globalCompositeOperation='source-over';
  c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.beginPath();c.moveTo(FX,FY);c.lineTo(1600,FY);c.stroke();for(let x=FX+20;x<1600;x+=24){c.beginPath();c.moveTo(x,FY-(x%120<24?10:5));c.lineTo(x,FY+(x%120<24?10:5));c.stroke()}
  glow(c,FX,FY,170,COL.cy,.8);glow(c,FX,FY,70,'#ffffff',1);
  T(c,'El futuro de los negocios',FX+20,FY-44,AR(800,26),'#fff');T(c,'hacia donde converge la investigación',FX+20,FY+50,IN(400,18),COL.mu);
  B.forEach((b,i)=>{const pc=b.pct>=10?b.pct.toFixed(0):b.pct.toFixed(1);
   T(c,pc+'%',X0-14,b.y+12,AR(900,b.ai?40:34),COL.cy,'right');
   T(c,(i+1)+'. '+b.n,X0-132,b.y-2,b.ai?AR(800,24):IN(600,21),b.ai?COL.cy:'#fff','right');
   T(c,nfm.format(b.v)+' artículos',X0-132,b.y+22,IN(400,16),COL.mu,'right')});
  if(D){const ai=B.find(b=>b.ai);T(c,'Ranking de ramas por % de los '+nfm.format(D.tot)+' artículos de negocios de '+D.anio,58,222,IN(600,19),COL.cy,'left');
   if(ai)T(c,'La IA ya aparece en '+(ai.pct>=10?ai.pct.toFixed(0):ai.pct.toFixed(1))+'% de los estudios de negocios (atraviesa todas las ramas)',58,884,AR(700,20),COL.cy,'left')}
  head(c,o,'88%','de las empresas ya usa IA y la investigación en negocios corre tras ella','McKinsey, 2026 · grosor y % = artículos del año por rama de negocios (OpenAlex, en vivo)');if(o.bgd)NASA(c)}}

/* ---------- runtime ---------- */
const LENS=[['cur','Human Curiosity Index','¿Qué está despertando la curiosidad de la humanidad?','1,000 M','usan ChatGPT cada semana',0],['neg','Future of Business Tracker','¿Qué tecnologías están ganando relevancia y podrían transformar los negocios?','+49.5%','alza del gasto en IA',0],['con','Global Conversation Index','¿De qué está hablando el mundo?','37%','confían en las noticias',1],['mov','Humanity in Motion','¿Qué está haciendo la humanidad en este momento?','118.2 M','desplazados por la fuerza',1],['pla','Planet Pulse','¿Qué está sucediendo con nuestro planeta?','+1.75 °C','octubre más cálido',1],['inv','Business Research Index','¿Qué está investigando la comunidad académica mundial sobre el futuro de los negocios?','88%','empresas que usan IA',0]];
const lv=$('lv'),sp=1010/6;{let d='M52 0';for(let i=0;i<6;i++){const y=10+sp*i+sp/2;if(i){const m=y-sp/2;d+=` L52 ${m-16} L60 ${m-8} L44 ${m+2} L62 ${m+8} L52 ${m+14}`}d+=` L52 ${y}`}d+=' L52 1010';
 lv.innerHTML=`<svg viewBox="0 0 440 1010"><path d="${d}" stroke="#1f4a8a" stroke-width="3" fill="none"/></svg>`+LENS.map(([id,n,q,val,lab,neg])=>`<div class="st"><div class="ic"><img src="icons/${id}.png" alt=""></div><div class="bk"><div class="t">${n}</div><div class="q">${q}</div><div class="d${neg?' n':''}">${val}<small>${lab}</small></div></div></div>`).join('')+'<div class="lt" id="lt"></div>'}
const lt=$('lt');lt.style.transition='top 1.4s cubic-bezier(.6,0,.3,1)';
function setActive(i){[...lv.querySelectorAll('.st')].forEach((s,k)=>s.classList.toggle('on',k==i));lt.style.top=(i<0?4:10+sp*i+sp/2)+'px'}
const BIZ=Business(),RES=Research();BIZ.bg=()=>({el:V.business,w:1280,h:720,z:1,a:.55});RES.bg=()=>({el:V.research,w:1280,h:720,z:1,a:.6});BIZ.vid=V.business;RES.vid=V.research;
const SC=[['cover',Cover(),12],['cur',Curiosity(),15],['neg',BIZ,15],['con',Conversation(),15],['mov',Motion(),15],['pla',Planet(),30],['inv',RES,15]];
const pin=location.hash.slice(1),PL=SC.filter(s=>!pin||s[0]==pin).length?SC.filter(s=>!pin||s[0]==pin):SC;
const cv=$('cv'),dpr=Math.min(2,devicePixelRatio||1),W=1480,H=1010;cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');
const k=Math.min(W/1600,H/900),lx=(W-1600*k)/2,ly=(H-900*k)/2,TOT=PL.reduce((a,s)=>a+s[2],0);let cur=-1;
function frame(now){const t=now/1000;let q=t%TOT,i=0;while(q>=PL[i][2]){q-=PL[i][2];i++}const [id,sc]=PL[i];
 if(i!=cur){cur=i;const vv=sc.vid;if(vv){try{vv.currentTime=0;vv.play().catch(()=>{})}catch(_){}}setActive(id=='cover'?-1:LENS.findIndex(l=>l[0]==id))}
 c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#000';c.fillRect(0,0,W,H);
 let map=(x,y)=>[x,y],bgd=false;
 if(sc.bg){const b=sc.bg(q);if(b.el&&(b.el.tagName=='IMG'?b.el.complete&&b.el.naturalWidth:b.el.readyState>=2)){const kb=Math.max(W/b.w,H/b.h)*b.z,dw=b.w*kb,dh=b.h*kb,ox=(W-dw)/2,oy=(H-dh)/2;c.globalAlpha=b.a*(b.fade??1);try{c.drawImage(b.el,ox,oy,dw,dh)}catch(_){}c.globalAlpha=1;bgd=true;map=(x,y)=>[(ox+x*kb-lx)/k,(oy+y*kb-ly)/k];
  const g=c.createLinearGradient(0,0,0,H*.42);g.addColorStop(0,'rgba(1,4,10,.85)');g.addColorStop(1,'rgba(1,4,10,0)');c.fillStyle=g;c.fillRect(0,0,W,H*.42);const g2=c.createLinearGradient(0,H*.75,0,H);g2.addColorStop(0,'rgba(1,4,10,0)');g2.addColorStop(1,'rgba(1,4,10,.8)');c.fillStyle=g2;c.fillRect(0,H*.75,W,H*.25)}}
 c.save();c.translate(lx,ly);c.scale(k,k);if(!bgd){c.beginPath();c.rect(0,-ly/k,1600,H/k);c.clip()}sc(c,t,{hero:1,lt:q,bgd,map});c.restore();
 if(q<.6){c.fillStyle=`rgba(0,0,0,${1-q/.6})`;c.fillRect(0,0,W,H)}
 requestAnimationFrame(frame)}
const scr=$('scr');function fit(){const s=Math.min(innerWidth/1920,innerHeight/1080);scr.style.transform=`translate(${(innerWidth-1920*s)/2}px,${(innerHeight-1080*s)/2}px) scale(${s})`}addEventListener('resize',fit);fit();
const fmt=new Intl.DateTimeFormat('es-MX',{timeZone:'America/Mexico_City',hour:'numeric',minute:'2-digit',hour12:true});const clk=()=>{$('clk').textContent='Ciudad de México · '+fmt.format(new Date())};clk();setInterval(clk,10000);
document.fonts.ready.then(()=>{Object.values(V).forEach(v=>v.play().catch(()=>{}));requestAnimationFrame(frame)});
}
