/* Vivid Brandify public site. Renders everything from window.__SITE__ (injected by the server). */
function vbStart() {
  "use strict";
  const S = window.__SITE__;
  if (!S) return;
  const st = S.settings;
  if (!st.logo) st.logo = "/assets/brand/logo.png"; // the brand logo ships with the site; an uploaded one replaces it
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TICK = '<svg class="ticks" viewBox="0 0 18 11" aria-hidden="true"><path d="M1 6l3.5 3.5L11 2"/><path d="M7 9.5L15.5 1"/></svg>';
  const TICK1 = '<svg class="ticks" viewBox="0 0 18 11" aria-hidden="true"><path d="M4 6l3.5 3.5L14 2"/></svg>';
  const WA_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7a10.7 10.7 0 0 1-5.5-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.7 10.7 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.9.8a3.3 3.3 0 0 0 2.1-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.2-.7-.4z"/></svg>';
  const ICONS = {
    chat: '<svg viewBox="0 0 24 24"><path d="M4 19l1.4-3.6A8 8 0 1 1 8.7 18.6z"/><path d="M9 10h6M9 13h4"/></svg>',
    voice: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    software: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M7 13v-3M11 13V8M15 13v-5"/></svg>',
    video: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="13" height="14" rx="2"/><path d="M16 10l5-3v10l-5-3z"/></svg>',
    growth: '<svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
    web: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6.5 6.5h.01M9.5 6.5h.01M7 13h6M7 16h4"/></svg>',
    crm: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="7" rx="1"/></svg>',
    app: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/></svg>',
    bot: '<svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16h5"/></svg>'
  };
  const lines = t => String(t || "").split("\n").map(l => l.trim()).filter(Boolean);
  const safeUrl = u => /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(u || "") ? u : "#";
  const waNumber = n => String(n || "").replace(/\D/g, "");
  function waLink(text, number) {
    const n = waNumber(number || st.whatsapp);
    return n ? "https://wa.me/" + n + (text ? "?text=" + encodeURIComponent(text) : "") : "";
  }

  /* ---------- live visuals ---------- */
  const visKind = icon => ({ web: "website", crm: "crm", app: "growth", bot: "chat", star: "software", chat: "chat", voice: "voice", software: "software", video: "video", growth: "growth" })[icon] || "software";
  function visual(kind, item) {
    const brand = esc(st.brand || "Brand");
    if (kind === "apps" || /^app:/.test(kind || "")) return appVisual(kind, item);
    if (kind === "image" && item.image) return '<img class="img-visual" src="' + esc(item.image) + '" alt="" loading="lazy">';
    if (kind === "voice") return '<div class="panel"><div class="panel-h"><span>Diwali offer call <small>0:32</small></span><span class="pill live">Live</span></div><div class="wave">' + Array.from({ length: 32 }, (_, i) => '<i style="height:' + (20 + Math.round(Math.abs(Math.sin(i * 1.7)) * 80)) + '%;animation-delay:-' + (i % 7) * .17 + 's"></i>').join("") + '</div><div class="ivr"><div class="hit"><kbd>1</kbd>Talk to sales now</div><div><kbd>2</kbd>Request a callback</div><div><kbd>3</kbd>Stop these calls</div></div></div>';
    if (kind === "software") return '<div class="panel"><div class="panel-h"><span>Festive offer campaign</span><span class="pill">2,400 contacts</span></div><div class="funnel"><div class="frow"><span>Sent</span><span class="bar"><b style="width:100%"></b></span><span>2,400</span></div><div class="frow"><span>Delivered</span><span class="bar"><b style="width:94%"></b></span><span>2,256</span></div><div class="frow"><span>Read</span><span class="bar"><b style="width:71%"></b></span><span>1,704</span></div><div class="frow"><span>Replied</span><span class="bar"><b style="width:18%"></b></span><span>432</span></div></div><div class="small-note">Sample dashboard view. Figures are illustrative.</div></div>';
    if (kind === "video") return '<div class="cmp cmp-vid">' +
      '<div class="ed"><div class="ed-bar"><i></i><i></i><i></i><span>Diwali offer ad</span><em>Exporting 1080p</em></div>' +
      '<div class="ed-view"><div class="ed-scene"><small>Festive sale</small><b>Flat 20% off</b><span>This weekend only</span></div><div class="ed-cap"><mark>Flat 20% off</mark> this weekend only</div></div>' +
      '<div class="ed-tl"><div class="ed-head"></div>' +
      '<div class="ed-tr"><span>Video</span><div><i style="flex:2"></i><i class="on" style="flex:3"></i><i style="flex:2"></i><i style="flex:1.4"></i></div></div>' +
      '<div class="ed-tr"><span>Voice</span><div class="ed-wave">' + Array.from({ length: 60 }, (_, i) => '<b style="height:' + (20 + Math.round(Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37)) * 80)) + '%"></b>').join("") + '</div></div>' +
      '<div class="ed-tr"><span>Captions</span><div><i class="cp" style="flex:1.5"></i><i class="cp" style="flex:2"></i><i class="cp" style="flex:1.2"></i><i class="cp" style="flex:2"></i></div></div></div></div>' +
      '<div class="reel"><div class="reel-prog"><i></i></div><div class="reel-av"><span class="ra-head"></span><span class="ra-body"></span></div>' +
      '<div class="reel-side"><i>♥</i><i>➦</i></div><div class="reel-cap">Only this weekend:<br><mark>flat 20% off</mark></div><div class="reel-user"><span></span>yourbrand</div></div>' +
      '<div class="cmp-chip c-lang"><b>AI voice-over</b><span class="on">Hindi</span><span>English</span><span>Tamil</span></div></div>';
    if (kind === "website") return '<div class="cmp cmp-web">' +
      '<div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>sharmadental.in</span></div>' +
      '<div class="site"><div class="site-nav"><b><i></i>Sharma Dental</b><span>Treatments</span><span>Doctors</span><span>Contact</span><em>Book visit</em></div>' +
      '<div class="site-hero"><div class="site-copy"><b>Gentle dental care, booked in a minute</b><p>Open all week in Indore, with same-day appointments.</p><span class="site-ctas"><em>Book appointment</em><u>Call us</u></span></div>' +
      '<div class="site-img"><span class="site-rating"><b>4.9 ★</b><small>320 Google reviews</small></span></div></div>' +
      '<div class="site-cards"><span><b>Cleaning</b><small>from ₹799</small></span><span><b>Braces</b><small>EMI available</small></span><span><b>Implants</b><small>Free check-up</small></span></div></div></div>' +
      '<div class="mob"><div class="mob-scr"><div class="mob-nav"><i></i><b>Sharma Dental</b></div><div class="mob-img"></div><b class="mob-h">Gentle dental care, booked in a minute</b><em>Book appointment</em><div class="mob-row"><span>Cleaning</span><span>Braces</span></div></div></div>' +
      '<div class="cmp-chip c-speed"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle class="fg" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="98 100"/></svg><b>98</b><span>Speed score<small>on mobile</small></span></div>' +
      '<div class="cmp-chip c-lead"><span class="cl-ic">' + WA_ICON + '</span><span><b>New enquiry</b><small>Priya wants a Sunday slot</small></span></div></div>';
    if (kind === "crm") {
      // a live board: one new lead lands, gets dragged to Follow-up, then to Won
      const f = !!(item && item.featured);
      const card = c => '<div class="crm-card"><b>' + c[0] + '</b><span class="crm-src s-' + c[1].toLowerCase() + '">' + c[1] + '</span><small>' + c[2] + '</small></div>';
      const col = (name, n, cards) => '<div class="crm-col"><div class="crm-h"><span>' + name + '</span><b>' + n + '</b></div>' + cards.map(card).join("") + '</div>';
      return '<div class="panel crm"><div class="crm-toast"><i></i>New WhatsApp lead: Dev, Cafe</div><div class="panel-h"><span>Leads pipeline</span><span class="pill">Example</span></div><div class="crm-board">' +
        col("New", 12, [["Ritu, Salon", "WhatsApp", "Reply today"], ["Arjun, Clinic", "Website", "Call 4 pm"]]) +
        col("Follow-up", 8, [["Meera, School", "Call", "Send quote"]].concat(f ? [["Kabir, Gym", "WhatsApp", "Demo Fri"]] : [])) +
        col("Won", '<span class="n1">3</span><span class="n2">4</span>', [["Sana, Bakery", "Website", "Onboarding"]].concat(f ? [["Ravi, Coaching", "Call", "Paid ₹22,000"]] : [])) +
        '<div class="crm-fly"><b>Dev, Cafe</b><span class="crm-src s-whatsapp">WhatsApp</span><small><i>Reply sent</i><i>Demo booked</i><i>Paid ₹18,000</i></small>' +
        '<svg class="crm-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6 1.5L10 19z"/></svg></div></div>' +
        (f ? '<div class="crm-stats"><span><b>18</b>replied today</span><span><b>6</b>follow-ups due</span><span><b><span class="n1">₹2.4L</span><span class="n2">₹2.6L</span></b>won this month</span></div>' : '') +
        '<div class="small-note">Sample board. Names and numbers are illustrative.</div></div>';
    }
    if (kind === "growth") return '<div class="panel"><div class="panel-h"><span>Leads by channel</span><span class="pill">Example</span></div><div class="bars"><div><b style="height:78px"></b>Search</div><div><b style="height:112px"></b>WhatsApp</div><div><b style="height:60px"></b>Social</div><div><b style="height:92px"></b>Ads</div></div><div class="small-note">Illustrative figures.</div></div>';
    const ini = esc((st.brand || "V").trim().charAt(0));
    return '<div class="phone"><div class="phone-top"><span class="av">' + ini + '</span><span>' + brand + '<small>Business account</small></span></div><div class="thread">' +
      '<div class="bub out pop">Hi Priya 👋 Your festive offer is ready: 20% off all orders this week.<span class="tpl-btn">View offer</span><span class="meta">10:02 ' + TICK + '</span></div>' +
      '<div class="bub pop">Is it valid on combos too?<span class="meta">10:04</span></div>' +
      '<div class="bub out pop">Yes, on every combo. Want me to reserve one for pickup?<span class="meta">10:04 ' + TICK + '</span></div>' +
      '<div class="bub pop">Yes please, 2 of them 🙌<span class="meta">10:05</span></div></div></div>';
  }


  /* ---------- service illustrations (drawn with the brand tokens, so they follow light and dark) ---------- */
  const bars = (x0, y, hs, cls) => hs.map((h, i) => '<rect class="' + (cls ? cls[i % cls.length] : "f1") + '" x="' + (x0 + i * 8) + '" y="' + (y - h / 2) + '" width="4.5" height="' + h + '" rx="2.25"/>').join("");
  const ART = {
    bot: '<rect class="p o" x="18" y="36" width="64" height="54" rx="16"/><path class="o" d="M50 36V24"/><circle class="f1" cx="50" cy="20" r="6"/><rect class="f3" x="28" y="49" width="44" height="22" rx="11"/><circle class="f2" cx="41" cy="60" r="4.5"/><circle class="f2" cx="59" cy="60" r="4.5"/><path class="o" d="M43 80h14"/>' +
      '<rect class="p o" x="98" y="16" width="112" height="30" rx="12"/><text x="110" y="35">Open on Sunday?</text><rect class="f1" x="112" y="56" width="116" height="30" rx="12"/><text class="tk" x="124" y="75">Yes, 10 am to 6 pm</text>' +
      '<rect class="p o" x="98" y="96" width="44" height="18" rx="9"/><circle class="f2" cx="111" cy="105" r="2.6"/><circle class="f2" cx="120" cy="105" r="2.6"/><circle class="f2" cx="129" cy="105" r="2.6"/><path class="f1" d="M214 12l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',
    chat: '<rect class="p o" x="70" y="10" width="104" height="140" rx="18"/><path class="wa" d="M70 28a18 18 0 0 1 18-18h68a18 18 0 0 1 18 18v6H70z"/><circle class="wl" cx="86" cy="22" r="6"/><rect class="wl" x="98" y="18" width="40" height="7" rx="3.5"/>' +
      '<rect class="wab" x="79" y="42" width="86" height="72" rx="9"/><rect class="f1" x="85" y="48" width="74" height="30" rx="6"/><text class="tk b" x="94" y="69">20% OFF</text><rect class="m2" x="85" y="85" width="62" height="5" rx="2.5"/><rect class="m2" x="85" y="95" width="42" height="5" rx="2.5"/><text class="lk" x="85" y="110">View offer</text>' +
      '<rect class="p o" x="174" y="56" width="58" height="26" rx="13"/><path class="bt" d="M183 69l3 3 6-6M189 72l6-6"/><text x="199" y="73">Read</text><rect class="p o" x="2" y="30" width="72" height="26" rx="13"/><text x="12" y="47">2,400 sent</text>',
    software: '<rect class="p o" x="20" y="14" width="152" height="100" rx="12"/><path class="o" d="M20 34h152"/><circle class="f2" cx="34" cy="24" r="3.5"/><circle class="f1" cx="46" cy="24" r="3.5"/><circle class="f3" cx="58" cy="24" r="3.5"/>' +
      [[46, 120, "ink"], [62, 106, "ink"], [78, 78, "f2"], [94, 24, "f1"]].map(r => '<rect class="f3" x="34" y="' + r[0] + '" width="120" height="9" rx="4.5"/><rect class="' + r[2] + '" x="34" y="' + r[0] + '" width="' + r[1] + '" height="9" rx="4.5"/>').join("") +
      '<circle class="p o" cx="196" cy="64" r="26"/><path class="o" d="M196 50v14l9 6"/><rect class="f1" x="160" y="92" width="72" height="22" rx="11"/><text class="tk" x="170" y="107">Sends 9 am</text>',
    voice: '<circle class="f1" cx="58" cy="58" r="36"/><path class="ow" transform="translate(40 40) scale(1.5)" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>' +
      bars(108, 40, [10, 22, 34, 18, 40, 28, 14, 36, 24, 44, 20, 30, 12, 26, 16], ["f2", "f1"]) +
      [["1", 108, 1], ["2", 150, 0], ["3", 192, 0]].map(k => '<rect class="' + (k[2] ? "f1" : "p o") + '" x="' + k[1] + '" y="74" width="34" height="30" rx="9"/><text class="' + (k[2] ? "tk " : "") + 'b" x="' + (k[1] + 12) + '" y="95">' + k[0] + '</text>').join(""),
    video: '<rect class="hb" x="26" y="12" width="156" height="98" rx="12"/><rect class="h2" x="33" y="19" width="142" height="64" rx="8"/><circle class="f1" cx="104" cy="51" r="18"/><path class="ink2" d="M98 41v20l16-10z"/>' +
      '<rect class="m3" x="38" y="92" width="30" height="9" rx="3"/><rect class="f1" x="72" y="92" width="44" height="9" rx="3"/><rect class="m3" x="120" y="92" width="22" height="9" rx="3"/><rect class="m3" x="146" y="92" width="28" height="9" rx="3"/>' +
      '<rect class="p o" x="186" y="34" width="44" height="26" rx="13"/><text class="b" x="199" y="52">AI</text><rect class="p o" x="186" y="68" width="48" height="26" rx="13"/><text x="194" y="85">Hindi</text><path class="f1" d="M214 6l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',
    growth: '<rect class="p o" x="12" y="12" width="156" height="28" rx="14"/><circle class="o" cx="29" cy="26" r="6"/><path class="o" d="M33.5 30.5l4 4"/><text x="44" y="30">salon near me</text>' +
      '<rect class="p o" x="56" y="50" width="128" height="62" rx="10"/><path class="f3" d="M68 100l24-12 22 4 24-20 34-12v40H68z"/><path class="ln" d="M68 100l24-12 22 4 24-20 34-12"/><circle class="f2" cx="172" cy="60" r="4.5"/>' +
      '<path class="f2" d="M206 14a13 13 0 0 1 13 13c0 10-13 24-13 24s-13-14-13-24a13 13 0 0 1 13-13z"/><circle class="p" cx="206" cy="27" r="4.5"/><rect class="p o" x="188" y="78" width="46" height="26" rx="13"/><text class="up" x="197" y="95">+38%</text>',
    web: '<rect class="p o" x="12" y="14" width="160" height="98" rx="10"/><path class="o" d="M12 30h160"/><circle class="f2" cx="24" cy="22" r="3"/><circle class="f1" cx="34" cy="22" r="3"/><circle class="f3" cx="44" cy="22" r="3"/>' +
      '<rect class="ink" x="24" y="42" width="62" height="8" rx="4"/><rect class="ink" x="24" y="54" width="46" height="8" rx="4"/><rect class="m" x="24" y="67" width="54" height="5" rx="2.5"/><rect class="f1" x="24" y="78" width="38" height="13" rx="6.5"/>' +
      '<rect class="f3" x="96" y="40" width="64" height="52" rx="7"/><circle class="f1" cx="142" cy="56" r="8"/><path class="f2" d="M96 92l20-22 14 14 10-8 20 16z"/>' +
      '<rect class="p o" x="170" y="30" width="56" height="88" rx="11"/><rect class="ink" x="178" y="44" width="30" height="6" rx="3"/><rect class="f3" x="178" y="56" width="40" height="26" rx="5"/><rect class="f1" x="178" y="88" width="26" height="10" rx="5"/>',
    app: '<rect class="p o" x="12" y="22" width="66" height="82" rx="10"/><path class="f2" d="M12 32a10 10 0 0 1 10-10h46a10 10 0 0 1 10 10v8H12z"/>' +
      [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => '<rect class="' + (r === 1 && c === 2 ? "f1" : "f3") + '" x="' + (20 + c * 13) + '" y="' + (48 + r * 13) + '" width="9" height="9" rx="2"/>').join("")).join("") +
      '<rect class="p o" x="88" y="12" width="66" height="96" rx="10"/><text class="b" x="100" y="38">₹</text><rect class="m" x="100" y="48" width="42" height="5" rx="2.5"/><rect class="m" x="100" y="60" width="34" height="5" rx="2.5"/><rect class="m" x="100" y="72" width="38" height="5" rx="2.5"/><rect class="ink" x="100" y="88" width="42" height="8" rx="4"/>' +
      '<rect class="p o" x="164" y="30" width="66" height="76" rx="10"/><rect class="ink" x="176" y="70" width="9" height="24" rx="3"/><rect class="f1" x="190" y="54" width="9" height="40" rx="3"/><rect class="f2" x="204" y="62" width="9" height="32" rx="3"/><rect class="m" x="176" y="42" width="34" height="5" rx="2.5"/>',
    crm: [0, 1, 2].map(c => '<rect class="p o" x="' + (24 + c * 66) + '" y="16" width="58" height="96" rx="9"/><rect class="' + ["ink", "f1", "f2"][c] + '" x="' + (32 + c * 66) + '" y="24" width="26" height="6" rx="3"/>' + [0, 1, 2].slice(0, 3 - c).map(r => '<rect class="f3" x="' + (32 + c * 66) + '" y="' + (38 + r * 24) + '" width="42" height="18" rx="5"/>').join("")).join(""),
    star: '<circle class="f1" cx="120" cy="60" r="40"/><path class="ow2" d="M120 36l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z"/>'
  };
  const art = k => '<div class="svc-art" aria-hidden="true"><svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet">' + (ART[k] || ART.star) + '</svg></div>';

  /* ---------- header, nav, sections ---------- */
  if (!S.sections.some(x => x.id === "bizcrt")) {
    const at = S.sections.findIndex(x => x.id === "services");
    S.sections.splice(at < 0 ? S.sections.length : at + 1, 0, { id: "bizcrt", visible: true, inNav: true, label: (S.bizcrt && S.bizcrt.name) || "BizCRT", eyebrow: "", heading: "", intro: "" });
  }
  const APPS = (S.apps || []).filter(a => a && a.published !== false && a.name && a.slug);
  if (!S.sections.some(x => x.id === "apps")) {
    const at = S.sections.findIndex(x => x.id === "services");
    S.sections.splice(at < 0 ? S.sections.length : at + 1, 0, { id: "apps", visible: true, inNav: true, label: "Our apps", eyebrow: "Our apps", heading: "Software we build and run ourselves", intro: "Four products made by our team for Indian businesses. Pick one to see what it does and what it costs." });
  }
  if (!S.sections.some(x => x.id === "store")) {
    const at = S.sections.findIndex(x => x.id === "bizcrt");
    S.sections.splice(at < 0 ? S.sections.length : at + 1, 0, { id: "store", visible: true, inNav: true, label: "Software", eyebrow: "Apps & software", heading: "Ready-to-use software for your business", intro: "Pick a plan and start today. Pay securely with UPI, cards or netbanking; we set it up for you." });
  }
  if (!S.sections.some(x => x.id === "work")) {
    const at = S.sections.findIndex(x => x.id === "store");
    S.sections.splice(at < 0 ? S.sections.length : at + 1, 0, { id: "work", visible: true, inNav: true, label: "Our work", eyebrow: "Recent work", heading: "Results we have delivered", intro: "A few projects and campaigns, with the numbers that mattered to the client." });
  }
  const sectionById = Object.fromEntries(S.sections.map(s => [s.id, s]));
  const secLink = s => s.id === "apps" ? '<a href="/#apps" data-sec="apps">' + esc(s.label) + '</a>' : s.id === "bizcrt" ? '<a href="/bizcrt" data-biz="1">' + esc(s.label) + '</a>' : '<a href="/#' + esc(s.id) + '" data-sec="' + esc(s.id) + '">' + esc(s.label) + '</a>';

  function renderChrome() {
    $("logo").innerHTML = st.logo ? '<img class="logo-img" src="' + esc(st.logo) + '" alt="' + esc(st.brand) + '" width="87" height="56">'
      : '<span class="logo-mark">' + TICK + '</span><span>' + esc(st.brand) + (st.logoSub ? '<small>' + esc(st.logoSub) + '</small>' : '') + '</span>';
    $("logo").setAttribute("aria-label", st.brand + " home");
    const navLinks = S.sections.filter(s => s.visible && s.inNav && sectionHasContent(s.id)).map(secLink);
    const contact = sectionById.contact;
    if (st.navCta && contact && contact.visible) navLinks.push('<a class="btn btn-accent btn-small" href="/#contact" data-sec="contact">' + esc(st.navCta) + '</a>');
    $("nav").innerHTML = navLinks.join("");
    // thumb-reach action bar on phones: call and enquiry are one tap away on every page
    if (!document.getElementById("mbar") && (st.phone || (contact && contact.visible))) {
      const bar = document.createElement("nav"); bar.id = "mbar"; bar.className = "mbar"; bar.setAttribute("aria-label", "Quick actions");
      bar.innerHTML = (st.phone ? '<a href="tel:' + esc(st.phone.replace(/[^\d+]/g, "")) + '" class="mb-call"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>Call</a>' : '') +
        (contact && contact.visible ? '<a href="/#contact" data-sec="contact" class="mb-cta">' + esc(st.navCta || "Get a free plan") + '</a>' : '');
      document.body.appendChild(bar); document.body.classList.add("has-mbar");
    }

    // order + visibility + headings
    const wrap = $("sections");
    S.sections.forEach(sec => {
      const el = wrap.querySelector('[data-section="' + sec.id + '"]');
      if (!el) return;
      wrap.appendChild(el);
      el.hidden = !sec.visible || !sectionHasContent(sec.id);
      const head = el.querySelector(".sec-head");
      if (head) head.innerHTML = '<div>' + (sec.eyebrow ? '<div class="eyebrow">' + esc(sec.eyebrow) + '</div>' : '') + '<h2>' + esc(sec.heading) + '</h2></div><p>' + esc(sec.intro) + '</p>';
    });
    if (contact) {
      $("ctEyebrow").textContent = contact.eyebrow; $("ctHeading").textContent = contact.heading; $("ctText").textContent = contact.intro;
    }
    // first visible block after the stats strip gets top spacing only
  }
  function appsCoverBiz() { const a = sectionById.apps; return !!(a && a.visible && APPS.some(x => x.showOnHome !== false && isBizApp(x))); }
  function sectionHasContent(id) {
    return ({ stats: lines(st.stats).length, services: S.services.length, store: (S.products || []).length, work: (S.work || []).length, bizcrt: S.bizcrt && S.bizcrt.showOnHome && !appsCoverBiz() ? 1 : 0, apps: APPS.filter(a => a.showOnHome !== false).length, process: S.steps.length, reviews: S.testimonials.length, blog: S.posts.length, faq: S.faqs.length, contact: 1 })[id] > 0;
  }

  /* ---------- hero slider ---------- */
  let cur = 0;
  if (APPS.length && !S.slides.some(s => s.visual === "apps")) {
    S.slides.splice(Math.min(1, S.slides.length), 0, { eyebrow: "Our apps", title: "Software we build, for the way you work", text: APPS.map(a => a.name).join(", ").replace(/, ([^,]*)$/, " and $1") + ": video, WhatsApp, CRM and office tools made by our team.", cta: "Explore our apps", target: "custom link", link: "/#apps", visual: "apps" });
  }
  APPS.filter(a => a.showInSlider && !S.slides.some(s => s.visual === "app:" + a.slug)).forEach(a => S.slides.push({ eyebrow: a.name, title: a.slideTitle || a.tagline, text: a.slideText || a.summary, cta: "Explore " + a.name, target: "custom link", link: appHref(a), visual: "app:" + a.slug }));
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function slideHref(s) {
    if (s.target === "custom link") return safeUrl(s.link);
    if (s.target === "whatsapp") return waLink(S.widget.prefill || "Hi, I'd like to know more about your services.") || "/#contact";
    return "/#" + (s.target || "contact");
  }
  /* ---------- VB Bazaar: the 3D market street behind the hero; each slide has a shop the camera walks to ---------- */
  const SHOP_COLOR = { whatsapp: "#2E9E62", voice: "#6F4BC2", video: "#D9483A", ads: "#E58A2E", apps: "#F2B33D", software: "#D9578F", chatbot: "#3A8FD6", website: "#3C6FD8", crm: "#1E9C93" };
  // which shop of the street a piece of text is about (slides and services both use it)
  const SHOP_RULES = [["software", /software|panel|bulk/i], ["chatbot", /chat ?bot|automation|auto-?repl/i], ["whatsapp", /whatsapp/i], ["voice", /voice|ivr|call/i], ["video", /video|reel/i], ["crm", /crm|lead|pipeline|workspace/i], ["website", /website|landing|web design/i], ["apps", /web apps?|dashboard|\bapps?\b/i], ["ads", /seo|\bads?\b|digital marketing|google|social/i]];
  const shopOfText = (...texts) => { for (const t of texts) for (const [k, re] of SHOP_RULES) if (re.test(t || "")) return k; return ""; };
  function shopOf(s) {
    const v = String(s.visual || "");
    if (v === "apps" || /^app:/.test(v)) return "apps";
    const by = { software: "software", chat: "whatsapp", voice: "voice", video: "video", crm: "crm", website: "website" };
    if (by[v]) return by[v];
    // image slides and anything new: read the label first, then the title, then the picture's file name
    return shopOfText(s.eyebrow, s.title, s.image) || "overview";
  }
  let bazaar = null;
  let bazaarAsked = false;
  // The still picture of the street shows first. The 3D scene is heavy, so it starts only after the page has loaded and the
  // browser is free: text, buttons and scrolling work at once. Data-saver, 2G and very small phones keep the still picture.
  function startBazaar() {
    if (bazaarAsked || !$("bazaar") || !window.WebGLRenderingContext) return;
    bazaarAsked = true;
    const net = navigator.connection || {};
    if (net.saveData || /2g/.test(net.effectiveType || "") || (navigator.deviceMemory || 8) <= 2) return;
    const whenIdle = () => setTimeout(() => window.requestIdleCallback ? requestIdleCallback(loadBazaar, { timeout: 3000 }) : loadBazaar(), 600);
    if (document.readyState === "complete") whenIdle(); else window.addEventListener("load", whenIdle, { once: true });
  }
  function loadBazaar() {
    const cv = $("bazaar"), stage = $("bzStage");
    const darkMq = window.matchMedia("(prefers-color-scheme: dark)");
    const isDark = () => document.documentElement.dataset.theme === "dark" || (document.documentElement.dataset.theme !== "light" && darkMq.matches);
    const wide = window.matchMedia("(min-width: 900px)");
    import("/assets/bazaar.js").then(m => {
      bazaar = m.createBazaar(cv, { reduce, dark: isDark(), mobile: !wide.matches || (navigator.hardwareConcurrency || 8) <= 4, onPick: kind => { const i = S.slides.findIndex(x => shopOf(x) === kind); if (i >= 0) go(i); } });
      const pad = () => bazaar.setLeftPad(wide.matches ? 0.44 : 0);
      pad(); wide.addEventListener ? wide.addEventListener("change", pad) : wide.addListener(pad);
      darkMq.addEventListener && darkMq.addEventListener("change", () => bazaar.setDark(isDark()));
      bazaar.focus("overview", true);
      // the still picture stays until the first 3D frame is drawn
      bazaar.ready.then(() => {
        stage.classList.add("ready");
        setTimeout(() => stage.classList.add("live"), 900); // the still picture goes once the scene has faded in over it
        // the opening move: the whole street first, then the camera walks to the first slide's shop
        setTimeout(() => S.slides[cur] && bazaar.focus(shopOf(S.slides[cur])), reduce ? 0 : 900);
      });
      let onScreen = true;
      const sync = () => (onScreen && !document.hidden ? bazaar.resume() : bazaar.pause());
      new IntersectionObserver(es => { onScreen = es[0].isIntersecting; sync(); }, { threshold: 0.05 }).observe(stage);
      document.addEventListener("visibilitychange", sync);
      sync();
    }).catch(err => { console.warn("Bazaar scene off:", err); stage.classList.add("off"); });
  }
  function renderHero() {
    const slides = S.slides;
    $("slides").innerHTML = slides.length ? slides.map((s, i) => {
      const href = slideHref(s), ext = /^https?:/.test(href);
      const appM = /^\/apps\/([\w-]+)$/.exec(href), appA = appM ? ' data-app="' + esc(appM[1]) + '"' : href === "/bizcrt" ? ' data-biz="1"' : "";
      return '<div class="slide' + (i === 0 ? " on" : "") + '" style="--shop:' + (SHOP_COLOR[shopOf(s)] || "#F5A524") + '" id="slide' + i + '" role="tabpanel" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + slides.length + '"' + (i === 0 ? "" : ' aria-hidden="true"') + '>' +
        '<div class="slide-copy">' + (s.eyebrow ? '<div class="eyebrow">' + esc(s.eyebrow) + '</div>' : '') + (i === 0 ? '<h1>' : '<h2 class="h1">') + esc(s.title) + (i === 0 ? '</h1>' : '</h2>') + '<p>' + esc(s.text) + '</p>' +
        '<div class="slide-ctas">' + (s.cta ? '<a class="btn btn-accent" href="' + esc(href) + '"' + appA + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(s.cta) + '</a>' : '') +
        (s.cta2 ? '<a class="btn btn-ghost" href="' + esc(safeUrl(s.link2 || "/#services")) + '">' + esc(s.cta2) + '</a>' : '') + '</div></div>' +
        '</div>';
    }).join("") : '<div class="slide on"><div class="slide-copy"><h1>' + esc(st.tagline) + '</h1></div></div>';
    $("dots").innerHTML = slides.map((s, i) => '<button class="dot' + (i === 0 ? " on" : "") + '" style="--c:' + (SHOP_COLOR[shopOf(s)] || "#F5A524") + '" role="tab" aria-selected="' + (i === 0) + '" aria-controls="slide' + i + '" data-i="' + i + '"><span class="bar"><i></i></span><span class="lbl">' + esc(s.eyebrow || ("Slide " + (i + 1))) + '</span></button>').join("");
    $("dots").style.setProperty("--n", slides.length);
    $("heroCount").textContent = slides.length > 1 ? "1 of " + slides.length : "";
    $("heroFoot").hidden = slides.length < 2;
    $("heroNote").textContent = st.heroNote || "";
  }
  function go(i) {
    const n = S.slides.length; if (!n) return;
    cur = (i + n) % n;
    document.querySelectorAll(".slide").forEach((el, k) => { el.classList.toggle("on", k === cur); k === cur ? el.removeAttribute("aria-hidden") : el.setAttribute("aria-hidden", "true"); });
    document.querySelectorAll(".dot").forEach((el, k) => { el.classList.toggle("on", k === cur); el.setAttribute("aria-selected", k === cur); });
    $("heroCount").textContent = (cur + 1) + " of " + n;
    if (bazaar) bazaar.focus(shopOf(S.slides[cur]));
    const on = document.querySelector(".slide.on");
    if (on) on.querySelectorAll(".bub.pop").forEach(b => { b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; });
  }
  // The progress line under the active tab is the timer: when its fill animation ends, the next slide shows.
  // Hover, focus or another page pauses the fill; with reduced motion there is no fill, so no auto-advance.
  const heroEl = document.querySelector(".hero");
  const startAuto = () => { if (heroEl) heroEl.classList.remove("paused"); };
  const stopAuto = () => { if (heroEl) heroEl.classList.add("paused"); };

  /* ---------- sections ---------- */
  function renderSections() {
    const stats = lines(st.stats).map(l => l.split("|"));
    $("stats").innerHTML = stats.map(p => '<div class="stat"><b>' + esc(p[0].trim()) + '</b><span>' + esc((p[1] || "").trim()) + '</span></div>').join("");

    $("workGrid").innerHTML = (S.work || []).map(w => '<article class="work-card">' +
      (w.image ? '<div class="wc-media"><img src="' + esc(w.image) + '" alt="' + esc(w.title) + '" loading="lazy">' + (w.result ? '<b class="wc-result">' + esc(w.result) + '</b>' : '') + '</div>'
        : '<div class="wc-media wc-type"><span class="wc-k">Result</span><b class="wc-big">' + esc(w.result || w.service || w.title) + '</b></div>') +
      '<div class="wc-body">' + (w.client ? '<div class="eyebrow">' + esc(w.client) + '</div>' : '') + '<h3>' + esc(w.title) + '</h3>' + (w.service ? '<p class="wc-svc">' + esc(w.service) + '</p>' : '') + (w.summary ? '<p>' + esc(w.summary) + '</p>' : '') +
      (w.link ? '<a class="wc-link" href="' + esc(safeUrl(w.link)) + '" target="_blank" rel="noopener">See the work</a>' : '') + '</div></article>').join("");
    // services sit in three lanes of the bazaar: reach people, reply fast, win and run
    const LANES = [
      { id: "reach", c: "#E2412C", name: "Reach people", hi: "लोगों तक पहुँचें", text: "Put your offer in front of the right customers: on WhatsApp, on a phone call, in Reels and on Google." },
      { id: "reply", c: "#2E9E62", name: "Reply fast", hi: "तुरंत जवाब दें", text: "Answer every message and missed call quickly, with a campaign panel and chat assistants that keep working at night." },
      { id: "run", c: "#3C6FD8", name: "Win and run", hi: "ग्राहक बनाएँ, काम चलाएँ", text: "Turn enquiries into customers and keep the business running: a CRM, a website you can edit, and apps for daily work." },
    ];
    const LANE_OF = { whatsapp: "reach", voice: "reach", video: "reach", ads: "reach", software: "reply", chatbot: "reply", crm: "run", website: "run", apps: "run" };
    const kindOf = v => shopOfText(v.name, v.tag, v.summary) || "ads";
    const laneOf = v => LANE_OF[kindOf(v)];
    const shot = (v, wide) => '<span class="shopshot"><img src="/assets/brand/shops/' + kindOf(v) + (wide ? "-wide" : "") + '.webp" alt="" loading="lazy" decoding="async" width="' + (wide ? 1120 : 750) + '" height="' + (wide ? 630 : 600) + '">' + (wide ? '<span class="live-tag">' + esc(v.tag || v.name) + '</span>' : '') + '</span>';
    const stall = v => {
      const pts = lines(v.points).map(p => '<li>' + TICK + '<span>' + esc(p) + '</span></li>').join("");
      const ask = '<a class="svc-ask" href="/#contact" data-service="' + esc(v.name) + '">' + esc(v.cta || "Ask about this") + '</a>';
      const body = '<h3>' + esc(v.name) + '</h3>' + (v.featured ? '' : '<div class="tag">' + esc(v.tag || "") + '</div>') + '<p>' + esc(v.summary) + '</p><ul>' + pts + '</ul>' + ask;
      return '<article class="svc stall' + (v.featured ? ' featured' : '') + '">' + shot(v, v.featured) + '<div class="svc-body">' + body + '</div></article>';
    };
    $("svcGrid").innerHTML = LANES.map((L, n) => {
      const items = S.services.filter(v => laneOf(v) === L.id);
      if (!items.length) return "";
      return '<section class="lane" style="--lane:' + L.c + '" aria-label="' + esc(L.name) + '"><header class="lane-head"><span class="lane-no" aria-hidden="true">' + (n + 1) + '</span><div class="lane-name"><b>' + esc(L.name) + '</b><span lang="hi">' + esc(L.hi) + '</span></div><p>' + esc(L.text) + '</p></header>' +
        '<div class="lane-row" data-n="' + items.filter(v => !v.featured).length + '">' + items.map(stall).join("") + '</div></section>';
    }).join("");

    $("steps").innerHTML = S.steps.map((p, i) => '<div class="step"><span class="mile" aria-hidden="true">' + (i + 1) + '</span><div class="stage">' + esc(p.stage) + '</div><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p></div>').join("");
    setStepCols();

    $("quotes").innerHTML = S.testimonials.map(t => {
      const ini = (t.name || "?").trim().split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
      const stars = t.rating ? '<div class="stars" aria-label="' + esc(t.rating) + ' out of 5 stars">' + "★".repeat(+t.rating) + "☆".repeat(5 - t.rating) + '</div>' : '';
      return '<figure class="quote" style="margin:0">' + (t.sample ? '<span class="sample-chip">Sample: replace with a real review</span>' : '') + stars +
        '<blockquote>“' + esc(t.quote) + '”</blockquote><footer>' + (t.photo ? '<img class="quote-photo" src="' + esc(t.photo) + '" alt="" loading="lazy">' : '<span class="av">' + esc(ini) + '</span>') +
        '<div><b>' + esc(t.name) + '</b><span>' + esc(t.role) + '</span></div></footer></figure>';
    }).join("");

    $("posts").innerHTML = S.posts.map(p => '<a class="post" href="/blog/' + esc(p.slug) + '" data-post="' + esc(p.slug) + '" style="text-decoration:none">' + cover(p) +
      '<div class="post-body"><div class="meta-line"><span>' + esc(p.category) + '</span><span>' + fmtDate(p.date) + '</span><span>' + esc(p.readTime) + '</span></div><h3>' + esc(p.title) + '</h3><p>' + esc(p.excerpt) + '</p></div></a>').join("");

    $("faqList").innerHTML = S.faqs.map(f => '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>').join("");

    const ls = [];
    if (st.whatsapp) ls.push(["WhatsApp", "+" + waNumber(st.whatsapp), waLink(S.widget.prefill || "")]);
    if (st.phone) ls.push(["Call", st.phone, "tel:" + st.phone.replace(/[^\d+]/g, "")]);
    if (st.email) ls.push(["Email", st.email, "mailto:" + st.email]);
    if (st.hours) ls.push(["Hours", st.hours]);
    if (st.address) ls.push(["Address", st.address]);
    $("ctLines").innerHTML = ls.map(l => '<div class="cline"><span class="k">' + esc(l[0]) + '</span>' + (l[2] ? '<a class="v" href="' + esc(l[2]) + '"' + (/^https/.test(l[2]) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(l[1]) + '</a>' : '<span class="v">' + esc(l[1]).replace(/\n/g, "<br>") + '</span>') + '</div>').join("");
    const liveOffers = OFFERS.filter(o => offerState(o) === "live");
    $("fSvc").innerHTML = S.services.map(v => '<option>' + esc(v.name) + '</option>').join("") +
      (S.bizcrt ? '<option>' + esc((S.bizcrt.name || "BizCRT") + ": free demo") + '</option>' : '') +
      (APPS.length ? '<optgroup label="Our apps">' + APPS.map(a => '<option>' + esc(("App: " + a.name).slice(0, 120)) + '</option>').join("") + '</optgroup>' : '') +
      ((S.products || []).length ? '<optgroup label="Software">' + S.products.map(x => '<option>' + esc(("Product: " + x.name).slice(0, 120)) + '</option>').join("") + '</optgroup>' : '') +
      (liveOffers.length ? '<optgroup label="Festival offers">' + liveOffers.map(o => '<option>' + esc(("Offer: " + o.title).slice(0, 120)) + '</option>').join("") + '</optgroup>' : '') +
      '<option>Not sure yet</option>';
    $("fType").innerHTML = typeOptions();
    $("fSubmit").textContent = st.contactButton || "Send my enquiry";

    const social = lines(st.social).map(l => l.split("|")).filter(p => p[1]);
    $("foot").innerHTML = '<div class="foot-brand">' + (st.logo ? '<img src="' + esc(st.logo) + '" alt="' + esc(st.brand) + '" loading="lazy">' : '<b style="color:var(--ink);font-family:var(--display);font-size:18px">' + esc(st.brand) + '</b>') + (st.logoSub && !st.logo ? '<span class="foot-motto">' + esc(st.logoSub) + '</span>' : '') + '<span>' + esc(st.footer) + '</span><span>© ' + new Date().getFullYear() + ' ' + esc(st.brand) + '</span></div>' +
      '<div style="display:grid;gap:12px;justify-items:end"><nav aria-label="Footer">' + S.sections.filter(s => s.visible && s.inNav && sectionHasContent(s.id)).map(secLink).join("") + (sectionById.contact && sectionById.contact.visible ? '<a href="/#contact" data-sec="contact">Contact</a>' : '') + '</nav>' +
      (APPS.length ? '<nav class="foot-apps" aria-label="Our apps"><span>Our apps</span>' + APPS.map(a => '<a href="' + esc(appHref(a)) + '"' + appData(a) + '>' + esc(a.name) + '</a>').join("") + '</nav>' : '') +
      (social.length ? '<div class="social">' + social.map(p => '<a href="' + esc(safeUrl(p[1].trim())) + '" target="_blank" rel="noopener">' + esc(p[0].trim()) + '</a>').join("") + '</div>' : '') + '</div>' +
      (L ? '<div class="foot-legal"><p>' + esc(L.tradeName || st.brand) + (L.legalName ? ' is a trade name of ' + esc(L.legalName) + (L.constitution ? ', ' + esc(L.constitution.toLowerCase()) : '') + '.' : '.') + (L.gstin ? ' <span>GSTIN <b class="lg-mono">' + esc(L.gstin) + '</b></span>' : '') + (L.address ? ' <span>' + esc(L.address) + '</span>' : '') + '</p><nav aria-label="Legal">' + Object.keys(LEGAL_PAGES).map(legalLink).join("") + '</nav></div>' : '');
  }
  function setStepCols() { $("steps").style.gridTemplateColumns = window.innerWidth > 860 && S.steps.length ? "repeat(" + S.steps.length + ",1fr)" : ""; }
  function cover(p) {
    if (p.cover) return '<div class="post-cover"><img src="' + esc(p.cover) + '" alt="" loading="lazy"></div>';
    return '<div class="post-cover gen" data-v="' + esc(p.visual || "star") + '"><span class="pcv-cat">' + esc(p.category || "Guide") + '</span><span class="pcv-ic" aria-hidden="true">' + (ICONS[p.visual] || ICONS.star) + '</span></div>';
  }
  function fmtDate(d) { if (!d) return ""; const x = new Date(d + "T00:00:00"); return isNaN(x) ? esc(d) : x.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }
  function inline(t) {
    return esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, url) => '<a href="' + esc(safeUrl(url.replace(/&amp;/g, "&"))) + '"' + (/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '') + '>' + txt + '</a>');
  }
  // tiny markdown: ## heading, - bullets, **bold**, [text](link). A heading may sit directly above its paragraph or list.
  function mdLite(t) {
    const out = [];
    String(t || "").split(/\n\s*\n/).forEach(b => {
      let ls = b.split("\n").map(l => l.trim()).filter(Boolean), para = [], list = [];
      const flushP = () => { if (para.length) out.push("<p>" + para.map(inline).join("<br>") + "</p>"); para = []; };
      const flushL = () => { if (list.length) out.push("<ul>" + list.map(l => "<li>" + inline(l) + "</li>").join("") + "</ul>"); list = []; };
      ls.forEach(l => {
        if (l.startsWith("## ")) { flushP(); flushL(); out.push("<h2>" + inline(l.slice(3)) + "</h2>"); }
        else if (l.startsWith("- ")) { flushP(); list.push(l.slice(2)); }
        else { flushL(); para.push(l); }
      });
      flushP(); flushL();
    });
    return out.join("");
  }

  /* ---------- page views: home, article, offer, product, BizCRT ---------- */
  const VIEWS = ["homeView", "articleView", "offerView", "productView", "bizView", "legalView", "appView"];
  function showOnly(id) { VIEWS.forEach(v => { const el = $(v); if (el) el.hidden = v !== id; }); }
  const offHome = () => VIEWS.slice(1).some(v => $(v) && !$(v).hidden);

  /* ---------- blog article view (real URLs: /blog/slug) ---------- */
  const homeTitle = document.title;
  function showPost(slug, push) {
    const p = S.posts.find(x => x.slug === slug);
    if (!p) return false;
    $("article").innerHTML = '<a class="btn btn-ghost btn-small back" href="/#blog" data-sec="blog">← All posts</a><div class="meta-line"><span>' + esc(p.category) + '</span><span>' + fmtDate(p.date) + '</span><span>' + esc(p.readTime) + ' read</span></div><h1>' + esc(p.title) + '</h1><p class="lede">' + esc(p.excerpt) + '</p>' + (p.author ? '<p class="by">By ' + esc(p.author) + '</p>' : '') +
      '<div class="article-cover">' + cover(p) + '</div><div class="article-body">' + mdLite(p.body) + '</div>' +
      '<div class="contact" style="margin-top:24px;grid-template-columns:1fr;padding:32px"><h2 style="font-size:28px">Want this set up for your business?</h2><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-accent" href="/#contact" data-sec="contact">Talk to us</a>' + (st.whatsapp ? '<a class="btn btn-ghost" href="' + esc(waLink("Hi, I just read \"" + p.title + "\" and want to know more.")) + '" target="_blank" rel="noopener">Chat on WhatsApp</a>' : '') + '</div></div>';
    showOnly("articleView");
    document.title = p.title + " | " + st.brand;
    if (push) history.pushState({ post: slug }, "", "/blog/" + slug);
    window.scrollTo(0, 0); stopAuto();
    return true;
  }
  /* ---------- legal pages (/legal/terms, privacy, refunds, delivery, business) ---------- */
  const L = S.legal;
  const LEGAL_PAGES = { terms: "Terms and conditions", privacy: "Privacy policy", refunds: "Refund and cancellation policy", delivery: "Delivery policy", business: "Business and GST details" };
  const legalLink = k => '<a href="/legal/' + k + '" data-legal="' + k + '">' + LEGAL_PAGES[k] + '</a>';
  function legalBusiness() {
    const rows = [["Trade name", L.tradeName || st.brand], ["Legal name", L.legalName], ["Type of business", L.constitution], ["GSTIN", L.gstin], ["GST registered since", L.gstSince], ["Registration type", L.gstType], ["Registered address", L.address],
      ["Email", st.email && '<a href="mailto:' + esc(st.email) + '">' + esc(st.email) + '</a>'], ["Phone", st.phone && '<a href="tel:' + esc(st.phone.replace(/[^\d+]/g, "")) + '">' + esc(st.phone) + '</a>'],
      ["WhatsApp", st.whatsapp && '<a href="' + esc(waLink("")) + '" target="_blank" rel="noopener">+' + esc(waNumber(st.whatsapp)) + '</a>'], ["Working hours", st.hours], ["Our products", APPS.length ? APPS.map(a => a.name + " (" + (a.category || "software") + ")").join(", ") : ""]];
    const html = k => ["Email", "Phone", "WhatsApp"].includes(k);
    return '<dl class="lg-facts">' + rows.filter(r => r[1]).map(r => '<div><dt>' + r[0] + '</dt><dd' + (r[0] === "GSTIN" ? ' class="lg-mono"' : '') + '>' + (html(r[0]) ? r[1] : esc(r[1]).replace(/\n/g, "<br>")) + '</dd></div>').join("") + '</dl>' +
      (L.certificate ? '<p><a class="btn btn-ghost-dark btn-small" href="' + esc(safeUrl(L.certificate)) + '" target="_blank" rel="noopener">View GST registration certificate (PDF)</a></p>' : '') +
      (L.grievanceName ? '<h2>Grievance officer</h2><p>For complaints about our services, billing or your personal data, contact <strong>' + esc(L.grievanceName) + '</strong>' + (L.grievanceEmail ? ' at <a href="mailto:' + esc(L.grievanceEmail) + '">' + esc(L.grievanceEmail) + '</a>' : '') + (L.grievancePhone ? ' or ' + esc(L.grievancePhone) : '') + '. We acknowledge complaints within 48 hours and resolve them within 30 days.</p>' : '');
  }
  function showLegal(slug, push) {
    if (!L || !LEGAL_PAGES[slug]) return false;
    $("legalView").innerHTML = '<div class="wrap lg-wrap"><nav class="lg-nav" aria-label="Legal pages">' + Object.keys(LEGAL_PAGES).map(k => legalLink(k).replace("<a ", '<a' + (k === slug ? ' aria-current="page"' : '') + ' ')).join("") + '</nav>' +
      '<article class="article lg-doc"><h1>' + LEGAL_PAGES[slug] + '</h1>' + (L.updated ? '<p class="by">Last updated ' + fmtDate(L.updated) + '</p>' : '') +
      (slug !== "business" ? '<p class="lg-who">' + esc(L.tradeName || st.brand) + (L.legalName ? ' is a trade name of ' + esc(L.legalName) + (L.constitution ? ' (' + esc(L.constitution.toLowerCase()) + ')' : '') : '') + (L.gstin ? ', GSTIN <span class="lg-mono">' + esc(L.gstin) + '</span>' : '') + '.' + (APPS.length ? ' ' + esc(APPS.map(a => a.name).join(", ").replace(/, ([^,]*)$/, " and $1")) + (APPS.length > 1 ? ' are products of ' : ' is a product of ') + esc(L.tradeName || st.brand) + ', and this page covers them too.' : '') + '</p>' : '') +
      '<div class="article-body">' + (slug === "business" ? legalBusiness() : mdLite(L[slug])) + '</div>' + legalApps(slug) + '</article></div>';
    showOnly("legalView");
    document.title = LEGAL_PAGES[slug] + " | " + st.brand;
    if (push) history.pushState({ legal: slug }, "", "/legal/" + slug);
    if (location.hash && document.getElementById(location.hash.slice(1))) setTimeout(() => document.getElementById(location.hash.slice(1)).scrollIntoView(), 30); else window.scrollTo(0, 0);
    stopAuto();
    return true;
  }
  function showHome(sectionId, push) {
    const wasArticle = offHome();
    showOnly("homeView"); document.title = homeTitle;
    if (!bazaar) startBazaar();
    if (push) history.pushState({}, "", "/" + (sectionId ? "#" + sectionId : ""));
    if (wasArticle || push) startAuto();
    const el = sectionId && document.getElementById(sectionId);
    if (el) el.scrollIntoView(); else if (wasArticle) window.scrollTo(0, 0);
  }
  window.addEventListener("popstate", () => {
    const m = /^\/blog\/([\w-]+)/.exec(location.pathname), mo = /^\/offer\/([\w-]+)/.exec(location.pathname), mp = /^\/product\/([\w-]+)/.exec(location.pathname);
    if (m) showPost(m[1], false); else if (mo) showOffer(mo[1], false); else if (mp) showProduct(mp[1], false); else if (/^\/bizcrt\/?$/i.test(location.pathname)) showBiz(false); else if (/^\/apps\/([\w-]+)/.test(location.pathname) && showApp(/^\/apps\/([\w-]+)/.exec(location.pathname)[1], false)) { /* app page */ } else if (/^\/legal\/(\w+)/.test(location.pathname) && showLegal(/^\/legal\/(\w+)/.exec(location.pathname)[1], false)) { /* legal page */ } else showHome(location.hash.slice(1), false);
  });

  /* ---------- enquiry forms (contact section and offer pages) ---------- */
  const DEFAULT_TYPES = "Retail shop / Showroom\nClinic / Hospital / Pharmacy\nSchool / Coaching / Institute\nReal estate / Builder\nRestaurant / Cafe / Food\nSalon / Spa / Beauty\nGym / Fitness\nHotel / Travel\nManufacturing / Wholesale\nE-commerce / Online store\nProfessional services (CA, legal, consultant)\nAutomobile / Dealership\nEvents / Wedding\nNGO / Trust\nOther";
  function typeOptions() { return '<option value="">Select your business</option>' + lines(st.businessTypes || DEFAULT_TYPES).map(t => '<option>' + esc(t) + '</option>').join(""); }
  async function saveLead(data) {
    if (data.website) return; // the hidden "website" field is a spam trap; bots fill it, people don't
    const C = window.VB_SUPABASE;
    const lead = { name: String(data.name || "").trim().slice(0, 120), phone: String(data.phone || "").trim().slice(0, 30), email: String(data.email || "").trim().slice(0, 160), business: String(data.business || "").trim().slice(0, 160), business_type: String(data.business_type || "").slice(0, 80), city: String(data.city || "").trim().slice(0, 80), service: String(data.service || "").slice(0, 120), message: ((data.callback ? "[Best time to call: " + String(data.callback).slice(0, 40) + "] " : "") + String(data.message || "").trim()).slice(0, 3000), source: String(data.source || "").slice(0, 200), opt_in: data.opt_in === "yes" };
    const r = await fetch(C.url + "/rest/v1/leads", { method: "POST", headers: { apikey: C.key, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(lead) });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      throw new Error(/too many/i.test(j.message || "") ? j.message : "We couldn't send your enquiry.");
    }
  }
  function bindLeadForm(form, opts) {
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const out = form.querySelector(".form-out"), btn = form.querySelector("button[type=submit]"), label = btn.textContent;
      const data = Object.fromEntries(new FormData(form).entries());
      data.source = location.pathname;
      if (opts.service) data.service = opts.service;
      if (!String(data.name || "").trim()) { out.innerHTML = '<p class="err">Please add your name.</p>'; form.querySelector("[name=name]").focus(); return; }
      if (!String(data.phone || "").trim() && !String(data.email || "").trim()) { out.innerHTML = '<p class="err">Add a phone number or email so we can reply.</p>'; form.querySelector("[name=phone]").focus(); return; }
      btn.disabled = true; btn.textContent = "Sending…";
      try {
        await saveLead(data);
        const text = "Hi " + st.brand + ", I'm " + data.name + (data.business ? " from " + data.business : "") + (data.business_type ? " (" + data.business_type + ")" : "") + (data.city ? ", " + data.city : "") + ". I'm interested in " + data.service + "." + (data.message ? "\n\n" + data.message : "");
        const wl = waLink(text);
        out.innerHTML = '<div class="ok"><p>' + esc(opts.success || st.contactSuccess || "Thanks! We'll be in touch soon.") + '</p>' + (wl ? '<div><a class="btn btn-accent btn-small" href="' + esc(wl) + '" target="_blank" rel="noopener">Also message us on WhatsApp</a></div>' : '') + '</div>';
        form.reset();
      } catch (err) {
        out.innerHTML = '<p class="err">' + esc(err.message) + ' Please try again' + (st.whatsapp ? ' or message us on WhatsApp.' : '.') + '</p>';
      } finally { btn.disabled = false; btn.textContent = label; }
    });
  }
  bindLeadForm($("leadForm"), {});

  /* ---------- festival offers ---------- */
  const OFFERS = S.offers || [];
  const FEST = { diwali: "🪔", holi: "🎨", navratri: "🔱", eid: "🌙", christmas: "🎄", "new-year": "🎆", "independence-day": "🇮🇳", general: "✨" };
  const todayStr = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function offerState(o) {
    const t = todayStr();
    if (o.startDate && t < o.startDate) return "upcoming";
    if (o.endDate && t > o.endDate) return "ended";
    return "live";
  }
  const liveOffers = () => OFFERS.filter(o => o.showOnHome && offerState(o) === "live");
  function countdown(o) {
    if (!o.endDate) return "";
    const end = new Date(o.endDate + "T23:59:59"), ms = end - Date.now();
    if (ms <= 0) return "Offer ended";
    const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    return "Ends in " + (d ? d + (d === 1 ? " day " : " days ") : "") + h + " hr" + (d ? "" : " " + m + " min");
  }
  function renderOffers() {
    const live = liveOffers();
    const bar = $("offerBar");
    if (live.length) {
      const o = live.slice().sort((a, b) => (a.endDate || "9999").localeCompare(b.endDate || "9999"))[0];
      bar.innerHTML = '<div class="wrap offer-bar-row"><span class="ob-ic" aria-hidden="true">' + (FEST[o.festival] || "✨") + '</span><span class="ob-text"><b>' + esc(o.barText || o.title) + '</b>' + (o.discount ? '<span class="ob-disc">' + esc(o.discount) + '</span>' : '') + (o.endDate ? '<span class="ob-end">' + esc(countdown(o)) + '</span>' : '') + '</span><a class="ob-link" href="/offer/' + esc(o.slug) + '" data-offer="' + esc(o.slug) + '">View offer</a></div>';
      bar.dataset.fest = o.festival; bar.hidden = false;
    } else bar.hidden = true;
    const strip = $("offers");
    if (live.length) {
      strip.innerHTML = '<div class="sec-head"><div><div class="eyebrow">Festival offers</div><h2>Offers running now</h2></div><p>Limited-time packages for the festive season. Tap an offer to see what is included and enquire.</p></div><div class="offer-cards">' +
        live.map(o => '<a class="offer-card" data-fest="' + esc(o.festival) + '" href="/offer/' + esc(o.slug) + '" data-offer="' + esc(o.slug) + '"><span class="oc-badge">' + (FEST[o.festival] || "✨") + ' ' + esc(o.badge || "Festival offer") + '</span><h3>' + esc(o.title) + '</h3>' + (o.discount ? '<b class="oc-disc">' + esc(o.discount) + '</b>' : '') + '<p>' + esc(o.subtitle) + '</p><span class="oc-foot"><span>' + esc(o.endDate ? "Valid till " + fmtDate(o.endDate) : "Limited period") + '</span><span class="oc-go">View offer</span></span></a>').join("") + '</div>';
      strip.hidden = false;
    } else strip.hidden = true;
  }
  let offerTimer = null;
  function showOffer(slug, push) {
    const o = OFFERS.find(x => x.slug === slug);
    if (!o) return false;
    const state = offerState(o);
    const callNum = st.phone ? st.phone.replace(/[^\d+]/g, "") : "";
    const wa = waLink("Hi " + st.brand + ", I'm interested in your " + o.title + (o.discount ? " (" + o.discount + ")" : "") + ".");
    const pts = lines(o.points);
    $("offerView").innerHTML =
      '<section class="offer-hero" data-fest="' + esc(o.festival) + '"><div class="wrap offer-hero-grid"><div class="offer-copy">' +
        '<a class="offer-back" href="/" data-sec="top">← ' + esc(st.brand) + '</a>' +
        '<span class="oc-badge">' + (FEST[o.festival] || "✨") + ' ' + esc(o.badge || "Festival offer") + '</span>' +
        '<h1>' + esc(o.headline || o.title) + '</h1>' + (o.subtitle ? '<p class="offer-sub">' + esc(o.subtitle) + '</p>' : '') +
        (state === "ended" ? '<div class="offer-note">This offer has ended. Ask us about our current offers.</div>' : state === "upcoming" ? '<div class="offer-note">This offer starts on ' + esc(fmtDate(o.startDate)) + '.</div>' : '') +
        '<div class="offer-meta">' + (o.endDate ? '<span>Valid till <b>' + esc(fmtDate(o.endDate)) + '</b></span>' : '') + (state === "live" && o.endDate ? '<span class="offer-count" id="offerCount">' + esc(countdown(o)) + '</span>' : '') + '</div>' +
        '<div class="offer-ctas"><a class="btn btn-accent" href="#offerForm" data-jump="offerForm">' + esc(o.ctaLabel || "Claim this offer") + '</a>' +
          (callNum ? '<a class="btn btn-ghost" href="tel:' + esc(callNum) + '">Call now</a>' : '') +
          (wa ? '<a class="btn btn-ghost" href="' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp us</a>' : '') + '</div>' +
        (callNum ? '<p class="offer-callline">Or call <b class="sel">' + esc(st.phone) + '</b></p>' : '') +
      '</div><div class="offer-visual">' + (o.image ? '<img src="' + esc(o.image) + '" alt="' + esc(o.title) + '">' : '<div class="offer-poster"><span>' + (FEST[o.festival] || "✨") + '</span><b>' + esc(o.discount || o.title) + '</b>' + (o.priceNote ? '<small>' + esc(o.priceNote) + '</small>' : '') + '</div>') + '</div></div></section>' +
      '<div class="wrap offer-body"><div class="offer-main">' +
        (o.priceNote && o.image ? '<p class="offer-price">' + esc(o.priceNote) + '</p>' : '') +
        (pts.length ? '<h2>What you get</h2><ul class="offer-points">' + pts.map(x => '<li>' + TICK + '<span>' + esc(x) + '</span></li>').join("") + '</ul>' : '') +
        (o.details ? '<div class="article-body offer-details">' + mdLite(o.details) + '</div>' : '') +
        '<div class="offer-about"><h2>Know more about ' + esc(st.brand) + '</h2><p>' + esc(st.tagline) + '</p><div class="offer-links"><a class="btn btn-small btn-ghost-dark" href="/#services" data-sec="services">Our services</a><a class="btn btn-small btn-ghost-dark" href="/#process" data-sec="process">How we work</a><a class="btn btn-small btn-ghost-dark" href="/#blog" data-sec="blog">Read our blog</a><a class="btn btn-small btn-ghost-dark" href="/" data-sec="top">Visit website</a></div></div>' +
      '</div><aside class="offer-side"><form class="offer-form" id="offerForm" novalidate><h2>' + esc(o.formHeading || "Get this offer") + '</h2><p class="help-dark">Share your details and our team will call you back.</p>' +
        '<label for="ofName">Your name<input id="ofName" name="name" type="text" autocomplete="name" required></label>' +
        '<label for="ofPhone">Phone / WhatsApp<input id="ofPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel"></label>' +
        '<label for="ofEmail">Email (optional)<input id="ofEmail" name="email" type="email" autocomplete="email"></label>' +
        '<label for="ofBiz">Business name<input id="ofBiz" name="business" type="text" autocomplete="organization"></label>' +
        '<div class="two"><label for="ofType">Business category<select id="ofType" name="business_type">' + typeOptions() + '</select></label>' +
        '<label for="ofCity">City<input id="ofCity" name="city" type="text" autocomplete="address-level2"></label></div>' +
        '<label for="ofMsg">Anything we should know?<textarea id="ofMsg" name="message" rows="3"></textarea></label>' +
        '<label class="optin" for="ofOptin"><input type="checkbox" id="ofOptin" name="opt_in" value="yes"> Send me offers and reminders on WhatsApp</label>' +
        '<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
        '<button class="btn btn-accent" type="submit">' + esc(o.ctaLabel || "Claim this offer") + '</button><div class="form-out" aria-live="polite"></div></form></aside></div>';
    bindLeadForm($("offerForm"), { service: ("Offer: " + o.title).slice(0, 120), success: "Thanks! We've received your request for " + o.title + ". Our team will contact you shortly." });
    showOnly("offerView");
    document.title = o.title + " | " + st.brand;
    if (push) history.pushState({ offer: slug }, "", "/offer/" + slug);
    window.scrollTo(0, 0); stopAuto();
    clearInterval(offerTimer);
    if (state === "live" && o.endDate) offerTimer = setInterval(() => { const c = $("offerCount"); if (c) c.textContent = countdown(o); else clearInterval(offerTimer); }, 30000);
    return true;
  }

  /* ---------- built-in WhatsApp widget ---------- */
  function renderWidget() {
    const w = S.widget;
    if (!w || w.mode !== "built-in") return;
    const agents = lines(w.agents).map(l => l.split("|").map(x => x.trim())).filter(a => waNumber(a[1]));
    if (!agents.length && !waNumber(st.whatsapp)) return; // nothing to connect to yet
    const root = $("waWidget");
    root.className = "wa " + (w.position === "left" ? "left" : "right") + (w.showMobile ? "" : " hide-m") + (w.showDesktop ? "" : " hide-d");
    if (w.color) root.style.setProperty("--wa", w.color);
    let open = false;
    const bubbles = String(w.greeting || "").split(/\n\s*\n/).filter(x => x.trim());
    const time = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
    function draw() {
      const avatar = w.agentPhoto ? '<img src="' + esc(w.agentPhoto) + '" alt="">' : '<span class="av">' + esc((w.agentName || st.brand || "V").charAt(0)) + '</span>';
      root.innerHTML = (open ? '<div class="wa-card" role="dialog" aria-label="Chat on WhatsApp">' +
        '<div class="wa-head">' + avatar + '<div><b>' + esc(w.agentName || st.brand) + '</b><small>' + esc(w.status) + '</small></div><button type="button" data-wa="close" aria-label="Close chat">×</button></div>' +
        '<div class="wa-body">' + bubbles.map(b => '<div class="bub">' + esc(b).replace(/\n/g, "<br>") + '<span class="meta">' + time + '</span></div>').join("") + '</div>' +
        (agents.length ? '<div class="wa-agents">' + agents.map(a => '<a class="wa-agent" href="' + esc(waLink(a[2] || w.prefill, a[1])) + '" target="_blank" rel="noopener">' + WA_ICON + esc(a[0]) + '</a>').join("") + '</div>'
          : '<form class="wa-input" data-wa="form"><input id="waText" type="text" aria-label="Your message" value="' + esc(w.prefill) + '"><button type="submit" aria-label="Open in WhatsApp"><svg viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg></button></form>') +
        '<div class="wa-foot">Opens WhatsApp</div></div>' : '') +
        '<button type="button" class="wa-btn' + (w.buttonLabel ? '' : ' round') + '" data-wa="toggle" aria-expanded="' + open + '" aria-label="' + esc(w.buttonLabel || "Chat on WhatsApp") + '">' + WA_ICON + (w.buttonLabel ? '<span class="lbl">' + esc(w.buttonLabel) + '</span>' : '') + (!open && !seen() ? '<span class="badge">1</span>' : '') + '</button>';
    }
    const seen = () => { try { return sessionStorage.getItem("vb_wa_seen") === "1"; } catch (_) { return false; } };
    const markSeen = () => { try { sessionStorage.setItem("vb_wa_seen", "1"); } catch (_) {} };
    root.addEventListener("click", e => {
      const t = e.target.closest("[data-wa]"); if (!t) return;
      if (t.dataset.wa === "toggle") { open = !open; markSeen(); draw(); if (open) { const i = $("waText"); if (i) i.focus(); } }
      if (t.dataset.wa === "close") { open = false; draw(); }
    });
    root.addEventListener("submit", e => {
      e.preventDefault();
      const link = waLink($("waText").value.trim() || w.prefill);
      window.open(link, "_blank", "noopener");
    });
    setTimeout(() => {
      draw();
      if (+w.autoOpen > 0 && !seen()) setTimeout(() => { if (!open) { open = true; markSeen(); draw(); } }, +w.autoOpen * 1000);
    }, Math.max(0, +w.delay || 0) * 1000);
  }

  /* ---------- store: products, plans and Razorpay checkout ---------- */
  const PRODUCTS = S.products || [];
  const inr = n => "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  function parsePlans(text) {
    return String(text || "").split("\n").map(l => l.trim()).filter(Boolean).map(l => {
      const [name = "", price = "", billing = "", setup = "", note = ""] = l.split("|").map(x => x.trim());
      const num = s => { const n = Number(String(s).replace(/[^\d.]/g, "")); return Number.isFinite(n) ? n : 0; };
      const b = billing.toLowerCase();
      return { name: name || "Standard", price: num(price), billing: /year|annual|yr/.test(b) ? "yearly" : /month|mo\b|pm/.test(b) ? "monthly" : "one-time", setup: num(setup), note };
    }).filter(p => p.price > 0 || p.setup > 0);
  }
  const per = b => b === "monthly" ? "/month" : b === "yearly" ? "/year" : "";
  const perLong = b => b === "monthly" ? "per month" : b === "yearly" ? "per year" : "one-time";
  function fromPrice(x) {
    const ps = parsePlans(x.plans); if (!ps.length) return "";
    const low = ps.reduce((a, b) => (b.price < a.price ? b : a));
    return (ps.length > 1 ? "From " : "") + inr(low.price) + per(low.billing);
  }
  const STORE = { on: null };
  const STATES = { "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand", "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim", "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya", "18": "Assam", "19": "West Bengal", "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh", "24": "Gujarat", "26": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra", "29": "Karnataka", "30": "Goa", "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry", "35": "Andaman and Nicobar Islands", "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh", "97": "Other Territory" };
  const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
  // same maths as the payment server: amounts in rupees here, rounded to paise
  function gstOf(amount, g, same) {
    const p = Math.round(amount * 100);
    if (!g) return { taxable: p, tax: 0, total: p, cgst: 0, sgst: 0, igst: 0 };
    const taxable = g.inclusive ? Math.round(p * 100 / (100 + g.rate)) : p, total = g.inclusive ? p : p + Math.round(p * g.rate / 100), tax = total - taxable;
    return { taxable, tax, total, cgst: same ? Math.floor(tax / 2) : 0, sgst: same ? tax - Math.floor(tax / 2) : 0, igst: same ? 0 : tax };
  }
  const inrP = p => inr(p / 100);
  const storeReady = PRODUCTS.length ? fetch(window.VB_SUPABASE.url + "/functions/v1/store/status").then(r => r.json()).then(j => { STORE.on = !!j.store; STORE.gst = j.gst_note || ""; STORE.test = !!j.test; STORE.tax = j.gst || null; return STORE; }).catch(() => { STORE.on = false; return STORE; }) : Promise.resolve(STORE);
  function prodIcon(x) { return x.image ? '<img src="' + esc(x.image) + '" alt="" loading="lazy">' : '<div class="pc-shot" aria-hidden="true">' + visual(visKind(x.icon), x) + '</div>'; }
  function renderStore() {
    const g = $("prodGrid"); if (!g) return;
    g.innerHTML = PRODUCTS.map(x => {
      const feats = lines(x.features).slice(0, 4);
      return '<article class="prod-card">' + (x.badge ? '<span class="pc-badge">' + esc(x.badge) + '</span>' : '') +
        '<div class="pc-media">' + prodIcon(x) + '</div>' +
        '<div class="eyebrow">' + esc(x.category || "") + '</div><h3>' + esc(x.name) + '</h3><p>' + esc(x.tagline || x.summary) + '</p>' +
        '<ul>' + feats.map(f => '<li>' + TICK1 + '<span>' + esc(f) + '</span></li>').join("") + '</ul>' +
        '<div class="pc-foot"><span class="pc-price">' + esc(fromPrice(x)) + '</span><a class="btn btn-accent btn-small" href="/product/' + esc(x.slug) + '" data-product="' + esc(x.slug) + '">View plans</a></div></article>';
    }).join("");
  }
  function showProduct(slug, push) {
    const x = PRODUCTS.find(p => p.slug === slug);
    if (!x) return false;
    const plans = parsePlans(x.plans), feats = lines(x.features);
    const popular = plans.length > 2 ? 1 : -1;
    $("productView").innerHTML =
      '<section class="prod-hero"><div class="wrap prod-hero-grid"><div class="prod-copy">' +
        '<a class="back-link" href="/#store" data-sec="store">← All software</a>' +
        (x.category ? '<div class="eyebrow">' + esc(x.category) + '</div>' : '') + '<h1>' + esc(x.name) + '</h1>' +
        (x.tagline ? '<p class="prod-tag">' + esc(x.tagline) + '</p>' : '') + (x.summary ? '<p>' + esc(x.summary) + '</p>' : '') +
        '<div class="offer-ctas">' + (plans.length ? '<a class="btn btn-accent" href="#plans" data-jump="plans">See plans and prices</a>' : '') +
        (x.demo ? '<a class="btn btn-ghost" href="/#contact" data-sec="contact" data-service="' + esc("Product: " + x.name) + '">Book a free demo</a>' : '') + '</div>' +
        (plans.length ? '<p class="prod-from">' + esc(fromPrice(x)) + '</p>' : '') +
      '</div><div class="prod-visual">' + (x.image ? '<img src="' + esc(x.image) + '" alt="' + esc(x.name) + '">' : visual(visKind(x.icon), x)) + '</div></div></section>' +
      '<div class="wrap prod-body">' +
        (plans.length ? '<section id="plans" class="plans-wrap"><div class="sec-head"><div><div class="eyebrow">Pricing</div><h2>Choose your plan</h2></div><p>Pay securely with UPI, cards or netbanking. You get a receipt by email straight away.</p></div>' +
          '<div class="plans" style="--n:' + Math.min(plans.length, 3) + '">' + plans.map((p, i) => '<div class="plan' + (i === popular ? " hot" : "") + '">' + (i === popular ? '<span class="plan-flag">Most popular</span>' : '') +
            '<h3>' + esc(p.name) + '</h3><div class="plan-price"><b>' + inr(p.price) + '</b><span>' + perLong(p.billing) + '</span></div>' +
            (p.setup ? '<p class="plan-setup">+ ' + inr(p.setup) + ' one-time setup</p>' : '<p class="plan-setup">No setup fee</p>') +
            (p.note ? '<p class="plan-note">' + esc(p.note) + '</p>' : '') +
            '<button type="button" class="btn ' + (i === popular || plans.length === 1 ? "btn-accent" : "btn-ghost-dark") + ' plan-buy" data-buy="' + i + '">' + esc(x.buyLabel || "Buy now") + '</button>' +
            (p.billing !== "one-time" ? '<small class="plan-renew">Renews ' + (p.billing === "monthly" ? "monthly" : "yearly") + ' until you cancel</small>' : '<small class="plan-renew">Pay once</small>') + '</div>').join("") + '</div>' +
          '<p class="pay-note" id="payNote"><span class="lock" aria-hidden="true">🔒</span> Secure payments by Razorpay: UPI, cards, netbanking and wallets</p></section>' : '') +
        (feats.length ? '<section class="prod-feats"><h2>What you get</h2><ul class="offer-points">' + feats.map(f => '<li>' + TICK + '<span>' + esc(f) + '</span></li>').join("") + '</ul></section>' : '') +
        (x.details ? '<div class="article-body offer-details">' + mdLite(x.details) + '</div>' : '') +
        '<div class="offer-about"><h2>Have questions before you buy?</h2><p>Talk to our team and we\'ll help you pick the right plan.</p><div class="offer-links">' +
          '<a class="btn btn-small btn-accent" href="/#contact" data-sec="contact" data-service="' + esc("Product: " + x.name) + '">Send an enquiry</a>' +
          (st.whatsapp ? '<a class="btn btn-small btn-ghost-dark" href="' + esc(waLink("Hi " + st.brand + ", I have a question about " + x.name + ".")) + '" target="_blank" rel="noopener">WhatsApp us</a>' : '') +
          (st.phone ? '<a class="btn btn-small btn-ghost-dark" href="tel:' + esc(st.phone.replace(/[^\d+]/g, "")) + '">Call ' + esc(st.phone) + '</a>' : '') +
          '<a class="btn btn-small btn-ghost-dark" href="/" data-sec="top">Visit website</a></div></div>' +
      '</div>';
    showOnly("productView");
    document.title = x.name + " | " + st.brand;
    if (push) history.pushState({ product: slug }, "", "/product/" + slug);
    window.scrollTo(0, 0); stopAuto();
    storeReady.then(s => {
      if (s.tax) document.querySelectorAll("#productView .plan-price").forEach(el => el.insertAdjacentHTML("afterend", '<p class="plan-gst">' + (s.tax.inclusive ? "Price includes " + s.tax.rate + "% GST" : "+ " + s.tax.rate + "% GST") + '</p>'));
      const n = $("payNote"); if (n && s.tax) n.insertAdjacentHTML("beforeend", '<br><span class="gst">GST invoice emailed after payment. Add your GSTIN at checkout to claim input tax credit.</span>');
      if (n && s.gst) n.insertAdjacentHTML("beforeend", '<br><span class="gst">' + esc(s.gst) + '</span>'); if (n && s.test) n.insertAdjacentHTML("beforeend", '<br><span class="gst">Test mode: no real money is charged.</span>'); });
    $("productView").onclick = e => { const b = e.target.closest("[data-buy]"); if (b) openCheckout(x, plans[+b.dataset.buy]); };
    return true;
  }
  function loadRzp() {
    if (window.Razorpay) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = res; s.onerror = () => rej(new Error("Couldn't load the payment window. Check your connection and try again.")); document.head.appendChild(s); });
  }
  async function openCheckout(x, plan) {
    if (!plan) return;
    const s = await storeReady;
    if (!s.on) {
      showHome("contact", true);
      const opt = [...$("fSvc").options].find(o => o.value === "Product: " + x.name); if (opt) $("fSvc").value = opt.value;
      $("fMsg").value = "I'd like to buy " + x.name + " – " + plan.name + " (" + inr(plan.price) + per(plan.billing) + ").";
      return;
    }
    const total = plan.price + plan.setup;
    const m = document.createElement("div"); m.className = "co-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Checkout");
    m.innerHTML = '<form class="co-box" novalidate><button type="button" class="co-x" data-co="close" aria-label="Close">×</button>' +
      '<div class="co-head"><div class="eyebrow">Checkout</div><h2>' + esc(x.name) + '</h2><p>' + esc(plan.name) + ' plan</p></div>' +
      '<div class="co-sum" id="coSum"></div>' +
      '<div class="co-fields"><div class="two"><label>Your name<input name="name" autocomplete="name" required></label><label>Phone / WhatsApp<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required></label></div>' +
        '<label>Email for the receipt<input name="email" type="email" autocomplete="email" required></label>' +
        '<div class="two"><label>Business name<input name="business" autocomplete="organization"></label><label>City<input name="city" autocomplete="address-level2"></label></div>' +
        '<div class="two"><label>State<select name="state" required><option value="">Select your state</option>' + Object.entries(STATES).sort((a, b) => a[1].localeCompare(b[1])).map(([c, n]) => '<option value="' + c + '">' + esc(n) + '</option>').join("") + '</select></label>' +
        '<label>GSTIN <small>(optional, for input tax credit)</small><input name="gstin" maxlength="15" autocapitalize="characters" placeholder="e.g. 23ABCDE1234F1Z5"></label></div></div>' +
      '<div class="co-out" aria-live="polite"></div><button class="btn btn-accent co-pay" type="submit">Pay ' + inr(total) + ' securely</button>' +
      '<p class="co-safe">🔒 Payments are handled by Razorpay. We never see your card or UPI details.' + (L ? '<br>By paying, you agree to our <a href="/legal/terms" target="_blank" rel="noopener">terms</a> and <a href="/legal/refunds" target="_blank" rel="noopener">refund policy</a>.' : '') + '</p></form>';
    document.body.appendChild(m); document.body.classList.add("co-open");
    const f = m.querySelector("form"), out = m.querySelector(".co-out"), btn = m.querySelector(".co-pay");
    const g = s.tax;
    let payLabel = "";
    const sum = () => {
      const st8 = f.state.value, same = g && st8 === g.seller_state;
      const a = gstOf(plan.price, g, same), b = gstOf(plan.setup, g, same), t = { taxable: a.taxable + b.taxable, tax: a.tax + b.tax, total: a.total + b.total, cgst: a.cgst + b.cgst, sgst: a.sgst + b.sgst, igst: a.igst + b.igst };
      const row = (k, v, cls) => '<div' + (cls ? ' class="' + cls + '"' : '') + '><span>' + k + '</span><b>' + v + '</b></div>';
      let h = row(esc(plan.name) + ' (' + perLong(plan.billing) + ')', inr(plan.price)) + (plan.setup ? row("One-time setup", inr(plan.setup)) : "");
      if (g && !g.inclusive) h += (!st8 ? row("GST " + g.rate + "%", '<small>select your state</small>', "co-tax") : same ? row("CGST " + g.rate / 2 + "%", inrP(t.cgst), "co-tax") + row("SGST " + g.rate / 2 + "%", inrP(t.sgst), "co-tax") : row("IGST " + g.rate + "%", inrP(t.igst), "co-tax"));
      h += row("Pay today", inrP(t.total), "co-total");
      if (g && g.inclusive) h += '<p class="co-renew">Includes GST of ' + inrP(t.tax) + (st8 ? (same ? " (CGST + SGST)" : " (IGST)") : "") + '.</p>';
      if (plan.billing !== "one-time") h += '<p class="co-renew">Then ' + inrP(a.total) + per(plan.billing) + (g && !g.inclusive ? " incl. GST" : "") + ', charged automatically until you cancel.</p>';
      $("coSum").innerHTML = h;
      payLabel = "Pay " + inrP(t.total) + " securely"; if (!btn.disabled) btn.textContent = payLabel;
    };
    f.gstin.addEventListener("input", () => { const v = f.gstin.value.toUpperCase().replace(/\s/g, ""); if (/^\d{2}/.test(v) && STATES[v.slice(0, 2)]) { f.state.value = v.slice(0, 2); sum(); } });
    f.state.addEventListener("change", sum);
    sum();
    const close = () => { m.remove(); document.body.classList.remove("co-open"); };
    m.addEventListener("click", e => { if (e.target === m || e.target.closest("[data-co=close]")) close(); });
    m.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    setTimeout(() => f.querySelector("input").focus(), 50);
    const done = (no, status) => {
      f.innerHTML = '<button type="button" class="co-x" data-co="close" aria-label="Close">×</button><div class="co-done"><span class="co-check">✓</span><h2>Payment successful</h2><p>Thank you! Your order number is <b>' + esc(no) + '</b>.</p><p>We\'ve emailed your receipt and our team will contact you shortly to set things up.</p>' +
        (st.whatsapp ? '<a class="btn btn-accent" href="' + esc(waLink("Hi " + st.brand + ", I just bought " + x.name + " (order " + no + ").")) + '" target="_blank" rel="noopener">Message us on WhatsApp</a>' : '') + '<button type="button" class="btn btn-ghost-dark" data-co="close">Close</button></div>';
    };
    f.addEventListener("submit", async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f).entries());
      if (!String(d.name || "").trim()) { out.innerHTML = '<p class="err">Please add your name.</p>'; return; }
      if (String(d.phone || "").replace(/\D/g, "").length < 10) { out.innerHTML = '<p class="err">Please add a valid phone number.</p>'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email || "").trim())) { out.innerHTML = '<p class="err">Please add a valid email for your receipt.</p>'; return; }
      d.gstin = String(d.gstin || "").toUpperCase().replace(/\s/g, "");
      if (d.gstin && !GSTIN_RE.test(d.gstin)) { out.innerHTML = '<p class="err">That GSTIN doesn\'t look right. It has 15 characters, e.g. 23ABCDE1234F1Z5. Leave it empty if you don\'t have one.</p>'; return; }
      if (!d.state) { out.innerHTML = '<p class="err">Please choose your state.</p>'; f.state.focus(); return; }
      btn.disabled = true; btn.textContent = "Opening secure payment…"; out.innerHTML = "";
      try {
        const [r] = await Promise.all([fetch(window.VB_SUPABASE.url + "/functions/v1/store/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ product: x.slug, plan: parsePlans(x.plans).findIndex(p => p.name === plan.name && p.price === plan.price), customer: d }) }), loadRzp()]);
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Couldn't start the payment.");
        const rz = new window.Razorpay({
          key: j.key, name: j.name, description: j.description, image: location.origin + "/assets/brand/apple-touch-icon.png",
          ...(j.mode === "order" ? { order_id: j.order_id, amount: j.amount, currency: j.currency } : { subscription_id: j.subscription_id }),
          prefill: j.prefill, notes: j.notes, theme: { color: "#F7941D" },
          handler: async resp => {
            out.innerHTML = '<p>Confirming your payment…</p>';
            try {
              const v = await fetch(window.VB_SUPABASE.url + "/functions/v1/store/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order_no: j.order_no, ...resp }) });
              const vj = await v.json();
              if (!v.ok) throw new Error(vj.error);
              done(j.order_no, vj.status);
            } catch (err) { out.innerHTML = '<p class="err">' + esc(err.message || "We couldn't confirm the payment.") + '</p>'; btn.disabled = false; btn.textContent = payLabel; }
          },
          modal: { ondismiss: () => { btn.disabled = false; btn.textContent = payLabel; } },
        });
        rz.on("payment.failed", resp => { out.innerHTML = '<p class="err">Payment failed: ' + esc((resp.error && resp.error.description) || "please try again") + '. No money was taken for this attempt.</p>'; });
        rz.open();
      } catch (err) {
        out.innerHTML = '<p class="err">' + esc(err.message) + '</p>'; btn.disabled = false; btn.textContent = payLabel;
      }
    });
  }

  /* ---------- BizCRT: product page (/bizcrt) and home spotlight ---------- */
  const BZ = S.bizcrt || null;
  const BZL = (BZ && BZ.live) || { plans: [], modules: [], addons: [] };
  const bzName = () => (BZ && BZ.name) || "BizCRT";
  const svgI = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const BZ_IC = {
    core: svgI('<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M8.5 11h7M8.5 14h4"/>'),
    kits: svgI('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>'),
    staff: svgI('<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5A5 5 0 0 1 21 19"/>'),
    chatbot_ai: svgI('<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16h5"/>'),
    automation: svgI('<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M9 6h4a3 3 0 0 1 3 3v6"/>'),
    campaigns: svgI('<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>'),
    social: svgI('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>'),
    billing: svgI('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
    inventory: svgI('<path d="M4 6v12M7 6v12M10 6v12M14 6v12M16 6v12M20 6v12"/>'),
    appointments: svgI('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3"/>'),
    forms: svgI('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>'),
    store: svgI('<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>'),
    api: svgI('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12"/>'),
    complaints: svgI('<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/>'),
    events: svgI('<path d="M4 8a2 2 0 0 0 0 4v4h16v-4a2 2 0 0 1 0-4V4H4z"/><path d="M14 4v12"/>'),
  };
  const FEAT = { inbox: "WhatsApp team inbox", contacts: "Contacts", message_builder: "Message builder", catalog: "Product catalogue", business_page: "Business page", quick_setup: "Quick setup", staff: "Staff & attendance", ai: "AI assistant", chatbots: "Chatbot", appointments: "Appointments", billing: "GST bills & quotations", integrations: "IndiaMART, Justdial & Sheets", inventory: "Stock & barcode billing", kits: "Business kit & follow-ups", page_premium: "Premium business page", sms: "SMS automation", social: "Facebook & Instagram", campaigns: "Broadcast campaigns", events: "Events & QR passes", flows: "Flow builder", forms: "Forms + payments", store: "Online store", api: "Developer API & webhooks", complaints: "Complaint desk", leads: "Lead capture rules" };
  const LIMITS = [["agents", "team member"], ["numbers", "WhatsApp number"], ["contacts", "contacts"], ["social_accounts", "social account"]];
  const rp = paise => "₹" + Math.round((paise || 0) / 100).toLocaleString("en-IN");
  // the app stores plan blurbs in Hindi; the site is in English, so use English lines for the standard plans
  const PLAN_EN = { Free: "For testing: 1 number and the basic inbox", Basic: "For small businesses: chatbot, billing, appointments", Pro: "For growing businesses: flows, campaigns, social posts", Enterprise: "For large teams and agencies: everything, API, higher limits" };
  const planBlurb = p => /[\u0900-\u097F]/.test(p.description || "") ? (PLAN_EN[p.name] || "") : (p.description || "");
  const pairs = t => lines(t).map(l => { const i = l.indexOf("|"); return i < 0 ? [l, ""] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
  const fromPlan = () => { const paid = BZL.plans.filter(p => p.price_month_paise > 0); return paid.length ? Math.min(...paid.map(p => p.price_month_paise)) : 0; };
  function appMock() {
    return '<div class="bz-app" aria-hidden="true"><div class="bz-app-bar"><i></i><i></i><i></i><span>' + esc(bzName()) + '</span></div><div class="bz-app-body">' +
      '<nav class="bz-side">' + [["core", "Inbox", 12], ["social", "Leads", 5], ["billing", "Bills", 0], ["staff", "Staff", 0], ["appointments", "Bookings", 3]].map((x, i) => '<span class="' + (i === 0 ? "on" : "") + '">' + BZ_IC[x[0]] + x[1] + (x[2] ? '<b>' + x[2] + '</b>' : '') + '</span>').join("") + '</nav>' +
      '<div class="bz-list">' + [["Priya Salon", "Can I book for Sunday 4 pm?", "hot", "2m"], ["Rahul Traders", "Please send the GST bill", "paid", "8m"], ["Dr. Mehta Clinic", "Thanks, payment done ✓", "", "20m"], ["Ankit (IndiaMART)", "Price for 50 units?", "new", "1h"]].map((c, i) => '<div class="bz-row' + (i === 0 ? " on" : "") + '"><span class="bz-av">' + c[0][0] + '</span><span class="bz-rt"><b>' + c[0] + '</b><small>' + c[1] + '</small></span><span class="bz-rm">' + c[3] + (c[2] ? '<em class="t-' + c[2] + '">' + ({ hot: "Hot lead", paid: "Paid", new: "New" })[c[2]] + '</em>' : '') + '</span></div>').join("") + '</div>' +
      '<div class="bz-chat"><div class="bz-msg in">Can I book for Sunday 4 pm?</div><div class="bz-msg out">Sunday 4:00 pm is free ✅ Confirm your slot?<span class="bz-btns"><i>Confirm</i><i>Other time</i></span></div><div class="bz-msg out pay">Payment link · ₹499<small>UPI · Cards · Netbanking</small></div><div class="bz-msg in">Paid 👍</div></div>' +
      '</div></div>';
  }
  function bizPlans(period) {
    const P = BZL.plans; if (!P.length) return '';
    const priceOf = p => period === "year" ? p.price_year_paise : period === "life" ? p.price_lifetime_paise : p.price_month_paise;
    let prev = [];
    return '<div class="bz-plans" style="--n:' + Math.min(P.length, 4) + '">' + P.map((p, i) => {
      const feats = (p.features || []), extra = feats.filter(f => !prev.includes(f) && FEAT[f]).map(f => FEAT[f]);
      const head = i === 0 || !prev.length ? '' : '<p class="bz-inc">Everything in ' + esc(P[i - 1].name) + ', plus:</p>';
      prev = feats;
      const pr = priceOf(p), save = period === "year" && p.price_month_paise ? Math.round(100 - p.price_year_paise / (p.price_month_paise * 12) * 100) : 0;
      return '<div class="plan bz-plan' + (p.highlight ? " hot" : "") + '">' + (p.highlight ? '<span class="plan-flag">Most popular</span>' : '') +
        '<h3>' + esc(p.name) + '</h3><p class="bz-pdesc">' + esc(planBlurb(p)) + '</p>' +
        '<div class="plan-price"><b>' + (p.is_free ? "₹0" : rp(pr)) + '</b><span>' + (p.is_free ? "forever" : period === "year" ? "per year" : period === "life" ? "one-time" : "per month") + '</span></div>' +
        (save > 0 ? '<p class="plan-setup bz-save">Save ' + save + '% vs monthly</p>' : '<p class="plan-setup">&nbsp;</p>') +
        '<ul class="bz-lim">' + LIMITS.filter(([k]) => p.limits && p.limits[k]).map(([k, lab]) => '<li><b>' + Number(p.limits[k]).toLocaleString("en-IN") + '</b> ' + lab + (p.limits[k] > 1 && !/s$/.test(lab) ? "s" : "") + '</li>').join("") + '</ul>' +
        head + '<ul class="bz-feats">' + extra.slice(0, 9).map(f => '<li>' + TICK1 + '<span>' + esc(f) + '</span></li>').join("") + (extra.length > 9 ? '<li class="more">+ ' + (extra.length - 9) + ' more</li>' : '') + '</ul>' +
        '<a class="btn ' + (p.highlight ? "btn-accent" : "btn-ghost-dark") + ' plan-buy" href="' + esc(safeUrl(BZ.ctaUrl || "#")) + '" target="_blank" rel="noopener" data-bzcta="plan-' + esc(p.name) + '">' + (p.is_free ? "Start free" : p.highlight ? "Start free trial" : "Choose " + esc(p.name)) + '</a></div>';
    }).join("") + '</div>';
  }
  function showBiz(push) {
    if (!BZ) return false;
    const mods = BZL.modules, addons = BZL.addons, hl = pairs(BZ.highlights), steps = pairs(BZ.steps), faqs = pairs(BZ.faqs), who = lines(BZ.whoFor);
    const from = fromPlan();
    $("bizView").innerHTML =
      '<section class="bz-hero"><div class="wrap bz-hero-grid"><div class="bz-copy">' +
        '<a class="back-link" href="/" data-sec="top">← ' + esc(st.brand) + '</a>' +
        '<div class="bz-brand">' + (BZ.logo ? '<img src="' + esc(BZ.logo) + '" alt="' + esc(bzName()) + '" height="40">' : '<span class="bz-mark">' + esc(bzName().slice(0, 2)) + '</span><b>' + esc(bzName()) + '</b>') + '<span class="bz-by">by ' + esc(st.brand) + '</span></div>' +
        '<h1>' + esc(BZ.headline || BZ.tagline) + '</h1><p class="bz-lede">' + esc(BZ.intro) + '</p>' +
        '<div class="offer-ctas"><a class="btn btn-accent" href="' + esc(safeUrl(BZ.ctaUrl || "#")) + '" target="_blank" rel="noopener" data-bzcta="hero">' + esc(BZ.ctaLabel || "Start free trial") + '</a><a class="btn btn-ghost" href="#bzDemo" data-jump="bzDemo">' + esc(BZ.demoLabel || "Book a free demo") + '</a></div>' +
        (BZ.trialNote ? '<p class="bz-note">' + esc(BZ.trialNote) + '</p>' : '') +
        (BZ.loginUrl ? '<a class="bz-login" href="' + esc(safeUrl(BZ.loginUrl)) + '" target="_blank" rel="noopener">' + esc(BZ.loginLabel || "Log in") + ' ↗</a>' : '') +
      '</div><div class="bz-visual">' + (BZ.screenshot ? '<img src="' + esc(BZ.screenshot) + '" alt="' + esc(bzName()) + ' app">' : appMock()) + '</div></div>' +
      '<div class="wrap bz-strip">' + [[mods.length ? mods.length + " modules" : "All-in-one", "inbox to invoices"], [from ? "From " + rp(from) + "/mo" : "Free plan", "free plan to start"], ["Official API", "Meta WhatsApp Cloud API"], ["Hindi + English", "made for India"]].map(x => '<div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>').join("") + '</div></section>' +
      '<div class="wrap bz-body">' +
        (hl.length ? '<section class="bz-hl">' + hl.map(([t, d], i) => '<div><span class="bz-num">0' + (i + 1) + '</span><h3>' + esc(t) + '</h3><p>' + esc(d) + '</p></div>').join("") + '</section>' : '') +
        (mods.length ? '<section id="bzModules"><div class="sec-head"><div><div class="eyebrow">Features</div><h2>Everything your business runs on, in one app</h2></div><p>Switch on what you need today and add more as you grow. Every module works with the WhatsApp inbox and your contacts.</p></div>' +
          '<div class="bz-mods">' + mods.map(m => '<article class="bz-mod' + (m.required ? " core" : "") + '"><span class="bz-ic">' + (BZ_IC[m.key] || BZ_IC.core) + '</span><div><h3>' + esc(m.name_en || m.name) + (m.required ? ' <em>included</em>' : '') + '</h3><p>' + esc(m.description_en || m.description || "") + '</p>' + (m.price_month_paise ? '<small>' + (m.required ? "Base" : "Add for") + ' ' + rp(m.price_month_paise) + '/month</small>' : '') + '</div></article>').join("") + '</div>' +
          (BZ.bundleNote ? '<p class="bz-bundle">💡 ' + esc(BZ.bundleNote) + '</p>' : '') + '</section>' : '') +
        (who.length ? '<section class="bz-who"><h2>Made for</h2><div>' + who.map(w => '<span>' + esc(w) + '</span>').join("") + '</div></section>' : '') +
        (steps.length ? '<section><div class="sec-head"><div><div class="eyebrow">How it works</div><h2>Live in a day, not a month</h2></div><p>No installation. Works in the browser on phone and computer.</p></div><ol class="bz-steps">' + steps.map(([t, d]) => '<li><h3>' + esc(t) + '</h3><p>' + esc(d) + '</p></li>').join("") + '</ol></section>' : '') +
        (BZL.plans.length ? '<section id="bzPricing"><div class="sec-head"><div><div class="eyebrow">Pricing</div><h2>Simple plans. Start free.</h2></div><p>' + esc(BZ.priceNote || "") + '</p></div>' +
          '<div class="seg bz-period" role="group" aria-label="Billing period"><button data-bzp="month" class="on">Monthly</button><button data-bzp="year">Yearly</button>' + (BZL.plans.some(p => p.price_lifetime_paise) ? '<button data-bzp="life">Lifetime</button>' : '') + '</div>' +
          '<div id="bzPlans">' + bizPlans("month") + '</div>' +
          (addons.length ? '<div class="bz-addons"><h3>Need a bit more?</h3><div>' + addons.map(a => '<span><b>' + esc(a.name_en || a.name) + '</b>' + rp(a.price_month_paise) + '/month</span>').join("") + '</div></div>' : '') + '</section>' : '') +
        (BZ.resellerText || BZ.affiliateText ? '<section class="bz-partners">' +
          (BZ.resellerText ? '<div><span class="eyebrow">White label</span><h3>Become a ' + esc(bzName()) + ' reseller</h3><p>' + esc(BZ.resellerText) + '</p><a class="btn btn-small btn-accent" href="#bzDemo" data-jump="bzDemo" data-bzpick="Reseller programme">Apply as reseller</a></div>' : '') +
          (BZ.affiliateText ? '<div><span class="eyebrow">Affiliate</span><h3>Refer and earn</h3><p>' + esc(BZ.affiliateText) + '</p><a class="btn btn-small btn-ghost-dark" href="#bzDemo" data-jump="bzDemo" data-bzpick="Affiliate programme">Join the affiliate programme</a></div>' : '') + '</section>' : '') +
        (faqs.length ? '<section><div class="sec-head"><div><div class="eyebrow">FAQ</div><h2>Questions about ' + esc(bzName()) + '</h2></div><p></p></div><div class="faq">' + faqs.map(([q, a]) => '<details><summary>' + esc(q) + '</summary><p>' + esc(a) + '</p></details>').join("") + '</div></section>' : '') +
        '<section class="contact bz-demo" id="bzDemo"><div class="contact-copy"><div class="eyebrow">Free demo</div><h2>See ' + esc(bzName()) + ' with your own business</h2><p>Share your details and our team will show you the app on a call, set up your WhatsApp number and suggest the right plan.</p>' +
          '<div class="offer-ctas"><a class="btn btn-accent" href="' + esc(safeUrl(BZ.ctaUrl || "#")) + '" target="_blank" rel="noopener" data-bzcta="demo">' + esc(BZ.ctaLabel || "Start free trial") + '</a>' + (st.whatsapp ? '<a class="btn btn-ghost" href="' + esc(waLink("Hi, I want to know more about " + bzName() + ".")) + '" target="_blank" rel="noopener">Ask on WhatsApp</a>' : '') + '</div></div>' +
          '<form class="form" id="bzForm" novalidate><div class="two"><label>Your name<input name="name" autocomplete="name" required></label><label>Phone / WhatsApp<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required></label></div>' +
          '<div class="two"><label><span>Business name <small>optional</small></span><input name="business" autocomplete="organization"></label><label>I want<select name="service" id="bzWant"><option>' + esc(bzName()) + ': free demo</option><option>' + esc(bzName()) + ': setup help</option><option>' + esc(bzName()) + ': Reseller programme</option><option>' + esc(bzName()) + ': Affiliate programme</option></select></label></div>' +
          '<div class="two"><label><span>Business category <small>optional</small></span><select name="business_type">' + typeOptions() + '</select></label><label><span>City <small>optional</small></span><input name="city" autocomplete="address-level2"></label></div>' +
          '<label class="optin"><input type="checkbox" name="opt_in" value="yes"> Send me updates and offers on WhatsApp</label><label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
          '<div><button class="btn btn-accent" type="submit">Book my free demo</button></div><div class="form-out" aria-live="polite"></div></form></section>' +
      '</div>';
    bindLeadForm($("bzForm"), { success: "Thanks! Our team will call you to book your " + bzName() + " demo." });
    $("bizView").onclick = e => {
      const pb = e.target.closest("[data-bzp]");
      if (pb) { $("bizView").querySelectorAll("[data-bzp]").forEach(b => b.classList.toggle("on", b === pb)); $("bzPlans").innerHTML = bizPlans(pb.dataset.bzp); return; }
      const pick = e.target.closest("[data-bzpick]"); if (pick) { const sel = $("bzWant"), o = [...sel.options].find(x => x.value.endsWith(pick.dataset.bzpick)); if (o) sel.value = o.value; }
    };
    showOnly("bizView");
    document.title = bzName() + ": " + (BZ.tagline || "business app") + " | " + st.brand;
    if (push) history.pushState({ biz: 1 }, "", "/bizcrt");
    window.scrollTo(0, 0); stopAuto();
    return true;
  }
  function renderBizSpotlight() {
    const el = $("bizSpot"); if (!el) return;
    if (!BZ || !BZ.showOnHome) { el.innerHTML = ""; return; }
    const from = fromPlan(), mods = BZL.modules.length ? BZL.modules.slice(0, 8) : Object.keys(BZ_IC).slice(0, 8).map(k => ({ key: k, name_en: FEAT[k] || k }));
    el.innerHTML = '<div class="bz-spot"><div class="bz-spot-copy"><div class="bz-brand">' + (BZ.logo ? '<img src="' + esc(BZ.logo) + '" alt="' + esc(bzName()) + '" height="34">' : '<span class="bz-mark">' + esc(bzName().slice(0, 2)) + '</span><b>' + esc(bzName()) + '</b>') + '<span class="bz-by">Our product</span></div>' +
      '<h2>' + esc(BZ.homeHeading || BZ.tagline) + '</h2><p>' + esc(BZ.homeText || BZ.intro) + '</p>' +
      '<div class="bz-chips">' + mods.map(m => '<span>' + (BZ_IC[m.key] || BZ_IC.core) + esc(m.name_en || m.name) + '</span>').join("") + '</div>' +
      '<div class="offer-ctas"><a class="btn btn-accent" href="/bizcrt" data-biz="1">Explore ' + esc(bzName()) + '</a><a class="btn btn-ghost" href="' + esc(safeUrl(BZ.ctaUrl || "#")) + '" target="_blank" rel="noopener" data-bzcta="home">' + esc(BZ.ctaLabel || "Start free trial") + '</a></div>' +
      '<p class="bz-note">' + (from ? 'Free plan available. Paid plans from ' + rp(from) + '/month' : esc(BZ.trialNote || "")) + '</p></div>' +
      '<div class="bz-spot-visual">' + (BZ.screenshot ? '<img src="' + esc(BZ.screenshot) + '" alt="' + esc(bzName()) + ' app" loading="lazy">' : appMock()) + '</div></div>';
  }

  /* ---------- our apps: home suite (#apps), app pages (/apps/slug), slides and legal notes ---------- */
  function isBizApp(a) { return a.page === "/bizcrt" || a.slug === "bizcrt"; }
  function appHref(a) { return isBizApp(a) && S.bizcrt ? "/bizcrt" : a.page && /^\//.test(a.page) ? a.page : "/apps/" + a.slug; }
  function appData(a) { const h = appHref(a); return h === "/bizcrt" ? ' data-biz="1"' : /^\/apps\//.test(h) ? ' data-app="' + esc(a.slug) + '"' : ""; }
  const appColor = a => /^#[0-9a-f]{6}$/i.test(a.color || "") ? a.color : "#F7941D";
  const appMark = (a, cls) => a.logo ? '<img class="ap-logo' + (cls ? " " + cls : "") + '" src="' + esc(a.logo) + '" alt="" loading="lazy">' : '<span class="ap-mark' + (cls ? " " + cls : "") + '" aria-hidden="true">' + esc(a.mark || a.name.slice(0, 2)) + '</span>';
  function appPlans(a) {
    return lines(a.plans).map(l => {
      const [name = "", price = "", period = "", note = "", flag = ""] = l.split("|").map(x => x.trim());
      const num = /^[₹\s\d,.]+$/.test(price) && /\d/.test(price) ? Number(price.replace(/[^\d.]/g, "")) : null;
      return { name, price: num, label: num === null ? (price || "On request") : num === 0 ? "₹0" : inr(num), period, note, hot: /popular|best|hot/i.test(flag) };
    }).filter(p => p.name);
  }
  function appFrom(a) {
    if (isBizApp(a) && BZ) { const f = fromPlan(); return f ? "Free plan · paid from " + rp(f) + "/month" : "Free plan to start"; }
    const ps = appPlans(a), paid = ps.filter(p => p.price > 0), free = ps.some(p => p.price === 0);
    if (!paid.length) return free ? "Free to start" : ps.length ? "Pricing on request" : "";
    const low = paid.reduce((x, y) => (y.price < x.price ? y : x));
    return (free ? "Free to start · " : "") + (paid.length > 1 ? "from " : "") + inr(low.price) + (low.period ? " " + low.period : "");
  }
  // live pictures of each app, drawn in HTML so they follow light and dark
  function appVisual(kind, item) {
    const k = kind === "apps" ? "apps" : kind.slice(4), a = APPS.find(x => x.slug === k) || item || {};
    const v = kind === "apps" ? "apps" : (a.visual || k);
    if (v === "apps") {
      const sig = x => ({
        vividora: '<span class="ap-sig"><span>Reel ready to approve</span><i class="ap-bar"><b style="width:100%"></b></i></span>',
        bizcrt: '<span class="ap-sig"><span>12 new chats today</span><i class="ap-dots">' + "<b></b>".repeat(5) + '</i></span>',
        relay: '<span class="ap-sig"><span>1,840 of 2,400 sent</span><i class="ap-bar"><b style="width:77%"></b></i></span>',
        drishti: '<span class="ap-sig"><span>18 of 20 PCs active</span><i class="ap-grid">' + Array.from({ length: 20 }, (_, i) => '<b' + (i === 6 || i === 15 ? ' class="off"' : '') + '></b>').join("") + '</i></span>',
      })[x.visual] || '<span class="ap-sig"><span>' + esc(x.category || "") + '</span></span>';
      return '<div class="ap-suite-vis">' + APPS.slice(0, 4).map(x => '<div class="ap-tile" style="--app:' + appColor(x) + '">' + appMark(x) + '<b>' + esc(x.name) + '</b><small>' + esc(x.category || "") + '</small>' + sig(x) + '</div>').join("") + '</div>';
    }
    if (v === "bizcrt") return appMock();
    if (v === "vividora") return '<div class="panel ap-vd"><div class="panel-h"><span>Diwali offer video <small>4:12</small></span><span class="pill">Ready to approve</span></div>' +
      '<ol class="vd-steps">' + ["Voice cleaned", "38 silences and retakes cut", "Hindi captions added", "Rendered for YouTube, Shorts and Reels"].map(t => '<li>' + TICK1 + '<span>' + t + '</span></li>').join("") + '</ol>' +
      '<div class="vd-plat">' + ["YouTube 16:9", "Shorts 9:16", "Reels 9:16", "Facebook"].map(t => '<span>' + t + '</span>').join("") + '</div>' +
      '<div class="vd-wa"><p class="in">Your video is ready. Reply <b>ok 4821</b> to publish it.</p><p class="out">ok 4821</p><p class="in sys">Published to 3 platforms ✓</p></div></div>';
    if (v === "relay") return '<div class="panel ap-re"><div class="panel-h"><span>Festive offer campaign <small>3 numbers</small></span><span class="pill live">Sending</span></div>' +
      '<div class="funnel">' + [["Queued", 100, "2,400"], ["Sent", 77, "1,840"], ["Delivered", 75, "1,792"], ["Replied", 9, "214"]].map(r => '<div class="frow"><span>' + r[0] + '</span><span class="bar"><b style="width:' + r[1] + '%"></b></span><span>' + r[2] + '</span></div>').join("") + '</div>' +
      '<div class="re-pace"><span>Safe pace</span><b>1 message every 30 to 60 seconds</b></div>' +
      '<div class="re-api"><code>POST /api/messages</code><span>200 OK</span></div></div>';
    if (v === "drishti") return '<div class="panel ap-dr"><div class="panel-h"><span>Korba office <small>live</small></span><span class="pill live">18 of 20 active</span></div><div class="dr-grid">' +
      [["Neha", "Tally Prime", "on", 1], ["Arjun", "Excel", "on", 2], ["Pooja", "Chrome · GST portal", "on", 3], ["Ravi", "Idle 12 min", "idle", 4], ["Sana", "Outlook", "on", 2], ["Karan", "Offline", "off", 0]].map(c => '<div class="dr-pc"><div class="dr-scr s' + c[3] + '"></div><div class="dr-meta"><i class="dr-dot ' + c[2] + '"></i><b>' + c[0] + '</b><small>' + c[1] + '</small></div></div>').join("") +
      '</div><div class="dr-foot"><span><b>78</b>team score today</span><span><b>9:24</b>average start</span><span class="dr-remote">Remote access</span></div><div class="small-note">Sample dashboard. Names and numbers are illustrative.</div></div>';
    return visual("software", a);
  }
  function renderApps() {
    const el = $("appSuite"); if (!el) return;
    const list = APPS.filter(a => a.showOnHome !== false);
    if (!list.length) { el.innerHTML = ""; return; }
    el.innerHTML = '<div class="ap-tabs" role="tablist" aria-label="Our apps">' + list.map((a, i) => '<button type="button" role="tab" class="ap-tab" id="apTab' + i + '" aria-controls="apPanel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-i="' + i + '" style="--app:' + appColor(a) + '">' + appMark(a) + '<span><b>' + esc(a.name) + '</b><small>' + esc(a.category || "") + '</small></span></button>').join("") + '</div>' +
      '<div class="ap-panel" id="apPanel" role="tabpanel" aria-live="polite"></div>';
    const draw = i => {
      const a = list[i], pts = lines(a.features).slice(0, 4), from = appFrom(a), ext = a.ctaUrl && /^https?:/.test(a.ctaUrl);
      $("apPanel").style.setProperty("--app", appColor(a)); $("apPanel").setAttribute("aria-labelledby", "apTab" + i);
      $("apPanel").innerHTML = '<div class="ap-copy"><div class="ap-meta"><span class="ap-status' + (/live/i.test(a.status) ? " live" : "") + '">' + esc(a.status || "Live") + '</span><span>' + esc(a.category || "") + '</span></div>' +
        '<h3>' + esc(a.tagline) + '</h3><p>' + esc(a.summary) + '</p><ul>' + pts.map(f => '<li>' + TICK1 + '<span>' + esc(f) + '</span></li>').join("") + '</ul>' +
        (from ? '<p class="ap-from">' + esc(from) + '</p>' : '') +
        '<div class="offer-ctas"><a class="btn btn-accent" href="' + esc(appHref(a)) + '"' + appData(a) + '>Explore ' + esc(a.name) + '</a>' +
        (ext ? '<a class="btn btn-ghost" href="' + esc(safeUrl(a.ctaUrl)) + '" target="_blank" rel="noopener">' + esc(a.ctaLabel || "Get started") + '</a>' : '') + '</div></div>' +
        '<div class="ap-vis" aria-hidden="true">' + appVisual("app:" + a.slug, a) + '</div>';
      el.querySelectorAll(".ap-tab").forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
    };
    draw(0);
    el.querySelector(".ap-tabs").addEventListener("click", e => { const b = e.target.closest(".ap-tab"); if (b) draw(+b.dataset.i); });
    el.querySelector(".ap-tabs").addEventListener("keydown", e => {
      const tabs = [...el.querySelectorAll(".ap-tab")], at = tabs.indexOf(document.activeElement); if (at < 0) return;
      const to = e.key === "ArrowRight" || e.key === "ArrowDown" ? at + 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? at - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
      if (to === null) return; e.preventDefault(); const n = (to + tabs.length) % tabs.length; draw(n); tabs[n].focus();
    });
  }
  function showApp(slug, push) {
    const a = APPS.find(x => x.slug === slug);
    if (!a) return false;
    if (isBizApp(a) && BZ) return showBiz(push);
    const plans = appPlans(a), feats = lines(a.features), who = lines(a.whoFor), faqs = pairs(a.faqs), from = appFrom(a);
    const ext = a.ctaUrl && /^https?:/.test(a.ctaUrl), prod = a.product && PRODUCTS.find(x => x.slug === a.product);
    const service = "App: " + a.name;
    const planBtn = (p, i) => {
      const cls = "btn " + (p.hot || plans.length === 1 ? "btn-accent" : "btn-ghost-dark") + " plan-buy";
      if (p.price === 0 && ext) return '<a class="' + cls + '" href="' + esc(safeUrl(a.ctaUrl)) + '" target="_blank" rel="noopener">Start free</a>';
      if (p.price > 0 && prod) return '<a class="' + cls + '" href="/product/' + esc(prod.slug) + '" data-product="' + esc(prod.slug) + '">Buy ' + esc(p.name) + '</a>';
      return '<a class="' + cls + '" href="#appEnq" data-appplan="' + i + '">' + (p.price === null ? "Ask for a quote" : p.price === 0 ? "Get started free" : "Get " + esc(p.name)) + '</a>';
    };
    const POL = [["terms", "Terms"], ["privacy", "Privacy"], ["refunds", "Refunds and cancellation"], ["delivery", "Delivery"]].filter(x => L && a["legal" + x[0][0].toUpperCase() + x[0].slice(1)]);
    $("appView").innerHTML =
      '<section class="prod-hero ap-hero" style="--app:' + appColor(a) + '"><div class="wrap prod-hero-grid"><div class="prod-copy">' +
        '<a class="back-link" href="/#apps" data-sec="apps">← All our apps</a>' +
        '<div class="ap-brand">' + appMark(a, "lg") + '<span><b>' + esc(a.name) + '</b><small>by ' + esc(st.brand) + '</small></span><span class="ap-status' + (/live/i.test(a.status) ? " live" : "") + '">' + esc(a.status || "Live") + '</span></div>' +
        '<h1>' + esc(a.tagline) + '</h1>' + (a.summary ? '<p>' + esc(a.summary) + '</p>' : '') +
        '<div class="offer-ctas">' + (ext ? '<a class="btn btn-accent" href="' + esc(safeUrl(a.ctaUrl)) + '" target="_blank" rel="noopener">' + esc(a.ctaLabel || "Get started") + '</a>' : '<a class="btn btn-accent" href="#appEnq" data-jump="appEnq">' + esc(a.ctaLabel || "Talk to us") + '</a>') +
          (plans.length ? '<a class="btn btn-ghost" href="#appPlans" data-jump="appPlans">See plans and prices</a>' : '') + '</div>' +
        (from ? '<p class="prod-from">' + esc(from) + '</p>' : '') +
      '</div><div class="prod-visual ap-hero-vis" aria-hidden="true">' + (a.screenshot ? '<img src="' + esc(a.screenshot) + '" alt="">' : appVisual("app:" + a.slug, a)) + '</div></div></section>' +
      '<div class="wrap prod-body ap-body" style="--app:' + appColor(a) + '">' +
        (feats.length ? '<section class="prod-feats"><h2>What ' + esc(a.name) + ' does</h2><ul class="offer-points">' + feats.map(f => '<li>' + TICK + '<span>' + esc(f) + '</span></li>').join("") + '</ul></section>' : '') +
        (who.length ? '<section class="bz-who"><h2>Made for</h2><div>' + who.map(w => '<span>' + esc(w) + '</span>').join("") + '</div></section>' : '') +
        (plans.length ? '<section id="appPlans" class="plans-wrap"><div class="sec-head"><div><div class="eyebrow">Pricing</div><h2>Plans and prices</h2></div><p>' + esc(a.priceNote || "") + '</p></div>' +
          '<div class="plans" style="--n:' + Math.min(plans.length, 4) + '">' + plans.map((p, i) => '<div class="plan' + (p.hot ? " hot" : "") + '">' + (p.hot ? '<span class="plan-flag">Most popular</span>' : '') +
            '<h3>' + esc(p.name) + '</h3><div class="plan-price"><b' + (p.price === null ? ' class="txt"' : '') + '>' + esc(p.label) + '</b><span>' + esc(p.period) + '</span></div>' +
            (p.note ? '<p class="plan-note">' + esc(p.note) + '</p>' : '') + planBtn(p, i) + '</div>').join("") + '</div>' +
          '<p class="pay-note"><span class="lock" aria-hidden="true">🔒</span> Pay securely by Razorpay: UPI, cards, netbanking and wallets. You get a GST invoice by email.</p></section>' : '') +
        (faqs.length ? '<section><div class="sec-head"><div><div class="eyebrow">FAQ</div><h2>Questions about ' + esc(a.name) + '</h2></div><p></p></div><div class="faq">' + faqs.map(([q, x]) => '<details><summary>' + esc(q) + '</summary><p>' + esc(x) + '</p></details>').join("") + '</div></section>' : '') +
        (POL.length ? '<section class="ap-pol"><h2>Policies for ' + esc(a.name) + '</h2><p>What applies when you buy or use ' + esc(a.name) + ', on the same pages as the rest of ' + esc(st.brand) + '.</p><div>' + POL.map(x => '<a href="/legal/' + x[0] + '#app-' + esc(a.slug) + '" data-legal="' + x[0] + '" data-legal-hash="app-' + esc(a.slug) + '">' + x[1] + '</a>').join("") + (a.policyUrl ? '<a href="' + esc(safeUrl(a.policyUrl)) + '" target="_blank" rel="noopener">Full ' + esc(a.name) + ' policies ↗</a>' : '') + '</div></section>' : '') +
        '<section class="contact bz-demo" id="appEnq"><div class="contact-copy"><div class="eyebrow">' + esc(a.name) + '</div><h2>' + (plans.some(p => p.price === null) || !plans.length ? "Get a quotation for your business" : "Get " + esc(a.name) + " set up") + '</h2><p>Share your details and our team will call you, answer your questions and send a secure payment link for the plan you choose.</p>' +
          '<div class="offer-ctas">' + (st.whatsapp ? '<a class="btn btn-ghost" href="' + esc(waLink("Hi " + st.brand + ", I want to know more about " + a.name + ".")) + '" target="_blank" rel="noopener">Ask on WhatsApp</a>' : '') + (st.phone ? '<a class="btn btn-ghost" href="tel:' + esc(st.phone.replace(/[^\d+]/g, "")) + '">Call ' + esc(st.phone) + '</a>' : '') + '</div></div>' +
          '<form class="form" id="appForm" novalidate><div class="two"><label>Your name<input name="name" autocomplete="name" required></label><label>Phone / WhatsApp<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required></label></div>' +
          '<div class="two"><label><span>Business name <small>optional</small></span><input name="business" autocomplete="organization"></label><label><span>City <small>optional</small></span><input name="city" autocomplete="address-level2"></label></div>' +
          '<label><span>What do you need? <small>optional</small></span><textarea name="message" rows="3" id="appMsg"></textarea></label>' +
          '<label class="optin"><input type="checkbox" name="opt_in" value="yes"> Send me updates and offers on WhatsApp</label><label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
          '<div><button class="btn btn-accent" type="submit">Send my enquiry</button></div><div class="form-out" aria-live="polite"></div></form></section>' +
      '</div>';
    bindLeadForm($("appForm"), { service, success: "Thanks! Our team will call you about " + a.name + " soon." });
    $("appView").onclick = e => {
      const b = e.target.closest("[data-appplan]"); if (!b) return;
      e.preventDefault(); const p = plans[+b.dataset.appplan];
      $("appMsg").value = "I'm interested in the " + p.name + " plan" + (p.price > 0 ? " (" + p.label + (p.period ? " " + p.period : "") + ")" : "") + ".";
      $("appEnq").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); setTimeout(() => $("appForm").querySelector("input").focus({ preventScroll: true }), 400);
    };
    showOnly("appView");
    document.title = a.name + ": " + (a.category || a.tagline) + " | " + st.brand;
    if (push) history.pushState({ app: slug }, "", "/apps/" + slug);
    window.scrollTo(0, 0); stopAuto();
    return true;
  }
  // product notes on the legal pages: one block per app, linkable as /legal/<page>#app-<slug>
  const LEGAL_KEY = { terms: "legalTerms", privacy: "legalPrivacy", refunds: "legalRefunds", delivery: "legalDelivery" };
  const LEGAL_INTRO = {
    terms: "These terms also apply when you buy or use our own software. The extra terms below apply to each product.",
    privacy: "Our software products handle data in different ways. Here is what each one collects, where it is stored and who controls it.",
    refunds: "Refunds for our software products follow the rules above, with these product-specific terms. Approved refunds go back to the original payment method within 5 to 7 working days.",
    delivery: "All our software is delivered online. Here is how and when each product is activated or installed after payment.",
  };
  function legalApps(slug) {
    const k = LEGAL_KEY[slug], list = k ? APPS.filter(a => a[k]) : [];
    if (!list.length) return "";
    return '<section class="lg-apps" aria-labelledby="lgApps"><h2 id="lgApps">Our software products</h2><p>' + LEGAL_INTRO[slug] + '</p>' +
      '<nav class="lg-toc" aria-label="Products on this page">' + list.map(a => '<a href="#app-' + esc(a.slug) + '" style="--app:' + appColor(a) + '">' + appMark(a, "sm") + esc(a.name) + '</a>').join("") + '</nav>' +
      list.map(a => '<div class="lg-app" id="app-' + esc(a.slug) + '" style="--app:' + appColor(a) + '"><h3>' + appMark(a, "sm") + esc(a.name) + (a.category ? ' <small>' + esc(a.category) + '</small>' : '') + '</h3><div class="article-body">' + mdLite(a[k]) + '</div>' +
        '<p class="lg-app-links"><a href="' + esc(appHref(a)) + '"' + appData(a) + '>About ' + esc(a.name) + '</a>' + (a.policyUrl ? '<a href="' + esc(safeUrl(a.policyUrl)) + '" target="_blank" rel="noopener">Full ' + esc(a.name) + ' policies ↗</a>' : '') + '</p></div>').join("") + '</section>';
  }

  /* ---------- events ---------- */
  document.addEventListener("click", e => {
    const a = e.target.closest("a");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    if (a.dataset.post) { e.preventDefault(); showPost(a.dataset.post, true); return; }
    if (a.dataset.offer) { e.preventDefault(); showOffer(a.dataset.offer, true); return; }
    if (a.dataset.product) { e.preventDefault(); showProduct(a.dataset.product, true); return; }
    if (a.dataset.legal && L) { e.preventDefault(); if (a.dataset.legalHash) history.pushState({ legal: a.dataset.legal }, "", "/legal/" + a.dataset.legal + "#" + a.dataset.legalHash); showLegal(a.dataset.legal, !a.dataset.legalHash); return; }
    if (a.dataset.biz) { e.preventDefault(); showBiz(true); return; }
    if (a.dataset.app) { e.preventDefault(); showApp(a.dataset.app, true); return; }
    if (a.dataset.jump) { e.preventDefault(); const el = document.getElementById(a.dataset.jump); if (el) { el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); const f = el.querySelector("input"); if (f) setTimeout(() => f.focus({ preventScroll: true }), 400); } return; }
    if (a.dataset.sec === "top") { e.preventDefault(); showHome("", true); window.scrollTo(0, 0); return; }
    if (a.dataset.sec || (a.getAttribute("href") || "").startsWith("/#")) {
      e.preventDefault();
      const id = a.dataset.sec || a.getAttribute("href").slice(2);
      if (offHome()) showHome(id, true);
      else { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); history.replaceState({}, "", "/#" + id); }
      if (a.dataset.service) { const o = [...$("fSvc").options].find(x => x.value === a.dataset.service); if (o) $("fSvc").value = o.value; }
      $("nav").classList.remove("open"); $("menuBtn").setAttribute("aria-expanded", "false");
    }
  });
  $("menuBtn").addEventListener("click", () => { const o = $("nav").classList.toggle("open"); $("menuBtn").setAttribute("aria-expanded", o); });
  $("dots").addEventListener("click", e => { const d = e.target.closest(".dot"); if (d) go(+d.dataset.i); });
  $("dots").addEventListener("animationend", e => { if (e.target.closest(".dot.on") && S.slides.length > 1) go(cur + 1); });
  $("prev").addEventListener("click", () => go(cur - 1));
  $("next").addEventListener("click", () => go(cur + 1));
  const hero = heroEl;
  // pause for a mouse resting on the hero or keyboard focus inside it; taps on phones don't pause it
  let kbFocus = false, mouseIn = false;
  hero.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { mouseIn = true; stopAuto(); } });
  hero.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { mouseIn = false; if (!kbFocus) startAuto(); } });
  hero.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) { kbFocus = true; stopAuto(); } });
  hero.addEventListener("focusout", e => { if (!hero.contains(e.relatedTarget)) { kbFocus = false; if (!mouseIn) startAuto(); } });
  hero.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(cur - 1); if (e.key === "ArrowRight") go(cur + 1); });
  let sx = null;
  hero.addEventListener("pointerdown", e => { sx = e.clientX; });
  hero.addEventListener("pointerup", e => { if (sx != null && Math.abs(e.clientX - sx) > 50) go(cur + (e.clientX < sx ? 1 : -1)); sx = null; });
  $("qPrev").addEventListener("click", () => $("quotes").scrollBy({ left: -$("quotes").clientWidth * .8, behavior: "smooth" }));
  $("qNext").addEventListener("click", () => $("quotes").scrollBy({ left: $("quotes").clientWidth * .8, behavior: "smooth" }));
  window.addEventListener("resize", setStepCols);

  /* ---------- boot ---------- */
  renderChrome(); renderHero(); renderSections(); renderOffers(); renderStore(); renderBizSpotlight(); renderApps(); renderWidget();
  if (window.__POST__ && showPost(window.__POST__, false)) { /* article view */ }
  else if (window.__PRODUCT__ && showProduct(window.__PRODUCT__, false)) { /* product page */ }
  else if (window.__BIZ__ && showBiz(false)) { /* BizCRT page */ }
  else if (window.__LEGAL__ && showLegal(window.__LEGAL__, false)) { /* legal page */ }
  else if (window.__APP__ && showApp(window.__APP__, false)) { /* app page */ }
  else if (window.__OFFER__ && showOffer(window.__OFFER__, false)) { /* offer page */ }
  else { startAuto(); startBazaar(); if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) setTimeout(() => el.scrollIntoView(), 50); } }
  // back from a Razorpay payment link
  const qs = new URLSearchParams(location.search);
  if (qs.get("razorpay_payment_link_status")) {
    const paid = qs.get("razorpay_payment_link_status") === "paid", n = document.createElement("div");
    n.className = "pay-note-bar" + (paid ? "" : " bad"); n.setAttribute("role", "status");
    n.innerHTML = paid ? "<b>Payment received. Thank you!</b> Your GST invoice is on its way by email." : "<b>The payment didn't go through.</b> No money was taken. Please try the link again or message us on WhatsApp.";
    document.body.appendChild(n); setTimeout(() => n.remove(), 12000);
    history.replaceState(history.state, "", location.pathname + location.hash);
  }
  // show the page once the brand fonts are in (capped), so headlines don't reflow or flash in a fallback face
  const reveal = () => document.documentElement.classList.remove("vb-boot");
  if (document.fonts && document.fonts.status !== "loaded") Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 700))]).then(reveal); else reveal();
}

if (window.__SITE__) vbStart();
else if (window.VBContent) window.VBContent.load().then(data => { window.__SITE__ = data; vbStart(); }).catch(err => {
  console.error(err);
  const m = document.getElementById("slides");
  document.documentElement.classList.remove("vb-boot");
  if (m) m.innerHTML = '<div class="slide on"><div class="slide-copy"><h1>We\'ll be right back</h1><p>The site couldn\'t load its content. Please refresh the page in a moment.</p></div></div>';
});
