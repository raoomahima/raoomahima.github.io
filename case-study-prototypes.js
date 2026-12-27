(function(){
  var reduceMq=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
  function reduced(){return !!(reduceMq&&reduceMq.matches);}

  function money(n){
    var sign=n<0?'-':'';
    var v=Math.abs(Math.round(n));
    return sign+'$'+v.toLocaleString('en-US');
  }
  function pct(n){
    var v=Math.round(n*10)/10;
    return (v>0?'+':'')+v.toFixed(1)+'%';
  }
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

  /* Composer */
  (function(){
    var root=document.querySelector('[data-prototype="composer"]');
    if(!root)return;

    var chips=$all(root, '[data-prompt]');
    var panes={
      audit: $(root, '[data-pane="audit"]'),
      revenue: $(root, '[data-pane="revenue"]'),
      winback: $(root, '[data-pane="winback"]')
    };
    var crumb=$(root, '[data-crumb]');
    var titles={
      audit:'Audit abandoned cart flow',
      revenue:'Compare Q3 email vs SMS revenue',
      winback:'Draft win-back campaign'
    };
    var cites={
      flow:{
        title:'Abandoned Cart flow, last 30 days',
        rows:[['Recipients','8,420'],['Open rate','48.2%'],['Click rate','11.4%'],['Placed order rate','3.8%'],['Revenue','$42,180']]
      },
      overlap:{
        title:'Trigger overlap, last 48 hours',
        rows:[['Profiles in both flows','1,240'],['Abandoned Cart','Live'],['Browse Abandonment','Live'],['Shared window','48 hours']]
      },
      orders:{
        title:'Placed Order, Q3 2026',
        rows:[['Email revenue','$186,420'],['Email orders','2,148'],['SMS revenue','$64,280'],['SMS orders','812'],['Combined','$250,700']]
      },
      sms:{
        title:'SMS attribution, Q3 2026',
        rows:[['SMS click rate','8.1%'],['Email click rate','2.6%'],['SMS share of Q3','25.6%'],['Window','24 hours']]
      }
    };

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

    function closePops(){
      $all(root, '.k-cite').forEach(function(btn){btn.setAttribute('aria-expanded','false');});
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
      chip.addEventListener('click', function(){
        showPrompt(chip.getAttribute('data-prompt'));
      });
    });

    $all(root, '.k-cite').forEach(function(btn){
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

    var draftBtn=$(root, '[data-draft-open]');
    var split=$(root, '[data-draft]');
    var applyBtn=$(root, '[data-apply]');
    var undoBtn=$(root, '[data-undo]');
    var applied=$(root, '[data-applied]');
    var delayField=$(root, '[data-delay]');
    var copyField=$(root, '[data-copy]');
    var liveDelay=$(root, '[data-live-delay]');
    var liveCopy=$(root, '[data-live-copy]');

    function setApplied(on){
      if(applyBtn)applyBtn.hidden=on;
      if(undoBtn)undoBtn.hidden=!on;
      if(applied)applied.hidden=!on;
      if(liveDelay)liveDelay.textContent=on?(delayField.value||'4 hours'):'1 hour';
      if(liveCopy)liveCopy.textContent=on?((copyField&&copyField.value)||liveCopy.getAttribute('data-default')):liveCopy.getAttribute('data-default');
    }

    if(draftBtn && split){
      draftBtn.addEventListener('click', function(){
        var open=split.hidden;
        setPanel(split, open);
        split.classList.toggle('is-open', open);
        draftBtn.setAttribute('aria-expanded', open?'true':'false');
        var editor=$(split, '[data-draft-editor]');
        if(editor)editor.hidden=!open;
      });
    }
    if(applyBtn)applyBtn.addEventListener('click', function(){setApplied(true);});
    if(undoBtn)undoBtn.addEventListener('click', function(){setApplied(false);});

    var draftToggle=$(root, '[data-winback-toggle]');
    var winEditor=$(root, '[data-winback-editor]');
    var subject=$(root, '[data-subject]');
    var subjectLive=$(root, '[data-subject-live]');
    var bodyLive=$(root, '[data-body-live]');
    var tones=$all(root, '[data-tone]');
    var copy={
      Direct:{
        subject:'Your Terraza picks are still here',
        body:'It has been a while. The linen layers and oak table you saved are still in stock. Take 10% off with TERRAZA10 before Sunday.'
      },
      Warm:{
        subject:'We saved a seat at the Terraza table',
        body:'The pieces you loved are waiting. Come back to the linen layers and oak table, and enjoy 10% off with TERRAZA10 through Sunday.'
      }
    };
    var tone='Direct';

    function renderWinback(){
      var pack=copy[tone];
      if(subject && !subject.dataset.dirty)subject.value=pack.subject;
      if(subjectLive)subjectLive.textContent=subject?subject.value:pack.subject;
      if(bodyLive)bodyLive.textContent=pack.body;
    }

    if(draftToggle && winEditor){
      draftToggle.addEventListener('click', function(){
        var open=winEditor.hidden;
        setPanel(winEditor, open);
        draftToggle.setAttribute('aria-expanded', open?'true':'false');
        draftToggle.textContent=open?'Hide editable draft':'Open editable draft';
      });
    }
    tones.forEach(function(btn){
      btn.addEventListener('click', function(){
        tone=btn.getAttribute('data-tone');
        tones.forEach(function(b){b.setAttribute('aria-pressed', b===btn?'true':'false');});
        if(subject)subject.dataset.dirty='';
        renderWinback();
      });
    });
    if(subject){
      subject.addEventListener('input', function(){
        subject.dataset.dirty='1';
        if(subjectLive)subjectLive.textContent=subject.value;
      });
    }
    var winApply=$(root, '[data-winback-apply]');
    var winUndo=$(root, '[data-winback-undo]');
    var winApplied=$(root, '[data-winback-applied]');
    if(winApply){
      winApply.addEventListener('click', function(){
        winApply.hidden=true;
        if(winUndo)winUndo.hidden=false;
        if(winApplied)winApplied.hidden=false;
      });
    }
    if(winUndo){
      winUndo.addEventListener('click', function(){
        winUndo.hidden=true;
        if(winApply)winApply.hidden=false;
        if(winApplied)winApplied.hidden=true;
      });
    }

    showPrompt('audit');
    renderWinback();
    setApplied(false);
  })();

  /* Omnichannel */
  (function(){
    var root=document.querySelector('[data-prototype="omnichannel"]');
    if(!root)return;

    var views=$all(root, '[data-view]');
    var builder=$(root, '[data-panel="builder"]');
    var perf=$(root, '[data-panel="performance"]');
    var nodes=$all(root, '[data-step]');
    var skipBtn=$(root, '[data-skip]');
    var skipOn=true;
    var step='email';
    var channel='Email';

    var steps={
      email:{kind:'Day 0 · Email', title:'Launch announcement', when:'Day 0', channel:'Email', reach:24600},
      wait:{kind:'Wait · 2 days', title:'Check engagement', when:'Day 2', channel:'Email', reach:24600},
      skip:{kind:'Branch rule', title:'Skip if opened or ordered', when:'Day 2', channel:'SMS', reach:11240},
      sms:{kind:'Day 2 · SMS', title:'VIP reminder', when:'Day 2', channel:'SMS', reach:11240},
      final:{kind:'Day 4 · Push / WhatsApp', title:'Final hours nudge', when:'Day 4', channel:'Push', reach:16800}
    };
    var channelCopy={
      Email:{subject:'The Spring linen drop is here', body:'New linen layers, oak tables, and wool throws just landed at Terraza. Shop the first look before sizes move.'},
      SMS:{subject:'VIP reminder', body:'Terraza VIP: the Spring linen drop is moving quickly. Reply SHOP or visit terraza.com to finish your order.'},
      Push:{subject:'Final hours for Spring linen drop', body:'Last call on Terraza Spring linen drop. Free shipping ends tonight.'},
      WhatsApp:{subject:'Spring linen drop, final hours', body:'Hi from Terraza. Spring linen drop ends tonight, and VIP sizes are almost gone. Tap to shop.'}
    };

    function smsReach(){return skipOn?11240:18400;}
    function finalReach(){return skipOn?16800:18400;}
    function currentReach(){
      if(step==='sms'||step==='skip')return smsReach();
      if(step==='final')return finalReach();
      return steps[step].reach;
    }

    function renderInspect(){
      var data=steps[step];
      var ch=step==='wait'||step==='skip'?data.channel:channel;
      var preview=channelCopy[ch]||channelCopy.Email;
      $(root, '[data-insp-kind]').textContent=data.kind;
      $(root, '[data-insp-title]').textContent=data.title;
      $(root, '[data-insp-when]').textContent=data.when;
      $(root, '[data-insp-badge]').textContent=ch;
      $(root, '[data-insp-reach]').textContent=currentReach().toLocaleString('en-US')+' estimated recipients';
      $(root, '[data-insp-subject]').textContent=preview.subject;
      $(root, '[data-insp-body]').textContent=preview.body;
      var pills=$(root, '[data-channel-pills]');
      if(pills)pills.hidden=!(step==='email'||step==='sms'||step==='final');
      setPressed(root, 'data-channel', ch);
      if(skipBtn){
        skipBtn.setAttribute('aria-pressed', skipOn?'true':'false');
        var lab=$(skipBtn, '[data-skip-label]');
        if(lab)lab.textContent=skipOn?'On: skip opened or ordered':'Off: send to full SMS audience';
      }
      var smsNode=$(root, '[data-step="sms"] .nt');
      if(smsNode)smsNode.textContent='VIP reminder · '+smsReach().toLocaleString('en-US');
    }

    function setView(id){
      views.forEach(function(btn){
        btn.setAttribute('aria-pressed', btn.getAttribute('data-view')===id?'true':'false');
      });
      setPanel(builder, id==='builder');
      setPanel(perf, id==='performance');
    }

    views.forEach(function(btn){
      btn.addEventListener('click', function(){setView(btn.getAttribute('data-view'));});
    });
    nodes.forEach(function(btn){
      btn.addEventListener('click', function(){
        step=btn.getAttribute('data-step');
        nodes.forEach(function(n){n.setAttribute('aria-pressed', n===btn?'true':'false');});
        if(step==='email')channel='Email';
        if(step==='sms')channel='SMS';
        if(step==='final' && channel!=='WhatsApp')channel='Push';
        renderInspect();
      });
    });
    if(skipBtn){
      skipBtn.addEventListener('click', function(){
        skipOn=!skipOn;
        renderInspect();
      });
    }
    $all(root, '[data-channel]').forEach(function(btn){
      btn.addEventListener('click', function(){
        channel=btn.getAttribute('data-channel');
        if(channel==='Email')step='email';
        if(channel==='SMS')step='sms';
        if(channel==='Push'||channel==='WhatsApp')step='final';
        nodes.forEach(function(n){n.setAttribute('aria-pressed', n.getAttribute('data-step')===step?'true':'false');});
        renderInspect();
      });
    });

    var metrics={
      revenue:{Email:48620, SMS:18940, Push:6180, WhatsApp:4860, format:money, label:'Revenue'},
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
      $(root, '[data-total-rev]').textContent=money(78600);
      $(root, '[data-total-click]').textContent='4.8%';
      $(root, '[data-total-conv]').textContent='1,030';
      $(root, '[data-metric-label]').textContent=pack.label;
      setPressed(root, 'data-metric', metric);
    }

    $all(root, '[data-metric]').forEach(function(btn){
      btn.addEventListener('click', function(){
        metric=btn.getAttribute('data-metric');
        renderPerf();
      });
    });

    setView('builder');
    renderInspect();
    renderPerf();
  })();

  /* Attribution */
  (function(){
    var root=document.querySelector('[data-prototype="attribution"]');
    if(!root)return;

    var state={model:'data-driven', emailWin:'5d', smsWin:'24h', bots:true};
    var channels=['Email','SMS','Push','Paid Social'];
    var lastTouch={Email:92400, SMS:38200, Push:11600, 'Paid Social':24800};
    var models={
      'last-touch':{Email:92400, SMS:38200, Push:11600, 'Paid Social':24800},
      linear:{Email:84100, SMS:40200, Push:14800, 'Paid Social':27900},
      'time-decay':{Email:81600, SMS:40900, Push:15500, 'Paid Social':29000},
      'data-driven':{Email:78200, SMS:41800, Push:16400, 'Paid Social':30600}
    };
    var campaigns={
      'last-touch':[
        {name:'Spring linen drop', value:48620},
        {name:'Abandoned Cart Flow', value:42180},
        {name:'VIP Early Access', value:21460}
      ],
      linear:[
        {name:'Spring linen drop', value:46240},
        {name:'Abandoned Cart Flow', value:40410},
        {name:'VIP Early Access', value:22380}
      ],
      'time-decay':[
        {name:'Spring linen drop', value:45110},
        {name:'Abandoned Cart Flow', value:39680},
        {name:'VIP Early Access', value:22740}
      ],
      'data-driven':[
        {name:'Spring linen drop', value:44180},
        {name:'Abandoned Cart Flow', value:38940},
        {name:'VIP Early Access', value:23180}
      ]
    };

    function clone(obj){
      var out={};
      Object.keys(obj).forEach(function(k){out[k]=obj[k];});
      return out;
    }
    function applyWindows(base){
      var next=clone(base);
      if(state.emailWin==='7d'){next.Email+=2800; next.SMS-=1200; next.Push-=800; next['Paid Social']-=800;}
      if(state.emailWin==='14d'){next.Email+=5400; next.SMS-=2200; next.Push-=1600; next['Paid Social']-=1600;}
      if(state.smsWin==='72h'){next.SMS+=2100; next.Email-=1400; next.Push-=400; next['Paid Social']-=300;}
      return next;
    }
    function applyBots(base, filtered){
      var next=clone(base);
      if(!filtered){
        next.Email+=6400; next.SMS+=1800; next.Push+=400; next['Paid Social']+=200;
      }
      return next;
    }
    function total(map){
      return channels.reduce(function(sum, ch){return sum+map[ch];}, 0);
    }
    function previewChannels(){return applyBots(applyWindows(models[state.model]), state.bots);}
    function baselineChannels(){return applyBots(clone(lastTouch), true);}
    function campaignPreview(){
      var rows=campaigns[state.model].map(function(row){return {name:row.name, value:row.value};});
      if(state.emailWin==='7d')rows.forEach(function(r){r.value+=420;});
      if(state.emailWin==='14d')rows.forEach(function(r){r.value+=860;});
      if(state.smsWin==='72h')rows.forEach(function(r){r.value+=310;});
      if(!state.bots)rows.forEach(function(r){r.value+=980;});
      return rows;
    }
    function campaignBaseline(){
      return campaigns['last-touch'].map(function(row){return {name:row.name, value:row.value};});
    }

    function render(){
      setPressed(root, 'data-model', state.model);
      setPressed(root, 'data-email-win', state.emailWin);
      setPressed(root, 'data-sms-win', state.smsWin);
      var bot=$(root, '[data-bots]');
      if(bot)bot.setAttribute('aria-pressed', state.bots?'true':'false');

      var base=baselineChannels();
      var prev=previewChannels();
      var baseTotal=total(base);
      var prevTotal=total(prev);
      var delta=baseTotal?((prevTotal-baseTotal)/baseTotal)*100:0;

      $(root, '[data-base-total]').textContent=money(baseTotal);
      $(root, '[data-prev-total]').textContent=money(prevTotal);
      var badge=$(root, '[data-delta]');
      badge.textContent=pct(delta);
      badge.className='k-delta '+(delta>0.05?'up':delta<-0.05?'down':'flat');

      var max=0;
      channels.forEach(function(ch){max=Math.max(max, base[ch], prev[ch]);});
      channels.forEach(function(ch){
        fillBar($(root, '[data-base-fill="'+ch+'"]'), base[ch]/max);
        fillBar($(root, '[data-prev-fill="'+ch+'"]'), prev[ch]/max);
        var bVal=$(root, '[data-base-val="'+ch+'"]');
        var pVal=$(root, '[data-prev-val="'+ch+'"]');
        if(bVal)bVal.textContent=money(base[ch]);
        if(pVal)pVal.textContent=money(prev[ch]);
      });

      var baseCamps=campaignBaseline();
      var prevCamps=campaignPreview();
      var body=$(root, '[data-camp-body]');
      if(body){
        body.innerHTML=baseCamps.map(function(row, i){
          var next=prevCamps[i].value;
          var d=next-row.value;
          var cls=d>0?'k-up':d<0?'k-down':'';
          return '<tr><td>'+row.name+'</td><td class="k-num">'+money(row.value)+'</td><td class="k-num">'+money(next)+'</td><td class="k-num '+cls+'">'+(d>0?'+':'')+money(d)+'</td></tr>';
        }).join('');
      }
    }

    $all(root, '[data-model]').forEach(function(btn){
      btn.addEventListener('click', function(){
        state.model=btn.getAttribute('data-model');
        render();
      });
    });
    $all(root, '[data-email-win]').forEach(function(btn){
      btn.addEventListener('click', function(){
        state.emailWin=btn.getAttribute('data-email-win');
        render();
      });
    });
    $all(root, '[data-sms-win]').forEach(function(btn){
      btn.addEventListener('click', function(){
        state.smsWin=btn.getAttribute('data-sms-win');
        render();
      });
    });
    var bot=$(root, '[data-bots]');
    if(bot){
      bot.addEventListener('click', function(){
        state.bots=!state.bots;
        render();
      });
    }
    render();
  })();
})();
