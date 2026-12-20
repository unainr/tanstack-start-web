import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

// avoids the useLayoutEffect warning during SSR
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// ---------- content ----------

const ICONS = {
	chat: '<path d="M6 1.3C3.2 1.3 1.2 3.1 1.2 5.4c0 1.2.6 2.3 1.6 3l-.4 2 2.1-1.1c.5.1 1 .2 1.5.2 2.8 0 4.8-1.8 4.8-4.1S8.8 1.3 6 1.3z" fill="#fff"/>',
	mic: '<rect x="4.3" y="1" width="3.4" height="6" rx="1.7" fill="#fff"/><path d="M2.6 5.6a3.4 3.4 0 006.8 0M6 9v1.8" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>',
	cal: '<rect x="1.5" y="2.4" width="9" height="8.2" rx="1.8" fill="#fff"/><rect x="3.4" y="1" width="1.4" height="2.8" rx=".7" fill="#fff"/><rect x="7.2" y="1" width="1.4" height="2.8" rx=".7" fill="#fff"/>',
	scissors: '<circle cx="3" cy="9" r="1.6" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="9" cy="9" r="1.6" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M4 7.6L9.5 1.5M8 7.6L2.5 1.5" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>',
	user: '<circle cx="6" cy="4" r="2.2" fill="#fff"/><path d="M1.8 10.6a4.2 4.2 0 018.4 0z" fill="#fff"/>',
	check: '<path d="M2.2 6.4l2.4 2.4 5.2-5.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
} as const;

type Panel = {
	phi: number; // angle on the ring
	arc: number; // how wide the panel is (degrees)
	y: number;
	h: number;
	kind: "card" | "tile" | "drk" | "glass";
	tint?: string;
	icon?: keyof typeof ICONS;
	title?: string;
	sub?: string;
	tile?: number;
};

const PANELS: Panel[] = [
	{ phi: -18.1, arc: 33.5, y: -34.3, h: 84.2, kind: "card", tint: "ic-1", icon: "chat", title: "Chat booking", sub: "Books in a chat." },
	{ phi: -4.9, arc: 29.2, y: 102, h: 74.5, kind: "card", tint: "ic-2", icon: "mic", title: "Voice", sub: "Or just talk." },
	{ phi: 47.3, arc: 38.9, y: 43.6, h: 74.1, kind: "card", tint: "ic-3", icon: "cal", title: "Open slots", sub: "Only real times." },
	{ phi: -41.5, arc: 29.6, y: 86.4, h: 89.7, kind: "tile", tile: 0 },
	{ phi: 44.3, arc: 29, y: 157.6, h: 75.6, kind: "tile", tile: 1 },
	{ phi: -103.8, arc: 24, y: -30, h: 92, kind: "card", tint: "ic-4", icon: "scissors", title: "Menu", sub: "Prices & times." },
	{ phi: 112.6, arc: 20.8, y: -22, h: 90, kind: "drk" },
	{ phi: -105.2, arc: 21, y: 90.9, h: 73, kind: "tile", tile: 2 },
	{ phi: -127.3, arc: 16, y: 72.5, h: 78, kind: "glass" },
	{ phi: 115.5, arc: 25, y: 120, h: 70, kind: "card", tint: "ic-5", icon: "user", title: "Team", sub: "Pick your stylist." },
	{ phi: 150, arc: 22, y: -30, h: 92, kind: "card", tint: "ic-6", icon: "check", title: "Booked", sub: "Instant confirm." },
	{ phi: 178, arc: 26, y: 70, h: 84, kind: "tile", tile: 0 },
	{ phi: -150, arc: 22, y: -25, h: 100, kind: "glass" },
	{ phi: -175, arc: 18, y: 150, h: 50, kind: "glass" },
];

// used when no tile photos are passed in (built from your theme colors)
const TILE_GRADS = [
	"linear-gradient(150deg,color-mix(in oklab,var(--oh-c1) 45%,white),var(--oh-c1))",
	"linear-gradient(150deg,color-mix(in oklab,var(--oh-c2) 45%,white),var(--oh-c2))",
	"linear-gradient(150deg,color-mix(in oklab,var(--oh-c3) 45%,white),var(--oh-c3))",
];

// little stars scattered around the stage: [left, top, size, delay]
const SPARKLES: [number, number, number, number][] = [
	[130, 150, 16, 0],
	[1180, 92, 14, 1.2],
	[1352, 330, 12, 0.6],
	[96, 610, 14, 1.8],
	[1380, 690, 16, 0.9],
];

// How long the chat demo waits on each step before moving on (step 8 = fade out, then loop).
const DEMO_DELAYS = [700, 1400, 900, 1300, 1500, 900, 1200, 4200, 600];

// ---------- styles ----------
// Desktop: a fixed 1440x981 stage scaled to the section width. Below 1100px: a simple stacked layout.

const CSS = `
.oh{
--oh-h1:var(--foreground);--oh-mut:var(--muted-foreground);--oh-card:var(--card);--oh-line:var(--border);
--oh-btn:var(--primary);--oh-btn-fg:var(--primary-foreground);--oh-ghost:var(--card);--oh-ghost-ring:var(--border);
--oh-path:color-mix(in oklab,var(--foreground) 14%,transparent);
--oh-pa:var(--muted);--oh-pb:var(--card);--oh-pc:var(--accent,var(--muted));
--oh-pring:color-mix(in oklab,var(--background) 60%,transparent);
--oh-pt:var(--foreground);--oh-ps:var(--muted-foreground);
--oh-bk:color-mix(in oklab,var(--muted) 85%,var(--background));
--oh-ink:var(--foreground);--oh-cardline:color-mix(in oklab,var(--foreground) 7%,transparent);
--oh-c1:var(--primary);--oh-c2:var(--chart-2,var(--primary));--oh-c3:var(--chart-3,var(--primary));
--oh-c4:var(--chart-4,var(--primary));--oh-c5:var(--chart-5,var(--primary));--oh-c6:var(--chart-1,var(--primary))}
:where(.oh *){box-sizing:border-box;margin:0;padding:0}
.oh{position:relative;width:100%;height:calc(981px * var(--oh-s,1));overflow:hidden}
.oh .oh-stage{position:absolute;left:var(--oh-x,0px);top:0;width:1440px;height:981px;transform:scale(var(--oh-s,1));transform-origin:0 0;font-family:inherit;color:var(--oh-h1);-webkit-font-smoothing:antialiased;line-height:normal;text-align:left;font-weight:400}
.oh a{color:inherit;text-decoration:none}
.oh .abs{position:absolute}

/* background: drifting glow + faint dot grid */
.oh .bg{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.oh .bg::before,.oh .bg::after{content:"";position:absolute;border-radius:50%;filter:blur(90px)}
.oh .bg::before{width:720px;height:720px;left:calc(50% - 820px);top:-140px;background:radial-gradient(circle,color-mix(in oklab,var(--oh-c1) 30%,transparent),transparent 70%);animation:oh-drift 18s ease-in-out infinite alternate}
.oh .bg::after{width:640px;height:640px;left:calc(50% + 140px);top:220px;background:radial-gradient(circle,color-mix(in oklab,var(--oh-c2) 26%,transparent),transparent 70%);animation:oh-drift 22s ease-in-out -6s infinite alternate-reverse}
.oh .bg-grid{position:absolute;inset:0;background-image:radial-gradient(color-mix(in oklab,var(--oh-h1) 16%,transparent) 1px,transparent 1.3px);background-size:26px 26px;-webkit-mask-image:radial-gradient(60% 55% at 50% 40%,#000,transparent 78%);mask-image:radial-gradient(60% 55% at 50% 40%,#000,transparent 78%)}

/* pill above the headline */
.oh .pill{left:0;right:0;margin:0 auto;width:max-content;top:70px;display:flex;align-items:center;gap:9px;padding:7px 15px 7px 12px;border-radius:999px;font-size:14px;font-weight:500;letter-spacing:-.01em;color:var(--oh-h1);background:var(--oh-card);box-shadow:inset 0 0 0 1px var(--oh-line),0 8px 20px -14px rgba(0,0,0,.25)}
.oh .pill i{position:relative;width:8px;height:8px;border-radius:50%;background:var(--oh-c1)}
.oh .pill i::after{content:"";position:absolute;inset:0;border-radius:50%;background:var(--oh-c1);animation:oh-ping 2s cubic-bezier(0,0,.2,1) infinite}

/* headline */
.oh .h1{left:0;right:0;top:128px;text-align:center;color:var(--oh-h1);font-weight:600}
.oh .h1 .l1,.oh .h1 .l2{display:block;font-size:88px;line-height:92px;letter-spacing:-.045em}
.oh .h1 .l2{background:linear-gradient(100deg,var(--oh-btn) 18%,color-mix(in oklab,var(--oh-btn) 45%,white) 45%,var(--oh-btn) 72%);background-size:230% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.oh .sub{left:400px;width:640px;top:336px;text-align:center;font-size:18.5px;line-height:26px;color:var(--oh-mut);letter-spacing:-.01em}
.oh .cta{left:0;right:0;top:412px;display:flex;justify-content:center;gap:16px}
.oh .btn{height:52px;padding:0 28px;border-radius:26px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:17px;font-weight:500;letter-spacing:-.015em;cursor:pointer;white-space:nowrap}
.oh .btn svg{width:13px;height:13px;transition:transform .3s cubic-bezier(.3,1.4,.5,1)}
.oh .go{position:relative;overflow:hidden;background:var(--oh-btn);color:var(--oh-btn-fg);box-shadow:0 10px 24px -12px color-mix(in oklab,var(--oh-btn) 70%,black);transition:transform .25s cubic-bezier(.3,1.4,.5,1),box-shadow .25s}
.oh .go:hover{transform:translateY(-2px);box-shadow:0 16px 30px -12px color-mix(in oklab,var(--oh-btn) 75%,black)}
.oh .go:hover svg{transform:translateX(3px)}
.oh .go::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.4) 50%,transparent 70%);transform:translateX(-130%);animation:oh-sweep 4.8s ease-in-out 2.6s infinite}
.oh .watch{background:var(--oh-ghost);box-shadow:inset 0 0 0 1px var(--oh-ghost-ring),0 6px 18px -12px rgba(0,0,0,.18);transition:transform .25s cubic-bezier(.3,1.4,.5,1)}
.oh .watch:hover{transform:translateY(-2px)}
.oh .watch i{width:22px;height:22px;border-radius:50%;background:var(--oh-btn);display:grid;place-items:center}
.oh .watch i svg{width:8px;height:8px;margin-left:1.5px}

/* soft light under the chat */
.oh .ground{left:470px;top:872px;width:500px;height:120px;background:radial-gradient(closest-side,color-mix(in oklab,var(--oh-c1) 38%,transparent),transparent);filter:blur(12px);pointer-events:none}

/* centre: the chat mock (or a photo) inside its orbit of cards */
.oh .scene{left:0;top:0;width:1440px;height:981px;perspective:1980px;perspective-origin:907px 747px;pointer-events:none}
.oh .world{position:absolute;inset:0;transform-style:preserve-3d}
.oh .man{position:absolute;left:359px;top:462px;width:720px;height:537px;max-width:none;object-fit:contain;transform:translateZ(0)}
.oh .scene .mock{position:absolute;left:549px;top:540px;transform:translateZ(0);translate:calc(var(--oh-px,0) * 8px) calc(var(--oh-py,0) * 6px)}
.oh .ringwrap{position:absolute;left:729px;top:689px;width:0;height:0;transform-style:preserve-3d}
.oh .orb{position:absolute;left:0;top:0;transform-style:preserve-3d;transform:rotateX(calc(15.7deg + var(--oh-py,0) * -2.5deg)) rotateY(calc(var(--oh-px,0) * 5deg)) rotateZ(-2.8deg)}
.oh .spin,.oh .pnl{position:absolute;left:0;top:0;transform-style:preserve-3d}
.oh .path{position:absolute;border-radius:50%;box-shadow:inset 0 0 0 1px var(--oh-path);clip-path:inset(0 0 50% 0)}
.oh .st{position:absolute;overflow:hidden}
.oh .pn{position:absolute;left:0;top:0;border-radius:14px;overflow:hidden}
.oh .pn.glass{background:linear-gradient(100deg,var(--oh-pa),var(--oh-pb) 42%,var(--oh-pc));box-shadow:inset 0 0 0 1px var(--oh-pring),inset 0 -14px 24px rgba(0,0,0,.04)}
.oh .pn.tile{box-shadow:inset 0 0 0 2px rgba(255,255,255,.5)}
.oh .pn.drk{background:linear-gradient(90deg,var(--oh-btn),color-mix(in oklab,var(--oh-btn) 35%,white))}
.oh .pn .ct{position:absolute;inset:0;transition:opacity .35s}
.oh .bk .pn .ct{opacity:0}
.oh .bk .pn,.oh .bk .pn.tile,.oh .bk .pn.drk{background:var(--oh-bk)!important;box-shadow:none}
.oh .pn i{position:absolute;left:20px;top:50%;width:27px;height:27px;margin-top:-13.5px;border-radius:8px;display:grid;place-items:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.55)}
.oh .pn i svg{width:13px;height:13px}
.oh .pn b{position:absolute;left:58px;font-size:19.5px;font-weight:500;letter-spacing:-.025em;color:var(--oh-pt);line-height:20px;white-space:nowrap}
.oh .pn small{position:absolute;left:58px;font-size:10.4px;color:var(--oh-ps);letter-spacing:-.005em;white-space:nowrap}
.oh .ic-1{background:linear-gradient(150deg,color-mix(in oklab,var(--oh-c1) 55%,white),var(--oh-c1))}
.oh .ic-2{background:linear-gradient(150deg,color-mix(in oklab,var(--oh-c2) 55%,white),var(--oh-c2))}
.oh .ic-3{background:linear-gradient(150deg,color-mix(in oklab,var(--oh-c3) 55%,white),var(--oh-c3))}
.oh .ic-4{background:linear-gradient(150deg,color-mix(in oklab,var(--oh-c4) 55%,white),var(--oh-c4))}
.oh .ic-5{background:linear-gradient(150deg,color-mix(in oklab,var(--oh-c5) 55%,white),var(--oh-c5))}
.oh .ic-6{background:linear-gradient(150deg,color-mix(in oklab,var(--oh-c6) 55%,white),var(--oh-c6))}
.oh .lines{left:0;top:0;width:1440px;height:981px;pointer-events:none;overflow:visible}
.oh .lines path{fill:none;stroke:var(--oh-line);stroke-width:1.1}
.oh .lines .pulse{stroke:var(--oh-mut);stroke-width:1.4;stroke-linecap:round;stroke-dasharray:26 600;animation:oh-pulse 5.5s cubic-bezier(.45,0,.3,1) 2.6s infinite both}
.oh .lines .pulse.r{animation-delay:4.4s}

/* chat mock: fixed height, new messages push old ones up */
.oh .mock{width:360px;height:400px;display:flex;flex-direction:column;border-radius:26px;background:var(--oh-card);box-shadow:0 0 0 1px var(--oh-cardline),0 30px 60px -30px color-mix(in oklab,var(--oh-btn) 45%,transparent);overflow:hidden;text-align:left}
.oh .mock-head{flex:none;display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid var(--oh-line)}
.oh .mock-av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--oh-btn)}
.oh .mock-av svg{width:15px;height:15px}
.oh .mock-head b{display:block;font-size:15px;font-weight:600;letter-spacing:-.02em;color:var(--oh-h1)}
.oh .mock-head small{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--oh-mut)}
.oh .mock-head small i{width:7px;height:7px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.5);animation:oh-live 2s ease-out infinite}
.oh .mock-body{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;gap:10px;padding:18px;overflow:hidden;transition:opacity .5s;-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 34px);mask-image:linear-gradient(to bottom,transparent 0,#000 34px)}
.oh .mock-body.fade{opacity:0}
.oh .mock .m{flex:none;max-width:84%;padding:10px 14px;border-radius:18px;font-size:14px;line-height:19px;letter-spacing:-.01em;animation:oh-msg .5s cubic-bezier(.2,.9,.3,1.2) both}
.oh .mock .a{align-self:flex-start;background:var(--oh-pa);color:var(--oh-h1);border-bottom-left-radius:6px}
.oh .mock .u{align-self:flex-end;background:var(--oh-btn);color:var(--oh-btn-fg);border-bottom-right-radius:6px}
.oh .mock .chips{display:flex;gap:6px;margin-top:8px}
.oh .mock .chips i{font-style:normal;font-size:12.5px;font-weight:500;padding:4px 10px;border-radius:999px;background:var(--oh-card);color:var(--oh-h1);box-shadow:inset 0 0 0 1px var(--oh-line);transition:all .3s}
.oh .mock .chips i.on{background:var(--oh-btn);color:var(--oh-btn-fg);box-shadow:none;transform:scale(1.06)}
.oh .mock .typing{display:flex;gap:4px;padding:13px 15px}
.oh .mock .typing span{width:6px;height:6px;border-radius:50%;background:var(--oh-mut);animation:oh-bounce 1s ease-in-out infinite}
.oh .mock .typing span:nth-child(2){animation-delay:.15s}.oh .mock .typing span:nth-child(3){animation-delay:.3s}
.oh .mock .ok{align-self:stretch;max-width:none;display:flex;align-items:center;gap:12px;border-radius:18px;background:color-mix(in oklab,var(--oh-c1) 12%,var(--oh-card));box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--oh-c1) 38%,transparent)}
.oh .mock .ok-ic{position:relative;flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--oh-btn)}
.oh .mock .ok-ic::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 0 color-mix(in oklab,var(--oh-btn) 55%,transparent);animation:oh-ripple 1.6s ease-out .4s 2}
.oh .mock .ok-ic svg{width:14px;height:14px}
.oh .mock .ok-ic path{stroke-dasharray:14;stroke-dashoffset:14;animation:oh-check .5s ease .25s forwards}
.oh .mock .ok b{display:block;font-size:14px;font-weight:600;color:var(--oh-h1)}
.oh .mock .ok small{display:block;font-size:12.5px;color:var(--oh-mut)}
.oh .mock-input{flex:none;display:flex;align-items:center;justify-content:space-between;margin:0 18px 18px;padding:8px 8px 8px 16px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--oh-line);font-size:13px;color:var(--oh-mut)}
.oh .mock-input i{width:26px;height:26px;border-radius:50%;background:var(--oh-btn)}
.oh .mock-m{display:none}

/* floating cards */
.oh .card{position:absolute;border-radius:24px;background:var(--oh-card);box-shadow:0 0 0 1px var(--oh-cardline),0 22px 40px -22px rgba(40,35,25,.28)}
.oh .cardL{left:110px;top:264px;width:201px;height:197px;transform:rotate(-6deg);translate:calc(var(--oh-px,0) * -14px) calc(var(--oh-py,0) * -10px)}
.oh .cardR{left:1137px;top:366px;width:187px;height:185px;transform:rotate(8deg);border-radius:22px;translate:calc(var(--oh-px,0) * -18px) calc(var(--oh-py,0) * -12px)}
.oh .float{position:absolute;inset:0;border-radius:inherit}
.oh .cardL .wave{position:absolute;left:30px;top:31px;width:33px;height:33px;border-radius:50%;background:var(--oh-pa);display:flex;align-items:center;justify-content:center;gap:2.4px}
.oh .wave b{width:2px;border-radius:2px;background:var(--oh-h1);animation:oh-eq 1.2s ease-in-out infinite}
.oh .wave b:nth-child(1){height:5px;animation-delay:-.2s}.oh .wave b:nth-child(2){height:11px;animation-delay:-.5s}.oh .wave b:nth-child(3){height:16px;animation-delay:-.1s}.oh .wave b:nth-child(4){height:11px;animation-delay:-.7s}.oh .wave b:nth-child(5){height:5px;animation-delay:-.35s}
.oh .cardR .chip{position:absolute;left:27px;top:26px;width:33px;height:33px;border-radius:50%;display:grid;place-items:center}
.oh .cardR .chip svg{width:15px;height:15px}
.oh .card h4{position:absolute;font-size:17.5px;line-height:20.5px;font-weight:500;letter-spacing:-.025em;color:var(--oh-h1)}
.oh .card p{position:absolute;font-size:13.5px;line-height:17px;color:var(--oh-mut);letter-spacing:-.01em}
.oh .cardL h4{left:31px;top:83px}.oh .cardL p{left:31px;top:128px}
.oh .cardR h4{left:27px;top:81px}.oh .cardR p{left:25px;top:129px}

/* badge */
.oh .badge{left:1265px;top:165px;width:90px;height:90px;translate:calc(var(--oh-px,0) * -10px) calc(var(--oh-py,0) * -8px)}
.oh .badge .orb{width:90px;height:90px;animation:oh-spin 22s linear infinite}
.oh .badge text{font-family:inherit;font-size:8.6px;font-weight:600;letter-spacing:.2em;fill:var(--oh-ink)}
.oh .badge .star{position:absolute;left:30.5px;top:30.5px;width:29px;height:29px}
.oh .star path,.oh .br-star path{fill:var(--oh-h1)}

/* sparkles */
.oh .sp{opacity:.75;animation:oh-twinkle 3.6s ease-in-out infinite}
.oh .sp path{fill:var(--oh-c1)}

/* corners */
.oh .tl-line{left:84px;top:731px;width:29px;height:2px;background:var(--oh-line);border-radius:1px}
.oh .trusted{left:84px;top:747px;font-size:15.5px;line-height:19.5px;color:var(--oh-mut);letter-spacing:-.01em}
.oh .br-star{left:1271px;top:771px;width:22px;height:24px}
.oh .br-line{left:1224px;top:814px;width:28px;height:2px;background:var(--oh-line);border-radius:1px}
.oh .calm{left:1270px;top:810px;font-size:16.2px;line-height:18.5px;color:var(--oh-mut);letter-spacing:-.01em}

/* motion */
@keyframes oh-rise{from{opacity:0;translate:0 18px;filter:blur(12px)}to{opacity:1;translate:0 0;filter:blur(0)}}
@keyframes oh-head{from{opacity:0;transform:translateY(70px) scale(.96);filter:blur(14px)}to{opacity:1;transform:translateZ(0);filter:none}}
@keyframes oh-popL{from{opacity:0;transform:rotate(-16deg) translate(-30px,20px) scale(.86);filter:blur(8px)}to{opacity:1;transform:rotate(-6deg);filter:none}}
@keyframes oh-popR{from{opacity:0;transform:rotate(18deg) translate(30px,20px) scale(.86);filter:blur(8px)}to{opacity:1;transform:rotate(8deg);filter:none}}
@keyframes oh-floatA{0%,100%{translate:0 0;rotate:0deg}50%{translate:0 -9px;rotate:-1.2deg}}
@keyframes oh-floatB{0%,100%{translate:0 0;rotate:0deg}50%{translate:0 -8px;rotate:1.4deg}}
@keyframes oh-draw{from{stroke-dashoffset:var(--len)}to{stroke-dashoffset:0}}
@keyframes oh-pulse{0%{stroke-dashoffset:26;opacity:0}8%{opacity:1}55%{opacity:1}70%,100%{stroke-dashoffset:-330;opacity:0}}
@keyframes oh-spin{to{transform:rotate(360deg)}}
@keyframes oh-twinkle{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(.7) rotate(45deg)}}
@keyframes oh-eq{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}
@keyframes oh-pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
@keyframes oh-ringin{from{transform:translateY(60px) scale(.72)}to{transform:none}}
@keyframes oh-facein{from{opacity:0}to{opacity:1}}
@keyframes oh-drift{from{transform:translate3d(-40px,0,0) scale(1)}to{transform:translate3d(60px,50px,0) scale(1.15)}}
@keyframes oh-shine{from{background-position:130% 0}to{background-position:-130% 0}}
@keyframes oh-sweep{0%,55%{transform:translateX(-130%)}100%{transform:translateX(130%)}}
@keyframes oh-ping{0%{transform:scale(1);opacity:.7}75%,100%{transform:scale(2.6);opacity:0}}
@keyframes oh-live{0%{box-shadow:0 0 0 0 rgba(34,197,94,.5)}70%,100%{box-shadow:0 0 0 7px rgba(34,197,94,0)}}
@keyframes oh-msg{from{opacity:0;transform:translateY(14px) scale(.94)}to{opacity:1;transform:none}}
@keyframes oh-bounce{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}
@keyframes oh-check{to{stroke-dashoffset:0}}
@keyframes oh-ripple{from{box-shadow:0 0 0 0 color-mix(in oklab,var(--oh-btn) 55%,transparent)}to{box-shadow:0 0 0 12px transparent}}
.oh .pill{animation:oh-rise .8s cubic-bezier(.2,.8,.2,1) .1s both}
.oh .h1 .l1{animation:oh-rise 1s cubic-bezier(.2,.8,.2,1) .25s both}
.oh .h1 .l2{animation:oh-rise 1s cubic-bezier(.2,.8,.2,1) .42s both,oh-shine 7s linear 1.8s infinite}
.oh .sub{animation:oh-rise .9s cubic-bezier(.2,.8,.2,1) .62s both}
.oh .go{animation:oh-rise .8s cubic-bezier(.2,.8,.2,1) .78s both}
.oh .watch{animation:oh-rise .8s cubic-bezier(.2,.8,.2,1) .86s both}
.oh .man,.oh .scene .mock{animation:oh-head 1.5s cubic-bezier(.2,.8,.2,1) .45s both}
.oh .ground{animation:oh-facein 1.6s ease .9s both}
.oh .ringwrap{animation:oh-ringin 1.8s cubic-bezier(.2,.8,.2,1) .7s both}
.oh .st,.oh .path{animation:oh-facein 1.2s ease .9s both}
.oh .cardL{animation:oh-popL 1.1s cubic-bezier(.2,1.25,.35,1) 1.05s both}
.oh .cardR{animation:oh-popR 1.1s cubic-bezier(.2,1.25,.35,1) 1.2s both}
.oh .cardL .float{animation:oh-floatA 6s ease-in-out 2.2s infinite}
.oh .cardR .float{animation:oh-floatB 6.8s ease-in-out 2.6s infinite}
.oh .lines .base{stroke-dasharray:var(--len);animation:oh-draw 1.3s cubic-bezier(.5,0,.2,1) 1.5s both}
.oh .badge{animation:oh-pop .9s cubic-bezier(.2,1.3,.4,1) 1s both}
.oh .badge .star,.oh .br-star{animation:oh-twinkle 4s ease-in-out 2s infinite}
.oh .corner{animation:oh-rise 1s cubic-bezier(.2,.8,.2,1) 1.25s both}
/* reduced motion: show the settled design */
.oh.still *,.oh.still *::before,.oh.still *::after{animation:none!important}
.oh.still .lines .pulse{display:none}
.oh.still .mock .ok-ic path{stroke-dashoffset:0}
@media (prefers-reduced-motion:reduce){.oh *,.oh *::before,.oh *::after{animation:none!important}.oh .mock .ok-ic path{stroke-dashoffset:0}}

/* desktop: wait for the first measurement so there is no flash at the wrong scale */
@media (min-width:1100px){.oh:not([data-ready]) .oh-stage{visibility:hidden}}

/* tablet + phone: simple stacked layout */
@media (max-width:1099px){
.oh{height:auto}
.oh .oh-stage{position:relative;left:0;width:100%;height:auto;transform:none;padding:112px 20px 56px}
.oh .abs.pill,.oh .abs.h1,.oh .abs.sub,.oh .abs.cta{position:static;width:auto}
.oh .abs.pill{width:max-content;margin:0 auto 18px}
.oh .h1 .l1,.oh .h1 .l2{font-size:44px;line-height:48px}
.oh .sub{margin:18px auto 0;max-width:520px;font-size:16px;line-height:24px}
.oh .cta{margin-top:26px;flex-direction:column;align-items:center}
.oh .btn{width:100%;max-width:340px}
.oh .scene,.oh .lines,.oh .card,.oh .badge,.oh .corner,.oh .trusted,.oh .br-star,.oh .calm,.oh .ground,.oh .sp{display:none}
.oh .mock-m{display:block;margin:36px auto 0;width:min(100%,360px)}
.oh .mock-m .mock{width:100%}
}
`;

function panelHtml(p: Panel, W: string, H: number, tileImages: string[]) {
	if (p.kind === "card") {
		return (
			`<div class="pn glass" style="width:${W}px;height:${H}px"><div class="ct">` +
			`<i class="${p.tint}"><svg viewBox="0 0 12 12">${ICONS[p.icon!]}</svg></i>` +
			`<b style="top:${H / 2 - 21}px">${p.title}</b><small style="top:${H / 2 + 4}px">${p.sub}</small></div></div>`
		);
	}
	if (p.kind === "tile") {
		const i = p.tile ?? 0;
		const img = tileImages.length ? tileImages[i % tileImages.length] : "";
		const bg = img ? `url(${img})` : TILE_GRADS[i % TILE_GRADS.length];
		return `<div class="pn tile" style="width:${W}px;height:${H}px;background:${bg} center/cover no-repeat"></div>`;
	}
	return `<div class="pn ${p.kind}" style="width:${W}px;height:${H}px"></div>`;
}

const Arrow = ({ d }: { d: string }) => (
	<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
		<path d={d} />
	</svg>
);

const Typing = () => (
	<p className="m a typing">
		<span />
		<span />
		<span />
	</p>
);

// plays a short booking, one step at a time, then loops
function useChatDemo() {
	const [step, setStep] = useState(0);
	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setStep(7); // show the finished conversation
			return;
		}
		const t = setTimeout(() => setStep((s) => (s + 1) % DEMO_DELAYS.length), DEMO_DELAYS[step]);
		return () => clearTimeout(t);
	}, [step]);
	return step;
}

// decorative preview of the booking chat
function ChatMock({ step }: { step: number }) {
	return (
		<div className="mock" aria-hidden="true">
			<div className="mock-head">
				<span className="mock-av">
					<svg viewBox="0 0 12 12">
						<path d="M6 1l1.5 3.2 3.5.4-2.6 2.4.7 3.5L6 8.7 2.9 10.5l.7-3.5L1 4.6l3.5-.4z" fill="#fff" />
					</svg>
				</span>
				<div>
					<b>AI receptionist</b>
					<small>
						<i /> Online now
					</small>
				</div>
			</div>
			<div className={"mock-body" + (step === 8 ? " fade" : "")}>
				{step >= 1 && <p className="m a">Hi! Which service would you like to book?</p>}
				{step >= 2 && <p className="m u">A haircut, tomorrow afternoon</p>}
				{step === 3 && <Typing />}
				{step >= 4 && (
					<p className="m a">
						Here are the free times:
						<span className="chips">
							<i>2:00</i>
							<i>2:30</i>
							<i className={step >= 5 ? "on" : ""}>3:15</i>
						</span>
					</p>
				)}
				{step >= 5 && <p className="m u">3:15 works</p>}
				{step === 6 && <Typing />}
				{step >= 7 && (
					<div className="m ok">
						<span className="ok-ic">
							<svg viewBox="0 0 12 12" dangerouslySetInnerHTML={{ __html: ICONS.check }} />
						</span>
						<div>
							<b>You're booked!</b>
							<small>Haircut · Tomorrow, 3:15 PM</small>
						</div>
					</div>
				)}
			</div>
			<div className="mock-input">
				<span>Type your message...</span>
				<i />
			</div>
		</div>
	);
}

export interface OrbitHeroProps {
	/** Small pill above the headline. */
	pillText?: string;
	titleLine1?: string;
	titleLine2?: string;
	/** Use "\n" for a line break. */
	subtitle?: string;
	primaryCta?: string;
	primaryHref?: string;
	secondaryCta?: string;
	secondaryHref?: string;
	/** Text on the spinning badge (about 32 characters fits best). */
	badgeText?: string;
	/** Bottom-left note, "\n" for a line break. */
	trustedText?: string;
	/** Bottom-right note, "\n" for a line break. */
	taglineText?: string;
	/** Optional photo for the centre (transparent PNG/WebP cutout, about 720x537). Shows the chat demo if empty. */
	heroImage?: string;
	/** Optional photos for the picture tiles on the ring (theme-colored gradients are used if empty). */
	tileImages?: string[];
	/** Seconds for one full turn of the card ring. */
	ringSeconds?: number;
	className?: string;
}

export function OrbitHero({
	pillText = "AI receptionist for salons",
	titleLine1 = "Bookings handled,",
	titleLine2 = "while you work.",
	subtitle = "An AI receptionist that books appointments by chat or voice,\nso your team can focus on clients, not the phone.",
	primaryCta = "Create your salon",
	primaryHref = "/sign-up",
	secondaryCta = "See how it works",
	secondaryHref = "#how-it-works",
	badgeText = "BOOK ANYTIME • AI RECEPTIONIST •",
	trustedText = "Built for salons,\nbarbershops & spas.",
	taglineText = "Less phone tag.\nMore bookings.",
	heroImage,
	tileImages = [],
	ringSeconds = 46,
	className,
}: OrbitHeroProps) {
	const root = useRef<HTMLElement>(null);
	const spinRef = useRef<HTMLDivElement>(null);
	const tileKey = tileImages.join("|");
	const demoStep = useChatDemo();

	// Scale the 1440px stage to the section width (desktop only).
	useIsoLayoutEffect(() => {
		const el = root.current!;
		const mq = window.matchMedia("(min-width: 1100px)");
		const update = () => {
			const w = el.getBoundingClientRect().width;
			const wide = mq.matches;
			el.style.setProperty("--oh-s", String(wide ? Math.min(1, w / 1440) : 1));
			el.style.setProperty("--oh-x", wide ? `${Math.max(0, (w - 1440) / 2)}px` : "0px");
			el.dataset.ready = "true";
		};
		update();
		const ro = new ResizeObserver(update);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	// Pointer parallax: eases --oh-px / --oh-py (-1..1), only runs while the pointer moves.
	useEffect(() => {
		const el = root.current!;
		const fine = window.matchMedia("(pointer: fine)").matches;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (!fine || reduce) return;

		let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, running = false;
		const tick = () => {
			cx += (tx - cx) * 0.08;
			cy += (ty - cy) * 0.08;
			el.style.setProperty("--oh-px", cx.toFixed(3));
			el.style.setProperty("--oh-py", cy.toFixed(3));
			if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = requestAnimationFrame(tick);
			else running = false;
		};
		const kick = () => {
			if (!running) {
				running = true;
				raf = requestAnimationFrame(tick);
			}
		};
		const onMove = (e: PointerEvent) => {
			const r = el.getBoundingClientRect();
			tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
			ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
			kick();
		};
		const onLeave = () => {
			tx = 0;
			ty = 0;
			kick();
		};
		el.addEventListener("pointermove", onMove);
		el.addEventListener("pointerleave", onLeave);
		return () => {
			cancelAnimationFrame(raf);
			el.removeEventListener("pointermove", onMove);
			el.removeEventListener("pointerleave", onLeave);
		};
	}, []);

	// A ring of curved glass panels around the centre. Each panel is cut into thin vertical strips
	// placed on a cylinder (R) so it bends. The ring is tilted on .orb and seen from below.
	useIsoLayoutEffect(() => {
		const rootEl = root.current!;
		const spin = spinRef.current!;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		rootEl.classList.toggle("still", reduce);

		const R = 339, MAXSTEP = 3.4, SPEED = 360 / ringSeconds, rad = Math.PI / 180;
		spin.innerHTML = "";
		spin.parentNode!.querySelector(".path")?.remove();
		const path = document.createElement("div");
		path.className = "path";
		path.style.cssText = `width:${2 * (R + 3)}px;height:${2 * (R + 3)}px;left:${-(R + 3)}px;top:${-(R + 3)}px;transform:translateY(-52px) rotateX(90deg)`;
		spin.parentNode!.insertBefore(path, spin);

		const panels = PANELS.map((p) => {
			const n = Math.ceil(p.arc / MAXSTEP), d = p.arc / n;
			const W = R * p.arc * rad, slice = W / n, chord = 2 * R * Math.sin((d * rad) / 2) + 1.2;
			const el = document.createElement("div");
			el.className = "pnl";
			let html = "";
			for (let i = 0; i < n; i++) {
				const a = p.phi - p.arc / 2 + d * (i + 0.5);
				html +=
					`<div class="st" style="width:${chord.toFixed(2)}px;height:${p.h}px;left:${(-chord / 2).toFixed(2)}px;top:${p.y - p.h / 2}px;` +
					`transform:rotateY(${a.toFixed(3)}deg) translateZ(${(R * Math.cos((d * rad) / 2)).toFixed(2)}px)">` +
					`<div style="position:absolute;top:0;left:${(-(i * slice) - (chord - slice) / 2).toFixed(2)}px">${panelHtml(p, W.toFixed(1), p.h, tileImages)}</div></div>`;
			}
			el.innerHTML = html;
			spin.appendChild(el);
			return { el, phi: p.phi, back: null as boolean | null };
		});

		const place = (a: number) => {
			spin.style.transform = `rotateY(${a.toFixed(2)}deg)`;
			panels.forEach((p) => {
				const b = Math.cos((p.phi + a) * rad) < 0.02;
				if (b !== p.back) {
					p.back = b;
					p.el.classList.toggle("bk", b);
				}
			});
		};
		place(0);
		if (reduce) return () => path.remove();

		// only animate while the ring is on screen and the desktop layout is active
		const wide = window.matchMedia("(min-width: 1100px)");
		let visible = true;
		const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
		io.observe(rootEl);

		let raf = 0;
		const t0 = performance.now();
		const frame = (now: number) => {
			if (visible && wide.matches) place(((now - t0) / 1000) * SPEED);
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			io.disconnect();
			path.remove();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ringSeconds, tileKey]);

	const lines = (t: string) =>
		t.split("\n").map((l, i) => (
			<span key={i}>
				{i > 0 && <br />}
				{l}
			</span>
		));

	return (
		<section ref={root} className={"oh" + (className ? " " + className : "")}>
			<style>{CSS}</style>

			<div className="bg" aria-hidden="true">
				<div className="bg-grid" />
			</div>

			<div className="oh-stage">
				<p className="abs pill">
					<i />
					{pillText}
				</p>
				<h1 className="abs h1">
					<span className="l1">{titleLine1}</span>
					<span className="l2">{titleLine2}</span>
				</h1>
				<p className="abs sub">{lines(subtitle)}</p>
				<div className="abs cta">
					<a className="btn go" href={primaryHref}>
						{primaryCta} <Arrow d="M1.5 6h9M7 2.5L10.5 6 7 9.5" />
					</a>
					<a className="btn watch" href={secondaryHref}>
						<i>
							<svg viewBox="0 0 8 8">
								<path d="M1 .6v6.8L7 4z" fill="var(--oh-btn-fg)" />
							</svg>
						</i>
						{secondaryCta}
					</a>
				</div>

				{SPARKLES.map(([left, top, size, delay], i) => (
					<svg
						key={i}
						className="abs sp"
						aria-hidden="true"
						viewBox="-12 -12 24 24"
						style={{ left, top, width: size, height: size, animationDelay: `${delay}s` } as CSSProperties}
					>
						<path d="M0-12C.8-3.2 2.4-1.2 12 0C2.4 1.2.8 3.2 0 12C-.8 3.2-2.4 1.2-12 0C-2.4-1.2-.8-3.2 0-12Z" />
					</svg>
				))}

				<svg className="abs lines" viewBox="0 0 1440 981" aria-hidden="true">
					<path className="base" style={{ "--len": "240" } as CSSProperties} d="M219 446C219 520 262 598 420 612" />
					<path className="base" style={{ "--len": "230" } as CSSProperties} d="M1216 548C1214 604 1176 646 1016 662" />
					<path className="pulse" d="M219 446C219 520 262 598 420 612" />
					<path className="pulse r" d="M1216 548C1214 604 1176 646 1016 662" />
				</svg>

				<div className="abs ground" aria-hidden="true" />

				<div className="abs scene" aria-hidden="true">
					<div className="world">
						{heroImage ? <img className="man" src={heroImage} alt="" /> : <ChatMock step={demoStep} />}
						<div className="ringwrap">
							<div className="orb">
								<div className="spin" ref={spinRef} />
							</div>
						</div>
					</div>
				</div>

				{/* left card: voice */}
				<div className="card cardL" aria-hidden="true">
					<div className="float">
						<span className="wave"><b /><b /><b /><b /><b /></span>
						<h4>Bookings made<br />while you work.</h4>
						<p>Your AI receptionist<br />never clocks out.</p>
					</div>
				</div>

				{/* right card: dashboard */}
				<div className="card cardR" aria-hidden="true">
					<div className="float">
						<span className="chip ic-1">
							<svg viewBox="0 0 12 12" dangerouslySetInnerHTML={{ __html: ICONS.cal }} />
						</span>
						<h4>Every booking<br />in one place.</h4>
						<p>See and cancel them<br />from your dashboard.</p>
					</div>
				</div>

				<div className="abs badge" aria-hidden="true">
					<svg className="orb" viewBox="0 0 90 90">
						<defs>
							<path id="oh-circ" d="M45 45m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0" />
						</defs>
						<text>
							<textPath href="#oh-circ" startOffset="0" textLength="222">{badgeText}</textPath>
						</text>
					</svg>
					<svg className="star" viewBox="-15 -15 30 30">
						<path d="M0-15C1-4 3-1.6 13 0C3 1.6 1 4 0 15C-1 4-3 1.6-13 0C-3-1.6-1-4 0-15Z" />
					</svg>
				</div>

				<span className="abs tl-line corner" aria-hidden="true" />
				<p className="abs trusted corner">{lines(trustedText)}</p>

				<svg className="abs br-star" viewBox="-11 -12 22 24" aria-hidden="true">
					<path d="M0-12C.8-3.2 2.4-1.2 10 0C2.4 1.2.8 3.2 0 12C-.8 3.2-2.4 1.2-10 0C-2.4-1.2-.8-3.2 0-12Z" />
				</svg>
				<span className="abs br-line corner" aria-hidden="true" />
				<p className="abs calm corner">{lines(taglineText)}</p>

				{/* phone/tablet version of the chat demo */}
				{!heroImage && (
					<div className="mock-m">
						<ChatMock step={demoStep} />
					</div>
				)}
			</div>
		</section>
	);
}

export default OrbitHero;