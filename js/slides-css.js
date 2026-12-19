/* أنماط الشرائح والمشغّل — نص واحد يُستخدم في المحرر وفي ملف HTML المُصدَّر */
window.SR_CSS = String.raw`
.sr-slide{
  --t1:calc(132px*var(--hs)*var(--ts)); --t2:calc(80px*var(--hs)*var(--ts)); --t3:calc(46px*var(--hs)*var(--ts));
  --t4:calc(34px*var(--bs)*var(--ts)); --t5:calc(27px*var(--bs)*var(--ts)); --t6:calc(22px*var(--bs)*var(--ts));
  position:relative;width:1920px;height:1080px;overflow:hidden;direction:rtl;text-align:right;
  background:var(--bg);color:var(--fg);font-family:var(--fb);font-size:var(--t4);line-height:1.55;
  -webkit-font-smoothing:antialiased;box-sizing:border-box;isolation:isolate;
}
.sr-slide *,.sr-slide *::before,.sr-slide *::after{box-sizing:border-box}
.sr-slide h1,.sr-slide h2,.sr-slide h3,.sr-slide p,.sr-slide blockquote{margin:0}
.sr-slide img{display:block;max-width:none}
.sr-in{position:absolute;inset:0;padding:116px 140px 130px;display:flex;flex-direction:column;z-index:3}
.sr-h{font-family:var(--fh);font-weight:var(--hw);line-height:1.2;letter-spacing:0}
.sr-ico{width:1em;height:1em;flex:none}
.sr-kicker{display:inline-flex;align-items:center;gap:16px;font-size:var(--t5);font-weight:700;color:var(--hi);margin-bottom:20px;align-self:flex-start}
.sr-kicker::before{content:"";width:46px;height:6px;border-radius:6px;background:currentColor}
.sr-title{font-size:var(--t2)}
.sr-sub{font-size:var(--t4);color:var(--muted);margin-top:18px;max-width:1300px}
.sr-head{display:flex;flex-direction:column;align-items:flex-start;margin-bottom:60px;position:relative}
.sr-head.st-center{align-items:center;text-align:center}
.sr-head.st-center .sr-kicker{align-self:center}
.sr-logo{height:84px;width:auto;object-fit:contain}
.sr-err{padding:40px;color:#b00;font-size:28px}
.sr-slide.al-center .sr-in{text-align:center;align-items:center}
.sr-slide.al-center .sr-head{align-items:center}
.sr-slide.al-center .sr-kicker{align-self:center}

/* الحقول الفارغة */
.sr-slide:not(.sr-edit) [data-k]:empty{display:none}
.sr-slide:not(.sr-edit) .sr-ph{border-color:transparent}
.sr-slide:not(.sr-edit) .ci-bg .sr-ph{background:transparent}
.sr-edit [data-k]:empty::after{content:attr(data-ph);opacity:.35}
.sr-edit [data-k]{outline:none;border-radius:6px;transition:box-shadow .15s;cursor:text;min-width:40px}
.sr-edit [data-k]:hover{box-shadow:0 0 0 3px rgba(91,76,240,.35)}
.sr-edit [data-k]:focus{box-shadow:0 0 0 4px rgba(91,76,240,.85);background:rgba(91,76,240,.06)}
.sr-edit [data-m]{cursor:pointer}

/* صور وفيديو */
.sr-mbox{position:relative;overflow:hidden;width:100%;height:100%}
.sr-mel{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border:0;background:#000}
.sr-mbox img.sr-mel{background:transparent}
.sr-play{position:absolute;top:50%;left:50%;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;display:grid;place-items:center;font-size:64px;z-index:2;border:4px solid rgba(255,255,255,.8)}
.sr-play .sr-ico{margin-left:-10px}
.sr-ph{position:relative;width:100%;height:100%;display:grid;place-items:center;text-align:center;color:var(--muted);
  background:repeating-linear-gradient(-45deg,var(--f1) 0 18px,transparent 18px 36px),var(--f1);border:4px dashed var(--line);border-radius:inherit}
.sr-ph span{display:flex;flex-direction:column;align-items:center;gap:16px;font-size:30px}
.sr-ph .sr-ico{font-size:80px;opacity:.6}
.sr-ph.is-opt{background:transparent;border-color:rgba(255,255,255,.35);color:rgba(255,255,255,.85)}
.sr-bgimg,.sr-bgv{position:absolute;inset:0;width:100%;height:100%;background-size:cover;background-position:center;object-fit:cover;z-index:0}
.sr-bgov{position:absolute;inset:0;background:var(--bg);z-index:0}

/* التذييل */
.sr-foot{position:absolute;bottom:44px;right:140px;left:140px;display:flex;justify-content:space-between;align-items:center;font-size:var(--t6);color:var(--muted);z-index:4}
.sr-brand{display:flex;align-items:center;gap:16px;font-weight:700}
.sr-brand img{height:46px;width:auto}
.sr-num{font-weight:700;padding:6px 18px;border-radius:99px;background:var(--f1)}

/* الزخارف */
.sr-decor{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
/* «بدون أشكال»: إخفاء الزخارف الهندسية المدمجة في التصاميم أيضاً */
.decor-none .cs-art>i,.decor-none .cb-orb,.decor-none .cb-ring,.decor-none .sx-ring,.decor-none .st-hring,.decor-none .qt-c1{display:none}
.sr-decor i{position:absolute;display:block}
.decor-blobs .sr-decor i:nth-child(1){width:900px;height:900px;border-radius:50%;left:-320px;top:-400px;background:radial-gradient(circle at 60% 60%,var(--d2),transparent 68%)}
.decor-blobs .sr-decor i:nth-child(2){width:520px;height:520px;border-radius:50%;left:-110px;bottom:-310px;border:3px solid var(--d2)}
.decor-blobs .sr-decor i:nth-child(3){width:360px;height:360px;border-radius:50%;right:-150px;bottom:-190px;background:var(--d1)}
.decor-dots .sr-decor i:nth-child(1){left:70px;top:70px;width:300px;height:216px;background-image:radial-gradient(var(--d2) 4px,transparent 4.5px);background-size:30px 30px}
.decor-dots .sr-decor i:nth-child(2){right:64px;bottom:60px;width:210px;height:150px;background-image:radial-gradient(var(--d2) 4px,transparent 4.5px);background-size:30px 30px}
.decor-dots .sr-decor i:nth-child(3){left:-140px;bottom:-180px;width:460px;height:460px;border-radius:50%;background:var(--d1)}
.decor-grid .sr-decor i:nth-child(1){inset:0;background-image:linear-gradient(var(--d1) 2px,transparent 2px),linear-gradient(90deg,var(--d1) 2px,transparent 2px);background-size:90px 90px;-webkit-mask-image:radial-gradient(ellipse at 10% 10%,#000 0%,transparent 55%);mask-image:radial-gradient(ellipse at 10% 10%,#000 0%,transparent 55%)}
.decor-grid .sr-decor i:nth-child(2){left:150px;top:150px;width:130px;height:130px;border-radius:50%;border:3px solid var(--d2)}
.decor-grid .sr-decor i:nth-child(3){right:0;bottom:0;width:420px;height:12px;background:var(--hi)}
.decor-lines .sr-decor i:nth-child(1){left:-120px;top:-120px;width:640px;height:640px;border-radius:50%;background:repeating-linear-gradient(-45deg,var(--d2) 0 3px,transparent 3px 26px)}
.decor-lines .sr-decor i:nth-child(2){right:-90px;bottom:-90px;width:340px;height:340px;border-radius:50%;background:repeating-linear-gradient(-45deg,var(--d2) 0 3px,transparent 3px 22px)}
.decor-lines .sr-decor i:nth-child(3){display:none}
.decor-rings .sr-decor i:nth-child(1){left:-380px;bottom:-380px;width:960px;height:960px;border-radius:50%;background:repeating-radial-gradient(circle,transparent 0 46px,var(--d2) 46px 49px)}
.decor-rings .sr-decor i:nth-child(2){right:-110px;top:-110px;width:320px;height:320px;border-radius:50%;background:var(--d1)}
.decor-rings .sr-decor i:nth-child(3){display:none}
.decor-shape .sr-decor i:nth-child(1){left:0;top:0;width:560px;height:1080px;background:var(--d1);clip-path:polygon(0 0,100% 0,38% 100%,0 100%)}
.decor-shape .sr-decor i:nth-child(2){left:0;top:0;width:330px;height:1080px;background:var(--d1);clip-path:polygon(0 0,100% 0,15% 100%,0 100%)}
.decor-shape .sr-decor i:nth-child(3){right:0;top:0;width:12px;height:340px;background:var(--hi)}
.decor-corner .sr-decor i:nth-child(1){left:0;top:0;width:260px;height:260px;background:var(--hi);clip-path:polygon(0 0,100% 0,0 100%)}
.decor-corner .sr-decor i:nth-child(2){right:0;bottom:0;width:160px;height:160px;background:var(--d2);clip-path:polygon(100% 0,100% 100%,0 100%)}
.decor-corner .sr-decor i:nth-child(3){display:none}

/* ============ الغلاف ============ */
.sr-cover.v-center .sr-in{align-items:center;justify-content:center;text-align:center}
.cv-logo{margin-bottom:46px}
.cv-wrap{display:flex;flex-direction:column;align-items:center;max-width:1600px}
.cv-pill{display:inline-block;padding:12px 36px;border-radius:999px;background:var(--card);border:2px solid var(--line);font-size:var(--t5);font-weight:700;margin-bottom:40px}
.cv-title{font-size:var(--t1);line-height:1.15}
.cv-sub{font-size:calc(var(--t4)*1.12);color:var(--muted);margin-top:34px;max-width:1240px}
.cv-meta{position:absolute;bottom:92px;left:0;right:0;text-align:center;font-size:var(--t5);color:var(--muted)}

.sr-cover.v-split .sr-in{flex-direction:row;padding:0}
.cs-text{width:57%;flex:none;padding:120px 140px 120px 70px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;position:relative;z-index:2}
.cs-text .cv-logo{margin-bottom:56px}
.cs-title{font-size:calc(var(--t1)*.86);line-height:1.15}
.cs-meta{margin-top:60px;padding-top:28px;border-top:2px solid var(--line);color:var(--muted);font-size:var(--t5);align-self:stretch}
.cs-art{flex:1;position:relative;margin:56px 0 56px 56px;border-radius:calc(var(--r)*2 + 8px);overflow:hidden;background:linear-gradient(150deg,var(--hi),var(--hi2))}
.cs-art .cs-media{position:absolute;inset:0;z-index:1}
.cs-art i{position:absolute;border-radius:50%;z-index:0}
.cs-c1{width:560px;height:560px;left:-150px;bottom:-170px;border:3px solid rgba(255,255,255,.4)}
.cs-c2{width:230px;height:230px;right:80px;top:90px;background:rgba(255,255,255,.18)}
.cs-c3{width:90px;height:90px;right:120px;bottom:160px;background:rgba(255,255,255,.3)}

.sr-cover.v-bold .sr-in{justify-content:flex-end;padding-bottom:110px}
.cb-orb{position:absolute;top:-220px;left:-170px;width:680px;height:680px;border-radius:50%;background:linear-gradient(160deg,var(--hi),var(--hi2));z-index:0}
.cb-ring{position:absolute;top:300px;left:400px;width:240px;height:240px;border-radius:50%;border:3px solid var(--fg);opacity:.14;z-index:0}
.cb-top{position:absolute;top:110px;right:140px;left:620px;display:flex;justify-content:space-between;align-items:center}
.cb-top .sr-kicker{margin:0}
.cb-title{font-size:calc(var(--t1)*1.18);line-height:1.08;max-width:1560px;position:relative}
.cb-bar{display:block;width:180px;height:14px;border-radius:14px;background:var(--hi);margin:46px 0 34px}
.cb-row{display:flex;justify-content:space-between;align-items:flex-end;gap:80px}
.cb-sub{margin:0;max-width:1000px}
.cb-meta{color:var(--muted);font-size:var(--t5);text-align:left;flex:none}

.sr-cover.v-image .sr-in{justify-content:flex-end;padding-bottom:120px}
.ci-bg{position:absolute;inset:0;z-index:0;background:linear-gradient(150deg,var(--hi),var(--hi2))}
.ci-bg .sr-ph{border:0;border-radius:0}
.ci-ov{position:absolute;inset:0;z-index:0;background:linear-gradient(to left,var(--base) 8%,rgba(0,0,0,0) 78%),linear-gradient(to top,var(--base) 0%,rgba(0,0,0,0) 50%);opacity:.92;pointer-events:none}
.ci-text{position:relative;max-width:1150px;display:flex;flex-direction:column;align-items:flex-start}
.ci-title{font-size:calc(var(--t1)*.9);line-height:1.15}
.ci-text .cs-meta{border-color:rgba(255,255,255,.25)}

/* ============ القسم ============ */
.sr-section.v-number .sr-in{flex-direction:row;align-items:center;gap:90px}
.sn-text{flex:1}
.sn-bar{display:block;width:150px;height:12px;border-radius:12px;background:var(--hi);margin-bottom:46px}
.sn-title{font-size:calc(var(--t1)*.95);line-height:1.15}
.sn-num{flex:none;font-family:var(--fh);font-weight:900;font-size:calc(430px*var(--hs));line-height:.9;color:transparent;-webkit-text-stroke:5px var(--fg);opacity:.9;direction:ltr}

.sr-section.v-band .sr-in{flex-direction:row;padding:0;align-items:stretch}
.sx-band{width:620px;flex:none;background:linear-gradient(180deg,var(--hi),var(--hi2));color:var(--hifg);display:flex;flex-direction:column;justify-content:flex-end;padding:120px 96px;position:relative;overflow:hidden}
.sx-ring{position:absolute;width:520px;height:520px;border-radius:50%;border:3px solid currentColor;opacity:.25;top:-180px;left:-200px}
.sx-label{font-size:var(--t4);font-weight:700;opacity:.85;position:relative}
.sx-num{font-family:var(--fh);font-weight:900;font-size:calc(300px*var(--hs));line-height:1;direction:ltr;text-align:right;position:relative}
.sx-text{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:120px 140px}
.sx-title{font-size:calc(var(--t1)*.86);line-height:1.15}

.sr-section.v-minimal .sr-in{align-items:center;justify-content:center;text-align:center}
.sm-num{display:inline-flex;align-items:center;gap:22px;font-size:var(--t4);font-weight:800;color:var(--hi);margin-bottom:40px;font-family:var(--fh)}
.sm-num::before,.sm-num::after{content:"";width:100px;height:3px;background:currentColor}
.sm-title{font-size:var(--t1);line-height:1.15;max-width:1500px}
.sm-sub{margin-top:30px}

/* ============ المحتوى ============ */
.bl-list{display:grid;grid-template-columns:1fr;gap:40px 100px;flex:1;align-content:center;max-width:1400px}
.bl-list.c2{grid-template-columns:1fr 1fr;max-width:none}
.bl-item{display:flex;gap:34px;align-items:flex-start}
.bl-n{flex:none;width:88px;height:88px;border-radius:calc(var(--r)*.8);background:var(--hi);color:var(--hifg);font-family:var(--fh);font-weight:800;font-size:calc(var(--t3)*.85);display:grid;place-items:center;direction:ltr}
.bl-t{font-family:var(--fh);font-weight:700;font-size:calc(var(--t3)*.88);line-height:1.3}
.bl-d{color:var(--muted);font-size:var(--t5);margin-top:8px}

.bc-grid{display:grid;gap:36px;flex:1;align-content:center;grid-template-columns:repeat(var(--cols),1fr)}
.bc-card{background:var(--card);border-radius:var(--r);padding:54px 46px;box-shadow:var(--sh);position:relative;overflow:hidden;min-height:400px}
.bc-card::before{content:"";position:absolute;top:0;right:0;width:100%;height:8px;background:linear-gradient(to left,var(--hi),var(--hi2))}
.bc-ic{width:100px;height:100px;border-radius:calc(var(--r)*.9);background:linear-gradient(135deg,var(--hi),var(--hi2));color:var(--hifg);display:grid;place-items:center;margin-bottom:42px;font-size:50px}
.bc-t{font-family:var(--fh);font-weight:var(--hw);font-size:var(--t3);line-height:1.3;margin-bottom:16px}
.bc-d{font-size:var(--t5);color:var(--muted)}
.bc-no{position:absolute;top:36px;left:40px;font-family:var(--fh);font-weight:900;font-size:120px;line-height:1;opacity:.07;direction:ltr}

.sr-bullets.v-media .sr-in{flex-direction:row;gap:100px;align-items:center}
.bm-text{flex:1}
.bm-text .sr-head{margin-bottom:0}
.bm-media{width:800px;height:780px;flex:none;border-radius:calc(var(--r)*1.6);overflow:hidden;position:relative;background:var(--card);box-shadow:var(--sh)}
.bm-list{margin-top:56px;display:flex;flex-direction:column;gap:34px}
.bm-item{display:flex;gap:26px;align-items:flex-start}
.bm-ck{flex:none;width:58px;height:58px;border-radius:50%;background:var(--hi);color:var(--hifg);display:grid;place-items:center;font-size:30px;margin-top:4px}
.bm-t{font-weight:700;font-family:var(--fh);font-size:calc(var(--t4)*1.08)}
.bm-d{color:var(--muted);font-size:var(--t5)}

/* ============ الإنجازات ============ */
.st-grid{display:grid;grid-template-columns:repeat(var(--cols),1fr);gap:36px;flex:1;align-content:center}
.st-card{background:var(--card);border-radius:var(--r);padding:52px 46px 56px;box-shadow:var(--sh);position:relative;overflow:hidden}
.st-ic{width:88px;height:88px;border-radius:50%;background:var(--a1);color:var(--hi);display:grid;place-items:center;margin-bottom:36px;font-size:44px}
.st-v{font-family:var(--fh);font-weight:900;font-size:calc(108px*var(--hs)*var(--ts));line-height:1.05;color:var(--hi);text-align:right}
.st-l{font-size:var(--t4);margin-top:14px;color:var(--muted);font-weight:500}

.st-row{display:flex;flex:1;align-items:center}
.st-it{flex:1;text-align:center;padding:0 40px;position:relative}
.st-it+.st-it::before{content:"";position:absolute;right:0;top:8%;bottom:8%;width:2px;background:var(--line)}
.st-bic{font-size:60px;color:var(--hi);opacity:.9;margin-bottom:26px;display:flex;justify-content:center}
.st-bv{font-family:var(--fh);font-weight:900;font-size:calc(150px*var(--hs)*var(--ts));line-height:1;text-align:center}
.st-bl{font-size:var(--t4);margin-top:26px;color:var(--muted)}

.st-rings{display:flex;flex:1;align-items:center;justify-content:space-around;gap:40px}
.st-ring{display:flex;flex-direction:column;align-items:center;text-align:center;flex:1}
.st-rw{position:relative;width:310px;height:310px}
.st-rw svg{width:100%;height:100%;display:block}
.st-rw .rt{fill:none;stroke:var(--f2);stroke-width:14}
.st-rw .rf{fill:none;stroke:var(--hi);stroke-width:14;stroke-linecap:round;stroke-dasharray:540.35;transform:rotate(-90deg);transform-origin:50% 50%}
.st-rv{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--fh);font-weight:900;font-size:calc(78px*var(--hs)*var(--ts));text-align:center}
.st-rl{font-size:var(--t4);margin-top:30px;color:var(--muted);max-width:360px}

.sr-stats.v-bars .sr-in{flex-direction:row;gap:120px;align-items:center}
.st-bh{width:620px;flex:none}
.st-bh .sr-head{margin:0}
.st-bars{flex:1;display:flex;flex-direction:column;gap:48px}
.st-bt{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px;gap:30px}
.st-bln{font-size:var(--t4);font-weight:700;display:flex;align-items:center;gap:18px}
.st-bln .sr-ico{color:var(--hi);font-size:38px;align-self:center}
.st-bvv{font-family:var(--fh);font-weight:900;font-size:var(--t3);color:var(--hi)}
.st-track{height:26px;border-radius:26px;background:var(--f2);overflow:hidden}
.st-fill{display:block;height:100%;border-radius:26px;background:linear-gradient(to left,var(--hi),var(--hi2))}

.sr-stats.v-hero .sr-in{flex-direction:row;gap:100px;align-items:stretch}
.st-hp{width:700px;flex:none;border-radius:calc(var(--r)*1.6 + 6px);background:linear-gradient(150deg,var(--hi),var(--hi2));color:var(--hifg);padding:70px 70px 80px;display:flex;flex-direction:column;justify-content:flex-end;position:relative;overflow:hidden}
.st-hic{position:absolute;top:64px;right:64px;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center;font-size:60px}
.st-hring{position:absolute;width:560px;height:560px;border-radius:50%;border:3px solid currentColor;opacity:.2;top:-200px;left:-220px}
.st-hv{font-family:var(--fh);font-weight:900;font-size:calc(200px*var(--hs)*var(--ts));line-height:1;text-align:right;position:relative}
.st-hl{font-size:var(--t3);font-weight:700;margin-top:22px;position:relative}
.st-hr{flex:1;display:flex;flex-direction:column;justify-content:center}
.st-hr .sr-head{margin-bottom:30px}
.st-hlist{display:flex;flex-direction:column}
.st-hrow{display:flex;align-items:center;gap:40px;padding:30px 0;border-top:2px solid var(--line)}
.st-hrow .v{font-family:var(--fh);font-weight:900;font-size:calc(var(--t2)*.9);color:var(--hi);min-width:280px;text-align:right}
.st-hrow .l{font-size:var(--t4);color:var(--muted)}

/* ============ التسلسل الزمني ============ */
.tl-h{flex:1;position:relative;display:flex;margin:0 -10px}
.tl-line{position:absolute;top:50%;right:0;left:0;height:6px;margin-top:-3px;border-radius:6px;background:var(--f2)}
.tl-fill{position:absolute;inset:0;border-radius:6px;background:linear-gradient(to left,var(--hi),var(--hi2));transform-origin:right center}
.tl-i{flex:1;position:relative;min-width:0}
.tl-dot{position:absolute;top:50%;right:50%;width:38px;height:38px;margin:-19px -19px 0 0;border-radius:50%;background:var(--base);border:9px solid var(--hi);z-index:2}
.tl-i::after{content:"";position:absolute;right:50%;width:2px;height:40px;background:var(--line);margin-right:-1px}
.tl-i.up::after{bottom:calc(50% + 20px)}
.tl-i.dn::after{top:calc(50% + 20px)}
.tl-c{position:absolute;right:10px;left:10px;text-align:center}
.tl-i.up .tl-c{bottom:calc(50% + 74px)}
.tl-i.dn .tl-c{top:calc(50% + 74px)}
.tl-d{font-family:var(--fh);font-weight:800;font-size:var(--t4);color:var(--hi);margin-bottom:6px}
.tl-t{font-family:var(--fh);font-weight:700;font-size:calc(var(--t3)*.76);line-height:1.3}
.tl-x{font-size:var(--t6);color:var(--muted);margin-top:6px}

.sr-timeline.v-vertical .sr-in{flex-direction:row;gap:110px}
.tl-vh{width:560px;flex:none;display:flex;flex-direction:column;justify-content:center}
.tl-vh .sr-head{margin:0}
.tl-v{flex:1;position:relative;display:flex;flex-direction:column;justify-content:center;gap:24px;padding-right:76px}
.tl-v::before{content:"";position:absolute;right:22px;top:30px;bottom:30px;width:4px;background:var(--f2);border-radius:4px}
.tl-vi{position:relative;display:grid;grid-template-columns:200px 1fr;gap:34px;align-items:center;background:var(--card);border-radius:var(--r);padding:28px 38px;box-shadow:var(--sh)}
.tl-vi::before{content:"";position:absolute;right:-68px;top:50%;width:28px;height:28px;margin-top:-14px;border-radius:50%;background:var(--hi);box-shadow:0 0 0 9px var(--a2)}
.tl-vi .tl-d{margin:0}
.tl-vi .tl-t{font-size:calc(var(--t4)*1.06)}
.tl-vi .tl-x{font-size:var(--t5);margin-top:2px}
.tl-v.dense{gap:14px}
.tl-v.dense .tl-vi{padding:18px 34px}

.tl-s{display:flex;flex:1;align-items:center}
.tl-si{flex:1;display:flex;flex-direction:column;min-width:0;align-self:stretch;justify-content:center}
.tl-si+.tl-si{margin-right:-28px}
.tl-ar{height:160px;display:flex;align-items:center;justify-content:center;gap:20px;padding:0 76px 0 60px;clip-path:polygon(100% 0,46px 0,0 50%,46px 100%,100% 100%,calc(100% - 46px) 50%)}
.tl-si:first-child .tl-ar{clip-path:polygon(100% 0,46px 0,0 50%,46px 100%,100% 100%);padding-right:50px}
.tl-sn{font-family:var(--fh);font-weight:900;font-size:66px;line-height:1;direction:ltr}
.tl-sd{font-size:var(--t5);font-weight:700;opacity:.92}
.tl-sb{padding:40px 30px 0 56px}
.tl-si+.tl-si .tl-sb{padding-right:58px}
.tl-sb .tl-t{font-size:calc(var(--t3)*.82)}
.tl-sb .tl-x{font-size:var(--t5)}

/* ============ المقارنة ============ */
/* ---------- شجرة ---------- */
.sr-tree .sr-head{margin-bottom:34px}
.tr-root{position:relative;background:linear-gradient(135deg,var(--hi),var(--hi2));color:var(--hifg);border-radius:var(--r);padding:30px 70px;text-align:center;box-shadow:var(--sh);z-index:2}
.tr-rt{font-family:var(--fh);font-weight:var(--hw);font-size:var(--t3);line-height:1.25}
.tr-rx{font-size:var(--t5);opacity:.85;margin-top:6px}
.sr-slide:not(.sr-edit) .tr-rx:empty{display:none}
.tr-card{position:relative;background:var(--card);border-radius:var(--r);box-shadow:var(--sh);padding:22px 24px;border-top:6px solid var(--hi);z-index:2}
.tr-kh{display:flex;align-items:center;gap:16px}
.tr-ic{flex:none;width:66px;height:66px;border-radius:calc(var(--r)*.7);background:var(--a1);color:var(--hi);display:grid;place-items:center;font-size:34px}
.tr-kt{font-family:var(--fh);font-weight:700;font-size:calc(var(--t3)*.8);line-height:1.25;min-width:0}
.tr-si{position:relative}
.tr-sub{background:var(--f1);border:2px solid var(--line);border-radius:calc(var(--r)*.6);padding:11px 22px;font-size:var(--t5);line-height:1.4}
.tr-org>.tr-root::after,.tr-k::before,.tr-k::after,.tr-subs .tr-si::before,.tr-subs .tr-si::after,.tr-link,.tr-row::before,.tr-row::after,.tr-mk::before,.tr-mk::after{background:var(--hi);opacity:.5}
/* هيكل تنظيمي */
.tr-org{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:0}
.tr-org>.tr-root{min-width:560px}
.tr-org>.tr-root::after{content:"";position:absolute;top:100%;left:50%;width:4px;margin-left:-2px;height:34px}
.tr-kids{display:flex;align-self:stretch;justify-content:center;margin-top:34px}
.tr-k{flex:1;max-width:470px;position:relative;padding:34px 14px 0}
.tr-k::before{content:"";position:absolute;top:0;left:0;right:0;height:4px}
.tr-k:first-child::before{inset-inline-start:50%}
.tr-k:last-child::before{inset-inline-end:50%}
.tr-kids.one .tr-k::before{display:none}
.tr-k::after{content:"";position:absolute;top:0;left:50%;margin-left:-2px;width:4px;height:34px}
.tr-subs{display:flex;flex-direction:column;gap:16px;padding-top:18px;margin-inline-start:58px}
.tr-subs .tr-si::before{content:"";position:absolute;top:50%;inset-inline-start:-34px;width:34px;height:3px;margin-top:-1.5px}
.tr-subs .tr-si::after{content:"";position:absolute;inset-inline-start:-34px;top:-18px;bottom:50%;width:3px}
.tr-org.many .tr-kt{font-size:calc(var(--t3)*.64)}
.tr-org.many .tr-sub{font-size:var(--t6)}
.tr-org.many .tr-ic{width:48px;height:48px;font-size:25px}
.tr-org.many .tr-card{padding:16px 16px}
.tr-org.many .tr-subs{margin-inline-start:40px}
.tr-org.many .tr-subs .tr-si::before,.tr-org.many .tr-subs .tr-si::after{inset-inline-start:-22px}
.tr-org.many .tr-subs .tr-si::before{width:22px}
.tr-org.dense .tr-subs{gap:8px;padding-top:12px}
.tr-org.dense .tr-subs .tr-si::after{top:-12px}
.tr-sd.dense .tr-sub,.tr-mind.dense .tr-sub{font-size:var(--t6)}
.tr-org.dense .tr-sub{padding:6px 16px;font-size:var(--t6)}
/* أفقي */
.tr-sd{flex:1;display:flex;align-items:center;min-height:0}
.tr-sd>.tr-root{flex:none;width:390px;padding:60px 34px}
.tr-sd>.tr-link{flex:none;width:44px;height:4px}
.tr-rows{flex:1;display:flex;flex-direction:column;justify-content:center;min-width:0}
.tr-row{position:relative;display:flex;align-items:center;gap:30px;padding:14px 0;padding-inline-start:52px}
.tr-row::before{content:"";position:absolute;top:50%;inset-inline-start:0;width:52px;height:4px;margin-top:-2px}
.tr-row::after{content:"";position:absolute;top:0;bottom:0;inset-inline-start:0;width:4px}
.tr-row:first-child::after{top:50%}
.tr-row:last-child::after{bottom:50%}
.tr-rows.one .tr-row::after{display:none}
.tr-row>.tr-card{flex:none;width:400px;border-top:0;border-inline-start:6px solid var(--hi);padding:16px 22px}
.tr-chips{display:flex;flex-wrap:wrap;gap:12px;min-width:0}
.tr-chips .tr-sub{border-radius:999px;padding:9px 26px}
.tr-sd.many .tr-row{padding:7px 0;padding-inline-start:52px}
.tr-sd.many .tr-ic{width:46px;height:46px;font-size:24px}
.tr-sd.many .tr-kt{font-size:calc(var(--t3)*.6)}
/* خريطة ذهنية */
.tr-mind{flex:1;display:grid;grid-template-columns:minmax(0,1fr) 56px auto 56px minmax(0,1fr);align-items:center;min-height:0}
.tr-mind>.tr-link{height:4px}
.tr-root.orb{width:360px;height:360px;border-radius:50%;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:34px}
.tr-col{display:flex;flex-direction:column;justify-content:center;min-width:0}
.tr-mk{position:relative;padding:12px 0}
.tr-col.r .tr-mk{padding-left:48px}
.tr-col.l .tr-mk{padding-right:48px}
.tr-mk::before{content:"";position:absolute;top:50%;width:48px;height:4px;margin-top:-2px}
.tr-mk::after{content:"";position:absolute;top:0;bottom:0;width:4px}
.tr-col.r .tr-mk::before,.tr-col.r .tr-mk::after{left:0}
.tr-col.l .tr-mk::before,.tr-col.l .tr-mk::after{right:0}
.tr-mk:first-child::after{top:50%}
.tr-mk:last-child::after{bottom:50%}
.tr-col.one .tr-mk::after{display:none}
.tr-mk .tr-chips{margin-top:14px;gap:10px}
.tr-mk .tr-chips .tr-sub{padding:6px 20px;font-size:var(--t6)}
.tr-mind.many .tr-mk{padding:8px 0}
.tr-mind.many .tr-root.orb{width:300px;height:300px}
.tr-mind.many .tr-card{padding:14px 20px}
.tr-mind.many .tr-kt{font-size:calc(var(--t3)*.64)}
.tr-mind.many .tr-ic{width:48px;height:48px;font-size:25px}
.tr-mind.many .tr-mk .tr-chips{margin-top:10px;gap:8px}
.tr-mind.dense .tr-mk .tr-chips .tr-sub{padding:3px 14px;font-size:calc(var(--t6)*.9)}
.tr-sd.dense .tr-chips{gap:8px}
.tr-sd.dense .tr-chips .tr-sub{padding:4px 16px}
.tr-sd.many.dense .tr-row{padding:5px 0;padding-inline-start:52px}
.tr-sd.many .tr-row>.tr-card{padding:10px 20px}

.cp-vs{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:120px;position:relative;align-items:stretch}
.cp-col{border-radius:calc(var(--r)*1.3);padding:54px 60px;background:var(--card);box-shadow:var(--sh);display:flex;flex-direction:column}
.cp-col.b{background:linear-gradient(150deg,var(--hi),var(--hi2));color:var(--hifg)}
.cp-ch{display:flex;justify-content:space-between;align-items:baseline;gap:30px;padding-bottom:26px;margin-bottom:10px;border-bottom:2px solid rgba(128,128,128,.3)}
.cp-ct{font-family:var(--fh);font-weight:var(--hw);font-size:var(--t3);line-height:1.25}
.cp-cs{font-size:var(--t5);opacity:.72}
.cp-row{display:flex;justify-content:space-between;align-items:center;padding:20px 0;gap:30px;border-bottom:1px solid rgba(128,128,128,.2)}
.cp-row:last-child{border:0}
.cp-rl{font-size:var(--t5);opacity:.78}
.cp-rv{font-family:var(--fh);font-weight:800;font-size:calc(var(--t4)*1.1);text-align:left}
.cp-yes,.cp-no{display:inline-grid;place-items:center;width:60px;height:60px;border-radius:50%;font-size:34px;line-height:1;text-align:center}
.cp-yes{background:var(--hi);color:var(--hifg)}
.cp-no{background:rgba(128,128,128,.18);opacity:.75}
.cp-col.b .cp-yes,.cp-half.b .cp-yes{background:var(--hifg);color:var(--hi)}
.cp-badge{position:absolute;top:50%;left:50%;width:136px;height:136px;margin:-68px 0 0 -68px;border-radius:50%;background:var(--base);border:7px solid var(--hi);color:var(--hi);display:grid;place-items:center;font-family:var(--fh);font-weight:900;font-size:44px;z-index:5;direction:ltr;box-shadow:0 0 0 14px var(--base)}

.cp-tb{flex:1;display:flex;flex-direction:column;justify-content:center}
.cp-tr{display:grid;grid-template-columns:1.25fr 1fr 1fr;align-items:stretch}
.cp-tr>div{padding:24px 40px;display:flex;flex-direction:column;justify-content:center}
.cp-tr .c-a,.cp-tr .c-b{text-align:center;align-items:center}
.cp-tr:not(.cp-th){border-bottom:2px solid var(--line)}
.cp-tr:not(.cp-th) .c-l{font-weight:700}
.cp-tr .c-b{background:var(--a1)}
.cp-th .c-l{color:var(--muted);font-size:var(--t5);justify-content:flex-end}
.cp-th .c-a{background:var(--card);border-radius:var(--r) var(--r) 0 0}
.cp-th .c-b{background:var(--hi);color:var(--hifg);border-radius:var(--r) var(--r) 0 0}
.cp-th .cp-ct{font-size:calc(var(--t3)*.85)}
.cp-tr:last-child .c-b{border-radius:0 0 var(--r) var(--r)}
.cp-tb .cp-rv{text-align:center}

.cp-pc{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:80px}
.cp-ph{display:flex;align-items:center;gap:24px;padding-bottom:26px;margin-bottom:14px;border-bottom:5px solid var(--hi)}
.cp-pcol.b .cp-ph{border-color:var(--line)}
.cp-pi{flex:none;width:80px;height:80px;border-radius:50%;display:grid;place-items:center;background:var(--hi);color:var(--hifg);font-size:42px}
.cp-pcol.b .cp-pi{background:var(--f2);color:var(--fg)}
.cp-pr{display:flex;gap:24px;align-items:flex-start;padding:16px 0}
.cp-pm{flex:none;width:48px;height:48px;border-radius:50%;background:var(--a1);color:var(--hi);display:grid;place-items:center;font-size:26px;margin-top:6px}
.cp-pcol.b .cp-pm{background:var(--f1);color:var(--muted)}
.cp-prl{font-weight:700;font-size:var(--t4)}
.cp-prv{color:var(--muted);font-size:var(--t5)}

.sr-compare.v-split .sr-in{padding:0;flex-direction:row}
.cp-half{flex:1;padding:190px 120px 130px;display:flex;flex-direction:column;justify-content:center;position:relative}
.cp-half.b{background:linear-gradient(160deg,var(--hi),var(--hi2));color:var(--hifg)}
.cp-half .cp-ct{font-size:calc(var(--t2)*.85)}
.cp-half .cp-ch{margin-bottom:24px}
.cp-top{position:absolute;top:58px;left:0;right:0;display:flex;justify-content:center;z-index:6}
.cp-topt{font-family:var(--fh);font-weight:var(--hw);font-size:var(--t3);padding:14px 44px;border-radius:999px;background:var(--base);color:var(--fg);box-shadow:var(--sh)}

/* ============ الاقتباس ============ */
.sr-quote.v-center .sr-in{align-items:center;justify-content:center;text-align:center}
.qt-mark{font-size:170px;color:var(--hi);line-height:1;margin-bottom:10px;display:flex;justify-content:center}
.qt-mark.sm{font-size:120px;justify-content:flex-start}
.qt-text{font-weight:700;font-size:calc(var(--t2)*.9);line-height:1.5;max-width:1500px}
.qt-by{margin-top:60px;display:flex;align-items:center;gap:28px;justify-content:center;text-align:right}
.qt-by.st{justify-content:flex-start}
.qt-av{width:116px;height:116px;border-radius:50%;overflow:hidden;background:linear-gradient(135deg,var(--hi),var(--hi2));color:var(--hifg);display:grid;place-items:center;font-size:48px;font-weight:800;position:relative;flex:none}
.qt-av .sr-mbox{position:absolute;inset:0}
.qt-an{font-weight:800;font-size:var(--t4)}
.qt-ar{color:var(--muted);font-size:var(--t5)}
.qt-line{width:70px;height:5px;border-radius:5px;background:var(--hi)}
.sr-quote.v-side .sr-in{flex-direction:row;padding:0}
.qt-pic{width:720px;flex:none;position:relative;background:linear-gradient(160deg,var(--hi),var(--hi2));overflow:hidden;display:grid;place-items:center;color:var(--hifg)}
.qt-pic .sr-mbox,.qt-pic .sr-ph{position:absolute;inset:0;border-radius:0}
.qt-ini{font-family:var(--fh);font-weight:900;font-size:360px;opacity:.35;line-height:1}
.qt-c1{position:absolute;width:420px;height:420px;border-radius:50%;border:3px solid currentColor;opacity:.25;bottom:-140px;left:-140px;z-index:2}
.qt-body{flex:1;padding:120px 140px;display:flex;flex-direction:column;justify-content:center}
.sr-quote.v-side .qt-text{font-size:calc(var(--t2)*.78)}

/* ============ الوسائط ============ */
.sr-media.v-full .sr-in{justify-content:flex-end;padding-bottom:110px}
.md-bg{position:absolute;inset:0;z-index:0;background:#000}
.md-bg .sr-ph{border:0;border-radius:0;background:linear-gradient(150deg,var(--hi),var(--hi2));color:#fff}
.md-shade{position:absolute;inset:0;z-index:1;background:linear-gradient(0deg,rgba(0,0,0,.78) 0%,rgba(0,0,0,0) 52%);pointer-events:none}
.md-cap{position:relative;z-index:2;max-width:1300px;color:#fff;display:flex;flex-direction:column;align-items:flex-start;pointer-events:none}
.md-cap .sr-sub{color:rgba(255,255,255,.8)}
.md-cap .sr-kicker{color:#fff}
.sr-media.v-split .sr-in{flex-direction:row;gap:96px;align-items:center}
.md-text{flex:1;display:flex;flex-direction:column;align-items:flex-start}
.md-box{width:1040px;height:585px;flex:none;border-radius:calc(var(--r)*1.2);overflow:hidden;position:relative;box-shadow:var(--sh);background:var(--f1)}
.sr-media.v-framed .sr-in{align-items:center;padding-top:84px}
.sr-media.v-framed .sr-head{margin-bottom:36px}
.md-frame{width:1120px;height:630px;flex:none;border-radius:calc(var(--r)*1.2 + 14px);overflow:hidden;position:relative;border:14px solid var(--card);box-shadow:0 40px 80px -40px rgba(0,0,0,.45);background:var(--f1)}
.md-fc{margin-top:26px;color:var(--muted);font-size:var(--t5);text-align:center}

/* ============ فارغة ============ */
.sr-blank .sr-in{justify-content:center;align-items:center;text-align:center}
.bk-t{font-size:var(--t1);line-height:1.15;max-width:1600px}
.sr-blank.v-note .sr-in{justify-content:flex-start;align-items:flex-start;text-align:right}
.bk-x{font-size:var(--t4);margin-top:40px;max-width:1400px;white-space:pre-wrap;color:var(--fg);opacity:.85}
.bk-s{font-size:calc(var(--t1)*1.05);line-height:1.25;max-width:1640px}
.bk-bar{display:block;width:220px;height:14px;border-radius:14px;background:var(--hi);margin:56px auto 0}
.bk-ss{margin-top:40px}

/* ============ الختام ============ */
.sr-closing.v-thanks .sr-in{align-items:center;justify-content:center;text-align:center}
.cl-t{font-size:calc(var(--t1)*1.25);line-height:1.1}
.cl-s{font-size:var(--t3);color:var(--muted);margin-top:26px}
.cl-chips{display:flex;gap:24px;margin-top:84px;flex-wrap:wrap;justify-content:center}
.cl-chip{display:flex;align-items:center;gap:16px;padding:20px 36px;border-radius:999px;background:var(--card);border:2px solid var(--line);font-size:var(--t5);font-weight:600}
.cl-chip .sr-ico{font-size:32px;color:var(--hi)}
.sr-closing.v-contact .sr-in{flex-direction:row;align-items:center;gap:120px}
.cl-left{flex:1;display:flex;flex-direction:column;align-items:flex-start}
.cl-left .cv-logo{margin-bottom:50px}
.cl-t2{font-size:var(--t1);line-height:1.12}
.cl-list{width:740px;flex:none;display:flex;flex-direction:column;gap:26px}
.cl-card{display:flex;align-items:center;gap:30px;padding:32px 40px;border-radius:var(--r);background:var(--card);box-shadow:var(--sh)}
.cl-ic{flex:none;width:86px;height:86px;border-radius:50%;background:linear-gradient(135deg,var(--hi),var(--hi2));color:var(--hifg);display:grid;place-items:center;font-size:40px}
.cl-l{font-size:var(--t5);color:var(--muted)}
.cl-v{font-weight:800;font-size:var(--t4)}
.cl-v[dir=ltr]{text-align:right}

/* ============ الحركة ============ */
.sr-slide{--an:srUp}
[data-anim=up]{--an:srUp}[data-anim=fade]{--an:srFade}[data-anim=zoom]{--an:srZoom}[data-anim=blur]{--an:srBlur}
[data-anim=side]{--an:srSide}[data-anim=pop]{--an:srPop}[data-anim=flip]{--an:srFlip}
.sr-slide.play .a{animation:var(--an) .9s cubic-bezier(.2,.75,.25,1) both;animation-delay:calc(var(--i,0)*110ms + 220ms)}
.sr-slide.play[data-anim=none] .a{animation:none}
.sr-slide.play .rf{animation:srRing 1.7s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--i,0)*120ms + 450ms)}
.sr-slide.play .st-fill{animation:srBar 1.5s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--i,0)*120ms + 400ms)}
.sr-slide.play .tl-fill{animation:srGrowX 1.8s cubic-bezier(.6,0,.2,1) both .3s}
.sr-slide.play .bk-bar,.sr-slide.play .cb-bar,.sr-slide.play .sn-bar{animation:srGrowX 1s cubic-bezier(.6,0,.2,1) both .5s;transform-origin:right center}
.sr-slide.play .bk-bar{transform-origin:center}
.sr-slide.play .cb-orb{animation:srFloat 9s ease-in-out infinite alternate}
.sr-slide.play.decor-blobs .sr-decor i:nth-child(1){animation:srFloat 12s ease-in-out infinite alternate}
.sr-slide.play.decor-blobs .sr-decor i:nth-child(3){animation:srFloat 10s ease-in-out infinite alternate-reverse}
.sr-slide.play.decor-rings .sr-decor i:nth-child(1){animation:srSpin 80s linear infinite}
.sr-slide.build.play .f{animation:none;opacity:0}
.sr-slide.build.play .f:not(.shown) *{animation:none!important}
.sr-slide.build.play .f.shown{opacity:1;animation:var(--an) .7s cubic-bezier(.2,.75,.25,1) both;animation-delay:0s}
.sr-slide.build.play .f.shown .rf,.sr-slide.build.play .f.shown .st-fill{animation-delay:.15s}
@keyframes srUp{from{opacity:0;transform:translateY(46px)}}
@keyframes srFade{from{opacity:0}}
@keyframes srZoom{from{opacity:0;transform:scale(.86)}}
@keyframes srBlur{from{opacity:0;filter:blur(18px);transform:scale(1.04)}}
@keyframes srSide{from{opacity:0;transform:translateX(70px)}}
@keyframes srPop{0%{opacity:0;transform:scale(.6)}65%{opacity:1;transform:scale(1.06)}100%{transform:none}}
@keyframes srFlip{from{opacity:0;transform:perspective(1200px) rotateX(-70deg);transform-origin:top center}}
@keyframes srRing{from{stroke-dashoffset:540.35}}
@keyframes srBar{from{width:0}}
@keyframes srGrowX{from{transform:scaleX(0)}}
@keyframes srFloat{to{transform:translate(40px,30px) scale(1.06)}}
@keyframes srSpin{to{transform:rotate(360deg)}}

/* ============ المشغّل ============ */
.srp{position:fixed;inset:0;background:#000;z-index:2147483000;overflow:hidden;user-select:none;-webkit-user-select:none;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;outline:none;cursor:default}
.srp-stage{position:absolute;inset:0}
.srp-scaler{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform-origin:center center}
.srp-layer{position:absolute;inset:0;visibility:hidden;overflow:hidden;backface-visibility:hidden}
.srp-layer.on{visibility:visible;z-index:2}
.srp-layer.off{visibility:visible;z-index:1}
.srp-layer[data-tr=fade].on{animation:srpIn .7s ease both}
.srp-layer[data-tr=fade].off{animation:srpOut .7s ease both}
.srp-layer[data-tr=slide].on.fwd{animation:srpFromL .8s cubic-bezier(.7,0,.25,1) both}
.srp-layer[data-tr=slide].off.fwd{animation:srpToR .8s cubic-bezier(.7,0,.25,1) both}
.srp-layer[data-tr=slide].on.back{animation:srpFromR .8s cubic-bezier(.7,0,.25,1) both}
.srp-layer[data-tr=slide].off.back{animation:srpToL .8s cubic-bezier(.7,0,.25,1) both}
.srp-layer[data-tr=zoom].on{animation:srpZoomIn .8s cubic-bezier(.2,.7,.2,1) both}
.srp-layer[data-tr=zoom].off{animation:srpZoomOut .6s ease both}
.srp-layer[data-tr=flip].on{animation:srpFlipIn .9s cubic-bezier(.3,.7,.3,1) both}
.srp-layer[data-tr=flip].off{animation:srpFlipOut .45s ease-in both}
.srp-layer[data-tr=rise].on.fwd{animation:srpRise .8s cubic-bezier(.7,0,.25,1) both}
.srp-layer[data-tr=rise].on.back{animation:srpDrop .8s cubic-bezier(.7,0,.25,1) both}
.srp-layer[data-tr=rise].off{animation:srpSink .8s ease both}
.srp-layer[data-tr=wipe].on.fwd{animation:srpWipeL .85s cubic-bezier(.7,0,.25,1) both}
.srp-layer[data-tr=wipe].on.back{animation:srpWipeR .85s cubic-bezier(.7,0,.25,1) both}
.srp-layer[data-tr=wipe].off{animation:srpHold .85s both}
.srp-layer[data-tr=circle].on{animation:srpCircle .9s cubic-bezier(.6,0,.3,1) both}
.srp-layer[data-tr=circle].off{animation:srpHold .9s both}
.srp-layer[data-tr=none].off{visibility:hidden}
@keyframes srpIn{from{opacity:0}}
@keyframes srpOut{to{opacity:0}}
@keyframes srpFromL{from{transform:translateX(-100%)}}
@keyframes srpToR{to{transform:translateX(100%)}}
@keyframes srpFromR{from{transform:translateX(100%)}}
@keyframes srpToL{to{transform:translateX(-100%)}}
@keyframes srpZoomIn{from{opacity:0;transform:scale(1.14)}}
@keyframes srpZoomOut{to{opacity:0;transform:scale(.92)}}
@keyframes srpFlipIn{0%,45%{opacity:0;transform:perspective(2600px) rotateY(-90deg)}46%{opacity:1}}
@keyframes srpFlipOut{to{transform:perspective(2600px) rotateY(90deg)}}
@keyframes srpRise{from{transform:translateY(100%)}}
@keyframes srpDrop{from{transform:translateY(-100%)}}
@keyframes srpSink{to{transform:scale(.93);opacity:.3}}
@keyframes srpWipeL{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}
@keyframes srpWipeR{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes srpCircle{from{clip-path:circle(0% at 50% 50%)}to{clip-path:circle(75% at 50% 50%)}}
@keyframes srpHold{to{opacity:1}}
.srp-bar{position:absolute;bottom:0;right:0;left:0;height:4px;background:rgba(255,255,255,.08);z-index:5}
.srp-bar i{display:block;height:100%;width:0;background:linear-gradient(to left,#fff,rgba(255,255,255,.6));transition:width .5s ease}
.srp-ui{position:absolute;bottom:20px;left:50%;transform:translate(-50%,10px);display:flex;align-items:center;gap:4px;padding:7px;border-radius:16px;background:rgba(18,18,24,.78);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);opacity:0;transition:opacity .3s,transform .3s;z-index:7;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.srp.ui-on .srp-ui{opacity:1;transform:translate(-50%,0)}
.srp-ui button{width:40px;height:40px;border:0;border-radius:10px;background:transparent;color:#fff;cursor:pointer;display:grid;place-items:center}
.srp-ui button:hover{background:rgba(255,255,255,.14)}
.srp-ui svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.srp.is-muted [data-a=sound]{opacity:.45}
.srp-count{min-width:70px;text-align:center;font-size:14px;font-variant-numeric:tabular-nums;direction:ltr}
.srp-sep{width:1px;height:22px;background:rgba(255,255,255,.2);margin:0 4px}
.srp-notes{position:absolute;right:24px;left:24px;bottom:84px;max-height:30vh;overflow:auto;padding:18px 22px;border-radius:14px;background:rgba(18,18,24,.88);color:#fff;font-size:18px;line-height:1.7;white-space:pre-wrap;z-index:7}
.srp-ov{position:absolute;inset:0;background:rgba(10,10,14,.94);z-index:8;overflow:auto;padding:40px}
.srp-ovg{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:22px}
.srp-th{border:0;padding:0;background:none;cursor:pointer;color:#fff;text-align:center;font-size:14px}
.srp-thb{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:10px;outline:2px solid rgba(255,255,255,.1)}
.srp-th.cur .srp-thb{outline:3px solid #fff}
.srp-th:hover .srp-thb{outline-color:rgba(255,255,255,.6)}
.srp-ths{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;pointer-events:none}
.srp-th span{display:block;margin-top:8px;opacity:.7}
.srp-black{position:absolute;inset:0;background:#000;z-index:9}
.srp-empty{color:#fff;text-align:center;margin-top:40vh;font-size:22px}
`;
