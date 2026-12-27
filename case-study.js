(function(){
  var reduceMq=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
  function reduced(){return !!(reduceMq&&reduceMq.matches);}

  /* Section nav with collapsible Designing the experience group */
  (function(){
    var group=document.querySelector('.toc-group');
    var toggle=group?group.querySelector('.toc-toggle'):null;
    var sub=group?group.querySelector('.toc-sub'):null;
    var links=[].slice.call(document.querySelectorAll('.toc-link'));
    var topLinks=links.filter(function(a){return !a.classList.contains('toc-sublink');});
    var subLinks=links.filter(function(a){return a.classList.contains('toc-sublink');});
    var topIds=[];
    topLinks.forEach(function(a){
      var id=a.getAttribute('href').slice(1);
      if(topIds.indexOf(id)<0)topIds.push(id);
    });
    var topEls=topIds.map(function(id){return document.getElementById(id);}).filter(Boolean);
    var subIds=subLinks.map(function(a){return a.getAttribute('href').slice(1);});
    var subEls=subIds.map(function(id){return document.getElementById(id);}).filter(Boolean);
    var lock=false, lockTimer=null;
    var userPinnedOpen=false, userCollapsed=false, inDesign=false;

    function setExpanded(open){
      if(!group||!toggle||!sub)return;
      group.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open?'true':'false');
      toggle.setAttribute('aria-label', open?'Hide Designing the experience sections':'Show Designing the experience sections');
      if(open)sub.removeAttribute('inert');
      else sub.setAttribute('inert','');
    }

    function setCurrent(id, subId){
      links.forEach(function(a){
        var href=a.getAttribute('href');
        var on=href==='#'+id || (subId && href==='#'+subId);
        if(on)a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
    }

    function syncGroup(sectionId){
      var nowIn=sectionId==='designing-the-experience';
      if(nowIn && !inDesign){
        if(!userCollapsed)setExpanded(true);
      }else if(!nowIn && inDesign){
        userCollapsed=false;
        if(!userPinnedOpen)setExpanded(false);
      }else if(nowIn && !group.classList.contains('is-open') && !userCollapsed){
        setExpanded(true);
      }
      inDesign=nowIn;
    }

    function pick(){
      if(lock||!topEls.length)return;
      var line=88, act=topEls[0];
      topEls.forEach(function(e){if(e.getBoundingClientRect().top<=line)act=e;});
      var doc=document.documentElement, max=Math.max(doc.scrollHeight,document.body.scrollHeight)-window.innerHeight;
      if(max<=0||window.scrollY>=max-2)act=topEls[topEls.length-1];
      var subAct=null;
      if(act.id==='designing-the-experience' && subEls.length){
        subEls.forEach(function(e){if(e.getBoundingClientRect().top<=line)subAct=e;});
      }
      setCurrent(act.id, subAct?subAct.id:null);
      syncGroup(act.id);
    }

    function release(){
      if(!lock)return;
      lock=false;
      clearTimeout(lockTimer);
      window.removeEventListener('scrollend', release);
      pick();
    }

    links.forEach(function(a){
      a.addEventListener('click', function(){
        var id=a.getAttribute('href').slice(1);
        if(!document.getElementById(id))return;
        if(a.classList.contains('toc-sublink') || id==='designing-the-experience'){
          userCollapsed=false;
          setExpanded(true);
        }
        setCurrent(a.classList.contains('toc-sublink')?'designing-the-experience':id, a.classList.contains('toc-sublink')?id:null);
        lock=true;
        clearTimeout(lockTimer);
        window.removeEventListener('scrollend', release);
        window.addEventListener('scrollend', release);
        lockTimer=setTimeout(release, 1600);
      });
    });

    if(toggle){
      setExpanded(false);
      toggle.addEventListener('click', function(){
        var open=toggle.getAttribute('aria-expanded')!=='true';
        setExpanded(open);
        if(open){userPinnedOpen=true;userCollapsed=false;}
        else{
          userPinnedOpen=false;
          userCollapsed=inDesign;
        }
      });
    }

    window.addEventListener('scroll',pick,{passive:true});
    window.addEventListener('resize',pick);
    window.addEventListener('load',pick);
    window.addEventListener('hashchange',function(){if(!lock)setTimeout(pick,50);});
    pick();
  })();

  /* GIF playback: autoplay on view, 3 loops, pause on end frame */
  (function(){
    var players=[].slice.call(document.querySelectorAll('.gifplayer'));
    var ICON_PLAY='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L12.6 8z" fill="currentColor"/></svg>';
    var ICON_REPLAY='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.8v3h-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var LOOPS=3;

    function inView(el){
      var r=el.getBoundingClientRect();
      var vh=window.innerHeight||document.documentElement.clientHeight;
      var vw=window.innerWidth||document.documentElement.clientWidth;
      return r.bottom>0 && r.right>0 && r.top<vh && r.left<vw && r.height>0;
    }

    players.forEach(function(p){
      var img=p.querySelector('img'), btn=p.querySelector('.gifbtn');
      var gif=img.getAttribute('data-gif'), end=img.getAttribute('data-end'), dur=+img.getAttribute('data-dur')||0;
      var timer=null, loopsLeft=0, started=false, playing=false, loadWait=null;

      function label(replay){
        if(!btn)return;
        btn.innerHTML=(replay?ICON_REPLAY:ICON_PLAY)+'<span>'+(replay?'Replay':'Play')+'</span>';
        btn.setAttribute('aria-label', replay?'Replay animation':'Play animation');
      }
      function clearWait(){
        clearTimeout(timer);
        timer=null;
        if(loadWait){img.removeEventListener('load', loadWait);loadWait=null;}
      }
      function stop(){
        clearWait();
        playing=false;
        img.src=end;
        p.classList.remove('playing');
        p.classList.add('ended','paused');
        label(true);
      }
      function afterLoop(){
        loopsLeft-=1;
        if(loopsLeft>0)startLoop();
        else stop();
      }
      function startLoop(){
        var armed=false;
        clearWait();
        loadWait=function(){
          if(armed)return;
          armed=true;
          img.removeEventListener('load', loadWait);
          loadWait=null;
          timer=setTimeout(afterLoop, Math.max(dur, 400));
        };
        img.addEventListener('load', loadWait);
        img.src='';
        img.src=gif;
        if(img.complete && img.naturalWidth){
          loadWait();
        }
      }
      function play(){
        started=true;
        playing=true;
        loopsLeft=LOOPS;
        p.classList.add('playing');
        p.classList.remove('ended','paused');
        if(btn)btn.style.opacity='';
        startLoop();
      }
      function tryAutoplay(){
        if(started||playing||reduced())return;
        if(!inView(p))return;
        play();
      }

      p.playFromControl=function(){play();};
      p.tryAutoplay=tryAutoplay;
      p.isPlaying=function(){return playing;};
      p.gifSrc=gif;
      p.endSrc=end;

      if(btn){
        btn.addEventListener('click', function(e){
          e.preventDefault();
          e.stopPropagation();
          play();
        });
      }
      label(false);
      p.classList.add('paused');
      img.addEventListener('load', tryAutoplay);
    });

    function checkAll(){players.forEach(function(p){p.tryAutoplay();});}

    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting)entry.target.tryAutoplay();
        });
      },{threshold:[0,0.01,0.15,0.35], rootMargin:'80px 0px'});
      players.forEach(function(p){io.observe(p);});
    }
    window.addEventListener('load', checkAll);
    window.addEventListener('scroll', checkAll, {passive:true});
    window.addEventListener('resize', checkAll);
    checkAll();
    if(reduced())players.forEach(function(p){p.classList.add('paused');});
  })();

  /* Full-screen preview for images and GIFs */
  (function(){
    var article=document.querySelector('article.case');
    if(!article)return;

    var EXPAND_ICON='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3H3v3M10 3h3v3M6 13H3v-3M10 13h3v-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var dialog=document.createElement('dialog');
    dialog.className='lightbox';
    dialog.setAttribute('aria-label','Image preview');
    dialog.innerHTML='<div class="lightbox-dialog"><div class="lightbox-toolbar"><button type="button" class="lightbox-close" aria-label="Close"><span aria-hidden="true">×</span><span>Close</span></button></div><div class="lightbox-media"></div><p class="lightbox-cap" hidden></p></div>';
    document.body.appendChild(dialog);

    var media=dialog.querySelector('.lightbox-media');
    var cap=dialog.querySelector('.lightbox-cap');
    var closeBtn=dialog.querySelector('.lightbox-close');
    var lastTrigger=null;
    var closing=false;

    function inPrototype(el){
      return !!(el&&el.closest&&el.closest('[data-prototype], .proto-frame'));
    }

    function captionFor(shot){
      if(!shot)return '';
      var node=shot.querySelector('.shot-cap, .cap, figcaption');
      return node?node.textContent.trim():'';
    }

    function scaleLightboxDraft(){
      var stages=media.querySelectorAll('.pg-stage');
      for(var i=0;i<stages.length;i++){
        var st=stages[i], sc=st.querySelector('.pg-scale');
        if(!sc) continue;
        var w=st.clientWidth, base=892;
        var ratio=w<base ? w/base : 1;
        sc.style.transform='scale('+ratio+')';
        st.style.height=Math.ceil(sc.scrollHeight*ratio+2)+'px';
      }
    }

    function openPreview(opts){
      lastTrigger=opts.trigger||null;
      media.innerHTML='';
      if(opts.node){
        media.appendChild(opts.node);
      }else{
        var img=document.createElement('img');
        img.src=opts.src;
        img.alt=opts.alt||'';
        media.appendChild(img);
      }
      if(opts.caption){cap.hidden=false;cap.textContent=opts.caption;}
      else{cap.hidden=true;cap.textContent='';}
      document.body.classList.add('lightbox-open');
      if(typeof dialog.showModal==='function')dialog.showModal();
      else dialog.setAttribute('open','');
      requestAnimationFrame(function(){
        dialog.classList.add('is-open');
        scaleLightboxDraft();
        closeBtn.focus();
      });
    }

    function finishClose(){
      dialog.classList.remove('is-open');
      document.body.classList.remove('lightbox-open');
      media.innerHTML='';
      if(dialog.open)dialog.close();
      else dialog.removeAttribute('open');
      if(lastTrigger&&typeof lastTrigger.focus==='function')lastTrigger.focus();
      lastTrigger=null;
      closing=false;
    }

    function closePreview(){
      if(closing||(!dialog.open&&!dialog.hasAttribute('open')))return;
      closing=true;
      if(reduced()){finishClose();return;}
      dialog.classList.remove('is-open');
      setTimeout(finishClose, 200);
    }

    closeBtn.addEventListener('click', function(e){
      e.preventDefault();
      closePreview();
    });
    dialog.addEventListener('cancel', function(e){
      e.preventDefault();
      closePreview();
    });
    dialog.addEventListener('click', function(e){
      if(e.target===dialog)closePreview();
    });

    function addExpand(shot, onOpen){
      if(!shot||shot.querySelector('.shot-expand'))return shot.querySelector('.shot-expand');
      var btn=document.createElement('button');
      btn.type='button';
      btn.className='shot-expand';
      btn.setAttribute('aria-label','Expand preview');
      btn.innerHTML=EXPAND_ICON;
      btn.addEventListener('click', function(e){
        e.preventDefault();
        e.stopPropagation();
        onOpen(btn);
      });
      shot.appendChild(btn);
      return btn;
    }

    [].slice.call(article.querySelectorAll('.gifplayer')).forEach(function(player){
      var img=player.querySelector('img');
      var shot=player.closest('.shot');
      if(!img||inPrototype(player))return;
      function openFrom(trigger){
        openPreview({
          src: player.gifSrc || img.getAttribute('data-gif') || img.currentSrc || img.src,
          alt: img.getAttribute('alt')||'',
          caption: captionFor(shot),
          trigger: trigger
        });
      }
      addExpand(shot, openFrom);
      player.addEventListener('click', function(e){
        if(e.target.closest('.gifbtn'))return;
        openFrom(player);
      });
    });

    [].slice.call(article.querySelectorAll('img')).forEach(function(img){
      if(img.closest('.gifplayer')||img.closest('.lightbox')||inPrototype(img))return;
      var shot=img.closest('.shot');
      function openFrom(trigger){
        openPreview({
          src: img.currentSrc||img.src,
          alt: img.getAttribute('alt')||'',
          caption: captionFor(shot),
          trigger: trigger
        });
      }
      if(shot)addExpand(shot, openFrom);
      img.addEventListener('click', function(){openFrom(img);});
      if(!img.hasAttribute('tabindex'))img.setAttribute('tabindex','0');
      img.addEventListener('keydown', function(e){
        if(e.key==='Enter'||e.key===' '){e.preventDefault();openFrom(img);}
      });
    });

    [].slice.call(article.querySelectorAll('.shot')).forEach(function(shot){
      if(inPrototype(shot)||shot.querySelector('img')||shot.querySelector('.gifplayer'))return;
      var visual=shot.querySelector('.pg-stage')||shot.querySelector('.ui');
      if(!visual)return;
      function openFrom(trigger){
        var clone=visual.cloneNode(true);
        clone.querySelectorAll('.shot-expand,.gifbtn').forEach(function(el){el.remove();});
        openPreview({
          node: clone,
          caption: captionFor(shot),
          trigger: trigger
        });
      }
      addExpand(shot, openFrom);
      visual.addEventListener('click', function(){openFrom(visual);});
    });
  })();
})();
