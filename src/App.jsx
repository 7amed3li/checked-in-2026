import { useEffect, useRef } from "react";
import { LANGS, UI, STAT_VALUES, person, ENTRIES } from "./i18n-data.js";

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
      try{ localStorage.setItem("checked-in-lang", code); }catch(e){}
      renderAll();
    }

    function renderStatic(){
      document.querySelectorAll("[data-t]").forEach((el)=>{
        const v = t()[el.dataset.t];
        if(typeof v === "string") el.innerHTML = v;
      });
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
        '<div class="stat"><span class="stat-value">'+esc(v)+'</span>' +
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
      renderCats(); renderEntries();
    });
    $("search").addEventListener("input",(e)=>{ state.query = e.target.value; renderEntries(); });
    $("monthRange").addEventListener("input",(e)=>{ state.throughMonth = Number(e.target.value); renderEntries(); });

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
        return '<article class="entry">' +
          '<div class="entry-rail"><div class="entry-dot" aria-hidden="true"></div>' +
            '<div class="entry-meta-line"><div>' +
              '<div class="entry-no">'+esc(t().entryWord)+' <span class="ltr">'+String(idx).padStart(2,"0")+" / 09</span></div>" +
              '<div class="entry-date">'+esc(c.date)+"</div>" +
            '</div><span class="entry-cat cat-'+entry.category+'">'+esc(t().cats[entry.category])+"</span></div>" +
          "</div>" +
          '<div class="entry-main"><h3>'+esc(c.title)+"</h3>" +
            '<p class="body serif">'+esc(c.body)+"</p>" +
            '<p class="proof"><span class="proof-tag">'+esc(t().proofWord)+"</span><span>"+esc(c.proof)+"</span></p>" +
            (entry.link ? '<p class="entry-link"><a href="'+esc(entry.link)+'">'+esc(entry.linkLabel[state.lang])+" &#8599;</a></p>" : "") +
          "</div></article>";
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

    function renderAll(){
      renderLangMenu(); renderStatic(); renderStats(); renderCats(); renderEntries(); renderLive();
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
      <span className="brand-mark">HM</span>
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
          <span className="globe" aria-hidden="true">🌐</span>
          <span id="langBtnLabel">English</span>
          <span className="chev" aria-hidden="true">▾</span>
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
      <p className="route">
        <span className="city" data-t="cityMinya"></span><span className="arrow">→</span>
        <span className="city" data-t="cityTokat"></span><span className="arrow">→</span>
        <span className="city" data-t="cityIstanbul"></span>
        <span className="note serif" data-t="routeNote"></span>
      </p>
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
        <div className="barcode" aria-hidden="true" id="barcode"></div>
        <div className="pass-foot"><span><span data-t="gate"></span> <b>2027</b></span><span data-t="seat"></span></div>
      </div>
    </aside>
  </div>
</div>

<section className="stats" id="statsSection" aria-label="2026">
  <div className="wrap stats-grid" id="statsGrid"></div>
</section>

<section className="block" id="entries">
  <div className="wrap">
    <div className="sec-head">
      <span className="sec-no">01</span>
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
      <span className="sec-no">02</span>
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

<section className="capsule" id="capsuleSection">
  <div className="wrap">
    <div className="sec-head">
      <span className="sec-no">03</span>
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

<footer>
  <div className="wrap foot-in">
    <p className="serif" data-t="footer"></p>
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
