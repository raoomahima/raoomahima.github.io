(function(){
  var reduceMq=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
  function reduced(){return !!(reduceMq&&reduceMq.matches);}
  function money(n){
    var sign=n<0?'-':'';
    var v=Math.abs(Math.round(n));
    return sign+'$'+v.toLocaleString('en-US');
  }
  function moneyK(n){
    if(Math.abs(n)>=1000000)return '$'+(n/1000000).toFixed(2)+'M';
    if(Math.abs(n)>=1000)return '$'+Math.round(n/1000)+'K';
    return money(n);
  }
  function pct(n){return (Math.round(n*100)/100).toFixed(2)+'%';}
  function $(root, sel){return root.querySelector(sel);}
  function $all(root, sel){return [].slice.call(root.querySelectorAll(sel));}
  function setPressed(group, attr, value){
    $all(group, '['+attr+']').forEach(function(btn){
      btn.setAttribute('aria-pressed', btn.getAttribute(attr)===value?'true':'false');
    });
  }
  function setPanel(el, on){
    if(!el)return;
    el.hidden=!on;
    if(on)el.removeAttribute('inert');
    else el.setAttribute('inert','');
  }
  function fillBar(el, ratio){
    if(!el)return;
    el.style.transform='scaleX('+Math.max(0, Math.min(1, ratio))+')';
  }

  function hidePop(pop){
    if(!pop||pop.hidden)return;
    if(reduced()){
      pop.hidden=true;
      pop.classList.remove('is-enter','is-open','is-exit');
      return;
    }
    pop.classList.remove('is-open');
    pop.classList.add('is-exit');
    setTimeout(function(){
      pop.hidden=true;
      pop.classList.remove('is-enter','is-open','is-exit');
    }, 140);
  }

  /* Composer */
  (function(){
    var root=document.querySelector('[data-prototype="composer"]');
    if(!root)return;

    var chips=$all(root, '[data-prompt]');
    var panes={
      audit: $(root, '[data-pane="audit"]'),
      proposal: $(root, '[data-pane="proposal"]'),
      revenue: $(root, '[data-pane="revenue"]')
    };
    var crumb=$(root, '[data-crumb]');
    var titles={audit:'Flow audit', proposal:'Proposal draft', revenue:'Q3 revenue'};
    var cites={
      cart:{title:'Abandoned cart email, last 30 days', rows:[['Recipients','8,420'],['Open rate','48.2%'],['Click rate','11.4%'],['Placed order rate','3.8%'],['Revenue','$42,180']]},
      template:{title:'Abandoned cart template', rows:[['Product block','Missing fallback'],['Catalog sync delay','Up to 6 hours'],['Empty sends','214']]},
      welcome:{title:'Welcome Series', rows:[['Status','Live'],['Overlap with browse','1,240 profiles'],['Window','48 hours']]},
      orders:{title:'Placed Order, Q3 2026', rows:[['Email revenue','$186,420'],['SMS revenue','$64,280'],['Combined','$250,700']]},
      sms:{title:'SMS attribution, Q3 2026', rows:[['SMS click rate','8.1%'],['Email click rate','2.6%'],['SMS share of Q3','25.6%']]}
    };

    function closePops(){
      $all(root, '.k-obj').forEach(function(btn){btn.setAttribute('aria-expanded','false');});
      $all(root, '[data-pop]').forEach(hidePop);
    }
    function fillPop(pop, key){
      var data=cites[key];
      if(!data||!pop)return;
      var html='<h4>'+data.title+'</h4><div class="k-grid">';
      data.rows.forEach(function(row){
        html+='<span class="k">'+row[0]+'</span><span class="k-num">'+row[1]+'</span>';
      });
      html+='</div>';
      pop.innerHTML=html;
    }
    function showPrompt(id){
      if(!panes[id])return;
      chips.forEach(function(chip){
        chip.setAttribute('aria-pressed', chip.getAttribute('data-prompt')===id?'true':'false');
      });
      Object.keys(panes).forEach(function(key){setPanel(panes[key], key===id);});
      if(crumb)crumb.textContent=titles[id];
      closePops();
    }

    chips.forEach(function(chip){
      chip.addEventListener('click', function(){showPrompt(chip.getAttribute('data-prompt'));});
    });
    $all(root, '[data-follow]').forEach(function(btn){
      btn.addEventListener('click', function(){showPrompt(btn.getAttribute('data-follow'));});
    });
    $all(root, '.k-obj').forEach(function(btn){
      btn.addEventListener('click', function(){
        var key=btn.getAttribute('data-cite');
        var pop=$(root, '[data-pop="'+key+'"]');
        var open=btn.getAttribute('aria-expanded')==='true';
        closePops();
        if(!open && pop){
          fillPop(pop, key);
          pop.hidden=false;
          btn.setAttribute('aria-expanded','true');
          if(!reduced()){
            pop.classList.add('is-enter');
            requestAnimationFrame(function(){
              pop.classList.remove('is-enter');
              pop.classList.add('is-open');
            });
          }
        }
      });
    });

    var delayNode=$(root, '[data-delay-node]');
    var copyNode=$(root, '[data-copy-node]');
    var subject=$(root, '[data-subject]');
    var subjectLive=$(root, '[data-subject-live]');
    var createBtn=$(root, '[data-create]');
    var undoBtn=$(root, '[data-undo]');
    var applied=$(root, '[data-applied]');
    var tone='Direct';
    var copy={
      Direct:{subject:'Your Terraza picks are still here', body:'The linen layers you saved are still in stock.'},
      Warm:{subject:'We saved a seat at the Terraza table', body:'The pieces you loved are waiting whenever you are ready.'}
    };

    function renderDraft(){
      var pack=copy[tone];
      if(subject && !subject.dataset.dirty)subject.value=pack.subject;
      if(subjectLive)subjectLive.textContent=subject?subject.value:pack.subject;
      if(copyNode)copyNode.textContent=pack.body;
    }
    $all(root, '[data-change]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var id=btn.getAttribute('data-change');
        setPressed(root, 'data-change', id);
        if(id==='delay' && delayNode)delayNode.textContent='Wait 4 hours';
        if(id==='quiet' && delayNode)delayNode.textContent='Wait 4 hours, quiet hours on';
        if(id==='warm'){tone='Warm'; if(subject)subject.dataset.dirty=''; renderDraft();}
        if(id==='direct'){tone='Direct'; if(subject)subject.dataset.dirty=''; renderDraft();}
      });
    });
    $all(root, '[data-tone]').forEach(function(btn){
      btn.addEventListener('click', function(){
        tone=btn.getAttribute('data-tone');
        setPressed(root, 'data-tone', tone);
        if(subject)subject.dataset.dirty='';
        renderDraft();
      });
    });
    if(subject){
      subject.addEventListener('input', function(){
        subject.dataset.dirty='1';
        if(subjectLive)subjectLive.textContent=subject.value;
      });
    }
    function setCreated(on){
      if(createBtn)createBtn.hidden=on;
      if(undoBtn)undoBtn.hidden=!on;
      if(applied)applied.hidden=!on;
    }
    if(createBtn)createBtn.addEventListener('click', function(){setCreated(true);});
    if(undoBtn)undoBtn.addEventListener('click', function(){setCreated(false);});

    showPrompt('audit');
    renderDraft();
    setCreated(false);
  })();

  /* Omnichannel */
  (function(){
    var root=document.querySelector('[data-prototype="omnichannel"]');
    if(!root)return;

    var builder=$(root, '[data-panel="builder"]');
    var perf=$(root, '[data-panel="performance"]');
    var analytics=$(root, '[data-analytics]');
    var channel='Text message';
    var type='Engagement';
    var engage='Not opened';
    var added=false;
    var follow=$(root, '[data-follow-card]');
    var reach=$(root, '[data-reach]');
    var nameField=$(root, '[data-follow-name]');

    function reachCount(){
      if(type==='Custom')return 18400;
      if(engage==='Not clicked')return 14280;
      return 11240;
    }
    function renderDrawer(){
      setPressed(root, 'data-channel', channel);
      setPressed(root, 'data-type', type);
      setPressed(root, 'data-engage', engage);
      var engageBlock=$(root, '[data-engage-block]');
      if(engageBlock)engageBlock.hidden=type!=='Engagement';
      if(nameField && !nameField.dataset.dirty){
        nameField.value=channel+' 1 (Follow up of Email 1, VIP Launch)';
      }
      if(reach)reach.textContent=reachCount().toLocaleString('en-US')+' estimated recipients';
    }
    function setView(id){
      setPanel(builder, id==='builder');
      setPanel(perf, id==='performance');
      if(analytics)analytics.setAttribute('aria-pressed', id==='performance'?'true':'false');
      $all(root, '[data-view]').forEach(function(btn){
        btn.setAttribute('aria-pressed', btn.getAttribute('data-view')===id?'true':'false');
      });
    }

    $all(root, '[data-channel]').forEach(function(btn){
      btn.addEventListener('click', function(){
        channel=btn.getAttribute('data-channel');
        renderDrawer();
      });
    });
    $all(root, '[data-type]').forEach(function(btn){
      btn.addEventListener('click', function(){
        type=btn.getAttribute('data-type');
        renderDrawer();
      });
    });
    $all(root, '[data-engage]').forEach(function(btn){
      btn.addEventListener('click', function(){
        engage=btn.getAttribute('data-engage');
        renderDrawer();
      });
    });
    if(nameField){
      nameField.addEventListener('input', function(){nameField.dataset.dirty='1';});
    }
    var addBtn=$(root, '[data-add]');
    if(addBtn){
      addBtn.addEventListener('click', function(){
        added=true;
        if(follow){
          follow.hidden=false;
          var title=$(follow, '[data-follow-title]');
          var meta=$(follow, '[data-follow-reach]');
          if(title)title.textContent=(nameField&&nameField.value)|| (channel+' follow-up');
          if(meta)meta.textContent=reachCount().toLocaleString('en-US')+' recipients';
        }
        renderDrawer();
      });
    }
    $all(root, '[data-msg]').forEach(function(btn){
      btn.addEventListener('click', function(){
        $all(root, '[data-msg]').forEach(function(n){n.setAttribute('aria-pressed', n===btn?'true':'false');});
      });
    });
    if(analytics){
      analytics.addEventListener('click', function(){
        setView(perf && !perf.hidden ? 'builder' : 'performance');
      });
    }
    $all(root, '[data-view]').forEach(function(btn){
      btn.addEventListener('click', function(){setView(btn.getAttribute('data-view'));});
    });

    var metrics={
      revenue:{Email:48620, SMS:18940, Push:6180, WhatsApp:4860, format:money, label:'Placed order value'},
      click:{Email:3.4, SMS:9.2, Push:4.1, WhatsApp:7.8, format:function(n){return n.toFixed(1)+'%';}, label:'Click rate'},
      conversions:{Email:612, SMS:248, Push:96, WhatsApp:74, format:function(n){return Math.round(n).toLocaleString('en-US');}, label:'Conversions'}
    };
    var metric='revenue';
    function renderPerf(){
      var pack=metrics[metric];
      var max=Math.max(pack.Email, pack.SMS, pack.Push, pack.WhatsApp);
      ['Email','SMS','Push','WhatsApp'].forEach(function(ch){
        fillBar($(root, '[data-fill="'+ch+'"]'), pack[ch]/max);
        var val=$(root, '[data-val="'+ch+'"]');
        if(val)val.textContent=pack.format(pack[ch]);
      });
      var lab=$(root, '[data-metric-label]');
      if(lab)lab.textContent=pack.label;
      setPressed(root, 'data-metric', metric);
    }
    $all(root, '[data-metric]').forEach(function(btn){
      btn.addEventListener('click', function(){
        metric=btn.getAttribute('data-metric');
        renderPerf();
      });
    });

    setView('builder');
    renderDrawer();
    renderPerf();
    if(follow)follow.hidden=true;
  })();

  /* Attribution */
  (function(){
    var root=document.querySelector('[data-prototype="attribution"]');
    if(!root)return;

    var baseline={
      model:'last-touch',
      emailOpen:5,
      emailClick:5,
      sms:12,
      bots:true,
      mpp:false,
      metric:'revenue'
    };
    var state={
      model:'last-touch',
      emailOpen:5,
      emailClick:5,
      sms:12,
      bots:true,
      mpp:false,
      metric:'revenue',
      tab:'preview',
      klaviyo:true,
      non:true,
      unattr:true
    };
    var models={
      'last-touch':{klaviyo:142000, non:0, unattr:1430000, email:0.62, flows:0.38},
      linear:{klaviyo:168400, non:18400, unattr:1385200, email:0.54, flows:0.46},
      'time-decay':{klaviyo:159200, non:12600, unattr:1400200, email:0.57, flows:0.43},
      'data-driven':{klaviyo:176800, non:22100, unattr:1373100, email:0.51, flows:0.49}
    };
    var campaigns={
      'last-touch':[{name:'Spring linen drop', value:142000, conv:1894}],
      linear:[{name:'Spring linen drop', value:151200, conv:1894}],
      'time-decay':[{name:'Spring linen drop', value:147600, conv:1894}],
      'data-driven':[{name:'Spring linen drop', value:156400, conv:1894}]
    };

    function dirty(){
      return state.model!==baseline.model || state.emailOpen!==baseline.emailOpen || state.emailClick!==baseline.emailClick || state.sms!==baseline.sms || state.bots!==baseline.bots || state.mpp!==baseline.mpp;
    }
    function pack(src, cfg){
      var next={klaviyo:src.klaviyo, non:src.non, unattr:src.unattr, email:src.email, flows:src.flows};
      if(cfg.emailOpen>5){next.klaviyo+=4200; next.unattr-=4200;}
      if(cfg.emailClick>5){next.klaviyo+=2800; next.unattr-=2800;}
      if(cfg.sms>12){next.klaviyo+=1600; next.unattr-=1600;}
      if(!cfg.bots){next.klaviyo+=6400; next.unattr-=6400;}
      if(cfg.mpp){next.klaviyo-=3100; next.unattr+=3100;}
      return next;
    }
    function currentPack(){return pack(models[baseline.model], baseline);}
    function previewPack(){return pack(models[state.model], state);}
    function totalOf(p){return p.klaviyo+p.non+p.unattr;}

    function renderCard(prefix, data){
      var tot=totalOf(data);
      var k=$(root, '[data-'+prefix+'-klaviyo]');
      var n=$(root, '[data-'+prefix+'-non]');
      var u=$(root, '[data-'+prefix+'-unattr]');
      var kp=$(root, '[data-'+prefix+'-klaviyo-pct]');
      var np=$(root, '[data-'+prefix+'-non-pct]');
      var up=$(root, '[data-'+prefix+'-unattr-pct]');
      if(state.metric==='conversions'){
        if(k)k.textContent=Math.round(data.klaviyo/75).toLocaleString('en-US');
        if(n)n.textContent=Math.round(data.non/75).toLocaleString('en-US');
        if(u)u.textContent=Math.round(data.unattr/75).toLocaleString('en-US');
      }else{
        if(k)k.textContent=moneyK(data.klaviyo);
        if(n)n.textContent=moneyK(data.non);
        if(u)u.textContent=moneyK(data.unattr);
      }
      if(kp)kp.textContent=pct((data.klaviyo/tot)*100)+' of total';
      if(np)np.textContent=pct((data.non/tot)*100)+' of total';
      if(up)up.textContent=pct((data.unattr/tot)*100)+' of total';
      var allB=$(root, '[data-'+prefix+'-all-b]');
      var allT=$(root, '[data-'+prefix+'-all-t]');
      var allG=$(root, '[data-'+prefix+'-all-g]');
      if(allB)allB.style.flex=String(data.klaviyo);
      if(allT)allT.style.flex=String(Math.max(data.non, 0.001));
      if(allG)allG.style.flex=String(data.unattr);
      var emB=$(root, '[data-'+prefix+'-email-b]');
      var emG=$(root, '[data-'+prefix+'-email-g]');
      if(emB)emB.style.flex=String(data.klaviyo*data.email);
      if(emG)emG.style.flex=String(tot-data.klaviyo*data.email);
      var cfB=$(root, '[data-'+prefix+'-cf-b]');
      var cfT=$(root, '[data-'+prefix+'-cf-t]');
      var cfG=$(root, '[data-'+prefix+'-cf-g]');
      if(cfB)cfB.style.flex=String(data.klaviyo*data.email);
      if(cfT)cfT.style.flex=String(data.klaviyo*data.flows);
      if(cfG)cfG.style.flex=String(data.non+data.unattr);
    }

    function render(){
      var modelSel=$(root, '[data-model]');
      if(modelSel)modelSel.value=state.model;
      var open=$(root, '[data-open-win]');
      var click=$(root, '[data-click-win]');
      var sms=$(root, '[data-sms-win]');
      if(open)open.value=String(state.emailOpen);
      if(click)click.value=String(state.emailClick);
      if(sms)sms.value=String(state.sms);
      var bots=$(root, '[data-bots]');
      var mpp=$(root, '[data-mpp]');
      if(bots)bots.setAttribute('aria-pressed', state.bots?'true':'false');
      if(mpp)mpp.setAttribute('aria-pressed', state.mpp?'true':'false');
      setPressed(root, 'data-metric', state.metric);
      setPressed(root, 'data-tab', state.tab);

      var cur=currentPack();
      var prev=previewPack();
      renderCard('cur', cur);
      renderCard('prev', prev);

      var extras={
        'Abandoned Cart Flow':{base:42180, linear:40410, 'time-decay':39680, 'data-driven':38940},
        'VIP Early Access':{base:21460, linear:22380, 'time-decay':22740, 'data-driven':23180}
      };
      var baseCamp=campaigns[baseline.model][0];
      var prevCamp=campaigns[state.model][0];
      var d=prevCamp.value-baseCamp.value;
      var change=baseCamp.value? (d/baseCamp.value)*100 : 0;
      var row=$(root, '[data-camp-current]');
      var prow=$(root, '[data-camp-preview]');
      var crow=$(root, '[data-camp-change]');
      if(row)row.textContent=money(baseCamp.value);
      if(prow)prow.textContent=money(prevCamp.value);
      if(crow)crow.textContent=(d>0?'+':'')+money(d)+'  '+((change>0?'+':'')+change.toFixed(2)+'%');
      var body=root.querySelector('.k-high tbody');
      if(body){
        var rows=[
          {name:'Spring linen drop', current:baseCamp.value, preview:prevCamp.value},
          {name:'Abandoned Cart Flow', current:extras['Abandoned Cart Flow'].base, preview:extras['Abandoned Cart Flow'][state.model]||extras['Abandoned Cart Flow'].base},
          {name:'VIP Early Access', current:extras['VIP Early Access'].base, preview:extras['VIP Early Access'][state.model]||extras['VIP Early Access'].base}
        ];
        body.innerHTML=rows.map(function(item){
          var delta=item.preview-item.current;
          var chg=item.current?(delta/item.current)*100:0;
          return '<tr><td>'+item.name+'</td><td class="k-num">'+money(item.current)+'</td><td class="k-num">'+money(item.preview)+'</td><td class="k-num">'+(delta>0?'+':'')+money(delta)+'  '+((chg>0?'+':'')+chg.toFixed(2)+'%')+'</td></tr>';
        }).join('');
      }

      var apply=$(root, '[data-apply]');
      if(apply){
        apply.disabled=!dirty();
        apply.setAttribute('aria-disabled', dirty()?'false':'true');
      }
      var side=$(root, '[data-preview-controls]');
      if(side)setPanel(side, state.tab==='preview');
      var currentNote=$(root, '[data-current-note]');
      if(currentNote)setPanel(currentNote, state.tab==='current');
    }

    var modelSel=$(root, '[data-model]');
    if(modelSel){
      modelSel.addEventListener('change', function(){
        state.model=modelSel.value;
        render();
      });
    }
    $all(root, '[data-metric]').forEach(function(btn){
      btn.addEventListener('click', function(){
        state.metric=btn.getAttribute('data-metric');
        render();
      });
    });
    $all(root, '[data-tab]').forEach(function(btn){
      btn.addEventListener('click', function(){
        state.tab=btn.getAttribute('data-tab');
        render();
      });
    });
    ['data-open-win','data-click-win','data-sms-win'].forEach(function(attr){
      var el=$(root, '['+attr+']');
      if(!el)return;
      el.addEventListener('input', function(){
        var n=parseInt(el.value,10);
        if(!n)return;
        if(attr==='data-open-win')state.emailOpen=n;
        if(attr==='data-click-win')state.emailClick=n;
        if(attr==='data-sms-win')state.sms=n;
        render();
      });
    });
    var bots=$(root, '[data-bots]');
    if(bots)bots.addEventListener('click', function(){state.bots=!state.bots; render();});
    var mpp=$(root, '[data-mpp]');
    if(mpp)mpp.addEventListener('click', function(){state.mpp=!state.mpp; render();});
    var cancel=$(root, '[data-cancel]');
    if(cancel){
      cancel.addEventListener('click', function(){
        state.model=baseline.model;
        state.emailOpen=baseline.emailOpen;
        state.emailClick=baseline.emailClick;
        state.sms=baseline.sms;
        state.bots=baseline.bots;
        state.mpp=baseline.mpp;
        render();
      });
    }
    var apply=$(root, '[data-apply]');
    if(apply){
      apply.addEventListener('click', function(){
        if(!dirty())return;
        baseline.model=state.model;
        baseline.emailOpen=state.emailOpen;
        baseline.emailClick=state.emailClick;
        baseline.sms=state.sms;
        baseline.bots=state.bots;
        baseline.mpp=state.mpp;
        render();
      });
    }
    render();
  })();
})();
