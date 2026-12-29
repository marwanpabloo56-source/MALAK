(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- starfield ---------- */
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

  /* ---------- reveal ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:.05, rootMargin:'0px 0px -6% 0px'});
    items.forEach(function(el){ io.observe(el); });
  } else { items.forEach(function(el){ el.classList.add('in'); }); }

  /* ---------- progress + section rail ---------- */
  var secs = Array.prototype.slice.call(document.querySelectorAll('[data-name]'));
  var barFill = document.getElementById('barFill');
  var rail = document.getElementById('rail');
  var dots = [];
  if (rail){
    secs.forEach(function(sec, i){
      var d = document.createElement('i');
      d.title = sec.getAttribute('data-name');
      d.addEventListener('click', function(){
        sec.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'start'});
      });
      rail.appendChild(d); dots.push(d);
    });
  }
  function onScroll(){
    var y = window.scrollY || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (barFill) barFill.style.width = (max > 0 ? Math.min(100, y/max*100) : 0) + '%';
    if (!dots.length) return;
    var mid = y + window.innerHeight * .42, best = 0;
    for (var i=0;i<secs.length;i++){
      var top = secs[i].offsetTop;
      if (top <= mid) best = i;
    }
    dots.forEach(function(d,i){ d.classList.toggle('on', i === best); });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- prescription typing ---------- */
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
      }, {threshold:.15});
      io2.observe(rows);
    } else { run(); }
  }

  /* ---------- press messages ---------- */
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
      if (countEl) countEl.textContent = seen===1?'مرة واحدة':(seen===2?'مرتين':seen+' مرات');
      burst();
      btn.classList.remove('jiggle'); void btn.offsetWidth; btn.classList.add('jiggle');
    });
  }

  /* ---------- reasons: show more ---------- */
  var moreBtn = document.getElementById('moreBtn');
  if (moreBtn){
    moreBtn.addEventListener('click', function(){
      var h = document.getElementById('moreReasons');
      if (h){ h.classList.add('show'); moreBtn.style.display='none'; }
    });
  }

  /* ---------- quiz ---------- */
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
        var data = (window.MALAK_QUIZ_RESULTS || {})[best] || ['إنتِ دكتورة','وبس كده.'];
        document.getElementById('resTitle').textContent = data[0];
        document.getElementById('resText').textContent = data[1];
        res.classList.add('show');
        res.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'center'});
      }
    });
  }

  /* ---------- final section ---------- */
  var shot = document.getElementById('shot'), words = document.getElementById('words');
  if (shot && words){
    if (reduce){ shot.classList.add('in'); words.classList.add('in'); }
    else if ('IntersectionObserver' in window){
      var io3 = new IntersectionObserver(function(es){
        es.forEach(function(e){ if (e.isIntersecting){ shot.classList.add('in'); io3.disconnect(); } });
      }, {threshold:.2});
      io3.observe(shot);
      var io4 = new IntersectionObserver(function(es){
        es.forEach(function(e){ if (e.isIntersecting){ words.classList.add('in'); io4.disconnect(); } });
      }, {threshold:.25});
      io4.observe(words);
    } else { shot.classList.add('in'); words.classList.add('in'); }
  }

  /* ---------- hints next to every hidden tap ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-egg]'), function(el){
    var mode = el.getAttribute('data-hint') || 'inline';
    if (mode === 'none') return;
    var h = document.createElement('span');
    var cls = 'hint';
    if (mode === 'block') cls += ' hint-block';
    if (mode === 'whisper') cls += ' hint-block hint-whisper';
    if (mode === 'orn') cls += ' hint-block hint-center';
    h.className = cls;
    h.textContent = el.getAttribute('data-hint-text') || 'دوسي هنا';
    if (mode === 'orn'){
      var orn = el.closest('.orn') || el;
      orn.parentNode.insertBefore(h, orn.nextSibling);
    } else {
      el.parentNode.insertBefore(h, el.nextSibling);
    }
  });

  /* ---------- the hidden thing ---------- */
  var layer = document.getElementById('eggLayer');
  var P = 'ميتشيين امك';

  function sparks(n){
    var out = '';
    for (var i=0;i<n;i++){
      out += '<i style="--x:'+(Math.random()*96+2).toFixed(1)+'%;--y:'+(Math.random()*96+2).toFixed(1)+
             '%;--dl:'+(Math.random()*1.1).toFixed(2)+'s;--sz:'+(2+Math.random()*4).toFixed(1)+'px"></i>';
    }
    return out;
  }

  var EGGS = {
    star: function(){
      return '<div class="eg eg-star">'+sparks(22)+'<b>'+P+'</b><span class="cap">اسم النجمة اللي فوق · مسجل عندنا من ٢٠٠٩</span></div>';
    },
    gold: function(){
      return '<div class="eg eg-gold"><b>'+P+'</b><span class="cap">حلمك، برضه</span></div>';
    },
    chat: function(){
      return '<div class="eg eg-chat"><div class="bub">'+P+
        '<span class="meta2">تم الإرسال · ٢:١١ ص ✓✓</span></div></div>';
    },
    rx: function(){
      return '<div class="eg eg-rx"><div class="paper2"><p class="rp">Rp/</p><p class="line">'+P+'</p>'+
        '<span class="dose">الجرعة: مرة واحدة في اليوم، وبلاش تزيدي</span>'+
        '<div class="foot"><span>عيادة د. ملك</span><span>ممنوع الصرف بدون ضحكة</span></div></div></div>';
    },
    review: function(){
      return '<div class="eg eg-review"><div class="card2"><div class="st">★★★★★</div><p>'+P+'</p>'+
        '<div class="who2"><span>مريض رقم ٤٢</span><span>مريض دائم</span></div></div></div>';
    },
    exam: function(){
      return '<div class="eg eg-exam"><div class="stamp2"><div><b>'+P+'</b><small>الدرجة النهائية · ٢٠/٢٠</small></div></div></div>';
    },
    cert: function(){
      return '<div class="eg eg-cert"><div class="frame"><div class="in"><p class="k">وسام استثنائي</p>'+
        '<p class="t">'+P+'</p><span class="s">★</span></div></div></div>';
    },
    reason: function(){
      return '<div class="eg eg-reason"><div class="row2"><div class="n2">٣٣</div><div class="t2">'+P+
        '<span class="tag">سبب إضافي، اتضاف دلوقتي</span></div></div></div>';
    },
    news: function(){
      return '<div class="eg eg-news"><div class="paper3"><div class="mast">جريدة العيادة · عدد خاص</div>'+
        '<h3 class="hl">'+P+'</h3><p class="sub2">الخبر مؤكد · مفيش تفاصيل، ومحدش هيسأل</p></div></div>';
    },
    tl: function(){
      return '<div class="eg eg-tl"><div class="it2"><div class="y2">؟؟؟؟</div><div class="t3">'+P+'</div></div></div>';
    },
    hand: function(){
      return '<div class="eg eg-hand"><div class="note">ملحوظة: '+P+'<small>مش هتتكتب في الشهادة، متقلقيش</small></div></div>';
    },
    whisper: function(){
      return '<div class="eg eg-whisper"><div class="w">'+P+'</div></div>';
    }
  };

  var timer1 = null, timer2 = null;
  function fire(kind){
    if (!layer) return;
    var make = EGGS[kind] || EGGS.star;
    clearTimeout(timer1); clearTimeout(timer2);
    layer.innerHTML = make();
    var node = layer.firstChild;
    void node.offsetWidth;
    node.classList.add('on');
    if (navigator.vibrate){ try { navigator.vibrate(35); } catch(e){} }
    timer1 = setTimeout(function(){ node.classList.add('out'); }, 2400);
    timer2 = setTimeout(function(){ layer.innerHTML = ''; }, 2950);
  }

  document.addEventListener('click', function(ev){
    var t = ev.target.closest('[data-egg]');
    if (!t) return;
    if (ev.target.closest('#btn')) return;
    fire(t.getAttribute('data-egg'));
  });
})();
