/* „Ablago holt die Post“: die gezeichnete Szene im Abschnitt „Ablegen“ der privaten Seite.
   Sie hängt nur von der Zeit ab: zeichne(t) stellt jeden Augenblick her, deshalb lässt sie sich anhalten und wiederholen.
   Alle Texte stehen in der Seite (TEXT.szene), dazu die Breite der Markerstriche, weil sie zum Wort passen muss.
   Ohne JavaScript und bei „Bewegung reduzieren“ erzählt die Liste .erzaehlt dasselbe in Worten. */
(function(){
'use strict';
if(!window.IntersectionObserver||!window.ResizeObserver)return;
const S=window.TEXT.szene, $=q=>document.querySelector(q);
const FRAGE=23, ENDE=29.4;
/* Der Augenblick mit der Waschmaschine: So lange steht die übrige Handlung still (ab VON, für LANG Sekunden). */
const VON=18.6, LANG=3.4;
/* Wann welcher Satz kommt. Die Sätze selbst stehen in der Seite (TEXT.szene). */
const WANN=[.05,2.5,4.2,5.6,7,9.9,12.2,14.3,16.6,18.6,20.5,22.4], DANACH=[FRAGE+.05,26.4];
const weich=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, linear=x=>x, feder=x=>1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
/* Stützpunkte [Zeit, Wert]; dazwischen weich. */
function spur(t,p,f=weich){if(t<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(t<p[i][0]){const [a,v]=p[i-1],[b,w]=p[i];return v+(w-v)*f((t-a)/(b-a))}return p[p.length-1][1]}
const da=(t,a,d=.35)=>Math.max(0,Math.min(1,(t-a)/d));

const PLAY='<svg viewBox="0 0 24 24"><path d="M6 3v18l15-9z"/></svg>', PAUSE='<svg viewBox="0 0 24 24"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>';
const REIHEN=[
  '<circle r="19" fill="#E0A24A"/><circle r="15" fill="#F7D774"/><g fill="#B3261C"><circle cx="-6" cy="-5" r="3.500"/><circle cx="6" cy="-3" r="3.500"/><circle cx="-1" cy="7" r="3.500"/></g>',
  '<path d="M-19-10H10L20 0 10 10H-19z" fill="#D8372B"/><text x="-4" y="7" font-size="19" font-weight="800" text-anchor="middle" fill="#fff">%</text>',
  '<path d="M0 15C-26-3-16-19-6-16-2-15 0-11 0-9 0-11 2-15 6-16 16-19 26-3 0 15z" fill="#E36F7E"/>',
  '<path d="M-13-18H13V18l-4.300-4-4.300 4L0 14l-4.300 4-4.400-4-4.300 4z" fill="#fff" stroke="#1F4E79" stroke-width="2.500"/><path d="M-7-9H7M-7-3H7M-7 4H1" stroke="#1F4E79" stroke-width="2.500"/>',
  '<circle r="17" fill="#fff" stroke="#26303B" stroke-width="2.500"/><path d="M0-8l8 6-3 9H-5l-3-9z" fill="#26303B"/>'];
const RY=[212,282,352,422,492];
const MARKEN=[ /* Blatt 300 × 390 um die Mitte: Strich und Farbe des Zettels; x und b nennt die Seite, denn sie hängen am Wort */
  {t:12.3,y:-52,h:36,f:'#FDFCF8'},
  {t:14.3,y:-165,h:30,f:'#F4B9C4'},
  {t:15.3,y:58,h:30,f:'#A9D3B0'},
  {t:16.7,y:120,h:27,f:'#AFD0EA'},
  {t:18.9,y:0,h:34}].map((m,i)=>({...m,x:S.striche[i][0],b:S.striche[i][1]}));
/* Zeichen der Mappen, 60 × 60 um die Mitte: dasselbe auf Zettel, Blatt und Mappe. */
const ZEICHEN={
  ja:'<rect x="-27" y="-32" width="54" height="64" rx="5" fill="#fff" stroke="#1A2433" stroke-width="4"/><path d="M-27-17H27" stroke="#1A2433" stroke-width="3"/><circle cx="17" cy="-24.500" r="3" fill="#C2302B"/><path d="M-20-24.500H-4" stroke="#1A2433" stroke-width="3.500"/><circle cy="8" r="18" fill="#AFD0EA" stroke="#1A2433" stroke-width="4"/><g class="trommel"><path d="M-13 8q6.500-7 13 0t13 0a13 13 0 0 1-26 0z" transform="translate(0 0)" fill="#2F70A8"/></g>',
  nein:'<path d="M-24 30V-4H24V30z" fill="#fff" stroke="#1A2433" stroke-width="4"/><path d="M-32-2L0-32 32-2z" fill="#C2302B" stroke="#1A2433" stroke-width="4" stroke-linejoin="round"/><rect x="-7" y="9" width="14" height="21" fill="#7B4B2A"/>'};
/* Schriftgröße, die auch längere Wörter in ihren Platz bringt: bis n Zeichen voll, darüber kleiner. */
const passt=(wort,groesse,n)=>+(groesse*Math.min(1,n/wort.length)).toFixed(1);
const HERVOR=(n)=>`<path d="M0 0h104l14 16H262V124H0z" fill="${n==='ja'?'#F7DC6F':'#F4B9C4'}"/><path d="M0 0h104l14 16H262V124H0z" fill="none" stroke="#1A2433" stroke-width="4" stroke-linejoin="round"/><g transform="translate(46 72)">${ZEICHEN[n]}</g><text x="88" y="55" font-size="21">${S.kommtIn}</text><text x="88" y="92" class="tit" font-size="${n==='ja'?passt(S.mappe,26,13):34}">${n==='ja'?S.mappe:S.andere}</text>`;

function bauSzene(w){
  const reihen=REIHEN.map((r,i)=>`<g class="reihe" data-i="${i}"><rect x="102" y="${RY[i]-32}" width="496" height="64" rx="6" class="rflaeche"/><circle cx="126" cy="${RY[i]}" r="6" fill="#1F4E79"/>
    <text x="146" y="${RY[i]-3}" font-size="28" font-weight="700">${S.mails[i][0]}</text><text x="146" y="${RY[i]+22}" font-size="21" fill="#4A5668">${S.mails[i][1]}</text><g class="rbild" data-y="${RY[i]}">${r}</g></g>`).join('');
  const sprossen=[300,356,412,468,524].map(y=>`<path d="M${706-(y-250)*.07} ${y}H${786+(y-250)*.07}" stroke="#94643F" stroke-width="11" stroke-linecap="round"/>`).join('');
  const linien=(y,l)=>l.map((b,i)=>`<rect x="-120" y="${y+i*15}" width="${b}" height="6" rx="1" fill="#1A2433" opacity=".18"/>`).join('');
  const mappe=(x,y,f,n)=>`<g transform="translate(${x} ${y})"><path d="M0 0h118l14 18H330V240H0z" fill="${f}"/><path d="M0 18H330" stroke="#1A2433" stroke-opacity=".08" stroke-width="2"/><text x="16" y="31" class="tit" font-size="34">${n}</text></g>`;
  w.innerHTML=`<svg aria-hidden="true" preserveAspectRatio="xMidYMid slice">
  <rect x="-1500" y="620" width="6000" height="1400" class="boden"/><rect x="-1500" y="614" width="6000" height="10" class="leiste"/>
  <g class="deko"><g transform="translate(840 150)"><rect width="150" height="112" fill="#FFFDF6" stroke="#7B4B2A" stroke-width="9"/><path d="M12 96c20-8 36 6 60-2s40 4 66-1" stroke="#4FA350" stroke-width="6" fill="none"/><path d="M52 92V58h40v34M46 60l26-24 27 23" stroke="#C93A32" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="122" cy="26" r="10" stroke="#F0A81E" stroke-width="5" fill="none"/></g>
   <g transform="translate(1650 620)"><path d="M-30-60H30L22 0H-22z" fill="#C2302B"/><path d="M0-60V-150M0-92q-44-6-54-50q44 4 54 50M0-110q42-10 48-60q-46 8-48 60" stroke="#3C8D6B" stroke-width="6" fill="#3C8D6B"/></g></g>
  <!-- Bildschirm mit Mailprogramm -->
  <path d="M300 560h100l14 62H286z" fill="#3A4452"/><rect x="230" y="608" width="240" height="14" rx="7" fill="#26303B"/>
  <rect x="78" y="108" width="544" height="462" rx="20" fill="#26303B"/><rect x="94" y="124" width="512" height="414" rx="6" fill="#FDFCF8"/><path d="M94 130a6 6 0 0 1 6-6H600a6 6 0 0 1 6 6V172H94z" fill="#DCE6EE"/>
  <text x="112" y="158" font-size="25" class="tit">${S.posteingang}</text><g fill="#7F8998"><circle cx="546" cy="148" r="6"/><circle cx="566" cy="148" r="6"/><circle cx="586" cy="148" r="6"/></g>${reihen}
  <g class="leiter"><path d="M714 236L686 620M778 236L806 620" stroke="#7B4B2A" stroke-width="12" stroke-linecap="round"/>${sprossen}</g>
  <!-- Staffelei -->
  <path d="M1230 96L1120 622M1230 96L1340 622M1230 110V600" stroke="#7B4B2A" stroke-width="12" stroke-linecap="round"/><rect x="1064" y="532" width="332" height="16" rx="5" fill="#94643F"/>
  <!-- Mappen -->
  ${mappe(2010,330,'#A9D3B0',S.dritte)}<g class="zweite">${mappe(1960,372,'#F4B9C4',S.andere)}</g><g class="hinten"><path d="M1905 420h118l14 18H2235V622H1905z" fill="#D9B93F"/><g class="drin"><g transform="rotate(5 2170 470)"><rect x="2118" y="368" width="112" height="150" fill="#E3DED1"/><text x="2224" y="394" font-size="16" text-anchor="end" font-weight="700">${S.anleitung}</text></g><g transform="rotate(-4 1965 470)"><rect x="1914" y="392" width="112" height="130" fill="#FDFCF8"/><text x="1920" y="418" font-size="16" font-weight="700">${S.garantie}</text></g></g></g>
  <g class="rechnung"><rect x="-150" y="-195" width="300" height="390" fill="#0003" transform="translate(7 10)"/><rect x="-150" y="-195" width="300" height="390" fill="#FDFCF8"/>
   ${MARKEN.map(m=>`<rect class="strich" x="${m.x-6}" y="${m.y}" width="${m.b}" height="${m.h}" fill="#FFE45C"/>`).join('')}
   <text x="-120" y="-142" font-size="22" font-weight="800" fill="#0B6E63">${S.mails[3][0]}</text><path d="M96-172l-14 24h11l-5 18 20-27H97l7-15z" fill="#E8A33D"/>
   ${linien(-118,[90,70])}<text x="-120" y="-24" font-size="34" class="tit">${S.zettel[0][1]}</text>
   <text x="-120" y="25" font-size="${passt(S.ware,25,13)}" font-weight="700">${S.ware}</text><text x="120" y="24" font-size="19" text-anchor="end">${S.preis}</text><path d="M-120 42H120" stroke="#1A2433" stroke-width="1.500"/>
   <text x="-120" y="80" font-size="20" font-weight="700">${S.summe}</text><text x="120" y="80" font-size="21" font-weight="800" text-anchor="end">${S.zettel[2][1]}</text>
   <text x="-120" y="112" font-size="17">${S.bitte}</text><text x="-120" y="140" font-size="19">${S.bis} <tspan font-weight="700">${S.zettel[3][1]}</tspan></text>${linien(162,[200,130])}
   <g class="stempel2"><rect x="-84" y="-28" width="168" height="56" rx="8" fill="none" stroke="#C2302B" stroke-width="6"/><text y="14" text-anchor="middle" font-size="40" class="tit" style="fill:#C2302B">${S.stempel}</text></g></g>
  <g class="schatten2"><ellipse cx="60" cy="141" rx="42" ry="5" fill="#0003"/></g>
  <g class="ich">${FIGUR}</g>
  <g class="lupe"><path d="M0 0L-30-4" stroke="#7B4B2A" stroke-width="11" stroke-linecap="round"/><circle cx="-66" cy="-8" r="38" fill="#EAF4FB" fill-opacity=".35" stroke="#26303B" stroke-width="8"/><path d="M-90-20q8-16 24-18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>
  <g class="liste2"><rect x="-6" y="-58" width="52" height="64" rx="3" fill="#FFF4D2" stroke="#DCC68D"/><path d="M4-44H36M4-32H30M4-20H34M4-8H24" stroke="#22409A" stroke-width="3.500" stroke-linecap="round"/></g>
  <g class="stift"><path class="schaft" stroke="#26303B" stroke-width="15" stroke-linecap="round"/><path class="spitze" stroke="#FFE45C" stroke-width="15" stroke-linecap="round"/></g>
  <g class="vorn"><path d="M1905 462H2235V622H1905z" fill="#F7DC6F"/><path d="M1905 462H2235" stroke="#1A2433" stroke-opacity=".12" stroke-width="3"/><text x="1925" y="500" font-size="22">${S.mappenwort}</text><text x="1925" y="546" class="tit mname" font-size="${passt(S.mappe,38,13)}"></text><g class="mbild"></g></g>
  <g class="zettel2">${MARKEN.slice(0,4).map((m,i)=>`<g class="zl" data-y="${96+i*87}"><rect width="226" height="76" fill="${m.f}"/><text x="16" y="28" font-size="20">${S.zettel[i][0]}</text><text x="16" y="60" font-size="${passt(S.zettel[i][1],28,15)}" font-weight="700">${S.zettel[i][1]}</text></g>`).join('')}</g><g class="ziel"></g>
  </svg><div class="blase" aria-hidden="true"><span></span><b class="pause"><i></i>${S.angehalten}<u>${PLAY}${S.spielen}</u></b></div>`;
}

function Szene(w,sagt){
  bauSzene(w);
  const q=s=>w.querySelector(s), svg=q('svg'), blase=q('.blase'), spruch=q('.blase span'), ich=q('.ich'), T=(el,s)=>el.setAttribute('transform',s);
  const el={bl:q('.beinl'),br:q('.beinr'),al:q('.arml'),ar:q('.armr'),pu:q('.pupillen'),au:q('.augen'),pa:q('.blaetter2')};
  const striche=[...w.querySelectorAll('.strich')], zettel=[...w.querySelectorAll('.zl')], reihen=[...w.querySelectorAll('.reihe')], bilder=[...w.querySelectorAll('.rbild')];
  let antwort='ja', satz='', gemalt='';
  const G=1.4;                                              // Größe der Figur
  const X=t=>spur(t,[[0,1020],[1.5,746],[9.500,746],[11.400,985],[20.600,985],[22.300,1800]],x=>x<.12?x*x*4.700:x>.88?1-(1-x)*(1-x)*4.700:.0677+(x-.12)*1.1376);
  const Y=t=>spur(t,[[1.5,620],[2.400,306],[3.900,306],[4.200,376],[5.300,376],[5.600,446],[6.700,446],[7,516],[8.700,516],[9.200,620]]);
  function arm(e,links,winkel){const ruhe=links?118.400:61.600,r=winkel==null?0:((winkel-ruhe+540)%360)-180;T(e,`rotate(${r} ${links?23:97} 76)`);const a=(ruhe+r)*Math.PI/180;return [(links?23:97)+27.300*Math.cos(a),76+27.300*Math.sin(a)]}
  function zeichne(T0,pause){
    const t=T0<VON?T0:T0<VON+LANG?VON:T0-LANG, extra=T0>=VON&&T0<VON+LANG;
    const nach=T0>FRAGE, x=X(t), y=Y(t), vx=Math.abs(X(t+.03)-X(t-.03))/.06, vy=Math.abs(Y(t+.03)-Y(t-.03))/.06, geht=Math.min(1,vx/140), klettert=Math.min(1,vy/90);
    const huepf=geht*Math.abs(Math.sin(x/26))*13+(nach?Math.abs(Math.sin(da(t,23.100,.900)*Math.PI*2))*34*(t<24?1:0):0), kipp=geht*Math.sin(x/26)*4;
    const bein=geht*Math.sin(x/26)*32+klettert*Math.sin(y/14)*20;
    T(ich,`translate(${x-60*G} ${y-140*G-huepf}) rotate(${kipp} ${60*G} ${140*G}) scale(${G})`);
    T(q('.schatten2'),`translate(${x-60*G} ${y-140*G}) scale(${G})`);q('.schatten2').style.opacity=y>600?1-huepf/50:0;
    T(el.bl,`rotate(${bein} 47 106)`);T(el.br,`rotate(${-bein} 73 106)`);
    const zu=[3.300,7.900,13.600,18.500,21,24.700].some(b=>T0>b&&T0<b+.13);T(el.au,zu?'translate(0 62) scale(1 .1)':'');T(el.pa,`rotate(${Math.sin(t*2)*1.500+kipp} 63 60)`);
    /* Arme: Lupe links, Liste rechts, dann das Blatt über dem Kopf, dann der Stift. */
    const traegt=(t>8.300&&t<11.600)||(nach&&t>20.200&&t<22.400), lupe=t>1.300&&t<8.100, stift=t>11.900&&T0<20.4;
    let sp=null;
    if(stift){let m=MARKEN[0],k=0;MARKEN.forEach(n=>{if(T0>=n.t-.45){m=n;k=da(T0,n.t,.8)}});const vor=MARKEN[MARKEN.indexOf(m)-1],u=weich(da(T0,m.t-.45,.45));const ziel=[1230+m.x+m.b*weich(k),330+m.y+m.h/2];
      const von=vor?[1230+vor.x+vor.b,330+vor.y+vor.h/2]:[1080,470];sp=[von[0]+(ziel[0]-von[0])*u,von[1]+(ziel[1]-von[1])*u]}
    const schulter=[x+37*G,y-64*G];
    let wl=null,wr=null;
    if(traegt){wl=-112;wr=-68} else if(lupe){wl=172;wr=-28+Math.sin(t*3)*4} else if(sp) wr=Math.atan2(sp[1]-schulter[1],sp[0]-schulter[0])*180/Math.PI;
    else if(T0>=20.4&&!nach){wr=-24+Math.sin(T0*5)*5} else if(nach&&t>22.900){const u=da(t,23,.3);wl=118.400+u*(130+Math.sin(t*11)*12);wr=61.600-u*(130+Math.sin(t*11)*12)}
    const hl=arm(el.al,true,wl), hr=arm(el.ar,false,wr), welt=h=>[x+(h[0]-60)*G,y-huepf+(h[1]-140)*G];
    const [lx,ly]=welt(hl),[rx,ry]=welt(hr);
    q('.lupe').style.display=lupe&&t>1.600?'':'none';T(q('.lupe'),`translate(${lx} ${ly})`);
    q('.liste2').style.display=lupe?'':'none';T(q('.liste2'),`translate(${rx} ${ry}) rotate(8)`);
    q('.stift').style.display=sp?'':'none';
    if(sp){const l=Math.hypot(sp[0]-rx,sp[1]-ry),ex=(sp[0]-rx)/l,ey=(sp[1]-ry)/l;q('.schaft').setAttribute('d',`M${rx-ex*18} ${ry-ey*18}L${sp[0]-ex*30} ${sp[1]-ey*30}`);q('.spitze').setAttribute('d',`M${sp[0]-ex*22} ${sp[1]-ey*22}L${sp[0]-ex*8} ${sp[1]-ey*8}`)}
    /* Blick */
    /* In der Pause schaut er dich an. */
    let bx=0,by=0;if(pause);else if(t>1.500&&t<8.700){bx=-3.200;by=1.500}else if(sp){bx=3.200;by=(sp[1]-420)/60}else if(extra)bx=3.2;else if(geht>.3)bx=(X(t+.05)>x?3:-3);else if(nach&&t<23)bx=2.500;
    T(el.pu,`translate(${bx} ${by})`);
    /* Mailliste: was er ansieht, wird hell, was er liegen lässt, blass. */
    const bei=[2.400,4.200,5.600,7];
    reihen.forEach((r,i)=>{const an=i<4&&t>=bei[i]&&t<(bei[i+1]||8.600)-.25,weg=t>8.200&&i===3;r.classList.toggle('an',an);r.classList.toggle('treffer',i===3&&an);r.style.opacity=weg?.22:i<3&&t>bei[i]+1.200?.5:1;
      const s=an?1.35:1;T(bilder[i],`translate(566 ${RY[i]}) scale(${s})`)});
    /* Das Blatt: aus der Mail, über den Kopf, an die Staffelei, in die Mappe. */
    const b=q('.rechnung'), kopf=[x,y-huepf-262], P=(a,c,u)=>a+(c-a)*u;let px,py,ps,pr=0,sicht=t>8.050;
    const zx=2074, inM=470;
    if(t<8.900){const u=weich(da(t,8.050,.85));px=P(350,kopf[0],u);py=P(422,kopf[1],u)-Math.sin(u*Math.PI)*60;ps=P(.16,.46,u);pr=P(0,-6,u)}
    else if(t<11.500){px=kopf[0];py=kopf[1];ps=.46;pr=-6+kipp}
    else if(t<=20.100){const u=weich(da(t,11.500,.6));px=P(985,1230,u);py=P(620-262,330,u)-Math.sin(u*Math.PI)*40;ps=P(.46,1,u);pr=P(-6,0,u)}
    else if(t<20.700){const u=weich(da(t,20.100,.6));px=P(1230,kopf[0],u);py=P(330,kopf[1],u)-Math.sin(u*Math.PI)*40;ps=P(1,.46,u);pr=P(0,6,u)}
    else if(t<22.350){px=kopf[0];py=kopf[1];ps=.46;pr=6+kipp}
    else {const u=weich(da(t,22.350,.75));px=P(kopf[0],zx,u);py=P(kopf[1]+huepf,inM,u)-Math.sin(u*Math.PI)*150;ps=P(.46,.55,u);pr=P(6,-4,u)}
    b.style.display=sicht?'':'none';
    /* Der wichtigste Zettel: wohin das Blatt gehört. Er löst sich vom Wort „Waschmaschine“, klebt danach am Blatt und wandert mit. */
    const ja=antwort==='ja';if(gemalt!==antwort){gemalt=antwort;q('.ziel').innerHTML=HERVOR(antwort);q('.mbild').innerHTML=ZEICHEN[antwort]}
    {const u=weich(da(T0,19.700,.700)),k=weich(da(t,19.700,.45)),p=1+.12*Math.sin(da(T0,20.500,.5)*Math.PI);let zx2=P(1110,1424,u),zy=P(310,452,u)-Math.sin(u*Math.PI)*70,zs=P(.3,1,u)*p,zr=P(-8,-2,u);
      const w2=pr*Math.PI/180,ax=-40,ay=-292,kx2=px+(ax*Math.cos(w2)-ay*Math.sin(w2))*ps,ky=py+(ax*Math.sin(w2)+ay*Math.cos(w2))*ps;
      if(nach){zx2=P(1424,kx2,k);zy=P(452,ky,k)-Math.sin(k*Math.PI)*50;zs=P(1,ps,k);zr=P(-2,pr+3,k)}
      q('.ziel').style.display=T0>19.700?'':'none';T(q('.ziel'),`translate(${zx2} ${zy}) rotate(${zr}) scale(${zs})`)}T(b,`translate(${px} ${py}) rotate(${pr}) scale(${ps})`);
    striche.forEach((s,i)=>{const m=MARKEN[i];s.setAttribute('width',Math.max(0,m.b*weich(da(T0,m.t,.8))))});
    const st=da(t,22.950,.18);q('.stempel2').style.opacity=st;T(q('.stempel2'),`translate(0 -96) rotate(-9) scale(${2.400-1.150*st})`);
    zettel.forEach((z,i)=>{const u=da(t,MARKEN[i].t+.65,.4),f=nach?1-da(t,20.050+i*.06,.3):1;z.style.opacity=Math.min(u*2,1)*f;const s=.6+.4*feder(u);T(z,`translate(${1430+(1-u)*-60} ${z.dataset.y}) rotate(${[-2,1.500,-1,2][i]}) scale(${s})`)});
    const gelb=['#F7DC6F','#D9B93F'], rosa=['#F4B9C4','#D590A0'];
    q('.vorn path').setAttribute('fill',(ja?gelb:rosa)[0]);q('.hinten path').setAttribute('fill',(ja?gelb:rosa)[1]);q('.mname').textContent=ja?S.mappe:S.andere;
    q('.zweite path').setAttribute('fill',(ja?rosa:gelb)[0]);q('.zweite text').textContent=ja?S.andere:S.kurz;q('.drin').style.display=ja?'':'none';
    /* Beim Einsortieren antwortet die Mappe: Ihr Zeichen hüpft, die Trommel dreht sich. */
    const h=da(t,22.950,.6);T(q('.mbild'),`translate(2190 526) scale(${1+.35*Math.sin(h*Math.PI)})`);const tr=q('.mbild .trommel');if(tr)T(tr,`rotate(${t>22.950?(t-22.950)*400:0} 0 8)`);
    /* Kamera: folgt der Handlung und geht dort näher heran, wo es etwas zu lesen gibt. */
    const W=w.clientWidth,H=w.clientHeight,hoch=W/H<1.15;let cx,cy,cw;
    const mit=(a,b,c)=>x<985?a+(b-a)*weich((x-746)/239):b+(c-b)*(x-985)/815;
    if(hoch){cx=t<9.500?spur(t,[[0,680],[2.200,465]]):mit(465,1297,1990);cw=spur(t,[[0,760],[9.500,760],[11.300,820],[20.500,820],[22.300,650]]);cy=620-cw*H/W*.4}
    else{cx=t<9.500?spur(t,[[0,560],[2.400,430]]):mit(430,1270,1960);cw=spur(t,[[0,1320],[2.600,1130],[8.700,1130],[10,1250],[12.200,1090],[20.300,1090],[21.300,1300],[22.900,1080]]);cy=spur(t,[[0,360],[9,355],[11.300,345],[20.500,345],[22.300,380]])}
    let ch=cw*H/W;if(!hoch&&ch<590){ch=590;cw=ch*W/H}
    svg.setAttribute('viewBox',`${cx-cw/2} ${cy-ch/2} ${cw} ${ch}`);
    /* Sprechblase in echter Schriftgröße, damit sie auch am Handy lesbar bleibt. */
    let s='';WANN.forEach((z,i)=>{if(T0>=z)s=S.saetze[i]});if(nach)DANACH.forEach((z,i)=>{if(T0>=z)s=S[antwort][i]});
    if(s!==satz){satz=s;spruch.textContent=s;blase.classList.remove('neu');void blase.offsetWidth;blase.classList.add('neu');sagt(s)}
    blase.style.display=s?'':'none';
    if(s){const f=W/cw,amBlatt=!hoch&&t>11.5&&t<20.1;blase.style.maxWidth=amBlatt?`min(330px,${(1068-(cx-cw/2))*f-10}px)`:'';
      const kx=(x-(cx-cw/2))*f,oben=(y-huepf-(traegt?(nach?300:256):132)*G-(cy-ch/2))*f,bw=blase.offsetWidth,bh=blase.offsetHeight;
      let l=kx-bw/2;const px2=u=>(u-(cx-cw/2))*f;
      if(!hoch){if(t>2.200&&t<8.600)l=Math.max(l,px2(632));if(amBlatt)l=Math.min(l,px2(1068)-bw)}
      l=Math.max(10,Math.min(W-bw-10,l));const o=hoch?Math.min(Math.max(12,oben-bh-14),(H*.9-545*f)-bh-10):Math.max(8,oben-bh-14);
      blase.style.left=l+'px';blase.style.top=o+'px';blase.style.setProperty('--zeig',Math.max(20,Math.min(bw-20,kx-l))+'px')}
  }
  return {zeichne,setze(a){antwort=a}};
}

/* Die Ablago-Figur aus dem Kennenlernen (dms: web/src/kennenlernen/Szene.tsx), 120 × 146, Füße auf y = 140. */
const FIGUR=`
<g class="beinl"><path d="M47 104V131" stroke="var(--glied)" stroke-width="7" stroke-linecap="round"/><path d="M36 139a8 7 0 0 1 8-8h7a3 3 0 0 1 3 3v5z" fill="var(--schuh)"/></g>
<g class="beinr"><path d="M73 104V131" stroke="var(--glied)" stroke-width="7" stroke-linecap="round"/><path d="M66 139v-5a3 3 0 0 1 3-3h7a8 7 0 0 1 8 8z" fill="var(--schuh)"/></g>
<path d="M20 52V40a10 10 0 0 1 10-10h20a8 8 0 0 1 6 3l6 7v12z" fill="var(--fig2)"/>
<g class="blaetter2"><rect x="42" y="18" width="42" height="44" rx="4" fill="#fff" stroke="#B9C6D3" transform="rotate(-7 63 40)"/><rect x="54" y="22" width="36" height="40" rx="4" fill="#FFF4D2" stroke="#DCC68D" transform="rotate(9 72 40)"/></g>
<path d="M18 56a14 14 0 0 1 14-14H88a14 14 0 0 1 14 14V94a18 18 0 0 1-18 18H36a18 18 0 0 1-18-18z" fill="var(--fig)"/>
<path d="M26 52q34-9 68 0" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" fill="none"/>
<g class="augen"><ellipse cx="46" cy="69" rx="9.5" ry="11" fill="#fff"/><ellipse cx="74" cy="69" rx="9.5" ry="11" fill="#fff"/>
<g class="pupillen"><circle cx="46.700" cy="70" r="5.600" fill="#17202B"/><circle cx="73.300" cy="70" r="5.600" fill="#17202B"/><circle cx="48.800" cy="67.500" r="2" fill="#fff"/><circle cx="75.400" cy="67.500" r="2" fill="#fff"/></g></g>
<ellipse cx="33" cy="83" rx="6" ry="3.800" fill="#FF9C8A" fill-opacity=".6"/><ellipse cx="87" cy="83" rx="6" ry="3.800" fill="#FF9C8A" fill-opacity=".6"/>
<path d="M50 85q10 11 20 0q-1.500-2-3.500-1.200q-6.500 2.200-13 0q-2-.8-3.500 1.200z" fill="#5A1F1B"/><path d="M55 89.300q5 2.800 10 0q-5-3.200-10 0z" fill="#FF9C8A"/>
<path d="M60 102l-13-6v13zM60 102l13-6v13z" fill="#E8A33D"/><circle cx="60" cy="102" r="3.600" fill="#C47F1F"/>
<g class="arml"><path d="M22 76Q8 84 10 98" stroke="var(--glied)" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="10" cy="100" r="6.500" fill="#fff" stroke="var(--glied)" stroke-width="1.500"/></g>
<g class="armr"><path d="M98 76Q112 84 110 98" stroke="var(--glied)" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="110" cy="100" r="6.500" fill="#fff" stroke="var(--glied)" stroke-width="1.500"/></g>`;

/* ---------- Abspielen: sobald die Szene zu sehen ist; an der Frage wartet sie auf eine Antwort ----------
   Antippen hält an und lässt weiterlaufen. „Weiter“ und „Zurück“ gehen Satz für Satz; ist die Szene angehalten, bleibt sie nach jedem Satz stehen. */
const w=$('.szene'), feld=$('.szene-steuer'), gang=$('.szene-gang'), frage=$('.szene-frage'), nochmal=$('.szene-nochmal'), sagt=$('.szene-sagt');
const [zurueck,knopf,weiter]=gang.querySelectorAll('button'), wort=knopf.querySelector('span');
/* Tempo: Jeder Satz ist ein Schritt und bleibt so lange stehen, dass man ihn in Ruhe lesen kann. Die Bewegung läuft dafür langsamer. */
/* KNAPP: angehalten wird kurz vor der Grenze, damit der Satz noch dasteht. */
const KNAPP=.002, RUHE=.75, lesezeit=satz=>1.8+.07*satz.length;
const GRENZEN=[0,...WANN.slice(1),FRAGE,DANACH[1],ENDE], FRAGT=WANN.length;
const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
let t=ruhig?FRAGE:0, antwort='ja', laeuft=false, sichtbar=false, angehalten=false, beantwortet=false, eilBis=0, haltBei=Infinity, vorher=0, rahmen=0;
/* Vorgelesen wird erst ab der Frage, sonst redet die Szene beim Lesen der Seite dazwischen. */
const s=Szene(w,x=>{if(t>=WANN[11])sagt.textContent=x});
/* Damit man das Anhalten dort sieht, wo man gerade hinschaut: Das Zeichen blitzt an der angetippten Stelle auf, und in der Pause
   steht der Knopf zum Weiterspielen in der Sprechblase. Der Balken unten zeigt Satz für Satz, wie weit die Szene ist. */
const blitz=document.createElement('div'), balken=document.createElement('div');
blitz.className='szene-blitz';balken.className='szene-balken';blitz.setAttribute('aria-hidden','true');balken.setAttribute('aria-hidden','true');
balken.innerHTML='<i></i>'.repeat(GRENZEN.length-1);w.append(blitz,balken);
function blitze(e){
  const r=w.getBoundingClientRect(), hier=e&&e.currentTarget===w&&e.clientX;
  blitz.innerHTML=angehalten?PAUSE:PLAY;blitz.style.left=(hier?e.clientX-r.left:r.width/2)+'px';blitz.style.top=(hier?e.clientY-r.top:r.height/2)+'px';
  blitz.classList.remove('an');void blitz.offsetWidth;blitz.classList.add('an');
}
const wartet=()=>t>=FRAGE&&!beantwortet, fertig=()=>t>=ENDE;
/* Der Schritt, in dem t liegt; genau auf der Grenze zählt der Schritt davor, denn sein Satz steht noch da. */
const schritt=()=>Math.max(0,GRENZEN.findIndex(g=>g>=t-.001)-1);
function tempo(){
  if(t<eilBis)return 5;
  const i=GRENZEN.findLastIndex(g=>g<=t+.001), lang=GRENZEN[i+1]-GRENZEN[i], satz=i<FRAGT?S.saetze[i]:S[antwort][i-FRAGT];
  /* Vor der Frage und am Ende bleibt der Satz ohnehin stehen. */
  return i===FRAGT-1||i===GRENZEN.length-2?RUHE:Math.min(RUHE,lang/lesezeit(satz));
}
function stand(){
  const ruht=wartet()||fertig(), pause=angehalten&&!laeuft&&!ruht, hatte=gang.contains(document.activeElement);
  gang.classList.toggle('da',!ruht);frage.classList.toggle('da',wartet());
  gang.querySelectorAll('button').forEach(b=>{b.disabled=ruht});frage.querySelectorAll('button').forEach(b=>{b.disabled=!wartet()});
  zurueck.disabled=ruht||t<=(beantwortet?FRAGE+.05:0);
  wort.textContent=angehalten?S.spielen:S.halt;gang.classList.toggle('steht',angehalten);
  w.classList.toggle('steht',pause);s.zeichne(t,pause);
  [...balken.children].forEach((x,i)=>x.style.setProperty('--voll',Math.max(0,Math.min(1,(t-GRENZEN[i])/(GRENZEN[i+1]-GRENZEN[i])))));
  nochmal.hidden=!ruht||ruhig&&wartet();
  if(ruht&&hatte)(wartet()?frage.querySelector('button'):nochmal).focus({preventScroll:true});
}
function bild(z){
  rahmen=0;if(!laeuft)return;
  t+=Math.min(.05,(z-vorher)/1000)*tempo();vorher=z;
  if(t>=haltBei){t=haltBei;laeuft=false}
  if(wartet())t=FRAGE;if(fertig())t=ENDE;
  if(wartet()||fertig())laeuft=false;
  if(laeuft)rahmen=requestAnimationFrame(bild);
  stand();
}
function los(){if(laeuft||!sichtbar||ruhig||wartet()||fertig()||angehalten&&t>=haltBei)return;laeuft=true;vorher=performance.now();if(!rahmen)rahmen=requestAnimationFrame(bild)}
function umschalten(e){
  if(ruhig||wartet()||fertig())return;
  angehalten=!angehalten;haltBei=angehalten?t:Infinity;if(angehalten)laeuft=false;
  blitze(e);stand();los();
}
frage.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
  beantwortet=true;angehalten=false;haltBei=Infinity;eilBis=0;antwort=b.dataset.antwort;s.setze(antwort);t=ruhig?ENDE:FRAGE+.05;stand();los();(ruhig?nochmal:knopf).focus({preventScroll:true});
}));
knopf.addEventListener('click',umschalten);w.addEventListener('click',umschalten);
weiter.addEventListener('click',()=>{
  const i=schritt();eilBis=GRENZEN[i+1];if(angehalten)haltBei=GRENZEN[Math.min(i+2,GRENZEN.length-1)]-KNAPP;
  if(eilBis===FRAGE&&!beantwortet||eilBis===ENDE)haltBei=Infinity;
  los();
});
zurueck.addEventListener('click',()=>{
  const i=schritt(), erst=beantwortet?FRAGT:0, ziel=Math.max(erst,t-GRENZEN[i]<.8||angehalten?i-1:i);
  t=ziel===FRAGT?FRAGE+.05:GRENZEN[ziel];eilBis=0;if(angehalten)haltBei=GRENZEN[ziel+1]-KNAPP;stand();los();
});
nochmal.addEventListener('click',()=>{
  t=ruhig?FRAGE:0;beantwortet=angehalten=false;haltBei=Infinity;eilBis=0;sagt.textContent='';antwort='ja';s.setze('ja');stand();los();
  if(!ruhig)knopf.focus({preventScroll:true});
});
new IntersectionObserver(e=>{sichtbar=e[e.length-1].isIntersecting;if(sichtbar)los();else laeuft=false},{threshold:.6}).observe(w);
new ResizeObserver(stand).observe(w);
feld.hidden=false;stand();
})();
