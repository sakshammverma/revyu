import { chromium } from "@playwright/test"; import QRCode from "qrcode"; import fs from "node:fs";
const out="D:/tmp/render/tex/";
const {modules:m}=QRCode.create("https://revyu.co.in/demo",{errorCorrectionLevel:"M"}); let d=""; for(let y=0;y<m.size;y++)for(let x=0;x<m.size;x++) if(m.data[y*m.size+x]) d+=`M${x} ${y}h1v1h-1z`;
const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:740,height:1050},deviceScaleFactor:2});
const p=await ctx.newPage(); const f64=fs.readFileSync("src/fonts/aneklatin-latin-500_800.woff2").toString("base64");
const html=`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${f64});font-weight:500 800}body{margin:0}</style><div style="position:fixed;inset:0;z-index:99999;background:#fff;font-family:A;color:#14241c;text-align:center;display:flex;flex-direction:column">
<div style="background:#0f3d2c;color:#fff;padding:54px 30px 46px;font-size:74px;font-weight:700;letter-spacing:-.02em;line-height:1">Sharma Sweets</div>
<div style="font-size:43px;font-weight:600;padding:42px 20px 26px">Scan to share your experience</div>
<div style="flex:1;display:flex;justify-content:center;align-items:center"><svg viewBox="0 0 ${m.size} ${m.size}" width="520" height="520" shape-rendering="crispEdges"><path d="${d}" fill="#14241c"/></svg></div>
<div style="font-size:29px;font-weight:500;color:#46574e;padding:26px 0 44px">Works with any phone camera</div></div>`;
await p.setContent(html); await p.waitForTimeout(400); await p.screenshot({path:out+"card.png"});
// phone screens: real product pages, 390x844
const c2=await b.newContext({viewport:{width:320,height:693},deviceScaleFactor:3,isMobile:true,hasTouch:true});
const q=await c2.newPage(); const hide=()=>q.addStyleTag({content:"nextjs-portal{display:none!important}body{padding-top:26px}"});
await q.goto("http://localhost:3217/r/sharma-sweets/review?preview=1"); await hide(); await q.waitForTimeout(900);
await q.screenshot({path:out+"s_rating.png"});
await q.getByRole("button",{name:/Rate 5/}).click(); await q.waitForTimeout(500);
const chips=q.locator('button[aria-pressed]'); const n=await chips.count(); for(const i of [0,2,3]) if(i<n) await chips.nth(i).click(); await q.waitForTimeout(300); await q.screenshot({path:out+"s_tags.png"});
await q.goto("http://localhost:3217/r/sharma-sweets/review?preview=1"); await hide(); await q.waitForTimeout(500);
await q.evaluate(()=>document.querySelectorAll('button[aria-label^="Rate"] path').forEach(e=>{e.setAttribute("fill","var(--star)");e.parentElement.setAttribute("stroke","var(--star)")})); await q.screenshot({path:out+"s_rated.png"});
await b.close();
