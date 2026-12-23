// Orthographic illustration of a three-way array. No empirical values are encoded.
(() => {
  const canvas = document.querySelector('#tensor');
  const ctx = canvas.getContext('2d');
  const toggle = document.querySelector('#spin');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const origin = {yaw: -.67, pitch: .48};
  let {yaw, pitch} = origin;
  let drag = null, moving = !motion.matches, visible = true;
  let frame, before = 0, phase = 0;
  const limit = 4;
  const dim = [4.2, 3.75, 4.05];
  const spheres = [], edges = [];
  function add(x, y, z, r, c) { spheres.push({v:[x, y, z],r,c}); }
  for (let x=-limit;x<=limit;x++) {
    for (let y=-limit;y<=limit;y++) {
      for (let z=-limit;z<=limit;z++) {
        const v = [x,y,z];
        const walls = v.filter(k => Math.abs(k) === limit).length;
        const mid = v.filter(k => k === 0).length;
        if (walls || mid > 1)
          add(x,y,z,walls === 3 ? 6.5 : mid >= 2 ? 4.4 : walls === 2 ? 2.55 : 1.8,
              walls === 3 ? 3 : mid >= 2 ? 2 : walls === 2 ? 1 : 0);
      }
    }
  }
  for (let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(let k=-1;k<=1;k++)
    add(i,j,k,7.8,4);
  function coord(axis, a, b, c) {
    const v = [];
    v[axis] = a; v[(axis+1)%3] = b; v[(axis+2)%3] = c;
    return v;
  }
  for (let axis=0;axis<3;axis++) {
    for (let j=-limit;j<=limit;j++) for(let k=-limit;k<=limit;k++) {
      const border = [j,k].filter(n => Math.abs(n) === limit).length;
      if (!border && j && k) continue;
      const kind = !j && !k ? 3 : border===2 ? 2 : border ? 1 : 0;
      edges.push([coord(axis,-limit,j,k),coord(axis,limit,j,k),kind]);
    }
  }
  function draw() {
    const size = Math.min(2.5, devicePixelRatio || 1) * canvas.clientWidth;
    if (!size) return;
    const w = Math.round(size);
    if (canvas.width !== w) { canvas.width=w; canvas.height=Math.round(size/1.09); }
    const s = canvas.width / 590;
    ctx.setTransform(s,0,0,s,canvas.width/2,canvas.height/2-2*s);
    ctx.clearRect(-305,-280,610,560);
    const dark = document.documentElement.dataset.mode === 'dark';
    const cos = Math.cos(yaw), sin=Math.sin(yaw), up=Math.sin(pitch), down=Math.cos(pitch);
    function project(v) {
      const [x,y,z]=v.map((n,i)=>n*dim[i]*.25);
      const depth=sin*x+cos*z;
      return [(cos*x-sin*z)*35, (up*depth-down*y)*35, down*depth+up*y];
    }
    const blue=dark?'142,180,255':'29,78,212';
    const soft=dark?'133,175,255':'54,107,229';
    function line(a,b,color,width) {
      ctx.strokeStyle=color;ctx.lineWidth=width;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    }
    const panels=[];
    for (let axis=0;axis<3;axis++){
      for (let pos of [-4,0,4]){
        const corners=[[-4,-4],[4,-4],[4,4],[-4,4]].map(([j,k])=>project(coord(axis,pos,j,k)));
        const z=project(coord(axis,pos,0,0))[2];
        panels.push({corners,z,pos,axis});
      }
    }
    const shadow=ctx.createRadialGradient(0,215,0,0,215,185);
    shadow.addColorStop(0,'rgba('+blue+',.135)');shadow.addColorStop(1,'rgba('+blue+',0)');
    ctx.save();ctx.scale(1,.20);ctx.translate(0,872);ctx.fillStyle=shadow;
    ctx.fillRect(-200,15,400,400);ctx.restore();
    for (const {corners,z,pos,axis} of panels.sort((a,b)=>a.z-b.z)){
      ctx.beginPath();
      for(const p of corners)ctx.lineTo(p[0],p[1]);
      ctx.closePath();
      ctx.fillStyle='rgba('+soft+','+(pos===0?[.049,.064,.048][axis]:z>0?.036:.018)+')';
      ctx.fill();
      if (!pos) {
        ctx.lineWidth=1.1;ctx.strokeStyle='rgba('+blue+',.47)';ctx.stroke();
      }
    }
    for(const [v,u,kind] of edges){
      const a=project(v),b=project(u),z=(a[2]+b[2])/2;
      const alpha = [.18, .36, .9, .87][kind]*(z<-1?.58:1);
      line(a,b,'rgba('+blue+','+alpha+')',[.7,.84,1.45,1.6][kind]);
    }
    // Denser central lattice represents the core.
    for(let axis=0;axis<3;axis++) for(let j=-1;j<=1;j++) for(let k=-1;k<=1;k++)
      line(project(coord(axis,-1,j,k)),project(coord(axis,1,j,k)),'rgba('+blue+',.8)',1.75);
    const dots=spheres.map(({v,r,c})=>({p:project(v),r,c})).sort((a,b)=>a.p[2]-b.p[2]);
    for(const {p:[x,y,z],r,c} of dots){
      const a=z<0?.62:1;
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
      if(c>1){
        const g=ctx.createRadialGradient(x-r*.35,y-r*.42,.1,x,y,r*1.08);
        g.addColorStop(0,dark?'#d6e7ff':'#8dbbff');
        g.addColorStop(.48,dark?'#76adff':'#316bee');g.addColorStop(1,dark?'#2757e7':'#143ac0');
        ctx.fillStyle=g;
      }else ctx.fillStyle='rgba('+blue+','+(c===1?.95:.67)*a+')';
      ctx.fill();
    }
    // Label three visible outer edges with their ambient sizes.
    for (let axis=0;axis<3;axis++){
      let best;
      for(let j of [-4,4])for(let k of [-4,4]){
        const a=project(coord(axis,-4,j,k)),b=project(coord(axis,4,j,k));
        let normal=[a[1]-b[1],b[0]-a[0]];
        const len=Math.hypot(...normal);
        if(len<78) continue;
        normal=normal.map(t=>t/len);
        let d=normal[0]*a[0]+normal[1]*a[1];
        if(d<0)normal=normal.map(t=>-t);
        const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
        let score=Math.abs(d)+(axis===1 ? -mid[0] : mid[1])*.08;
        if(!best||score>best.score)best={a,b,mid,normal,score};
      }
      if (!best)continue;
      const {a,b,mid,normal:n}=best;
      const offset=(p,h)=>[p[0]+n[0]*h,p[1]+n[1]*h];
      const ink='rgba('+blue+',.63)';
      line(offset(a,17),offset(b,17),ink,.9);
      for (const q of [a,b])line(offset(q,12),offset(q,22),ink,1.15);
      const [x,y]=offset(mid,37);
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='italic 24px "Times New Roman",serif';ctx.fillStyle=dark?'#acc8ff':'#214baf';
      ctx.fillText('I',x-3,y);ctx.font='15px "Times New Roman",serif';ctx.fillText(axis+1,x+5,y+6);
    }
  }
  function animate(t){
    if(moving && !drag && visible && !document.hidden){
      if(before && t-before<32){frame=requestAnimationFrame(animate);return;}
      if(before)phase+=Math.min(t-before,55)*.00033;
      before=t; yaw=origin.yaw+.30*Math.sin(phase);
      pitch=origin.pitch+.075*Math.sin(phase*1.45);
      draw();frame=requestAnimationFrame(animate);
    }
  }
  function sync(){
    cancelAnimationFrame(frame);before=0;
    toggle.classList.toggle('paused',!moving);
    toggle.title=moving?'Pause animation':'Play animation';
    toggle.setAttribute('aria-label',toggle.title);
    draw();
    if (moving && visible && !document.hidden)frame=requestAnimationFrame(animate);
  }
  function reset(){phase=0;yaw=origin.yaw;pitch=origin.pitch;sync();}
  function rotate(dx,dy){
    moving=false;yaw+=dx;pitch=Math.max(-1.44,Math.min(1.44,pitch+dy));sync();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || drag)return;
    drag=e;canvas.setPointerCapture(e.pointerId);moving=false;sync();
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag && e.pointerId===drag.pointerId){
      rotate((e.clientX-drag.clientX)*.009,(e.clientY-drag.clientY)*.009);drag=e;
    }
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  canvas.addEventListener('keydown',e=>{
    const step={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
    if(Object.hasOwn(step,e.key)){e.preventDefault();rotate(...step[e.key]);}
    if(e.key==='Home'){e.preventDefault();reset();}
  });
  toggle.addEventListener('click',()=>{moving=!moving; if(moving)reset();else sync();});
  document.querySelector('#reset').addEventListener('click',reset);
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas);
  motion.addEventListener('change',()=>{moving=!motion.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  sync();
})();
