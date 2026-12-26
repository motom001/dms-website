/* Verhalten der Startseiten. Alle Texte stehen in den Seiten selbst: im HTML und in `var TEXT` am Ende der Seite.
   Ohne JavaScript bleibt alles lesbar: Der Tisch ist voll, der Brief ist gelesen, jede Mappe liegt offen. */
(function(){
  'use strict';
  var T=window.TEXT, d=document;
  var ruhig=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s,w){return (w||d).querySelector(s)}
  function $$(s,w){return [].slice.call((w||d).querySelectorAll(s))}
  function wenn(ms,f){setTimeout(f,ruhig?0:ms)}

  /* ---------- Der Tisch: Papier verschieben, Brief finden, aufräumen lassen ---------- */
  (function(){
    var tisch=$('.tisch'), stapel=$('.stapel'), dinge=$$('.ding',stapel), titel=$('h1',tisch), knopf=$('#aufraeumen'), hoch=20, auf=false;
    var anfang=titel.textContent;
    function setze(el,x,y,r,s){
      el.style.setProperty('--dx',x+'px');el.style.setProperty('--dy',y+'px');
      if(r!=null)el.style.setProperty('--r',r+'deg');
      if(s!=null)el.style.setProperty('--s',s);
    }
    dinge.forEach(function(el,i){
      el.dataset.r=getComputedStyle(el).getPropertyValue('--r');el.dataset.z=i+1;el.style.zIndex=i+1;
      var x0,y0,vx=0,vy=0,bewegt=false,id=null;
      el.addEventListener('pointerdown',function(e){
        if(auf||e.button)return;
        id=e.pointerId;x0=e.clientX;y0=e.clientY;bewegt=false;
        vx=parseFloat(el.style.getPropertyValue('--dx'))||0;vy=parseFloat(el.style.getPropertyValue('--dy'))||0;
        try{el.setPointerCapture(id)}catch(_){}
        el.style.zIndex=Math.min(++hoch,110);el.classList.add('zieht');
      });
      el.addEventListener('pointermove',function(e){
        if(e.pointerId!==id||auf)return;
        if(Math.abs(e.clientX-x0)+Math.abs(e.clientY-y0)>6)bewegt=true;
        setze(el,vx+e.clientX-x0,vy+e.clientY-y0);
      });
      function los(e){
        if(e.pointerId!==id)return;
        id=null;el.classList.remove('zieht');
        if(e.type==='pointerup'&&!auf&&el.classList.contains('brief')&&!bewegt)raeume(true);
      }
      el.addEventListener('pointerup',los);el.addEventListener('pointercancel',los);
    });

    function ordne(){
      var em=parseFloat(getComputedStyle(stapel).fontSize), W=stapel.clientWidth, H=stapel.clientHeight;
      var mappen=$$('.mappen li',stapel), feld=$('.mappen',stapel), zahl={};
      dinge.forEach(function(el,i){
        var b=el.offsetWidth,h=el.offsetHeight,ziel=el.dataset.ziel;
        el.style.setProperty('--warte',ruhig?'0ms':(i*55)+'ms');
        if(ziel==='weg'){setze(el,W*.5,-H*1.1,220,.3);el.classList.add('weg');return}
        if(ziel==='brief'){
          /* Der Brief bleibt oben liegen, gerade und ganz zu sehen. */
          var platz=H-14.5*em, s=Math.min(1.12,(platz-2.4*em)/h);
          setze(el,W*.33-el.offsetLeft-b/2,(platz-h*s)/2-el.offsetTop-h*(1-s)/2,-1,s);el.style.zIndex=115;return}
        if(ziel==='wand'){var k=Math.min(.86,W*.3/b);setze(el,W*.81-el.offsetLeft-b/2,em*3-el.offsetTop-h*(1-k)/2,2,k);el.style.zIndex=90;return}
        var m=mappen[+ziel],n=zahl[ziel]=(zahl[ziel]||0)+1;
        var sk=Math.min(.5,11*em/h,m.offsetWidth*.86/b);
        var mitte=feld.offsetLeft+m.offsetLeft+m.offsetWidth*(.36+.15*n), oben=feld.offsetTop+m.offsetTop-(3.6-n*.7)*em;
        setze(el,mitte-el.offsetLeft-b/2,oben-el.offsetTop-h*(1-sk)/2,(n%2?-5:6),sk);el.style.zIndex=80+n;
      });
    }
    function raeume(selbst){
      auf=true;tisch.classList.add('auf');ordne();
      titel.textContent=selbst?T.selbst:T.gefunden;knopf.textContent=T.nochmal;
    }
    function chaos(){
      auf=false;hoch=20;tisch.classList.remove('auf');titel.textContent=anfang;knopf.textContent=T.aufraeumen;
      dinge.forEach(function(el){el.classList.remove('weg');setze(el,0,0);el.style.setProperty('--r',el.dataset.r);el.style.setProperty('--s',1);el.style.zIndex=el.dataset.z;el.style.setProperty('--warte','0ms')});
    }
    knopf.hidden=false;
    knopf.addEventListener('click',function(){auf?chaos():raeume(false)});
    var t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){if(auf)ordne()},150)});
  })();

  /* ---------- Ablegen: Brief lesen, bestätigen, Stempel ---------- */
  (function(){
    var l=$('.lesen'), k=$('#stimmt'), s=$('#abgelegt');
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(e,o){if(e[0].isIntersecting){l.classList.add('gelesen');o.disconnect()}},{threshold:.35}).observe($('.brief',l));
    }else l.classList.add('gelesen');
    k.hidden=false;
    k.addEventListener('click',function(){l.classList.add('gelesen','ab');s.textContent=T.abgelegt;k.hidden=true;s.setAttribute('tabindex','-1');s.focus({preventScroll:true})});
  })();

  /* ---------- Behalten: das Register ---------- */
  (function(){
    var leiste=$('.reiter'), mappen=$$('.mappe');
    leiste.setAttribute('role','tablist');
    var knoepfe=mappen.map(function(m,i){
      var k=d.createElement('button');
      k.type='button';k.id='reiter-'+m.dataset.lage;k.textContent=m.dataset.name;k.className='f'+(i%4+1);
      k.setAttribute('role','tab');k.setAttribute('aria-controls',m.id);
      m.setAttribute('role','tabpanel');m.setAttribute('aria-labelledby',k.id);
      $('h3.name',m).remove();
      var n=(window.pakete||{})[m.dataset.lage]||[], p=d.createElement('p');
      p.className='klein';
      p.textContent=T.vor+(n.length>1?n.slice(0,-1).join(', ')+T.und+n[n.length-1]:n[0]||'')+T.nach;
      m.appendChild(p);
      k.addEventListener('click',function(){waehle(i,true)});
      k.addEventListener('keydown',function(e){
        var z={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:mappen.length-1}[e.key];
        if(z==null)return;e.preventDefault();z=(z+mappen.length)%mappen.length;waehle(z,true);knoepfe[z].focus();
      });
      leiste.appendChild(k);return k;
    });
    function waehle(i,neu){
      mappen.forEach(function(m,j){
        m.hidden=j!==i;m.classList.toggle('neu',!!neu&&j===i);
        knoepfe[j].setAttribute('aria-selected',String(j===i));knoepfe[j].tabIndex=j===i?0:-1;
      });
    }
    waehle(0);
  })();

  /* ---------- Das Jahr: Kalender und Erinnerungen ---------- */
  (function(){
    var feld=$('.jahr'), regler=$('#tag'), kal=$('.kalender'), blatt=$('.blatt',kal), m1=$('#meldung-1'), m2=$('#meldung-2'), JAHR=2027;
    var farben=['#BCD7EA','#BCD7EA','#BFDDBB','#BFDDBB','#C9E09A','#F6E07A','#F6DB62','#FAD94E','#EDB06A','#E59A63','#D3B8A5','#BCD7EA'];
    var tagname=new Intl.DateTimeFormat(d.documentElement.lang,{weekday:'long'}), monat=new Intl.DateTimeFormat(d.documentElement.lang,{month:'long'});
    function datum(n){return new Date(JAHR,0,n)}
    function nummer(md){return Math.round((Date.UTC(JAHR,+md.slice(0,2)-1,+md.slice(3))-Date.UTC(JAHR,0,1))/864e5)+1}
    var termine=T.termine.map(function(t){return {von:nummer(t[0]),bis:nummer(t[1]),titel:t[2],text:t[3]}});
    function zeige(){
      var n=+regler.value, t=datum(n), jetzt=termine.filter(function(x){return n>=x.von&&n<=x.bis})[0];
      $('b',blatt).textContent=t.getDate();
      var s=$$('span',blatt);s[0].textContent=monat.format(t);s[1].textContent=tagname.format(t);
      blatt.classList.toggle('sonntag',t.getDay()===0);
      feld.style.setProperty('--j',farben[t.getMonth()]);
      var a=jetzt?jetzt.titel:T.ruhe, b=jetzt?jetzt.text:T.quartal[Math.floor(((t.getMonth()+1)%12)/3)];
      if(m1.textContent!==a)m1.textContent=a;
      if(m2.textContent!==b)m2.textContent=b;
      regler.setAttribute('aria-valuetext',t.getDate()+'. '+monat.format(t)+': '+a);
    }
    regler.addEventListener('input',zeige);
    $('#weiter').addEventListener('click',function(){
      var n=+regler.value, z=termine.filter(function(x){return x.von>n})[0]||termine[0], alt=blatt.cloneNode(true);
      alt.classList.add('ab');alt.setAttribute('aria-hidden','true');
      if(!ruhig){kal.appendChild(alt);setTimeout(function(){alt.remove()},700)}
      regler.value=z.von;zeige();
    });
    zeige();
  })();

  /* ---------- In echt: Bereiche im großen Bild (#19), nur wenn die Lage zum Bild geladen ist ---------- */
  (function(){
    var a=$('.gross'), img=a&&$('img',a), teile=$$('[data-bereich]');
    if(!img||!window.fetch||!teile.length)return;
    function gut(l){return l&&[l.x,l.y,l.b,l.h].every(function(v){return typeof v==='number'&&v>=0&&v<=1})&&l.b>0&&l.h>0}
    fetch(img.getAttribute('src').replace(/readme\.png$/,'readme-bereiche.json')).then(function(r){if(!r.ok)throw r;return r.json()}).then(function(j){
      var lage=j&&j.bereiche;
      if(!lage||!teile.every(function(t){return gut(lage[t.dataset.bereich])}))return;
      var flaeche=d.createElement('span'), rahmen=d.createElement('span'), knoepfe=[];
      flaeche.className='einblick-flaeche';flaeche.setAttribute('aria-hidden','true');
      rahmen.className='einblick-rahmen';rahmen.hidden=true;flaeche.appendChild(rahmen);a.appendChild(flaeche);
      function waehle(k){
        var an=k.getAttribute('aria-pressed')!=='true', l=lage[k.dataset.bereich];
        knoepfe.forEach(function(x){x.setAttribute('aria-pressed',String(an&&x===k))});
        rahmen.hidden=!an;if(!an)return;
        rahmen.style.left='calc('+l.x*100+'% + 4px)';rahmen.style.top='calc('+l.y*100+'% + 4px)';
        rahmen.style.width='calc('+l.b*100+'% - 8px)';rahmen.style.height='calc('+l.h*100+'% - 8px)';
      }
      teile.forEach(function(t){
        var k=d.createElement('button');
        k.type='button';k.className='bereich';k.textContent=t.textContent;k.dataset.bereich=t.dataset.bereich;k.setAttribute('aria-pressed','false');
        k.addEventListener('click',function(){waehle(k)});t.parentNode.replaceChild(k,t);knoepfe.push(k);
      });
    }).catch(function(){});
  })();

  /* ---------- Loslassen: der Aktenvernichter ---------- */
  (function(){
    var wolf=$('.wolf'), schlitz=$('.schlitz'), streifen=$('.streifen'), anzeige=$('.maschine p'), knoepfe=$$('.auswahl button');
    function blatt(k){
      var p=d.createElement('div'), b=d.createElement('b');
      p.className='papier';b.textContent=k.firstChild.textContent.trim();p.appendChild(b);
      [92,78,88,60,84,70].forEach(function(w){var i=d.createElement('i');i.style.setProperty('--w',w+'%');p.appendChild(i)});
      return p;
    }
    var reste=$('.reste');
    for(var j=0;j<14;j++){
      var r=d.createElement('span');
      r.style.setProperty('--k',(j*29%34-17)+'deg');r.style.setProperty('--q',(j*13%16-8)+'px');r.style.setProperty('--u',(82+j*17%28)+'px');reste.appendChild(r);
    }
    function frei(){knoepfe.forEach(function(k){k.disabled=false})}
    knoepfe.forEach(function(k){
      k.addEventListener('click',function(){
        var p=blatt(k), halt=k.dataset.halt!=null;
        /* Fokus behalten: der gedrückte Knopf bleibt an, die anderen warten. */
        if(wolf.dataset.an==='1')return;
        wolf.dataset.an='1';var lage=wolf.getBoundingClientRect();if(lage.top<60||lage.bottom>innerHeight)wolf.scrollIntoView({block:lage.top<60?'start':'nearest',behavior:ruhig?'auto':'smooth'});
        knoepfe.forEach(function(x){if(x!==k)x.disabled=true});
        wolf.classList.remove('stopp');schlitz.textContent='';streifen.textContent='';streifen.className='streifen';anzeige.textContent=T.laeuft;
        schlitz.appendChild(p);
        if(halt){
          p.classList.add('halt');
          wenn(560,function(){wolf.classList.add('stopp');anzeige.textContent=k.dataset.sagt});
          wenn(1750,function(){wolf.dataset.an='0';frei()});
          return;
        }
        for(var i=0,n=16;i<n;i++){
          var s=d.createElement('span'), c=blatt(k);
          c.style.width=n*100+'%';c.style.left=-i*100+'%';
          s.style.setProperty('--k',(Math.random()*36-18)+'deg');s.style.setProperty('--q',(Math.random()*24-12)+'px');s.style.setProperty('--u',(72+Math.random()*36)+'px');
          s.appendChild(c);streifen.appendChild(s);
        }
        p.getBoundingClientRect();p.classList.add('rein');streifen.classList.add('raus');
        wenn(1500,function(){anzeige.textContent=k.dataset.sagt;p.remove()});
        wenn(2000,function(){k.classList.add('war');wolf.dataset.an='0';frei()});
      });
    });
  })();

  /* ---------- Kurze Loops: ohne JavaScript und bei „Bewegung reduzieren“ bleibt das Standbild ---------- */
  (function(){
    var bilder=$$('img[data-loop]'), knopf=$('#loops-halt'), an=true, filme=[];
    if(!bilder.length||!knopf||ruhig||!window.IntersectionObserver||!d.createElement('video').canPlayType('video/webm; codecs="vp9"'))return;
    function stelle(v){if(an&&v.zuSehen){var p=v.play();if(p)p.catch(function(){})}else v.pause()}
    function anlegen(bild){
      var v=d.createElement('video');
      v.muted=true;v.loop=true;v.playsInline=true;v.width=1280;v.height=680;
      v.setAttribute('role','img');v.setAttribute('aria-label',bild.alt);
      /* Das Standbild weicht erst, wenn der Film da ist; lädt er nicht, bleibt es stehen. */
      v.addEventListener('loadeddata',function(){
        filme.push(v);bild.parentNode.insertBefore(v,bild);bild.hidden=true;knopf.parentNode.hidden=false;blick.observe(v);
      },{once:true});
      v.preload='auto';v.src=bild.dataset.loop;
    }
    /* Ein Loop lädt erst, wenn er ins Bild rollt, und läuft nur, solange er zu sehen ist. */
    var blick=new IntersectionObserver(function(liste){liste.forEach(function(x){
      if(x.target.tagName==='VIDEO'){x.target.zuSehen=x.isIntersecting;stelle(x.target)}
      else if(x.isIntersecting){blick.unobserve(x.target);anlegen(x.target)}
    })},{threshold:.25});
    bilder.forEach(function(b){blick.observe(b)});
    knopf.addEventListener('click',function(){an=!an;knopf.textContent=an?knopf.dataset.stopp:knopf.dataset.ab;filme.forEach(stelle)});
  })();
})();
