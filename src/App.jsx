import { useEffect, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import Globe from "lucide-react/dist/esm/icons/globe.mjs";
import ChevronDown from "lucide-react/dist/esm/icons/chevron-down.mjs";
import Award from "lucide-react/dist/esm/icons/award.mjs";
import FolderOpen from "lucide-react/dist/esm/icons/folder-open.mjs";
import { LANGS, UI, STAT_VALUES, person, ENTRIES, PROJECTS, CERTS } from "./i18n-data.js";

// Moving photo strip (Embla Carousel + AutoScroll plugin, MIT). Pauses on
// hover and touch, never starts under prefers-reduced-motion.
function Marquee(){
  const reduced = typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [emblaRef] = useEmblaCarousel(
    { loop:true, dragFree:true, align:"start", direction:"ltr" },
    reduced ? [] : [AutoScroll({ speed:1.4, playOnInit:true, stopOnMouseEnter:true, stopOnInteraction:false, stopOnFocusIn:true })]
  );
  return (
    <div className="marquee" ref={emblaRef} id="marquee" role="region">
      <div className="marquee-track">
        {PROJECTS.map((pr)=>(
          <a className="marquee-slide" key={pr.id} href={pr.link} target="_blank" rel="noreferrer">
            <img src={pr.img} alt={pr.name} loading="lazy" width="960" height="600" />
            <span className="marquee-name">{pr.name}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

// The archive page: an editorial file meets a boarding pass. One language
// button switches the whole page between English, Turkish and Arabic
// (Arabic is RTL). Rendering is driven from the data module so the sealed
// JSON is exactly the data on screen.
export default function App() {
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const state = { lang:"en", category:"all", query:"", throughMonth:12 };
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s).replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const t = () => UI[state.lang];
    let liveData = { gh:null, dev:null, ghFail:false, devFail:false, loaded:false };
    let hash = "";

    $("barcode").innerHTML = [3,1,2,1,4,2,1,3,1,1,2,4,1,2,1,3,2,1,4,1,2,1,3,1,2,2,1,4,1,3]
      .map((w)=>'<i style="width:'+w+'px"></i>').join("");

    /* single language button + menu */
    function renderLangMenu(){
      $("langMenu").innerHTML = LANGS.map((l)=>
        '<button type="button" role="menuitemradio" data-lang="'+l.code+'" aria-checked="'+(state.lang===l.code)+'">' +
        "<span>"+esc(l.name)+'</span><span class="code">'+l.short+"</span></button>").join("");
      const cur = LANGS.find((l)=>l.code===state.lang);
      $("langBtnLabel").textContent = cur.name;
      $("langBtn").setAttribute("aria-label", t().langAria + ": " + cur.name);
    }
    function closeLangMenu(){ $("langMenu").hidden = true; $("langBtn").setAttribute("aria-expanded","false"); }
    $("langBtn").addEventListener("click",(e)=>{
      e.stopPropagation();
      const open = $("langMenu").hidden;
      $("langMenu").hidden = !open;
      $("langBtn").setAttribute("aria-expanded", String(open));
    });
    $("langMenu").addEventListener("click",(e)=>{
      const btn = e.target.closest("[data-lang]");
      if(!btn) return;
      setLang(btn.dataset.lang);
      closeLangMenu();
      $("langBtn").focus();
    });
    document.addEventListener("click",(e)=>{ if(!e.target.closest(".lang-wrap")) closeLangMenu(); });
    document.addEventListener("keydown",(e)=>{ if(e.key==="Escape") closeLangMenu(); });

    function setLang(code){
      if(!UI[code]) code = "en";
      state.lang = code;
      const meta = LANGS.find((l)=>l.code===code);
      document.documentElement.lang = code;
      document.documentElement.dir = meta.dir;
      document.title = t().title;
      const first = !state.booted; state.booted = true;
      try{ localStorage.setItem("checked-in-lang", code); }catch(e){}
      renderAll(!first);
    }

    function renderStatic(){
      document.querySelectorAll("[data-t]").forEach((el)=>{
        const v = t()[el.dataset.t];
        if(typeof v === "string") el.innerHTML = v;
      });
      const h1 = document.querySelector(".checked h1");
      if(h1) h1.innerHTML = h1.textContent.trim().split(/\s+/).map((w)=>'<span class="word-mask"><span class="word-in">'+esc(w)+"</span></span>").join(" ");
      $("lede").textContent = t().lede;
      $("pass").setAttribute("aria-label", t().passAria);
      $("statsSection").setAttribute("aria-label", t().statsAria);
      $("cats").setAttribute("aria-label", t().catsAria);
      $("search").placeholder = t().searchPlaceholder;
      $("search").setAttribute("aria-label", t().searchAria);
      $("monthRange").setAttribute("aria-label", t().replayAria);
      $("sealStamp").innerHTML = t().sealStamp;
      $("copyHash").textContent = t().copyHash;
      $("downloadArchive").textContent = t().download;
      if(!hash) $("hash").textContent = t().computing;
    }
    function renderStats(){
      $("statsGrid").innerHTML = STAT_VALUES.map((v,i)=>
        '<div class="stat reveal"><span class="stat-idx">' + String(i+1).padStart(2,"0") + '</span><span class="stat-value">'+esc(v)+'</span>' +
        '<span class="stat-label">'+esc(t().stats[i])+"</span></div>").join("");
    }
    function renderCats(){
      $("cats").innerHTML = Object.keys(t().cats).map((id)=>
        '<button type="button" data-cat="'+id+'" class="'+(state.category===id?"active":"")+
        '" aria-pressed="'+(state.category===id)+'">'+esc(t().cats[id])+"</button>").join("");
    }
    $("cats").addEventListener("click",(e)=>{
      const btn = e.target.closest("[data-cat]");
      if(!btn) return;
      state.category = btn.dataset.cat;
      renderCats(); renderEntries(); observeReveals(); observeStamps(); renderHud();
    });
    $("search").addEventListener("input",(e)=>{ state.query = e.target.value; renderEntries(); observeReveals(); observeStamps(); renderHud(); });
    $("monthRange").addEventListener("input",(e)=>{ state.throughMonth = Number(e.target.value); renderEntries(); observeReveals(); observeStamps(); renderHud(); });

    function visibleEntries(){
      const q = state.query.trim().toLowerCase();
      return ENTRIES.filter((entry)=>{
        if(state.category!=="all" && entry.category!==state.category) return false;
        if(entry.month!==null && entry.month>state.throughMonth) return false;
        if(!q) return true;
        const hay = ["en","tr","ar"].map((l)=>entry[l].title+" "+entry[l].body+" "+entry[l].proof+" "+entry[l].date).join(" ").toLowerCase();
        return hay.includes(q);
      });
    }
    function renderEntries(){
      $("ticks").innerHTML = t().months.map((m,i)=>
        '<span class="'+(i===state.throughMonth-1?"on":"")+'">'+esc(m)+"</span>").join("");
      $("monthLabel").textContent = t().monthsFull[state.throughMonth-1] + " 2026";
      const visible = visibleEntries();
      $("count").innerHTML = t().count(visible.length, ENTRIES.length,
        state.throughMonth<12 ? t().monthsFull[state.throughMonth-1] : null);
      if(!visible.length){
        $("timeline").innerHTML = '<p class="empty serif">'+esc(t().empty)+"</p>";
        return;
      }
      $("timeline").innerHTML = visible.map((entry)=>{
        const idx = ENTRIES.indexOf(entry)+1;
        const c = entry[state.lang];
        return '<article class="entry" data-entry-id="'+entry.id+'">' +
          '<div class="entry-rail"><div class="entry-dot" aria-hidden="true"><span>' + String(idx).padStart(2,"0") + '</span></div>' +
            '<div class="entry-meta-line"><div>' +
              '<div class="entry-no">'+esc(t().entryWord)+' <span class="ltr">'+String(idx).padStart(2,"0")+" / 09</span></div>" +
              '<div class="entry-date">'+esc(c.date)+"</div>" +
            '</div><span class="entry-cat cat-'+entry.category+'">'+esc(t().cats[entry.category])+"</span></div>" +
          "</div>" +
          '<div class="entry-main"><h3>'+esc(c.title)+"</h3>" +
            '<p class="body serif">'+esc(c.body)+"</p>" +
            '<p class="proof"><span class="proof-tag">'+esc(t().proofWord)+"</span><span>"+esc(c.proof)+"</span></p>" +
            (entry.link ? '<p class="entry-link"><a href="'+esc(entry.link)+'">'+esc(entry.linkLabel[state.lang])+" &#8599;</a></p>" : "") +
          "</div>" +
          '<div class="entry-stamp" aria-hidden="true"><span>'+STAMP_CODES[entry.id]+'</span><small>'+esc(t().collected)+'</small></div>' +
          "</article>";
      }).join("");
    }

    function renderLive(){
      if(!liveData.loaded){
        $("githubPanel").innerHTML = '<p class="live-sub">'+esc(t().loading)+"</p>";
        $("devPanel").innerHTML = '<p class="live-sub">'+esc(t().loading)+"</p>";
      } else {
        if(liveData.gh){
          const g = liveData.gh;
          $("githubPanel").innerHTML =
            '<p class="live-big">'+g.public_repos+" <small>"+esc(t().publicRepos)+"</small></p>" +
            '<p class="live-sub">@'+esc(g.login)+" · "+g.followers+" "+esc(t().followers)+"</p>" +
            '<p class="entry-link"><a href="'+esc(g.html_url)+'">'+esc(t().openProfile)+" &#8599;</a></p>";
        } else {
          $("githubPanel").innerHTML = '<p class="live-sub">'+esc(t().unavailable)+"</p>";
        }
        if(liveData.dev){
          const posts = liveData.dev;
          $("devPanel").innerHTML =
            '<p class="live-big">'+posts.length+" <small>"+esc(t().postsIn2026)+"</small></p>" +
            '<ul class="post-list">'+posts.slice(0,4).map((a)=>
              '<li><a href="'+esc(a.url)+'">'+esc(a.title)+"</a></li>").join("")+"</ul>";
        } else {
          $("devPanel").innerHTML = '<p class="live-sub">'+esc(t().unavailable)+"</p>";
        }
      }
      $("liveNote").textContent = (liveData.loaded && liveData.ghFail && liveData.devFail)
        ? t().liveNoteFail : t().liveNote;
    }
    async function loadLive(){
      const [gh,dev] = await Promise.allSettled([
        fetch("https://api.github.com/users/7amed3li").then((r)=>r.ok?r.json():Promise.reject(new Error("gh"))),
        fetch("https://dev.to/api/articles?username=7amed3li&per_page=30").then((r)=>r.ok?r.json():Promise.reject(new Error("dev")))
      ]);
      liveData.loaded = true;
      if(gh.status==="fulfilled") liveData.gh = gh.value; else liveData.ghFail = true;
      if(dev.status==="fulfilled" && Array.isArray(dev.value))
        liveData.dev = dev.value.filter((a)=>(a.published_timestamp||"").startsWith("2026"));
      else liveData.devFail = true;
      renderLive();
    }

    const canonicalArchive = () => JSON.stringify({person, entries:ENTRIES, stats:STAT_VALUES}, null, 2);
    async function seal(){
      try{
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonicalArchive()));
        hash = [...new Uint8Array(digest)].map((b)=>b.toString(16).padStart(2,"0")).join("");
        $("hash").textContent = hash;
        $("copyHash").disabled = false;
      }catch(e){
        $("hash").textContent = t().hashUnavailable;
      }
    }
    $("copyHash").addEventListener("click", async ()=>{
      try{
        await navigator.clipboard.writeText(hash);
        $("copyHash").textContent = t().copied;
        setTimeout(()=>{ $("copyHash").textContent = t().copyHash; },2000);
      }catch(e){}
    });
    $("downloadArchive").addEventListener("click",()=>{
      const url = URL.createObjectURL(new Blob([canonicalArchive()],{type:"application/json"}));
      const a = document.createElement("a");
      a.href = url; a.download = "hamed-2026-archive.json"; a.click();
      URL.revokeObjectURL(url);
    });


    /* ===== v7 central concept: collect the nine passport stamps,
       then generate your own boarding pass to 2027 ===== */
    const STAMP_CODES = {"qr-attendance":"QR · 1,713","graduation":"BSc · 85.42",
      "nodesecure":"OSS · 16 PR","autonodus":"npm · 2.0.1","client-sites":"11 LANG",
      "handover-guard":"AUDIT","pricetruth":"TRACE","writing":"DEV","istanbul":"IST"};
    const stamps = new Set();
    try{ JSON.parse(localStorage.getItem("checked-in-stamps")||"[]")
      .forEach((id)=>{ if(STAMP_CODES[id]) stamps.add(id); }); }catch(e){}
    let soundOn = false, audioCtx = null, celebrated = stamps.size===ENTRIES.length;
    function stampSound(){
      if(!soundOn) return;
      try{
        audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
        const t0 = audioCtx.currentTime;
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(150, t0);
        osc.frequency.exponentialRampToValueAtTime(48, t0+0.16);
        gain.gain.setValueAtTime(0.5, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0+0.2);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t0); osc.stop(t0+0.22);
      }catch(e){}
    }
    function confetti(){
      if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const colors = ["#b3352b","#0d5c55","#c98a12","#1e3a5f","#f0b429"];
      for(let i=0;i<70;i++){
        const bit = document.createElement("i");
        bit.className = "confetti-bit";
        bit.style.background = colors[i%colors.length];
        bit.style.left = (Math.random()*100)+"vw";
        bit.style.animationDelay = (Math.random()*0.5)+"s";
        bit.style.transform = "rotate("+(Math.random()*360)+"deg)";
        document.body.appendChild(bit);
        setTimeout(()=>bit.remove(), 3400);
      }
    }
    function renderHud(){
      $("hudLabel").textContent = t().passport;
      $("hudCount").textContent = t().stampsOf(stamps.size, ENTRIES.length);
      $("hudGate").textContent = stamps.size===ENTRIES.length ? t().gateOpen : t().gateClosed;
      $("passportHud").classList.toggle("complete", stamps.size===ENTRIES.length);
      $("hudBarFill").style.width = (stamps.size/ENTRIES.length*100)+"%";
      $("hudSlots").innerHTML = ENTRIES.map((entry,i)=>
        '<button type="button" class="hud-slot'+(stamps.has(entry.id)?" got":"")+'" data-stamp="'+entry.id+'" '+
        'aria-label="'+esc(entry[state.lang].title)+'">'+String(i+1).padStart(2,"0")+"</button>").join("");
      $("soundToggle").textContent = soundOn ? t().soundOn : t().soundOff;
      $("soundToggle").setAttribute("aria-pressed", String(soundOn));
      document.querySelectorAll(".entry").forEach((el)=>{
        el.classList.toggle("stamped", stamps.has(el.dataset.entryId));
      });
    }
    $("hudSlots").addEventListener("click",(e)=>{
      const btn = e.target.closest("[data-stamp]"); if(!btn) return;
      state.category = "all"; state.query = ""; state.throughMonth = 12;
      $("search").value = ""; $("monthRange").value = 12;
      renderCats(); renderEntries(); observeReveals(); observeStamps(); renderHud();
      const el = document.querySelector('[data-entry-id="'+btn.dataset.stamp+'"]');
      if(el) el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"center" });
    });
    $("soundToggle").addEventListener("click",()=>{
      soundOn = !soundOn; renderHud(); if(soundOn) stampSound();
    });
    let stampIO = null;
    function observeStamps(){
      const els = document.querySelectorAll(".entry:not(.stamped)");
      if(!("IntersectionObserver" in window)){ els.forEach((el)=>collect(el.dataset.entryId)); return; }
      if(!stampIO){
        stampIO = new IntersectionObserver((hits)=>{
          hits.forEach((h)=>{ if(h.isIntersecting){ collect(h.target.dataset.entryId); stampIO.unobserve(h.target); } });
        },{threshold:.32});
      }
      els.forEach((el)=>stampIO.observe(el));
    }
    function collect(id){
      if(!id || stamps.has(id)) { renderHud(); return; }
      stamps.add(id);
      try{ localStorage.setItem("checked-in-stamps", JSON.stringify([...stamps])); }catch(e){}
      stampSound(); renderHud();
      const el = document.querySelector('[data-entry-id="'+id+'"]');
      if(el && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
        gsap.fromTo(el.querySelector(".entry-stamp"),
          { scale:2.3, rotate:-24, opacity:0 },
          { scale:1, rotate:-9, opacity:1, duration:0.4, ease:"power4.in" });
        gsap.fromTo("#passportHud", { y:8 }, { y:0, duration:0.45, ease:"elastic.out(1,0.45)" });
      }
      if(stamps.size===ENTRIES.length && !celebrated){
        celebrated = true; confetti();
        setTimeout(()=>{ const g = $("yourPass");
          if(g) g.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        }, 900);
      }
      drawPass();
    }

    /* boarding pass generator: canvas PNG, share sheet, deep link */
    const passState = { name:"", goal:0, generated:false };
    function seatFor(name){
      let h = 0; const str = (name||"guest").toLowerCase();
      for(let i=0;i<str.length;i++) h = (h*31 + str.charCodeAt(i)) >>> 0;
      return { seat: (1 + h%28) + "ABCDEF"[h%6], gate: "G" + (1 + (h>>4)%9),
               flight: "HM" + (2027) + "-" + String(100 + h%900) };
    }
    function drawPass(){
      const cv = $("passCanvas"); if(!cv) return;
      const ctx = cv.getContext("2d");
      const W = 1200, H = 630, rtl = state.lang==="ar";
      ctx.fillStyle = "#f6f1e7"; ctx.fillRect(0,0,W,H);
      ctx.fillStyle = "#171410"; ctx.fillRect(0,0,W,86);
      ctx.fillStyle = "#f6f1e7"; ctx.font = "700 34px Helvetica, Arial, sans-serif";
      ctx.textAlign = rtl ? "right" : "left";
      ctx.fillText(t().yourPass.toUpperCase(), rtl ? W-48 : 48, 56);
      ctx.textAlign = rtl ? "left" : "right"; ctx.fillStyle = "#f0b429";
      ctx.fillText("2027", rtl ? 48 : W-48, 56);
      ctx.strokeStyle = "#171410"; ctx.lineWidth = 4; ctx.strokeRect(24,110,W-48,H-150);
      ctx.fillStyle = "#0d5c55"; ctx.fillRect(24,110,W-48,74);
      ctx.fillStyle = "#ffffff"; ctx.font = "900 52px Helvetica, Arial, sans-serif";
      ctx.textAlign = "left"; ctx.fillText("2026", 56, 164);
      ctx.textAlign = "right"; ctx.fillText("2027", W-56, 164);
      ctx.textAlign = "center"; ctx.font = "40px Helvetica, Arial, sans-serif";
      ctx.fillText("✈", W/2, 162);
      const name = (passState.name || "...").slice(0,40);
      const info = seatFor(passState.name);
      const rows = [
        [t().passengerWord, name],
        [t().goalWord, t().goals[passState.goal] || t().goals[0]],
        [t().stampsWord, stamps.size + " / " + ENTRIES.length],
        [t().seatWord + " · " + t().gateWord, info.seat + " · " + info.gate + " · " + info.flight]
      ];
      ctx.textAlign = rtl ? "right" : "left";
      rows.forEach((row,i)=>{
        const y = 246 + i*66, x = rtl ? W-64 : 64;
        ctx.fillStyle = "#6f675a"; ctx.font = "700 21px Helvetica, Arial, sans-serif";
        ctx.fillText(String(row[0]).toUpperCase(), x, y);
        ctx.fillStyle = "#171410"; ctx.font = "900 " + (i===0 ? 46 : 33) + "px Helvetica, Arial, sans-serif";
        ctx.fillText(String(row[1]), x, y+40);
      });
      /* stamp ring, filled as stamps are collected */
      ENTRIES.forEach((entry,i)=>{
        const x = 92 + i*94, y = H-62;
        ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI*2);
        if(stamps.has(entry.id)){ ctx.fillStyle = "#b3352b"; ctx.fill(); }
        ctx.strokeStyle = "#b3352b"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = stamps.has(entry.id) ? "#ffffff" : "#b3352b";
        ctx.font = "700 22px Helvetica, Arial, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(String(i+1).padStart(2,"0"), x, y+8);
      });
      ctx.fillStyle = "#171410"; ctx.font = "700 24px Helvetica, Arial, sans-serif";
      ctx.textAlign = rtl ? "left" : "right";
      ctx.fillText("1,713 · 16 PR · 8 projects", rtl ? 48 : W-48, H-52);
    }
    function renderPassForm(){
      $("visitorName").placeholder = t().passNamePh;
      const sel = $("visitorGoal");
      sel.innerHTML = t().goals.map((g,i)=>'<option value="'+i+'">'+esc(g)+"</option>").join("");
      sel.value = String(passState.goal);
      $("visitorName").value = passState.name;
      if(passState.generated){ $("passReady").hidden = false; $("passReady").textContent = t().passReady; $("passActions").hidden = false; }
      drawPass();
    }
    $("visitorName").addEventListener("input",(e)=>{ passState.name = e.target.value; drawPass(); });
    $("visitorGoal").addEventListener("change",(e)=>{ passState.goal = Number(e.target.value); drawPass(); });
    $("generatePass").addEventListener("click",()=>{
      if(!passState.name.trim()){ $("visitorName").focus(); return; }
      passState.generated = true;
      $("passReady").hidden = false; $("passReady").textContent = t().passReady;
      $("passActions").hidden = false;
      drawPass(); stampSound();
      if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        gsap.fromTo("#passCanvas", { rotate:-2.5, scale:.96, opacity:.4 },
          { rotate:0, scale:1, opacity:1, duration:0.7, ease:"back.out(1.6)" });
      const url = new URL(location.href);
      url.searchParams.set("pass", passState.name.trim());
      url.searchParams.set("goal", String(passState.goal));
      history.replaceState(null, "", url);
    });
    $("downloadPass").addEventListener("click",()=>{
      $("passCanvas").toBlob((blob)=>{
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "boarding-pass-2027.png"; a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
      }, "image/png");
    });
    $("sharePass").addEventListener("click", async ()=>{
      const url = new URL(location.href);
      url.searchParams.set("pass", passState.name.trim());
      url.searchParams.set("goal", String(passState.goal));
      try{
        const blob = await new Promise((res)=>$("passCanvas").toBlob(res, "image/png"));
        const file = new File([blob], "boarding-pass-2027.png", { type:"image/png" });
        if(navigator.canShare && navigator.canShare({ files:[file] })){
          await navigator.share({ files:[file], title:t().yourPass, url:url.toString() });
        } else if(navigator.share){
          await navigator.share({ title:t().yourPass, url:url.toString() });
        } else {
          await navigator.clipboard.writeText(url.toString());
        }
      }catch(e){}
    });
    $("copyPassLink").addEventListener("click", async ()=>{
      const url = new URL(location.href);
      url.searchParams.set("pass", passState.name.trim());
      url.searchParams.set("goal", String(passState.goal));
      try{ await navigator.clipboard.writeText(url.toString());
        $("copyPassLink").textContent = t().linkCopied;
        setTimeout(()=>{ $("copyPassLink").textContent = t().copyLink; }, 2000);
      }catch(e){}
    });
    (function passFromUrl(){
      const q = new URLSearchParams(location.search);
      if(q.get("pass")) passState.name = q.get("pass").slice(0,40);
      const g = Number(q.get("goal"));
      if(Number.isInteger(g) && g>=0 && g<5) passState.goal = g;
      if(passState.name){ passState.generated = true; }
    })();

    let revealIO = null;
    function observeReveals(){
      const els = document.querySelectorAll(".entry:not(.in), .live-card:not(.in), .stat:not(.in), .proj-card:not(.in), .cert-card:not(.in)");
      if(window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)){
        els.forEach((el)=>el.classList.add("in")); countStats(); return;
      }
      document.documentElement.classList.add("reveal-on");
      if(!revealIO){
        revealIO = new IntersectionObserver((hits)=>{
          hits.forEach((h)=>{ if(h.isIntersecting){ h.target.classList.add("in"); revealIO.unobserve(h.target);
            if(h.target.classList.contains("stat")) countStats(); } });
        },{threshold:.12, rootMargin:"0px 0px -6% 0px"});
      }
      els.forEach((el)=>revealIO.observe(el));
    }
    const arrowSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
    function renderProjects(){
      $("projGrid").innerHTML = PROJECTS.map((pr,i)=>{
        const c = pr[state.lang];
        return '<article class="proj-card reveal">' +
          '<a class="proj-media" href="'+esc(pr.link)+'" target="_blank" rel="noreferrer" tabindex="-1" aria-hidden="true">' +
            '<img src="'+esc(pr.img)+'" alt="" loading="lazy" width="960" height="600" /></a>' +
          '<div class="proj-body"><div class="proj-top"><span class="proj-no">'+String(i+1).padStart(2,"0")+' / 08</span>' +
            '<span class="proj-tag">'+esc(c.tag)+'</span></div>' +
            '<h3>'+esc(pr.name)+'</h3><p>'+esc(c.desc)+'</p>' +
            '<a class="proj-link" href="'+esc(pr.link)+'" target="_blank" rel="noreferrer">' +
              esc(pr.live ? t().visitSite : t().caseStudy) + arrowSvg + '</a>' +
          '</div></article>';
      }).join("");
      $("marquee").setAttribute("aria-label", t().marqueeAria);
    }
    function renderCerts(){
      $("certGrid").innerHTML = CERTS.map((ct)=>{
        const c = ct[state.lang];
        return '<figure class="cert-card reveal"><img src="'+esc(ct.img)+'" alt="'+esc(c.title)+'" loading="lazy" />' +
          '<figcaption><strong>'+esc(c.title)+'</strong><span>'+esc(c.sub)+'</span></figcaption></figure>';
      }).join("");
    }
    let counted = false;
    function countStats(){
      if(counted) return; counted = true;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.querySelectorAll(".stat-value").forEach((el,i)=>{
        const raw = STAT_VALUES[i];
        const num = parseFloat(raw.replace(/,/g,""));
        const decimals = (raw.split(".")[1]||"").replace(/[^0-9]/g,"").length;
        const suffix = raw.replace(/[0-9.,]/g,"");
        if(reduced || !isFinite(num)){ el.textContent = raw; return; }
        const obj = { v:0 };
        gsap.to(obj, { v:num, duration:1.5, delay:i*0.09, ease:"power3.out",
          onUpdate:()=>{ el.textContent = obj.v.toLocaleString("en-US",
            {minimumFractionDigits:decimals, maximumFractionDigits:decimals}) + suffix; },
          onComplete:()=>{ el.textContent = raw; } });
      });
    }

    let motionReady = false;
    function initMotion(){
      if(motionReady) return; motionReady = true;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if(reduced) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      // Lenis smooth scroll, synced to GSAP ticker. Wheel only, touch stays native.
      const lenis = new Lenis({ lerp:0.09, smoothWheel:true, syncTouch:false });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time)=>lenis.raf(time*1000));
      gsap.ticker.lagSmoothing(0);
      // Hero choreography: split year chars, masked headline words, stamp slam.
      const yearSplit = new SplitText(".year", { type:"chars", charsClass:"year-char" });
      const tl = gsap.timeline({ defaults:{ ease:"power3.out" } });
      tl.from(".file-line span", { y:14, opacity:0, stagger:0.08, duration:0.5 })
        .from(yearSplit.chars, { yPercent:70, opacity:0, rotateX:-70, stagger:0.07, duration:0.85, ease:"back.out(1.5)" }, "-=0.25")
        .from(".checked .word-in", { yPercent:115, rotate:3, stagger:0.09, duration:0.7 }, "-=0.45")
        .fromTo(".stamp", { scale:2.4, rotate:-20, opacity:0 }, { scale:1, rotate:-4, opacity:1, duration:0.42, ease:"power4.in" }, "-=0.2")
        .fromTo(".pass", { x:2 }, { x:0, duration:0.3, ease:"elastic.out(1,0.35)" }, ">")
        .from(".lede", { y:22, opacity:0, duration:0.6 }, "-=0.35")
        .from(".route .stop", { scale:0, opacity:0, stagger:0.16, duration:0.4, ease:"back.out(2.2)" }, "-=0.3")
        .from(".route .leg", { scaleX:0, transformOrigin:"left center", stagger:0.16, duration:0.55, ease:"power2.inOut" }, "<")
        .from(".pass", { y:44, opacity:0, rotate:2.5, duration:0.8 }, "-=0.9");
      // Parallax on scroll.
      gsap.to(".year", { yPercent:14, ease:"none", scrollTrigger:{ trigger:".hero", start:"top top", end:"bottom top", scrub:true } });
      gsap.to(".pass", { y:-26, ease:"none", scrollTrigger:{ trigger:".hero", start:"top top", end:"bottom top", scrub:true } });
      // Section heads and numbers.
      gsap.utils.toArray(".sec-head").forEach((head)=>{
        gsap.from(head.children, { y:26, opacity:0, stagger:0.09, duration:0.65, ease:"power3.out",
          scrollTrigger:{ trigger:head, start:"top 86%", once:true } });
      });
      // Project and certificate cards: staggered batch reveal.
      ScrollTrigger.batch(".proj-card", { start:"top 90%", once:true,
        onEnter:(els)=>gsap.fromTo(els, { y:54, opacity:0, rotate:1.2 }, { y:0, opacity:1, rotate:0, stagger:0.09, duration:0.75, ease:"power3.out", clearProps:"transform" }) });
      ScrollTrigger.batch(".cert-card", { start:"top 90%", once:true,
        onEnter:(els)=>gsap.fromTo(els, { y:60, opacity:0, rotate:-2 }, { y:0, opacity:1, rotate:0, stagger:0.13, duration:0.8, ease:"back.out(1.4)", clearProps:"transform" }) });
      // Timeline dots pop as each entry arrives.
      gsap.utils.toArray(".entry-dot").forEach((dot)=>{
        gsap.from(dot, { scale:0, duration:0.5, ease:"back.out(2.6)",
          scrollTrigger:{ trigger:dot, start:"top 88%", once:true } });
      });
      // Seal stamps itself in, then slowly turns with scroll.
      gsap.fromTo(".seal", { scale:2.1, rotate:-26, opacity:0 },
        { scale:1, rotate:-8, opacity:1, duration:0.5, ease:"power4.in",
          scrollTrigger:{ trigger:".capsule", start:"top 65%", once:true } });
      gsap.to(".seal", { rotate:5, ease:"none",
        scrollTrigger:{ trigger:".capsule", start:"top bottom", end:"bottom top", scrub:true } });
      // Project card tilt following the pointer, flat shadow depth only.
      if(window.matchMedia("(hover:hover) and (pointer:fine)").matches){
        document.querySelectorAll(".proj-card").forEach((card)=>{
          card.addEventListener("pointermove",(e)=>{
            const r = card.getBoundingClientRect();
            const px = (e.clientX-r.left)/r.width - 0.5;
            const py = (e.clientY-r.top)/r.height - 0.5;
            gsap.to(card, { rotateY:px*9, rotateX:-py*9, y:-5, transformPerspective:900, duration:0.35, ease:"power2.out" });
            const img = card.querySelector(".proj-media img");
            if(img) gsap.to(img, { x:px*-12, y:py*-8, scale:1.08, duration:0.35, ease:"power2.out" });
          });
          card.addEventListener("pointerleave",()=>{
            gsap.to(card, { rotateY:0, rotateX:0, y:0, duration:0.55, ease:"elastic.out(1,0.5)" });
            const img = card.querySelector(".proj-media img");
            if(img) gsap.to(img, { x:0, y:0, scale:1, duration:0.55, ease:"power3.out" });
          });
        });
      }
      ScrollTrigger.refresh();
    }
    function renderAll(transition){
      renderLangMenu(); renderStatic(); renderStats(); renderProjects(); renderCerts();
      renderCats(); renderEntries(); renderLive(); observeReveals(); observeStamps(); renderHud(); renderPassForm(); initMotion();
      if(transition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
        gsap.from(".checked .word-in", { yPercent:115, stagger:0.07, duration:0.55, ease:"power3.out" });
        gsap.fromTo(".hero-grid, .stats-grid, #projects .wrap, #entries .wrap",
          { opacity:0.2, y:14 }, { opacity:1, y:0, duration:0.55, stagger:0.05, ease:"power3.out", clearProps:"opacity,transform" });
      }
    }
    (function init(){
      let saved = null;
      try{ saved = localStorage.getItem("checked-in-lang"); }catch(e){}
      const fromHash = (location.hash.match(/lang=(en|tr|ar)/)||[])[1];
      setLang(fromHash || saved || "en");
      loadLive();
      seal();
    })();
  }, []);

  return (
    <>
<header className="topbar">
  <div className="wrap topbar-in">
    <div className="brand">
      <span className="brand-logo"><img src="img/logo-mark-light.webp" alt="Hamed Mohamed logo" width="640" height="427" /></span>
      <span>Hamed Mohamed<small data-t="brandSub"></small></span>
    </div>
    <div className="top-right">
      <nav className="top-links" aria-label="Profiles">
        <a href="https://www.hamedmohamed.dev" data-t="portfolio"></a>
        <a href="https://github.com/7amed3li">GitHub</a>
        <a href="https://dev.to/7amed3li">DEV</a>
      </nav>
      <div className="lang-wrap">
        <button type="button" className="lang-btn" id="langBtn" aria-haspopup="menu" aria-expanded="false" aria-label="Language">
          <Globe size={17} strokeWidth={2.2} aria-hidden="true" />
          <span id="langBtnLabel">English</span>
          <ChevronDown size={14} strokeWidth={2.6} aria-hidden="true" />
        </button>
        <div className="lang-menu" id="langMenu" role="menu" hidden></div>
      </div>
    </div>
  </div>
</header>

<div className="hero">
  <div className="wrap hero-grid">
    <div>
      <p className="file-line"><span data-t="fileNo"></span><span data-t="nineEntries"></span><span data-t="everyNumber"></span></p>
      <p className="year" aria-hidden="true">2026<span className="comma">,</span></p>
      <div className="checked">
        <h1 data-t="h1"></h1>
        <span className="stamp" data-t="stamp"></span>
      </div>
      <p className="lede serif" id="lede"></p>
      <div className="route">
        <span className="stop"><i className="stop-dot"></i><span className="city" data-t="cityMinya"></span></span>
        <span className="leg" aria-hidden="true"></span>
        <span className="stop"><i className="stop-dot"></i><span className="city" data-t="cityTokat"></span></span>
        <span className="leg leg-plane" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M21.5 15.5v-2l-8.5-5V3.2a1.2 1.2 0 0 0-2.4 0v5.3l-8.5 5v2l8.5-2.6v5l-2.3 1.6v1.5l3.5-1 3.5 1v-1.5L13 17.9v-5l8.5 2.6Z" transform="rotate(90 12 12)"/></svg></span>
        <span className="stop"><i className="stop-dot end"></i><span className="city" data-t="cityIstanbul"></span></span>
        <span className="note serif" data-t="routeNote"></span>
      </div>
      <div className="journey-cta">
        <a className="btn journey-btn" href="#entries" data-t="journeyCta"></a>
        <p className="journey-note serif" data-t="journeyNote"></p>
      </div>
    </div>

    <aside className="pass" id="pass" aria-label="Boarding pass">
      <div className="pass-head"><span data-t="passTitle"></span><span data-t="passYear"></span></div>
      <div className="pass-body">
        <div className="pass-route">
          <div><div className="code">TOK</div><div className="place" data-t="placeTokat"></div></div>
          <div className="pass-plane" aria-hidden="true">✈</div>
          <div className="dest"><div className="code">IST</div><div className="place" data-t="placeIstanbul"></div></div>
        </div>
        <div className="pass-fields">
          <div className="field"><label data-t="passenger"></label><span>Hamed Mohamed</span></div>
          <div className="field"><label data-t="handle"></label><span className="ltr">@7amed3li</span></div>
          <div className="field"><label data-t="entriesFiled"></label><span>09</span></div>
          <div className="field"><label data-t="status"></label><span data-t="sealedSha"></span></div>
        </div>
        <div className="perf" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div className="barcode" aria-hidden="true" id="barcode"></div>
        <div className="barcode-no" aria-hidden="true">7 · 2026 · 09</div>
        <div className="pass-foot"><span><span data-t="gate"></span> <b>2027</b></span><span data-t="seat"></span></div>
      </div>
    </aside>
  </div>
</div>

<section className="stats" id="statsSection" aria-label="2026">
  <div className="wrap stats-grid" id="statsGrid"></div>
</section>

<section className="block" id="projects">
  <div className="wrap">
    <div className="sec-head">
      <span className="sec-no">01</span>
      <h2><FolderOpen size={26} strokeWidth={2.2} aria-hidden="true" className="sec-icon" /><span data-t="secProjTitle"></span></h2>
      <p className="serif" data-t="secProjSub"></p>
    </div>
  </div>
  <Marquee />
  <div className="wrap"><div className="proj-grid" id="projGrid"></div></div>
</section>

<section className="block" id="entries">
  <div className="wrap">
    <div className="sec-head">
      <span className="sec-no">02</span>
      <h2 data-t="sec1Title"></h2>
      <p className="serif" data-t="sec1Sub"></p>
    </div>
    <div className="controls" id="controls">
      <div className="control-row">
        <div className="cats" id="cats" role="group"></div>
        <label className="search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
          <input type="search" id="search" />
        </label>
      </div>
      <div className="replay">
        <label className="replay-label" htmlFor="monthRange"><span data-t="replayLabel"></span><strong id="monthLabel"></strong></label>
        <div>
          <input type="range" id="monthRange" min="1" max="12" step="1" value="12" />
          <div className="ticks" id="ticks" aria-hidden="true"></div>
        </div>
      </div>
      <p className="count" role="status" id="count"></p>
    </div>
    <main className="timeline" id="timeline"></main>
  </div>
</section>

<section className="block" id="liveSection">
  <div className="wrap">
    <div className="sec-head">
      <span className="sec-no">03</span>
      <h2 data-t="sec2Title"></h2>
      <p className="serif" data-t="sec2Sub"></p>
    </div>
    <div className="live-grid">
      <div className="live-card">
        <header><span><span className="live-dot"></span>GitHub</span><span className="ltr">@7amed3li</span></header>
        <div className="inner" id="githubPanel"></div>
      </div>
      <div className="live-card">
        <header><span><span className="live-dot"></span>DEV</span><span className="ltr">@7amed3li</span></header>
        <div className="inner" id="devPanel"></div>
      </div>
    </div>
    <p className="live-note serif" id="liveNote"></p>
  </div>
</section>

<section className="block" id="certs">
  <div className="wrap">
    <div className="sec-head">
      <span className="sec-no">04</span>
      <h2><Award size={26} strokeWidth={2.2} aria-hidden="true" className="sec-icon" /><span data-t="secCertTitle"></span></h2>
      <p className="serif" data-t="secCertSub"></p>
    </div>
    <div className="cert-grid" id="certGrid"></div>
  </div>
</section>

<section className="block" id="yourPass">
  <div className="wrap">
    <div className="sec-head">
      <span className="sec-no">05</span>
      <h2 data-t="secPassTitle"></h2>
      <p className="serif" data-t="secPassSub"></p>
    </div>
    <div className="pass-gen">
      <div className="pass-form">
        <label className="pass-field"><span data-t="passName"></span>
          <input type="text" id="visitorName" maxLength="40" autoComplete="name" /></label>
        <label className="pass-field"><span data-t="passGoal"></span>
          <select id="visitorGoal"></select></label>
        <button type="button" className="btn" id="generatePass" data-t="generate"></button>
        <p className="pass-hint serif" data-t="passHint"></p>
        <p className="pass-ready" id="passReady" role="status" hidden></p>
        <div className="pass-actions" id="passActions" hidden>
          <button type="button" className="btn" id="downloadPass" data-t="downloadPass"></button>
          <button type="button" className="btn ghost-dark" id="sharePass" data-t="sharePass"></button>
          <button type="button" className="btn ghost-dark" id="copyPassLink" data-t="copyLink"></button>
        </div>
      </div>
      <div className="pass-preview-wrap">
        <canvas id="passCanvas" width="1200" height="630" aria-label="Boarding pass preview"></canvas>
      </div>
    </div>
  </div>
</section>

<section className="capsule" id="capsuleSection">
  <div className="wrap">
    <div className="sec-head">
      <span className="sec-no">06</span>
      <h2 data-t="sec3Title"></h2>
      <p className="serif" data-t="sec3Sub"></p>
    </div>
    <div className="capsule-grid">
      <div>
        <p className="lead serif" data-t="capsuleLead"></p>
        <div className="seal" aria-hidden="true" id="sealStamp"></div>
      </div>
      <div>
        <div className="hash-box">
          <label htmlFor="hash" data-t="hashLabel"></label>
          <p className="hash" id="hash"></p>
        </div>
        <div className="capsule-actions">
          <button className="btn" id="copyHash" disabled></button>
          <button className="btn ghost" id="downloadArchive"></button>
        </div>
        <p className="capsule-note" data-t="capsuleNote"></p>
      </div>
    </div>
  </div>
</section>

<div className="passport-hud" id="passportHud" role="region" aria-label="Passport">
  <div className="hud-main">
    <span className="hud-label" id="hudLabel"></span>
    <span className="hud-count" id="hudCount"></span>
    <div className="hud-slots" id="hudSlots"></div>
    <span className="hud-gate" id="hudGate"></span>
  </div>
  <div className="hud-bar" aria-hidden="true"><i id="hudBarFill"></i></div>
  <button type="button" className="hud-sound" id="soundToggle" aria-pressed="false"></button>
</div>

<footer>
  <div className="wrap foot-in">
    <p className="serif foot-brand"><span className="foot-logo"><img src="img/logo-mark.webp" alt="" width="640" height="427" /></span><span data-t="footer"></span></p>
    <nav className="foot-links" aria-label="Profiles">
      <a href="https://www.hamedmohamed.dev" data-t="portfolio"></a>
      <a href="https://github.com/7amed3li">GitHub</a>
      <a href="https://dev.to/7amed3li">DEV</a>
    </nav>
  </div>
</footer>
    </>
  );
}
