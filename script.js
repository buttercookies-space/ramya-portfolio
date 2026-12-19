/* ---------- boot sequence ---------- */
(function(){
  const lines=[
    "[ OK ] power rails stable 3.3V",
    "[ OK ] clock source: 24 MHz",
    "[ OK ] SPI · I2C · UART online",
    "[ OK ] wifi: connected",
    "[ OK ] loading portfolio.elf ...",
    "> hello, world."
  ];
  const el=document.getElementById('bootText'),boot=document.getElementById('boot');
  let i=0;
  const skip=()=>boot.classList.add('done');
  boot.addEventListener('click',skip);
  (function next(){
    if(i>=lines.length){setTimeout(skip,450);return}
    el.textContent+=lines[i++]+"\n";
    setTimeout(next,230);
  })();
})();

/* ---------- typed roles ---------- */
(function(){
  const roles=["embedded firmware","IoT dashboards","mmWave radar sensing","AI on tiny hardware","things that blink on purpose"];
  const t=document.getElementById('typed');
  let r=0,c=0,del=false;
  (function tick(){
    const w=roles[r];
    t.textContent=w.slice(0,c);
    if(!del&&c===w.length){del=true;return setTimeout(tick,1400)}
    if(del&&c===0){del=false;r=(r+1)%roles.length}
    c+=del?-1:1;
    setTimeout(tick,del?35:70);
  })();
})();

/* ---------- oscilloscope ---------- */
(function(){
  const cv=document.getElementById('scope'),ctx=cv.getContext('2d');
  const hero=cv.parentElement;
  let W,H,dpr,freq=2,amp=.6,tf=2,ta=.6,t=0;
  const rF=document.getElementById('rFreq'),rA=document.getElementById('rAmp');
  function resize(){
    dpr=Math.min(devicePixelRatio||1,2);
    W=cv.width=hero.clientWidth*dpr;H=cv.height=hero.clientHeight*dpr;
  }
  resize();addEventListener('resize',resize);
  hero.addEventListener('pointermove',e=>{
    const b=hero.getBoundingClientRect();
    tf=1+((e.clientX-b.left)/b.width)*9;
    ta=.15+(1-(e.clientY-b.top)/b.height)*.85;
  });
  function grid(){
    ctx.strokeStyle='rgba(57,255,176,.07)';ctx.lineWidth=1;
    const s=60*dpr;
    for(let x=0;x<W;x+=s){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
    for(let y=0;y<H;y+=s){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    ctx.strokeStyle='rgba(57,255,176,.16)';
    ctx.beginPath();ctx.moveTo(0,H/2);ctx.lineTo(W,H/2);ctx.stroke();
  }
  function wave(shape,color,alpha,phase,width){
    ctx.beginPath();
    for(let x=0;x<=W;x+=3){
      const p=(x/W)*freq*Math.PI*2+t+phase;
      let v;
      if(shape==='sin')v=Math.sin(p);
      else if(shape==='sq')v=Math.sin(p)>=0?.7:-.7;
      else v=(2/Math.PI)*Math.asin(Math.sin(p));
      const y=H/2+v*amp*H*.32;
      x?ctx.lineTo(x,y):ctx.moveTo(x,y);
    }
    ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=width*dpr;
    ctx.shadowColor=color;ctx.shadowBlur=14*dpr;ctx.stroke();
    ctx.globalAlpha=1;ctx.shadowBlur=0;
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(){
    freq+=(tf-freq)*.06;amp+=(ta-amp)*.06;t+=reduce?0:.03;
    ctx.clearRect(0,0,W,H);grid();
    wave('tri','#d98e3f',.35,1.2,1.5);
    wave('sq','#ffb85c',.25,.4,1.5);
    wave('sin','#39ffb0',.95,0,2.5);
    rF.textContent=freq.toFixed(1);rA.textContent=amp.toFixed(2);
    requestAnimationFrame(frame);
  }
  frame();
})();

/* ---------- count-up + reveal ---------- */
(function(){
  document.querySelectorAll('.sec,.chip,.bom-row,.node').forEach(e=>e.classList.add('reveal'));
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;
    e.target.classList.add('in');
    e.target.querySelectorAll?.('[data-count]').forEach(n=>{
      const to=+n.dataset.count;let v=0;
      const id=setInterval(()=>{n.textContent=++v;if(v>=to)clearInterval(id)},260);
    });
    io.unobserve(e.target);
  }),{threshold:.15});
  document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
})();

/* ---------- UART terminal ---------- */
(function(){
  const body=document.getElementById('termBody'),inp=document.getElementById('termInput');
  const out=(h,c)=>{const d=document.createElement('div');if(c)d.className=c;d.innerHTML=h;body.appendChild(d);body.scrollTop=body.scrollHeight};
  const cmds={
    help:()=>"commands: about  projects  skills  education  certs  contact  clear",
    about:()=>"Ramya R — ECE student (2024–2028) building IoT, embedded & AI hardware.",
    projects:()=>"1. RFID Smart Door Access (PSoC + ESP32)\n2. NOVA – AI Desk Companion (ESP32 + Whisper)\n3. VitalRescue – mmWave Radar Human Detection",
    skills:()=>"C, Java, Python, JS | ESP32, STM32, Arduino, 8051 | React, Node, Express, MongoDB",
    education:()=>"B.E. ECE · Sri Eshwar College · CGPA 7.92 (till 5th sem)\nHSC 84% · SSLC 86.1% (Maharishi Vidya Mandir)",
    certs:()=>"NPTEL: Design Thinking – A Primer\nNPTEL: Computer Architecture and Organization",
    contact:()=>'email: <a href="mailto:ramyarajamani2409@gmail.com">ramyarajamani2409@gmail.com</a>\nphone: +91 9500485623',
    sudo:()=>"nice try. permission denied :)",
    ls:()=>"projects/  skills.bom  resume.pdf  secrets/",
    clear:()=>{body.innerHTML='';return null}
  };
  inp.addEventListener('keydown',e=>{
    if(e.key!=='Enter')return;
    const v=inp.value.trim().toLowerCase();inp.value='';
    if(!v)return;
    out('$ '+v,'me');
    const f=cmds[v];
    const r=f?f():`${v}: command not found. try 'help'`;
    if(r)out(r);
  });
  document.getElementById('term').addEventListener('click',()=>inp.focus());
})();

/* ---------- clock ---------- */
(function(){
  const c=document.getElementById('clock');
  const u=()=>c.textContent=new Date().toLocaleTimeString('en-IN',{hour12:false});
  u();setInterval(u,1000);
})();
