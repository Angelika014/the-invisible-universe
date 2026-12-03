(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

  function fitCanvas(canvas, cssHeight) {
    const rect = canvas.getBoundingClientRect();
    const ratio = dpr();
    canvas.width = Math.max(1, Math.floor(rect.width * ratio));
    canvas.height = Math.max(1, Math.floor((cssHeight || rect.height) * ratio));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return {ctx, w: rect.width, h: cssHeight || rect.height};
  }

  // Hero radio-field illustration
  const hero = $('hero-canvas');
  let heroFrame = 0, heroSize = null;
  function drawHero() {
    if (!hero) return;
    if (!heroSize) heroSize = fitCanvas(hero);
    const {ctx,w,h} = heroSize;
    ctx.clearRect(0,0,w,h);
    const cx=w/2, cy=h/2, t=heroFrame;
    for(let i=0;i<5;i++){
      ctx.beginPath();
      const radius=38+i*25+(reducedMotion?0:Math.sin(t*.018+i)*4);
      ctx.ellipse(cx,cy,radius*1.35,radius*.72,-.38,0,Math.PI*2);
      ctx.strokeStyle=`rgba(111,190,231,${.22-i*.027})`;ctx.lineWidth=1;ctx.stroke();
    }
    for(let i=0;i<34;i++){
      const a=i*2.399+t*(reducedMotion?0:.002);
      const r=45+(i%9)*17;
      const x=cx+Math.cos(a)*r*1.35, y=cy+Math.sin(a)*r*.72;
      ctx.fillStyle=i%5===0?'rgba(210,184,128,.8)':'rgba(135,202,237,.65)';
      ctx.fillRect(x,y,1.5,1.5);
    }
    if(!reducedMotion){heroFrame++;requestAnimationFrame(drawHero);}
  }

  // Wave generator
  const wave = $('wave-canvas'), frequency=$('frequency'), amplitude=$('amplitude');
  let waveSize=null, wavePhase=0;
  function drawWave(){
    if(!wave)return;
    if(!waveSize)waveSize=fitCanvas(wave);
    const {ctx,w,h}=waveSize, f=Number(frequency.value), a=Number(amplitude.value)/100;
    ctx.clearRect(0,0,w,h);
    const mid=h/2, amp=(h*.36)*a;
    ctx.strokeStyle='rgba(129,158,183,.16)';ctx.lineWidth=1;
    for(let y=0;y<=h;y+=h/4){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    ctx.beginPath();ctx.moveTo(0,mid);ctx.lineTo(w,mid);ctx.strokeStyle='rgba(200,173,118,.45)';ctx.stroke();
    ctx.beginPath();
    for(let x=0;x<=w;x++){
      const y=mid-Math.sin((x/w)*(Math.PI*2)*(1+f*.75)+wavePhase)*amp;
      if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    const grad=ctx.createLinearGradient(0,0,w,0);grad.addColorStop(0,'#477fa8');grad.addColorStop(.5,'#b5ddf3');grad.addColorStop(1,'#477fa8');
    ctx.strokeStyle=grad;ctx.lineWidth=2;ctx.shadowColor='rgba(119,185,232,.4)';ctx.shadowBlur=10;ctx.stroke();ctx.shadowBlur=0;
    ctx.fillStyle='rgba(200,173,118,.8)';ctx.font='9px monospace';ctx.fillText('AMPLITUDE',8,13);ctx.fillText('TIME →',w-55,h-8);
    if(!reducedMotion){wavePhase+=.035;requestAnimationFrame(drawWave);}
  }
  function updateWave(){
    const f=Number(frequency.value), a=Number(amplitude.value);
    $('freq-value').textContent=f.toFixed(1)+' MHz';$('amp-value').textContent=a+'%';
    $('wavelength-value').textContent=(299.792458/f).toFixed(1)+' m';
    if(reducedMotion){waveSize=null;drawWave();}
  }
  frequency.addEventListener('input',updateWave);amplitude.addEventListener('input',updateWave);

  // Simulated spectrum + waterfall
  const spectrum=$('spectrum-canvas'), range=$('spectrum-range');
  const bands=[{name:'FM BROADCAST',left:'88 MHz',right:'108 MHz',peaks:[.12,.27,.39,.61,.77,.9]},{name:'AIR BAND',left:'118 MHz',right:'137 MHz',peaks:[.17,.31,.52,.7,.84]},{name:'VHF MARINE',left:'156 MHz',right:'162 MHz',peaks:[.2,.46,.49,.73,.88]}];
  let specSize=null, waterfall=[], specTick=0;
  function makeTrace(w,band){
    const peaks=band.peaks.map((p,i)=>({x:p*w,amp:24+(i%3)*13,width:2+(i%2)*2}));
    const arr=[];
    for(let x=0;x<w;x++){
      let v=5+Math.sin(x*.09+specTick*.13)*1.5+Math.sin(x*.027)*1.8;
      peaks.forEach(p=>{v+=p.amp*Math.exp(-Math.pow((x-p.x)/p.width,2));});
      arr.push(v+Math.random()*2.2);
    }
    return arr;
  }
  function drawSpectrum(){
    if(!spectrum)return;
    if(!specSize)specSize=fitCanvas(spectrum);
    const {ctx,w,h}=specSize, band=bands[Number(range.value)], plotH=h*.53, wfY=plotH+15, wfH=h-wfY;
    ctx.clearRect(0,0,w,h);
    for(let y=0;y<plotH;y+=plotH/4){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.strokeStyle='rgba(111,143,169,.13)';ctx.stroke();}
    const trace=makeTrace(w,band);
    ctx.beginPath();trace.forEach((v,x)=>{const y=plotH-clamp(v,0,plotH-4);if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});
    ctx.lineTo(w,plotH);ctx.lineTo(0,plotH);ctx.closePath();
    const fill=ctx.createLinearGradient(0,0,0,plotH);fill.addColorStop(0,'rgba(108,184,224,.38)');fill.addColorStop(1,'rgba(60,112,151,.015)');ctx.fillStyle=fill;ctx.fill();
    ctx.beginPath();trace.forEach((v,x)=>{const y=plotH-clamp(v,0,plotH-4);if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});ctx.strokeStyle='#8cc8e8';ctx.lineWidth=1.3;ctx.stroke();
    const row=new Uint8Array(Math.max(1,Math.floor(w/2)));
    for(let i=0;i<row.length;i++){const peak=trace[i*2]||0;row[i]=clamp(peak*3+Math.random()*30,0,255);}
    waterfall.unshift(row);if(waterfall.length>Math.floor(wfH/3))waterfall.pop();
    const image=ctx.createImageData(Math.max(1,row.length),waterfall.length);
    waterfall.forEach((r,yy)=>r.forEach((v,xx)=>{const idx=(yy*row.length+xx)*4;image.data[idx]=Math.floor(v*.28);image.data[idx+1]=Math.floor(v*.55);image.data[idx+2]=Math.floor(85+v*.55);image.data[idx+3]=255;}));
    const temp=document.createElement('canvas');temp.width=row.length;temp.height=waterfall.length;temp.getContext('2d').putImageData(image,0,0);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(temp,0,0,temp.width,temp.height,0,wfY,w,wfH);
    ctx.strokeStyle='rgba(200,173,118,.25)';ctx.strokeRect(0,wfY,w,wfH);
    ctx.fillStyle='rgba(200,173,118,.8)';ctx.font='8px monospace';ctx.fillText('WATERFALL / TIME ↓',8,wfY+12);
    if(!reducedMotion){specTick++;requestAnimationFrame(drawSpectrum);}
  }
  function updateBand(){const b=bands[Number(range.value)];$('range-value').textContent=b.name;$('span-value').textContent=b.left.replace(' MHz','')+'–'+b.right;$('axis-left').textContent=b.left;$('axis-right').textContent=b.right;waterfall=[];specSize=null;if(reducedMotion)drawSpectrum();}
  range.addEventListener('input',updateBand);

  let resizeTimer;
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{heroSize=waveSize=specSize=null;waterfall=[];if(reducedMotion){drawHero();drawWave();drawSpectrum();}},120);});
  drawHero();drawWave();drawSpectrum();updateWave();updateBand();
})();