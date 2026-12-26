(() => {
  const form = document.querySelector("#beam-form");
  const canvas = document.querySelector("#beam-canvas");
  const ctx = canvas.getContext("2d");
  const fields = Object.fromEntries([...form.querySelectorAll("[name]")].map(el => [el.name, el]));
  const message = document.querySelector("#message");
  const state = { zoom: 1, panX: 0, panY: 0, panEnabled: false, calculated: false, samples: null };
  const palette = { ink: "#20332a", muted: "#78877c", line: "#dce5de", blue: "#286bc0", green: "#23815c", red: "#c34c42", purple: "#7654a3" };
  const numericNames = ["depth", "width", "length", "pLoad", "pLocation", "wLoad", "torque", "tLocation", "selfWeight"];

  function values() {
    return { depth: +fields.depth.value || 0, width: +fields.width.value || 0, length: +fields.length.value || 0,
      pLoad: +fields.pLoad.value || 0, pLocation: +fields.pLocation.value || 0, wLoad: +fields.wLoad.value || 0,
      torque: +fields.torque.value || 0, tLocation: +fields.tLocation.value || 0,
      selfWeight: +fields.selfWeight.value || 0, support: fields.support.value };
  }
  function clearResults() { state.calculated = false; state.samples = null; }
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr)), h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function line(x1,y1,x2,y2,color=palette.ink,width=1) { ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke(); }
  function label(text,x,y,color=palette.muted,size=9,align="left") { ctx.fillStyle=color;ctx.font=`${size}px ${size<9?"ui-monospace,Consolas,monospace":"Segoe UI,Arial,sans-serif"}`;ctx.textAlign=align;ctx.fillText(text,x,y); }
  function arrow(x1,y1,x2,y2,color) {
    line(x1,y1,x2,y2,color,1.5); const a=Math.atan2(y2-y1,x2-x1), r=7;
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-r*Math.cos(a-.5),y2-r*Math.sin(a-.5));ctx.lineTo(x2-r*Math.cos(a+.5),y2-r*Math.sin(a+.5));ctx.closePath();ctx.fill();
  }
  function title(text,x,y) { label(text,x,y,palette.ink,10); }
  function drawSection(v) {
    title("BEAM CROSS-SECTION",14,18);
    const d=v.depth||100,w=v.width||100,scale=Math.min(92/d,Math.max(65,Math.min(170,canvas.clientWidth*.26))/w);
    const bw=Math.max(18,w*scale),bh=Math.max(12,d*scale),cx=canvas.clientWidth*.5,top=31;
    ctx.fillStyle="#d7ebdf";ctx.strokeStyle="#397b57";ctx.lineWidth=1.5;ctx.fillRect(cx-bw/2,top,bw,bh);ctx.strokeRect(cx-bw/2,top,bw,bh);
    label(`Depth ${fmt(v.depth)} mm`,cx+bw/2+10,top+bh/2+3,palette.ink,9);
    label(`Width ${fmt(v.width)} mm`,cx,top+bh+15,palette.ink,9,"center");
    if(!v.depth||!v.width)label("Enter dimensions to scale the section",14,top+105,palette.muted,8);
  }
  function drawSupport(x,y,support) {
    ctx.strokeStyle=palette.ink;ctx.lineWidth=1.5;
    if(support==="f") { line(x,y-18,x,y+15,palette.ink,2); for(let yy=y-16;yy<y+14;yy+=6){line(x-8,yy+4,x,yy,palette.ink,1);line(x,yy,x+8,yy+4,palette.ink,1);} }
    else { ctx.fillStyle="#d8e2db";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-10,y+15);ctx.lineTo(x+10,y+15);ctx.closePath();ctx.fill();ctx.stroke();line(x-14,y+16,x+14,y+16,palette.ink,1); }
  }
  function drawBeam(v,top) {
    title(`LONGITUDINAL VIEW · ${v.support==="f"?"FIXED":"SIMPLY SUPPORTED"}`,14,top+15);
    const left=48,right=canvas.clientWidth-42,y=top+84,span=Math.max(1,right-left);line(left,y,right,y,palette.ink,2);
    drawSupport(left,y,v.support);drawSupport(right,y,v.support);
    const xpos=pos=>left+(v.length>0?Math.max(0,Math.min(v.length,pos))/v.length:.5)*span;
    if(v.wLoad){label(`w = ${fmt(v.wLoad)} kN/m`,left,y-52,palette.blue,8);for(let i=0;i<=8;i++){const x=left+span*i/8;v.wLoad>0?arrow(x,y-40,x,y-20,palette.blue):arrow(x,y-20,x,y-40,palette.blue);}}
    if(v.pLoad){const x=xpos(v.pLocation),fromY=v.pLoad>0?y-48:y-5,toY=v.pLoad>0?y-5:y-48;arrow(x,fromY,x,toY,palette.red);label(`P ${fmt(v.pLoad)} kN @ ${fmt(v.pLocation)} mm`,Math.min(x+8,right-5),v.pLoad>0?y-51:y-51,palette.red,8);}
    if(v.torque){const x=xpos(v.tLocation);ctx.strokeStyle=palette.purple;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,11,.3,5.2);ctx.stroke();arrow(x+9,y-6,x+12,y-1,palette.purple);label(`T ${fmt(v.torque)} kNm @ ${fmt(v.tLocation)} mm`,Math.min(x+17,right-8),y+20,palette.purple,8);}
    line(left,y+25,right,y+25,"#8b9b8f",1);line(left,y+21,left,y+29,"#8b9b8f");line(right,y+21,right,y+29,"#8b9b8f");label("0 mm",left,y+40,palette.muted,8);label(`${fmt(v.length)} mm`,right,y+40,palette.muted,8,"right");
  }
  function moment(v,x) {
    const self=-v.selfWeight*v.depth*.001*v.width*.001,pl=-v.pLoad,udl=-v.wLoad,L=v.length*.001,X=x*.001;
    const reaction=(1.6*pl*(v.length-v.pLocation)*.001+(1.6*udl+1.2*self)*L*L/2)/L;
    const loadMoment=x<v.pLocation?0:1.6*pl*(x-v.length/2)*.001,dist=(1.6*udl+1.2*self)*X*X/2;
    if(v.support==="f") {
      const mw=-(1.6*udl+1.2*self)*L*L/12,mp1=-1.6*pl*v.pLocation*.001*((v.length-v.pLocation)*.001)**2/L**2,mp2=-1.6*pl*(v.pLocation*.001)**2*(v.length-v.pLocation)*.001/L**2;
      const slope=x<v.pLocation?(mp2-mp1)*x*.001/v.length*.001:(mp2-mp1)*X/L;
      return -mw-mp1-slope-reaction*X+loadMoment+dist;
    }
    return -reaction*X+loadMoment+dist;
  }
  function shear(v,x) {
    const self=v.selfWeight*v.depth*.001*v.width*.001,pl=-v.pLoad,udl=-v.wLoad,L=v.length*.001,X=x*.001;
    const reaction=(1.6*pl*(v.length-v.pLocation)*.001+(1.6*udl+1.2*self)*L*L/2)/L;
    if(v.support==="f") {const fixed=1.6*pl*((v.length-v.pLocation)*.001)**2*(3*v.pLocation*.001+(v.length-v.pLocation)*.001)/L**3;return (x<v.pLocation?1:-1)*fixed+(1.6*udl+1.2*self)*(L/2-X);}
    return reaction-(x<v.pLocation?0:1.6*pl)-(1.6*udl+1.2*self)*X;
  }
  function torsion(v,x) { return x<v.tLocation?-.8*v.torque:.8*v.torque; }
  function drawPlot(v,top,h,titleText,data,color) {
    title(titleText,14,top+13);const left=48,right=canvas.clientWidth-42,plotTop=top+25,bottom=top+h-20,plotH=Math.max(1,bottom-plotTop),plotW=right-left;
    let lo=Math.min(...data),hi=Math.max(...data);if(Math.abs(hi-lo)<1e-10){lo-=1;hi+=1;}
    const yOf=n=>plotTop+(n-lo)/(hi-lo)*plotH,zeroY=plotTop+Math.max(0,Math.min(1,(0-lo)/(hi-lo)))*plotH;
    line(left,zeroY,right,zeroY,"#46554b",1);line(left,plotTop,left,bottom,"#d4ded6",1);
    label(lo.toPrecision(3),left-4,plotTop+8,palette.muted,7,"right");label(hi.toPrecision(3),left-4,bottom,palette.muted,7,"right");
    label("0 mm",left,bottom+12,palette.muted,7);label(`${fmt(v.length)} mm`,right,bottom+12,palette.muted,7,"right");
    ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.beginPath();data.forEach((val,i)=>{const x=left+i/(data.length-1)*plotW,y=yOf(val);if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);});ctx.stroke();
  }
  function draw() {
    const cw=canvas.clientWidth,ch=canvas.clientHeight;if(!cw||!ch)return;
    ctx.setTransform(window.devicePixelRatio||1,0,0,window.devicePixelRatio||1,0,0);ctx.clearRect(0,0,cw,ch);
    ctx.save();ctx.translate(cw/2+state.panX,ch/2+state.panY);ctx.scale(state.zoom,state.zoom);ctx.translate(-cw/2,-ch/2);
    const v=values();ctx.fillStyle="#fff";ctx.fillRect(0,0,cw,ch);drawSection(v);const beamTop=112;drawBeam(v,beamTop);
    if(state.calculated&&state.samples){const top=beamTop+145,band=Math.max(67,(ch-top)/3);drawPlot(v,top,band,"BENDING MOMENT · kNm",state.samples.m,palette.blue);drawPlot(v,top+band,band,"SHEAR FORCE · kN",state.samples.s,palette.green);drawPlot(v,top+2*band,band,"TORSION · kNm",state.samples.t,palette.red);}
    ctx.restore();
  }
  function fmt(n) { return Number.isFinite(+n)?Number(n).toLocaleString(undefined,{maximumFractionDigits:4}):"0"; }
  function validate(v) {
    if(!fields.depth.value||!fields.width.value||!fields.length.value) return "Enter positive depth, width, and length values.";
    if(v.depth<=0||v.width<=0||v.length<=0) return "Depth, width, and length must be greater than zero.";
    if(v.pLocation<0||v.tLocation<0||v.pLocation>v.length||v.tLocation>v.length) return "Load locations must be between 0 and the beam length.";
    return "";
  }
  function saveTextFile() {
    const v=values();const text=[v.depth,v.width,v.length,v.pLoad,v.pLocation,v.wLoad,v.torque,v.tLocation,v.support,v.selfWeight].join("\n")+"\n";
    const url=URL.createObjectURL(new Blob([text],{type:"text/plain"}));const a=document.createElement("a");a.href=url;a.download="inputFile.txt";a.click();URL.revokeObjectURL(url);
  }
  form.addEventListener("input",()=>{message.textContent="";clearResults();draw();});
  form.addEventListener("change",()=>{message.textContent="";clearResults();draw();});
  form.addEventListener("submit",event=>{
    event.preventDefault();const v=values(),error=validate(v);if(error){message.textContent=error;return;}
    const count=Math.min(1000,Math.max(2,Math.ceil(v.length))),xs=Array.from({length:count+1},(_,i)=>i*v.length/count);
    state.samples={m:xs.map(x=>moment(v,x)),s:xs.map(x=>shear(v,x)),t:xs.map(x=>torsion(v,x))};state.calculated=true;
    try{localStorage.setItem("rectangularBeamInput",JSON.stringify(v));}catch(_){} message.textContent="Results calculated. Current values were saved in this browser.";draw();
  });
  document.querySelector("#reset-button").addEventListener("click",()=>{form.reset();message.textContent="Inputs cleared.";clearResults();state.zoom=1;state.panX=0;state.panY=0;state.panEnabled=false;document.querySelector("#pan-button").setAttribute("aria-pressed","false");canvas.parentElement.classList.remove("pan-mode");draw();});
  document.querySelector("#save-button").addEventListener("click",saveTextFile);
  document.querySelector("#load-button").addEventListener("click",()=>document.querySelector("#file-input").click());
  document.querySelector("#file-input").addEventListener("change",async event=>{
    const file=event.target.files[0];if(!file)return;try{const rows=(await file.text()).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(rows.length!==10)throw new Error("Expected 10 non-empty lines in the original beam input format.");
      const names=["depth","width","length","pLoad","pLocation","wLoad","torque","tLocation","support","selfWeight"];
      names.forEach((name,i)=>fields[name].value=rows[i]);if(!["s","f"].includes(fields.support.value.toLowerCase()))throw new Error("Support type must be s or f.");fields.support.value=fields.support.value.toLowerCase();clearResults();message.textContent=`Loaded ${file.name}. Click Calculate to plot the results.`;draw();
    }catch(err){message.textContent=err.message;}event.target.value="";
  });
  document.querySelector("#zoom-in").addEventListener("click",()=>{state.zoom=Math.min(3,state.zoom*1.2);draw();});
  document.querySelector("#zoom-out").addEventListener("click",()=>{state.zoom=Math.max(.5,state.zoom/1.2);draw();});
  const panButton=document.querySelector("#pan-button");
  panButton.addEventListener("click",()=>{state.panEnabled=!state.panEnabled;panButton.setAttribute("aria-pressed",state.panEnabled?"true":"false");canvas.parentElement.classList.toggle("pan-mode",state.panEnabled);});
  let panDrag=null;
  canvas.addEventListener("pointerdown",event=>{if(!state.panEnabled||event.button!==0)return;event.preventDefault();canvas.setPointerCapture(event.pointerId);panDrag={id:event.pointerId,x:event.clientX,y:event.clientY,panX:state.panX,panY:state.panY};canvas.parentElement.classList.add("panning");});
  canvas.addEventListener("pointermove",event=>{if(!panDrag||event.pointerId!==panDrag.id)return;state.panX=panDrag.panX+event.clientX-panDrag.x;state.panY=panDrag.panY+event.clientY-panDrag.y;draw();});
  const endPan=event=>{if(!panDrag||event.pointerId!==panDrag.id)return;panDrag=null;canvas.parentElement.classList.remove("panning");};
  canvas.addEventListener("pointerup",endPan);canvas.addEventListener("pointercancel",endPan);canvas.addEventListener("lostpointercapture",endPan);
  canvas.addEventListener("wheel",event=>{event.preventDefault();state.zoom=Math.max(.5,Math.min(3,state.zoom*(event.deltaY<0?1.15:1/1.15)));draw();},{passive:false});
  try{const stored=JSON.parse(localStorage.getItem("rectangularBeamInput")||"null");if(stored){Object.entries(stored).forEach(([name,value])=>{if(fields[name])fields[name].value=value;});}}catch(_){}
  new ResizeObserver(resizeCanvas).observe(canvas);
  resizeCanvas();
})();


