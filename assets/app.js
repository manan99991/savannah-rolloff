(function(){
  var btn=document.querySelector('.menu-btn'),mob=document.getElementById('nav-mobile');
  if(btn&&mob){btn.addEventListener('click',function(){var o=mob.classList.toggle('open');btn.setAttribute('aria-expanded',o?'true':'false');});}

  function thanksUrl(form){
    var rel=form.getAttribute('data-thanks')||'./thanks/';
    try{return new URL(rel, window.location.href).href;}catch(e){return rel;}
  }

  document.querySelectorAll('form.quote-form').forEach(function(form){
    form.addEventListener('submit',function(e){
      var THANKS=thanksUrl(form);
      var next=form.querySelector('[name=_next]');
      if(next) next.value=THANKS;
      if(!window.fetch||!window.FormData){return;}
      e.preventDefault();
      var status=form.querySelector('.form-status');
      var submit=form.querySelector('[type=submit]');
      var honey=form.querySelector('[name=_honey]');
      if(honey&&honey.value){window.location.href=THANKS;return;}
      var data={};
      new FormData(form).forEach(function(v,k){data[k]=v;});
      data._next=THANKS;
      if(submit){submit.disabled=true;submit.dataset.label=submit.textContent;submit.textContent='Sending\u2026';}
      if(status){status.className='form-status';status.textContent='';}
      fetch(form.dataset.ajax,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
        .then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,j:j};});})
        .then(function(res){
          var s=res.j&&res.j.success;
          if(res.ok&&(s===true||s==='true')){window.location.href=THANKS;return;}
          var msg=(res.j&&res.j.message)||'';
          if(/activat/i.test(msg)){
            if(status){status.textContent='Thanks — your request was received and is pending a one-time form confirmation.';}
            if(submit){submit.disabled=false;submit.textContent=submit.dataset.label||'Request Quote';}
          } else { throw new Error(msg||'submit failed'); }
        })
        .catch(function(){ form.submit(); });
    });
  });

  var est=document.getElementById('estimator');
  if(est){
    var kind=est.getAttribute('data-kind');
    var el=function(id){return document.getElementById(id);};
    var money=function(n){return '$'+(Math.round(n/50)*50).toLocaleString('en-US');};
    function calc(){
      if(kind==='septic'){
        var beds=parseInt(el('est-beds').value,10)||3;
        var type=el('est-type').value;
        var tight=el('est-access').value==='tight';
        var permit=el('est-permit').checked;
        el('est-beds-out').textContent=beds+(beds===1?' bedroom':' bedrooms');
        var gallons=beds<=2?750:beds<=4?1000:beds<=6?1250:1500;
        var ranges={
          install:[3500,7500],
          aerobic:[7000,15000],
          conventional:[4000,10000],
          field:[2500,8000],
          pump:[300,650],
          repair:[400,3500],
          perc:[250,900]
        };
        var names={install:'New septic tank installation',aerobic:'Aerobic system',conventional:'Conventional system',field:'Drain field replacement',pump:'Septic pumping',repair:'Septic repair',perc:'Perc testing / site prep'};
        var r=ranges[type]||ranges.install;
        var low=r[0], high=r[1];
        if(type!=='pump'&&type!=='perc'){low+=Math.max(0,beds-3)*250;high+=Math.max(0,beds-3)*600;}
        if(tight){low*=1.08;high*=1.18;}
        if(permit){low+=150;high+=600;}
        el('est-size').textContent=(type==='pump'||type==='repair'||type==='perc')?names[type]:('Typically '+gallons.toLocaleString('en-US')+' gallon tank · '+names[type]);
        el('est-range').textContent='Typically '+money(low)+' – '+money(high);
      } else {
        var days=Math.max(1,parseInt(el('est-days').value,10)||7);
        var size=el('est-type').value;
        var debris=el('est-debris').value;
        var heavy=el('est-heavy').checked;
        el('est-days-out').textContent=days+(days===1?' day':' days');
        var lab=el('est-days-label'); if(lab) lab.textContent=days+(days===1?' day':' days');
        var base={10:[275,425],20:[325,500],30:[375,575],40:[425,675]};
        var r=base[size]||base[20];
        var low=r[0], high=r[1];
        if(days>7){low+=(days-7)*8;high+=(days-7)*18;}
        if(debris==='roofing'||debris==='demo'||heavy){low+=40;high+=180;}
        el('est-size').textContent=size+'-yard roll-off';
        el('est-range').textContent='Typically '+money(low)+' – '+money(high);
      }
    }
    est.addEventListener('input',calc);est.addEventListener('change',calc);calc();
    var useBtn=el('est-use');
    if(useBtn){useBtn.addEventListener('click',function(){
      var summary='Planning estimate: '+(el('est-size')?el('est-size').textContent:'')+', '+(el('est-range')?el('est-range').textContent:'')+'.';
      try{sessionStorage.setItem('lead_estimate',summary);}catch(e){}
    });}
  }
  var details=document.getElementById('details');
  if(details&&!details.value){try{var s=sessionStorage.getItem('lead_estimate');if(s){details.value=s+'\n\n';sessionStorage.removeItem('lead_estimate');}}catch(e){}}
})();

(function(){
  var header=document.querySelector('.site-header');
  function onScroll(){if(header){header.classList.toggle('scrolled',window.scrollY>8);}}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  var mob=document.getElementById('nav-mobile'),btn=document.querySelector('.menu-btn');
  if(mob&&btn){
    mob.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){mob.classList.remove('open');btn.setAttribute('aria-expanded','false');});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&mob.classList.contains('open')){mob.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus();}});
  }
  document.querySelectorAll('.pills[data-target]').forEach(function(group){
    var sel=document.getElementById(group.getAttribute('data-target'));
    var pills=group.querySelectorAll('.pill');
    function sync(v){pills.forEach(function(p){var on=p.getAttribute('data-value')===v;p.classList.toggle('is-selected',on);p.setAttribute('aria-pressed',on?'true':'false');});}
    pills.forEach(function(p){p.addEventListener('click',function(){
      var v=p.getAttribute('data-value');
      if(sel&&sel.tagName==='INPUT'){sel.value=v;}
      else if(sel){for(var i=0;i<sel.options.length;i++){if(sel.options[i].text===v||sel.options[i].value===v){sel.selectedIndex=i;break;}}sel.dispatchEvent(new Event('change',{bubbles:true}));}
      sync(v);
    });});
    if(sel&&sel.tagName==='SELECT'){sel.addEventListener('change',function(){sync(sel.options[sel.selectedIndex].text);});}
  });
  function fill(r){var min=+r.min||0,max=+r.max||100,pct=((+r.value-min)/(max-min))*100;r.style.setProperty('--pct',pct+'%');}
  document.querySelectorAll('input[type=range]').forEach(function(r){fill(r);r.addEventListener('input',function(){fill(r);});});
  if('IntersectionObserver' in window){
    var els=document.querySelectorAll('.fleet-card,.mh-card,.card,.estimator');
    var io=new IntersectionObserver(function(entries){entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});},{rootMargin:'0px 0px -40px 0px',threshold:.08});
    els.forEach(function(el){if(el.getBoundingClientRect().top>window.innerHeight){el.classList.add('reveal');io.observe(el);}});
  }
})();

(function(){
  var form=document.getElementById('quote');if(!form||form.tagName!=='FORM')return;
  var first=form.querySelector('input:not([type=hidden]):not([name=_honey])');
  document.querySelectorAll('a[href="#quote"]').forEach(function(a){a.addEventListener('click',function(e){
    e.preventDefault();
    form.scrollIntoView({behavior:'smooth',block:'center'});
    if(history.replaceState)history.replaceState(null,'','#quote');
    setTimeout(function(){if(first)first.focus({preventScroll:true});},500);
  });});
})();
