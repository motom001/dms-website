/* Verhalten der beruflichen Seite: den Weg einer Rechnung durchgehen und eine Rolle wählen. Alle Texte stehen in den
   Seiten selbst. Ohne JavaScript stehen alle Schritte und alle Rollen untereinander. */
(function(){
  'use strict';
  function waehlbar(leiste,tafeln){
    var knoepfe=tafeln.map(function(tafel,i){
      var b=document.createElement('button');
      b.type='button';b.textContent=b.dataset.name=tafel.dataset.name;
      b.addEventListener('click',function(){zeige(i)});
      leiste.appendChild(b);
      return b;
    });
    function zeige(n){
      tafeln.forEach(function(tafel,i){tafel.hidden=i!==n;knoepfe[i].setAttribute('aria-pressed',i===n)});
    }
    leiste.hidden=false;
    tafeln[0].parentNode.classList.add('uebereinander');
    zeige(0);
  }
  function alle(s){return [].slice.call(document.querySelectorAll(s))}
  waehlbar(document.querySelector('.weg-knoepfe'),alle('.akte'));
  waehlbar(document.querySelector('.rollen'),alle('.rolle'));
})();
