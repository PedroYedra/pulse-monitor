{
const $=id=>document.getElementById(id);
const V={cover:$('vCover'),business:$('vBusiness'),research:$('vResearch')},I={cover:$('iCover')};
const ICO={air:$('icoAir'),dis:$('icoDis'),rem:$('icoRem'),mig:$('icoMig'),tur:$('icoTur'),chat:$('icoChat')};
const nfm=new Intl.NumberFormat('en-US');
const LV={d:{},trend(){const x=this.d.trends;return x&&x.temas&&x.temas[0]&&x.temas[0].tema||null},wiki(){const x=this.d.wikipedia;return x&&x.articulos&&x.articulos[0]&&x.articulos[0].titulo||null},
 sky(){const x=this.d.opensky;return x&&x.mexico!=null?nfm.format(x.mexico):null},
 quake(){const m=this.d.sismos&&this.d.sismos.mayor;return m&&m.mag?'El mayor de la semana: M'+Number(m.mag).toFixed(1)+', '+m.lugar:null},
 oa(){const p=this.d.openalex&&this.d.openalex.por_anio;return p&&p.length?p[p.length-1][1]:null},oaY(){const p=this.d.openalex.por_anio;return p[p.length-1][0]}};
async function load(){try{const r=await fetch('../data.json',{cache:'no-store'});if(r.ok)LV.d=await r.json()}catch(e){}}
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
const ill=c=>T(c,'Ilustrativo',1548,884,IN(400,15),'#5b6574','right',0);
function stars(n,seed){const r=rng(seed);return Array.from({length:n},()=>[r()*1600,r()*900,r()*1.4+.3,r()*6])}
function drawStars(c,S,t){c.fillStyle='#fff';for(const [x,y,s,p] of S){c.globalAlpha=.25+.35*(.5+.5*sin(t*.8+p));c.fillRect(x,y,s,s)}c.globalAlpha=1}
const eq=(lon,lat)=>[100+(lon+180)/360*1400,170+(78-lat)/134*616];
function off(w,h,f){const o=document.createElement('canvas');o.width=w;o.height=h;f(o.getContext('2d'));return o}
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const LC={cur:COL.cy,neg:'#7fb2ff',con:COL.vio,mov:COL.amb,pla:COL.ice,inv:COL.mag};

/* ---------- Carátula: mundo de noche (NASA) con temas ---------- */
function Cover(){const S=stars(260,3),r=rng(9),M=[];
 for(let i=0;i<150;i++){const u=r()*2-1,a=r()*TAU,s=Math.sqrt(1-u*u);M.push([s*cos(a),u,s*sin(a)])}
 const E=[];for(let i=0;i<M.length;i++)for(let j=i+1;j<M.length;j++){const d=M[i][0]*M[j][0]+M[i][1]*M[j][1]+M[i][2]*M[j][2];if(d>.955)E.push([i,j])}
 const TP=[['cur',()=>LV.trend()?'México busca: '+LV.trend():'1,000 M usan ChatGPT cada semana','mx'],['neg',()=>'Gasto en IA: +49.5% en 2026'],['con',()=>'Confianza en noticias: 37%'],['mov',()=>LV.sky()?LV.sky()+' aviones sobre México ahora':'118.2 M personas desplazadas'],['pla',()=>'Octubre: +1.75 °C, récord'],['inv',()=>'88% de las empresas ya usa IA'],['cur',()=>'45 inscripciones a cursos de IA por minuto'],['neg',()=>'Agentes de IA: +77.3% de gasto'],['con',()=>'10% se informa con chatbots'],['mov',()=>'Remesas a México: $53,255 M USD'],['pla',()=>LV.quake()||'CO₂: 432.2 ppm en 2027'],['inv',()=>'Inversión en IA: $581.7 mil M']];
 const NM={cur:'Human Curiosity Index',neg:'Future of Business Tracker',con:'Global Conversation Index',mov:'Humanity in Motion',pla:'Planet Pulse',inv:'Business Research Index'};
 const ANG=[-2.5,-.75,-.25,.85,-1.95,.3,-2.9,.55],cx=800,cy=470,R=300,k=R*1.1/387;
 return function(c,t,o){c.fillStyle='#000';c.fillRect(0,0,1600,900);drawStars(c,S,t);
  glow(c,cx,cy,R*1.8,COL.cy,.3);
    c.save();c.beginPath();c.arc(cx,cy,R,0,TAU);c.clip();
  const src=V.cover.readyState>=2?V.cover:I.cover;try{c.drawImage(src,cx-642*k,cy-360*k,1280*k,720*k)}catch(_){}
  const g=c.createRadialGradient(cx,cy,R*.8,cx,cy,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(cx-R,cy-R,R*2,R*2);c.restore();c.strokeStyle=rgba(COL.ice,.35);c.lineWidth=3;c.beginPath();c.arc(cx,cy,R+2,0,TAU);c.stroke();
  const a=t*.05,tl=.35,P=M.map(([x,y,z])=>{const X=x*cos(a)+z*sin(a),Z=-x*sin(a)+z*cos(a),Y=y*cos(tl)-Z*sin(tl),Z2=y*sin(tl)+Z*cos(tl);return [cx+X*R*1.06,cy-Y*R*1.06,Z2]});
  c.lineWidth=1.2;for(const [i,j] of E){const z=(P[i][2]+P[j][2])/2;if(z<-.2)continue;c.strokeStyle=rgba(COL.cy,.10+.3*Math.max(0,z));c.beginPath();c.moveTo(P[i][0],P[i][1]);c.lineTo(P[j][0],P[j][1]);c.stroke()}
  for(const p of P)if(p[2]>-.2)glow(c,p[0],p[1],7,COL.ice,.25+.5*Math.max(0,p[2]));
  const per=2.6,life=7.8,kk=Math.floor(t/per);
  for(let m=kk-2;m<=kk;m++){if(m<0)continue;const age=t-m*per,al=smooth(0,.7,age)*(1-smooth(life-1,life,age));if(al<=0)continue;const [ln,f,sp]=TP[m%TP.length],txt=f();
   let x0,y0,x1,y1,dir;if(sp=='mx'){x0=cx+(620-642)*k;y0=cy+(405-360)*k;x1=cx-R*.55;y1=cy+R*.6;dir=-1}else{const an=ANG[m%ANG.length];x0=cx+cos(an)*R*.8;y0=cy+sin(an)*R*.8;x1=cx+cos(an)*R*1.3;y1=cy+sin(an)*R*1.3;dir=cos(an)>=0?1:-1}
   const x2=x1+dir*40;c.globalAlpha=al;c.strokeStyle=rgba(LC[ln],.9);c.lineWidth=2;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineTo(x2,y1);c.stroke();
   glow(c,x0,y0,26,LC[ln],al);c.globalAlpha=al;c.fillStyle='#fff';c.beginPath();c.arc(x0,y0,5,0,TAU);c.fill();
   const al2=dir>0?'left':'right',tx=x2+dir*10;T(c,NM[ln],tx,y1-12,AR(700,17),LC[ln],al2);T(c,txt,tx,y1+16,IN(600,23),'#fff',al2);c.globalAlpha=1}
  T(c,'El pulso del mundo, hoy',56,830,AR(900,46),'#fff');T(c,'Seis lentes · datos y pronósticos de fuentes abiertas · se actualiza cada hora',58,866,IN(400,20),COL.mu);
  T(c,'Imagen: NASA Earth Observatory',1548,884,IN(400,14),'#5b6574','right',0);
  c.fillStyle=COL.up;c.globalAlpha=.4+.6*(.5+.5*sin(t*3));c.beginPath();c.arc(1440,846,8,0,TAU);c.fill();c.globalAlpha=1;T(c,'En vivo',1462,854,IN(600,22),COL.wh,'left',0)}}

/* ---------- Curiosity: la humanidad encendida (NASA) ---------- */
function Curiosity(){const SH=[['c38','Europa',[[315,619],[162,369],[352,366]]],['c61','Egipto y el Nilo',[[826,173],[794,283]]],['c78','Norte de la India',[[375,368],[219,208],[350,257]]],['c91','Corea del Sur',[[614,319],[861,448],[750,454]]],['c112','Este de Estados Unidos',[[667,470],[946,305],[659,224],[1056,247],[793,258]]]],per=3;
 const idx=lt=>Math.min(SH.length-1,Math.floor(lt/per));
 const f=function(c,t,o){const i=idx(o.lt),u=(o.lt-i*per)/per,[,name,pts]=SH[i],fd=Math.min(1,u*5,(1-u)*5);
  pts.forEach(([px,py],j)=>{const [x,y]=o.map(px,py),ph=((t+j*.6)%2.4)/2.4,w=1.3-j*.15;glow(c,x,y,40*w,COL.cy,.7*fd);c.strokeStyle=rgba(COL.cy,(1-ph)*fd);c.lineWidth=3;c.beginPath();c.arc(x,y,12*w+ph*70*w,0,TAU);c.stroke()});
  c.globalAlpha=fd;T(c,name,58,236,AR(800,30),COL.cy);c.globalAlpha=1;
  c.fillStyle='rgba(2,8,20,.82)';c.strokeStyle='rgba(60,200,234,.6)';c.lineWidth=1.5;c.beginPath();c.roundRect(56,744,560,112,14);c.fill();c.stroke();
  T(c,'México busca ahora',80,782,IN(600,19),COL.mu,'left',0);T(c,(LV.trend()||LV.wiki()||'Tema n.º 1 en Google Trends').slice(0,34),80,826,AR(800,32),'#fff','left',0);T(c,LV.trend()?'Google Trends · en vivo':LV.wiki()?'Lo más leído en Wikipedia en español · en vivo':'',80,850,IN(400,15),COL.mu,'left',0);
  head(c,o,'1 de cada 8','personas usa ChatGPT cada semana: 1,000 M','OpenAI, 2026 · los latidos marcan las zonas más encendidas de cada vista');
  T(c,'Imágenes: NASA Earth Observatory',1548,884,IN(400,14),'#8b95a3','right')};
 f.bg=lt=>{const i=idx(lt),u=(lt-i*per)/per;return {el:$(SH[i][0]),w:1280,h:720,z:1.02+.1*u,a:.9,fade:Math.min(1,u*5,(1-u)*5)}};
 return f}
/* ---------- 3. Business: constelación ---------- */
function Business(){const r=rng(17),S=stars(200,8);
 // Gartner, sep 2026: gasto mundial en IA por mercado, millones USD (2026) y crecimiento vs 2025
 const SEG=[['Infraestructura de IA',1484397,51.2,COL.cy],['Servicios de IA',576481,32.8,COL.ice],['Software de IA',461637,60.2,COL.vio],['Ciberseguridad con IA',51347,98.1,COL.mag],['Agentes y asistentes',29219,77.3,COL.mag],['Modelos generativos',28266,117,COL.cy],['Plataformas de datos y ML',26445,36.3,COL.ice],['Desarrollo de apps de IA',9541,38.6,COL.vio],['Datos para IA',3126,278.5,COL.amb]];
 const money=v=>v>=1e6?'$'+(v/1e6).toFixed(2)+' bill.':v>=1e5?'$'+Math.round(v/1e3)+' mil M':'$'+(v/1e3).toFixed(1)+' mil M';
 const K=125/Math.sqrt(2670460),N=[['Gasto mundial en IA',2670460,49.5,COL.cy,1],...SEG].map(([n,v,g,c,core])=>({n,v,g,c,core,r:Math.max(7,K*Math.sqrt(v)),lab:money(v)+' · +'+(g%1?g.toFixed(1):g)+'%'}));
 const SL=[0,0,3,6,1,4,7,2,5,8];const P=N.map((_,i)=>{if(!i)return [0,0,0];const a=SL[i]/9*TAU+.3,rad=1+.08*(i%3);return [cos(a)*rad,(SL[i]%2?.3:-.3),sin(a)*rad]});
 const E=[...N.keys()].slice(1).map(i=>[0,i,r()]).concat([[3,5],[5,6],[3,4],[1,9],[1,7],[2,3],[6,8]].map(([a,b])=>[a,b,r()]));
 const B=Array.from({length:22},()=>[r()*1600,r()*900,60+r()*140,[COL.mag,COL.cy,COL.vio][Math.floor(r()*3)],r()*6]);
 return function(c,t,o){if(!o.bgd){c.fillStyle='#01040a';c.fillRect(0,0,1600,900)}drawStars(c,S,t);
  for(const [x,y,s,col,p] of B)glow(c,x+20*sin(t*.07+p),y+14*cos(t*.05+p),s,col,.10);
  const a=t*.05,tl=.62,cx=800,cy=545,R=290,Dc=3.4;
  const Q=P.map(([x,y,z])=>{const X=x*cos(a)+z*sin(a),Z=-x*sin(a)+z*cos(a),Y=y*cos(tl)-Z*sin(tl),Z2=y*sin(tl)+Z*cos(tl),s=Dc/(Dc-Z2);return [cx+X*R*s*1.8,cy-Y*R*s*1.05,Z2,s]});
  for(const [i,j,ph] of E){const A=Q[i],Bq=Q[j],z=(A[2]+Bq[2])/2,al=.15+.3*(z+1)/2;const gr=c.createLinearGradient(A[0],A[1],Bq[0],Bq[1]);gr.addColorStop(0,rgba(N[i].c,al));gr.addColorStop(1,rgba(N[j].c,al));c.strokeStyle=gr;c.lineWidth=1.6;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(Bq[0],Bq[1]);c.stroke();
   const u=((t*.12+ph)%1);glow(c,A[0]+(Bq[0]-A[0])*u,A[1]+(Bq[1]-A[1])*u,10,i==0?N[j].c:N[i].c,.9*(.4+.6*(z+1)/2))}
  const ord=[...Q.keys()].sort((p,q)=>Q[p][2]-Q[q][2]);
  for(const i of ord){const [x,y,z,s]=Q[i],n=N[i],d=n.core?1:.5+.5*(z+1)/2,rr=n.r*s*(1+.03*sin(t*1.3+i));
   if(n.core){glow(c,x,y,rr*2.4,COL.cy,.7);const g=c.createRadialGradient(x,y,rr*.2,x,y,rr);g.addColorStop(0,'rgba(2,8,18,.92)');g.addColorStop(.72,'rgba(4,20,40,.85)');g.addColorStop(1,rgba(COL.cy,.55));c.fillStyle=g;c.beginPath();c.arc(x,y,rr,0,TAU);c.fill();
    c.strokeStyle=COL.cy;c.lineWidth=3;c.beginPath();c.arc(x,y,rr,0,TAU);c.stroke();
    c.save();c.translate(x,y);c.rotate(t*.25);c.setLineDash([4,10]);c.strokeStyle=rgba(COL.ice,.7);c.lineWidth=2;c.beginPath();c.arc(0,0,rr+16,0,TAU);c.stroke();c.rotate(-t*.6);c.setLineDash([60,30]);c.strokeStyle=rgba(COL.cy,.5);c.beginPath();c.arc(0,0,rr+30,0,TAU);c.stroke();c.restore();
    T(c,n.n,x,y-30,IN(600,20),COL.ice,'center',0);T(c,money(n.v),x,y+10,AR(900,40),'#fff','center',0);T(c,'+49.5% vs 2025',x,y+42,AR(700,20),COL.cy,'center',0);continue}
   glow(c,x,y,rr*2.2+14,n.c,.6*d);c.globalAlpha=d;const g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'rgba(2,8,18,.6)');g.addColorStop(.8,'rgba(2,8,18,.85)');g.addColorStop(1,rgba(n.c,.6));c.fillStyle=g;c.strokeStyle=n.c;c.lineWidth=2;c.beginPath();c.arc(x,y,rr,0,TAU);c.fill();c.stroke();
   const ly=y+rr+24;T(c,n.n,x,ly,IN(600,Math.round(15+3*s)),'#fff','center');T(c,n.lab,x,ly+24,AR(800,Math.round(17+3*s)),n.c,'center');c.globalAlpha=1}
  const [x0,y0]=Q[0];T(c,'2027: $3.64 bill.',x0,y0+N[0].r+76,AR(700,19),COL.ice,'center');
  T(c,'Tamaño del círculo: gasto 2026 por mercado',58,872,IN(400,16),COL.mu,'left',0);
  head(c,o,'+49.5%','crece el gasto mundial en IA; la economía, 3.1%','Gartner, sep 2026 (gasto por mercado) · FMI, 2026')}}

/* ---------- 4. Conversation: mapa de países ---------- */
const ES={'United States of America':'Estados Unidos','Canada':'Canadá','Mexico':'México','Brazil':'Brasil','Argentina':'Argentina','Colombia':'Colombia','Peru':'Perú','Chile':'Chile','Russia':'Rusia','China':'China','India':'India','Australia':'Australia','Germany':'Alemania','France':'Francia','Spain':'España','United Kingdom':'Reino Unido','Nigeria':'Nigeria','South Africa':'Sudáfrica','Egypt':'Egipto','Saudi Arabia':'Arabia Saudita','Japan':'Japón','Indonesia':'Indonesia','Kenya':'Kenia','Turkey':'Turquía','Iran':'Irán','Kazakhstan':'Kazajistán','Algeria':'Argelia','Dem. Rep. Congo':'R. D. Congo','Finland':'Finlandia','Greenland':'Groenlandia','Mongolia':'Mongolia','Venezuela':'Venezuela','Italy':'Italia','Poland':'Polonia','Ukraine':'Ucrania','Pakistan':'Pakistán','Ethiopia':'Etiopía','Philippines':'Filipinas'};
function Conversation(){const r=rng(31),S=stars(120,5);const C=CT.map(x=>({...x,v:r(),p:new Path2D(x.d)}));const by=n=>C.find(x=>x.n==n);
 const bg=off(1600,900,g=>{g.fillStyle='#02040a';g.fillRect(0,0,1600,900);
  for(let lo=-180;lo<=180;lo+=30){}
  for(const x of C){g.fillStyle=mix('#5a3fd0','#2aa8d8',x.v);g.globalAlpha=.22+.3*x.v;g.fill(x.p);g.globalAlpha=1;g.strokeStyle='rgba(60,200,234,.55)';g.lineWidth=1;g.stroke(x.p)}
  for(const x of C){const s=ES[x.n];if(!s||x.a<2500&&!['Mexico','Japan','United Kingdom','Spain','Germany','France','Italy','Kenya','Finland','Philippines'].includes(x.n))continue;T(g,s,x.c[0],x.c[1]+5,IN(600,x.a>20000?16:13),'rgba(230,236,242,.85)','center')}});
 const AR2=[['United States of America','United Kingdom'],['China','United States of America'],['Mexico','United States of America'],['India','United Kingdom'],['Brazil','Spain'],['Russia','Germany'],['Japan','China'],['Nigeria','France'],['Saudi Arabia','India'],['Argentina','Spain'],['Australia','China'],['South Africa','United Kingdom']].map(([a,b])=>[by(a),by(b),r()]);
 const TPC=[['United States of America','aranceles'],['Mexico','remesas'],['India','IA'],['Brazil','clima'],['Germany','energía'],['Japan','robots'],['Nigeria','elecciones'],['China','chips'],['Spain','vivienda'],['United Kingdom','migración'],['Indonesia','sismo'],['Argentina','inflación'],['Saudi Arabia','petróleo'],['France','huelga']].map(([n,w])=>[by(n),w]);
 return function(c,t,o){c.drawImage(bg,0,0);
  for(const x of C)if(x.a>9000)glow(c,x.c[0],x.c[1],18+30*x.v*(.8+.2*sin(t*.8+x.v*9)),COL.cy,.25);
  c.lineWidth=2;for(const [A,B,ph] of AR2){const mx=(A.c[0]+B.c[0])/2,my=Math.min(A.c[1],B.c[1])-80-Math.abs(A.c[0]-B.c[0])*.12;c.strokeStyle=rgba(COL.amb,.35);c.beginPath();c.moveTo(...A.c);c.quadraticCurveTo(mx,my,...B.c);c.stroke();
   const u=(t*.06+ph)%1,x=(1-u)*(1-u)*A.c[0]+2*(1-u)*u*mx+u*u*B.c[0],y=(1-u)*(1-u)*A.c[1]+2*(1-u)*u*my+u*u*B.c[1];glow(c,x,y,16,COL.amb,.95)}
  const per=1.9,life=5.6,k=Math.floor(t/per);
  for(let m=k-2;m<=k;m++){if(m<0)continue;const age=t-m*per,al=smooth(0,.5,age)*(1-smooth(life-.8,life,age)),[ct,w]=TPC[m%TPC.length];if(al<=0)continue;const x=ct.c[0],y=ct.c[1]-28-age*6;
   c.globalAlpha=al;c.font=IN(700,20);const tw=c.measureText(w).width+28;c.fillStyle='rgba(6,20,46,.9)';c.strokeStyle=COL.cy;c.lineWidth=1.5;c.beginPath();c.roundRect(x-tw/2,y-22,tw,34,17);c.fill();c.stroke();T(c,w,x,y+1,IN(700,20),'#fff','center',0);c.globalAlpha=1}
  const lg=c.createLinearGradient(58,0,318,0);lg.addColorStop(0,'#5a3fd0');lg.addColorStop(1,'#2aa8d8');c.fillStyle=lg;c.fillRect(58,826,260,10);T(c,'Confianza en las noticias por país',58,812,IN(600,17),COL.wh);T(c,'baja',58,860,IN(400,15),COL.mu);T(c,'alta',318,860,IN(400,15),COL.mu,'right');
  T(c,'Arcos: noticias que viajan entre países (GDELT)',380,860,IN(400,15),COL.amb,'left');
  {const im=ICO.chat;if(im&&im.complete&&im.naturalWidth)c.drawImage(im,1110,796,50,50);T(c,'10% se informa con chatbots de IA',1172,818,IN(700,18),'#fff','left');T(c,'cada semana · Reuters Institute, 2026',1172,844,IN(400,15),COL.mu,'left')}
  head(c,o,'37%','confía en las noticias, el mínimo desde 2015','Reuters Institute, 2026 · temas y arcos: GDELT, en vivo','#ff6b5e');ill(c)}}

/* ---------- 5. Motion ---------- */
function icon(c,k,x,y,s,col){c.save();c.translate(x,y);c.scale(s/24,s/24);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=2;c.lineCap='round';c.lineJoin='round';c.beginPath();
 if(k=='air'){c.moveTo(12,2);c.lineTo(14,9);c.lineTo(22,13);c.lineTo(22,15);c.lineTo(14,13);c.lineTo(13.5,19);c.lineTo(16,21);c.lineTo(16,22);c.lineTo(12,21);c.lineTo(8,22);c.lineTo(8,21);c.lineTo(10.5,19);c.lineTo(10,13);c.lineTo(2,15);c.lineTo(2,13);c.lineTo(10,9);c.closePath();c.fill()}
 else if(k=='dis'){c.arc(12,4.5,2.5,0,TAU);c.fill();c.beginPath();c.moveTo(12,8);c.lineTo(11,14);c.lineTo(7,21);c.moveTo(11,14);c.lineTo(15,21);c.moveTo(12,9);c.lineTo(16,12);c.moveTo(12,9);c.lineTo(8,12);c.moveTo(17,6);c.lineTo(21,6);c.moveTo(19,4);c.lineTo(21,6);c.lineTo(19,8);c.stroke()}
 else if(k=='rem'){c.arc(12,12,9,0,TAU);c.stroke();c.font='700 13px Inter';c.textAlign='center';c.fillText('$',12,16.5)}
 else if(k=='mig'){c.arc(8,6,2.5,0,TAU);c.fill();c.beginPath();c.arc(16,6,2.5,0,TAU);c.fill();c.beginPath();c.moveTo(4,20);c.lineTo(4,14);c.quadraticCurveTo(8,9,12,14);c.lineTo(12,20);c.moveTo(12,14);c.quadraticCurveTo(16,9,20,14);c.lineTo(20,20);c.stroke()}
 else if(k=='tur'){c.roundRect(4,8,16,12,2);c.stroke();c.beginPath();c.moveTo(9,8);c.lineTo(9,5);c.lineTo(15,5);c.lineTo(15,8);c.moveTo(4,13);c.lineTo(20,13);c.stroke()}
 c.restore()}
function Motion(){const r=rng(12);const bg=off(1600,900,g=>{g.fillStyle='#02050b';g.fillRect(0,0,1600,900);g.fillStyle='#0e2242';for(const [lo,la] of G3){const [x,y]=eq(lo,la);g.beginPath();g.arc(x,y,3,0,TAU);g.fill()}});
 const mk=(n,src,dst,col,p0,p1,h=1)=>Array.from({length:n},()=>{const a=eq(...src[Math.floor(r()*src.length)]),b=eq(...dst[Math.floor(r()*dst.length)]);const j=()=>(r()*2-1)*18;const A=[a[0]+j(),a[1]+j()],B=[b[0]+j(),b[1]+j()],d=Math.hypot(B[0]-A[0],B[1]-A[1]);return {A,B,M:[(A[0]+B[0])/2+(r()*2-1)*40,(A[1]+B[1])/2-d*.25*h-r()*30],per:p0+r()*(p1-p0),ph:r(),col}});
 const RF=[[[25,13],[[21,13],[31,26],[31,8]],14],[[38,35],[[33,39],[35.8,33.9],[10,51],[36,31]],13],[[66,34],[[53,32],[70,30]],10],[[31,49],[[19,52],[10,51],[14,50]],9],[[-66,7],[[-74,4],[-76,-10],[-60,2],[-71,-33]],8],[[28,-2],[[32,1],[29,-6]],8],[[96,21],[[92,21.5]],4],[[31,7],[[32,1],[39,9]],4],[[45,5],[[40,0],[39,9]],4]];
 const INT=[[[25,13],11],[[28,-2],7],[[-75,6],7],[[46,15],4],[[38,35],7],[[34.4,31.4],2],[[96,21],3],[[31,49],4],[[45,5],3]];
 const F=[];RF.forEach(([o,ds,w])=>{for(let i=0;i<w*2;i++)F.push(...mk(1,[o],[ds[i%ds.length]],COL.dn,32,50,.5))});
 const IP=[];INT.forEach(([o,w])=>{const [x,y]=eq(...o);for(let i=0;i<w*2;i++)IP.push([x,y,6+r()*18,r()*TAU,.08+r()*.12])});
 F.push(...mk(36,[[-118,34],[-87,41],[-96,33],[-74,40],[-80,26]],[[-99,19.4],[-103,20.7],[-100,25.7],[-96,17],[-92,16.8]],COL.up,22,32,.4),
  ...mk(70,[[-99,19],[-90,14],[78,22],[30,30],[10,9],[-74,4],[121,14],[90,24]],[[-95,37],[-80,40],[45,24],[55,25],[2,47],[-3,40],[13,52],[-79,43]],COL.vio,36,56,.8),
  ...mk(70,[[2,48],[-3,40],[12,42],[-74,40],[139,36],[100,14],[-87,21],[29,41],[114,22]],[[-87,21],[2,48],[12,42],[-74,40],[100,14],[-3,40],[29,41],[114,22],[139,36]],COL.ice,40,64,1));
 const [mx,my]=eq(-101,22);const PL=Array.from({length:42},()=>({x:mx+(r()*2-1)*120,y:my+(r()*2-1)*62,a:r()*TAU,v:2+r()*4}));
 const LG=[['air','Aviones sobre México, ahora','OpenSky · en vivo',COL.wh],['dis','118.2 M desplazados','ACNUR, 2026',COL.dn],['rem','$53,255 M USD en remesas','Banxico · +2.6% anual',COL.up],['mig','304 M migrantes en el mundo','ONU DESA, 2024',COL.vio],['tur','1,400 M llegadas de turistas','ONU Turismo, 2024',COL.ice]];
 return function(c,t,o){c.drawImage(bg,0,0);
  for(const f of F){for(let k=0;k<4;k++){const u=((t/f.per+f.ph)-k*.006+1)%1,x=(1-u)*(1-u)*f.A[0]+2*(1-u)*u*f.M[0]+u*u*f.B[0],y=(1-u)*(1-u)*f.A[1]+2*(1-u)*u*f.M[1]+u*u*f.B[1];const fade=smooth(0,.08,u)*(1-smooth(.9,1,u));glow(c,x,y,k?5:9,f.col,(k?.25:.9)*fade)}}
  for(const [x,y,rd,ph,w] of IP){const an=ph+t*w;glow(c,x+cos(an)*rd,y+sin(an)*rd*.7,8,COL.dn,.75)}
  for(const p of PL){const d=(t*p.v)%240,x=p.x+cos(p.a)*(d-120),y=p.y+sin(p.a)*(d-120)*.6,fd=1-Math.abs(d-120)/120;c.globalAlpha=Math.min(1,fd*2);c.save();c.translate(x,y);c.rotate(p.a+PI/2);icon(c,'air',-7,-7,14,'#fff');c.restore();c.globalAlpha=1}
  c.fillStyle='rgba(2,5,11,.82)';c.fillRect(0,790,1600,110);
  LG.forEach(([k,a,b,col],i)=>{const x=58+i*304;if(k=='air'&&LV.sky())a=LV.sky()+' aviones sobre México, ahora';const im=ICO[k];if(im&&im.complete&&im.naturalWidth)c.drawImage(im,x-4,802,42,42);else icon(c,k,x,812,30,col);T(c,a,x+46,826,IN(700,17),'#fff','left',0);T(c,b,x+46,850,IN(400,15),COL.mu,'left',0)});
  head(c,o,'118.2 M','personas desplazadas por la fuerza; el mundo nunca se había movido tanto','ACNUR, 2026 · cada punto rojo = 100,000 personas','#ff6b5e')}}

/* ---------- 6. Planet ---------- */
function Planet(){const r=rng(21),S=stars(240,12);const D=G2.map(([lo,la])=>{const an=.55+.9*Math.max(0,(la-25)/55)**1.4+(la<-50?.3:0)+(r()-.5)*.35;return [lo*D2R,la*D2R,an]});
 const col=a=>a<.8?COL.ice:a<1.25?mix('#9fe8ff','#ffb547',(a-.8)/.45):mix('#ffb547','#ff6b5e',Math.min(1,(a-1.25)/.4));
 D.forEach(d=>d.push(col(d[2])));const N=177,st=Array.from({length:N},(_,i)=>{const x=i/(N-1);return -0.4+1.6*x**2.6+(r()-.5)*.3});
 return function(c,t,o){c.fillStyle='#000';c.fillRect(0,0,1600,900);drawStars(c,S,t);
  const cx=800,cy=490,R=285,br=.5+.5*sin(t*TAU/7),rot=t*.09-1.2,tl=.38;
  for(let i=0;i<6;i++){const a=-.9+i*.12;c.strokeStyle=rgba(COL.cy,.05);c.lineWidth=30;c.beginPath();c.moveTo(cx+cos(a)*R*.3,cy-R);c.lineTo(cx+cos(a)*R*2.2+(i-3)*90,-80);c.stroke()}
  glow(c,cx,cy,R*(1.55+.12*br),COL.cy,.45);
  const g=c.createRadialGradient(cx-R*.3,cy-R*.3,R*.1,cx,cy,R);g.addColorStop(0,'#0a2350');g.addColorStop(1,'#020814');c.fillStyle=g;c.beginPath();c.arc(cx,cy,R,0,TAU);c.fill();
  c.strokeStyle=rgba(COL.ice,.35+.3*br);c.lineWidth=3+3*br;c.beginPath();c.arc(cx,cy,R*(1.03+.03*br),0,TAU);c.stroke();
  for(const [lo,la,an,cl] of D){const l=lo+rot,x=cos(la)*sin(l),y=sin(la),z=cos(la)*cos(l),Y=y*cos(tl)-z*sin(tl),Z=y*sin(tl)+z*cos(tl);if(Z<0)continue;c.globalAlpha=.25+.75*Z;c.fillStyle=cl;c.fillRect(cx+x*R-1.8,cy-Y*R-1.8,3.6,3.6)}c.globalAlpha=1;
  {const lo=-99*D2R+rot,la=19*D2R,x=cos(la)*sin(lo),y=sin(la),z=cos(la)*cos(lo),Y=y*cos(tl)-z*sin(tl),Z=y*sin(tl)+z*cos(tl);if(Z>.1){const px=cx+x*R,py=cy-Y*R,ph=(t%2.6)/2.6;glow(c,px,py,30,'#ffffff',.9*Z);for(let k=0;k<2;k++){const q=(ph+k*.5)%1;c.strokeStyle=rgba('#ffffff',(1-q)*Z);c.lineWidth=2;c.beginPath();c.ellipse(px,py,8+q*70,(8+q*70)*.6,0,0,TAU);c.stroke()}T(c,LV.quake()||'Sismos en México · USGS, en vivo',px+18,py-16,IN(600,18),'#fff')}}
  T(c,`CO₂: ${(430.2+2*br).toFixed(1)} ppm`,cx+R*1.05,cy-R*.9,AR(800,26),COL.ice);T(c,'el halo respira con el ciclo del año',cx+R*1.05,cy-R*.9+26,IN(400,17),COL.mu);
  const w=1484/N;st.forEach((v,i)=>{c.fillStyle=v<0?mix('#3a6fd8','#9fe8ff',v+1>1?1:v+1):v<.8?mix('#9fe8ff','#ffb547',v/.8):mix('#ffb547','#ff6b5e',Math.min(1,(v-.8)/.4));c.fillRect(58+i*w,840,w+.5,22)});
  T(c,'1850',58,884,IN(500,15),COL.mu,'left',0);T(c,'2026 · +1.75 °C',1542,884,IN(700,15),COL.dn,'right',0);T(c,'Una franja por año',800,884,IN(400,15),COL.mu,'center',0);
  T(c,'Color de cada punto: cuánto se ha calentado esa zona',58,226,IN(400,18),COL.mu);
  head(c,o,'+1.75 °C','el octubre más cálido jamás registrado','Copernicus, 2026 · Met Office · USGS en vivo','#ff6b5e');ill(c)}}

/* ---------- 7. Research: convergencia ---------- */
function Research(){const r=rng(41),S=stars(160,14);
 const TP=[['IA en la empresa',14900,COL.cy],['Sostenibilidad y ESG',9800,COL.ice],['Finanzas digitales',7400,COL.vio],['Comportamiento del consumidor',6900,COL.mag],['Cadenas de suministro',6200,COL.ice],['Emprendimiento',5100,COL.vio],['Trabajo híbrido',4300,COL.mag],['Economía circular',3600,COL.ice],['Gobierno corporativo',2900,COL.vio]];
 const FX=1150,FY=520,L=TP.map(([n,v,c],i)=>{const y=250+i*66,k=Math.round(3+v/14900*30);return {n,v,c,y,ln:Array.from({length:k},(_,j)=>({o:(j-(k-1)/2),ph:r()*TAU,u:r(),sp:.05+r()*.05}))}});
 const bz=(p0,p1,p2,p3,u)=>{const m=1-u;return m*m*m*p0+3*m*m*u*p1+3*m*u*u*p2+u*u*u*p3};
 return function(c,t,o){if(!o.bgd){c.fillStyle='#01040a';c.fillRect(0,0,1600,900)}drawStars(c,S,t);
  const bg=c.createLinearGradient(FX,0,1600,0);bg.addColorStop(0,'rgba(60,200,234,.0)');bg.addColorStop(.2,'rgba(60,200,234,.10)');bg.addColorStop(1,'rgba(106,92,255,.18)');
  c.globalCompositeOperation='lighter';
  L.forEach((b,i)=>{const main=i==0;for(const l of b.ln){const x0=400,y0=b.y+l.o*(main?3.2:2.4),x1=720,y1=b.y+l.o*(main?9:7)*(1+.5*sin(t*.35+l.ph)),x2=1040,y2=FY+l.o*4+(b.y-FY)*.18+18*sin(t*.3+i+l.ph*.3),x3=FX,y3=FY;
   c.strokeStyle=rgba(b.c,main?.42:.2);c.lineWidth=main?1.8:1.2;c.beginPath();c.moveTo(x0,y0);c.bezierCurveTo(x1,y1,x2,y2,x3,y3);c.stroke();
   const u=(t*l.sp+l.u)%1;glow(c,bz(x0,x1,x2,x3,u),bz(y0,y1,y2,y3,u),main?9:7,b.c,.9)}});
  c.globalCompositeOperation='source-over';
  c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.beginPath();c.moveTo(FX,FY);c.lineTo(1600,FY);c.stroke();for(let x=FX+20;x<1600;x+=24){c.beginPath();c.moveTo(x,FY-(x%120<24?10:5));c.lineTo(x,FY+(x%120<24?10:5));c.stroke()}
  glow(c,FX,FY,170+10*sin(t*1.2),COL.cy,.8);glow(c,FX,FY,70,'#ffffff',1);
  T(c,'El futuro de los negocios',FX+20,FY-40,AR(800,24),'#fff');T(c,'hacia donde converge la investigación',FX+20,FY+48,IN(400,17),COL.mu);
  L.forEach((b,i)=>{const main=i==0;T(c,b.n,385,b.y-4,main?AR(800,22):IN(600,17),main?COL.cy:'#e6ebf1','right');T(c,(i==0&&LV.oa()?LV.oa():b.v).toLocaleString('en-US')+(i==0&&LV.oa()?' artículos en '+LV.oaY():' artículos'),385,b.y+18,main?AR(800,18):IN(400,15),main?'#fff':COL.mu,'right')});
  head(c,o,'88%','de las empresas ya usa IA y la investigación en negocios corre tras ella','McKinsey, 2026 · grosor = artículos por tema (OpenAlex; IA en la empresa, en vivo)');ill(c)}}

/* ---------- runtime ---------- */
const LENS=[['cur','Human Curiosity Index','¿Qué está despertando la curiosidad de la humanidad?','1,000 M','usan ChatGPT cada semana',0],['neg','Future of Business Tracker','¿Qué tecnologías están ganando relevancia y podrían transformar los negocios?','+49.5%','alza del gasto en IA',0],['con','Global Conversation Index','¿De qué está hablando el mundo?','37%','confían en las noticias',1],['mov','Humanity in Motion','¿Qué está haciendo la humanidad en este momento?','118.2 M','desplazados por la fuerza',1],['pla','Planet Pulse','¿Qué está sucediendo con nuestro planeta?','+1.75 °C','octubre más cálido',1],['inv','Business Research Index','¿Qué está investigando la comunidad académica mundial sobre el futuro de los negocios?','88%','empresas que usan IA',0]];
const lv=$('lv'),sp=1010/6;{let d='M52 0';for(let i=0;i<6;i++){const y=10+sp*i+sp/2;if(i){const m=y-sp/2;d+=` L52 ${m-16} L60 ${m-8} L44 ${m+2} L62 ${m+8} L52 ${m+14}`}d+=` L52 ${y}`}d+=' L52 1010';
 lv.innerHTML=`<svg viewBox="0 0 440 1010"><path d="${d}" stroke="#1f4a8a" stroke-width="3" fill="none"/></svg>`+LENS.map(([id,n,q,val,lab,neg])=>`<div class="st"><div class="ic"><img src="icons/${id}.png" alt=""></div><div class="bk"><div class="t">${n}</div><div class="q">${q}</div><div class="d${neg?' n':''}">${val}<small>${lab}</small></div></div></div>`).join('')+'<div class="lt" id="lt"></div>'}
const lt=$('lt');lt.style.transition='top 1.4s cubic-bezier(.6,0,.3,1)';
function setActive(i){[...lv.querySelectorAll('.st')].forEach((s,k)=>s.classList.toggle('on',k==i));lt.style.top=(i<0?4:10+sp*i+sp/2)+'px'}
const BIZ=Business(),RES=Research();BIZ.bg=()=>({el:V.business,w:1280,h:720,z:1,a:.5});RES.bg=()=>({el:V.research,w:1280,h:720,z:1,a:.6});
const SC=[['cover',Cover(),12],['cur',Curiosity(),15],['neg',BIZ,15],['con',Conversation(),15],['mov',Motion(),15],['pla',Planet(),15],['inv',RES,15]];
const pin=location.hash.slice(1),PL=SC.filter(s=>!pin||s[0]==pin).length?SC.filter(s=>!pin||s[0]==pin):SC;
const cv=$('cv'),dpr=Math.min(2,devicePixelRatio||1),W=1480,H=1010;cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');
const k=Math.min(W/1600,H/900),lx=(W-1600*k)/2,ly=(H-900*k)/2,TOT=PL.reduce((a,s)=>a+s[2],0);let cur=-1;
function frame(now){const t=now/1000;let q=t%TOT,i=0;while(q>=PL[i][2]){q-=PL[i][2];i++}const [id,sc]=PL[i];
 if(i!=cur){cur=i;setActive(id=='cover'?-1:LENS.findIndex(l=>l[0]==id))}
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
