(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* starfield */
  var cv = document.getElementById('stars');
  if (cv && !reduce){
    var ctx = cv.getContext('2d'), stars = [], W = 0, H = 0, DPR = 1, sy = 0, t = 0;
    function size(){
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      stars = [];
      var n = Math.max(40, Math.min(Math.round((W * H) / 7500), 120));
      for (var i = 0; i < n; i++){
        stars.push({x: Math.random()*W, y: Math.random()*H, r: .35+Math.random()*1.3,
          a: .18+Math.random()*.55, sp: .04+Math.random()*.15, tw: .4+Math.random()*1.3,
          ph: Math.random()*6.28, d: .15+Math.random()*.85});
      }
    }
    function draw(){
      t += .016;
      ctx.clearRect(0,0,W,H);
      for (var i=0;i<stars.length;i++){
        var s = stars[i];
        s.y -= s.sp;
        if (s.y < -6){ s.y = H+6; s.x = Math.random()*W; }
        var al = s.a * (.6 + .4*Math.sin(t*s.tw + s.ph));
        var yy = s.y - sy*.05*s.d;
        if (yy < -20) yy += H+40; if (yy > H+20) yy -= H+40;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(248,232,200,' + al.toFixed(3) + ')';
        ctx.arc(s.x, yy, s.r, 0, 6.283); ctx.fill();
        if (s.r > 1.2){
          ctx.beginPath();
          ctx.fillStyle = 'rgba(229,192,137,' + (al*.15).toFixed(3) + ')';
          ctx.arc(s.x, yy, s.r*4.4, 0, 6.283); ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    }
    size();
    window.addEventListener('resize', size);
    window.addEventListener('scroll', function(){ sy = window.scrollY || 0; }, {passive:true});
    requestAnimationFrame(draw);
  }

  /* full nav: make sure every page is reachable */
  var navIn = document.querySelector('.nav-in');
  if (navIn && !navIn.querySelector('a[href="last.html"]')){
    var lastLink = document.createElement('a');
    lastLink.href = 'last.html';
    lastLink.textContent = 'آخر حاجة';
    navIn.appendChild(lastLink);
  }

  /* reveal */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:.1, rootMargin:'0px 0px -5% 0px'});
    items.forEach(function(el){ io.observe(el); });
  } else { items.forEach(function(el){ el.classList.add('in'); }); }

  /* prescription typing */
  var rows = document.getElementById('rxRows');
  if (rows){
    var lines = Array.prototype.slice.call(rows.querySelectorAll('.rx-line'));
    var started = false;
    function fillStatic(){
      lines.forEach(function(el){
        var p = (el.getAttribute('data-text')||'').split('|');
        el.textContent = p[0];
        if (p[1]){ var d=document.createElement('span'); d.className='dose'; d.textContent='· '+p[1]; el.appendChild(d); }
      });
    }
    function run(){
      if (started) return; started = true;
      var i = 0;
      (function nextLine(){
        if (i >= lines.length) return;
        var el = lines[i], raw = el.getAttribute('data-text')||'', p = raw.split('|');
        var main = p[0], dose = p[1]||'';
        el.textContent = '';
        var caret = document.createElement('span'); caret.className='caret'; el.appendChild(caret);
        var n = 0;
        var timer = setInterval(function(){
          n++; caret.remove();
          el.textContent = main.slice(0,n);
          el.appendChild(caret);
          if (n >= main.length){
            clearInterval(timer);
            el.textContent = main;
            if (dose){ var d=document.createElement('span'); d.className='dose'; d.textContent='· '+dose; el.appendChild(d); }
            caret.remove(); i++; setTimeout(nextLine, 320);
          }
        }, 24);
      })();
    }
    if (reduce){ fillStatic(); started = true; }
    else if ('IntersectionObserver' in window){
      var io2 = new IntersectionObserver(function(es){
        es.forEach(function(e){ if (e.isIntersecting){ run(); io2.disconnect(); } });
      }, {threshold:.2});
      io2.observe(rows);
    } else { run(); }
  }

  /* press messages */
  var messages = window.MALAK_MESSAGES || [];
  var btn = document.getElementById('btn'), msgEl = document.getElementById('msg'), countEl = document.getElementById('count');
  if (btn && msgEl && messages.length){
    var order = [], idx = 0, seen = 0;
    function nextIndex(){
      if (idx >= order.length){
        order = messages.map(function(_,i){ return i; });
        for (var i = order.length-1; i>0; i--){ var j = Math.floor(Math.random()*(i+1)); var tm=order[i]; order[i]=order[j]; order[j]=tm; }
        idx = 0;
      }
      return order[idx++];
    }
    function burst(){
      if (reduce) return;
      var r = btn.getBoundingClientRect();
      for (var i=0;i<4;i++){
        var h=document.createElement('div'); h.className='heart'; h.textContent='❤';
        var hx = r.left + r.width*(.12+Math.random()*.76);
        hx = Math.max(6, Math.min(window.innerWidth-20, hx));
        h.style.left = hx+'px'; h.style.top = (r.top + r.height*.2)+'px';
        h.style.fontSize = (11+Math.random()*11)+'px';
        h.style.setProperty('--rot', (Math.random()*50-25)+'deg');
        h.style.animationDelay = (Math.random()*.25)+'s';
        document.body.appendChild(h);
        (function(el){ setTimeout(function(){ el.remove(); }, 2700); })(h);
      }
      for (var k=0;k<8;k++){
        var s=document.createElement('div'); s.className='spark';
        var cx = r.left + r.width/2;
        s.style.left = cx+'px'; s.style.top = (r.top + r.height/2)+'px';
        var dx = Math.random()*120-60;
        dx = Math.max(-cx+8, Math.min(window.innerWidth-cx-8, dx));
        s.style.setProperty('--dx', dx.toFixed(0)+'px');
        s.style.setProperty('--dy', (-40-Math.random()*110).toFixed(0)+'px');
        s.style.animationDelay = (Math.random()*.18)+'s';
        document.body.appendChild(s);
        (function(el){ setTimeout(function(){ el.remove(); }, 1900); })(s);
      }
    }
    btn.addEventListener('click', function(){
      msgEl.classList.add('out');
      setTimeout(function(){ msgEl.textContent = messages[nextIndex()]; msgEl.classList.remove('out'); }, 210);
      seen++;
      countEl.textContent = seen===1?'مرة واحدة':(seen===2?'مرتين':seen+' مرات');
      burst();
      btn.classList.remove('jiggle'); void btn.offsetWidth; btn.classList.add('jiggle');
    });
  }

  /* reasons: show more */
  var moreBtn = document.getElementById('moreBtn');
  if (moreBtn){
    moreBtn.addEventListener('click', function(){
      var h = document.getElementById('moreReasons');
      if (h){ h.classList.add('show'); moreBtn.style.display='none'; }
    });
  }

  /* quiz */
  var quiz = document.getElementById('quiz');
  if (quiz){
    var qs = Array.prototype.slice.call(quiz.querySelectorAll('.q'));
    var picks = {};
    quiz.addEventListener('click', function(ev){
      var b = ev.target.closest('.opt');
      if (!b) return;
      var q = b.closest('.q');
      Array.prototype.forEach.call(q.querySelectorAll('.opt'), function(o){ o.classList.remove('sel'); });
      b.classList.add('sel');
      picks[q.getAttribute('data-q')] = b.getAttribute('data-p');
      if (Object.keys(picks).length === qs.length){
        var tally = {};
        Object.keys(picks).forEach(function(k){ tally[picks[k]] = (tally[picks[k]]||0)+1; });
        var best = Object.keys(tally).sort(function(a,b){ return tally[b]-tally[a]; })[0];
        var res = document.getElementById('result');
        var data = (window.MALAK_QUIZ_RESULTS || {})[best] || {t:'إنتِ دكتورة', d:'وبس كده.'};
        document.getElementById('resTitle').textContent = data.t;
        document.getElementById('resText').textContent = data.d;
        res.classList.add('show');
        res.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'center'});
      }
    });
  }

  /* easter egg */
  var egg = document.getElementById('egg'), eggPop = document.getElementById('eggPop');
  if (egg && eggPop){
    egg.addEventListener('click', function(){
      eggPop.classList.remove('on'); void eggPop.offsetWidth; eggPop.classList.add('on');
      if (navigator.vibrate){ try { navigator.vibrate(35); } catch(e){} }
    });
  }
})();
