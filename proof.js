// A visual reading of Theorem 4.3. The illustrations are constructed locally.
(() => {
  'use strict';
  const root = document.getElementById('proof-idea');
  const el = id => root.querySelector('#walk-' + id);
  const steps = [...root.querySelectorAll('.walk-steps button')];
  const art = el('art'), tools = el('tools'), play = el('play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const blue = 'var(--brand)', teal = 'var(--teal)', red = 'var(--coral)';
  const ink = 'var(--ink)', muted = 'var(--muted)', edge = 'var(--line)', paper = 'var(--paper)';
  const colors = [blue,teal,red];
  const seq = n => Array.from({length:n}, (_,i) => i);
  const paths = (n, fn) => seq(n).map(fn).join('');
  const point = (x,y,r,fill,extra='') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const box = (x,y,w,h,fill,rx=6,extra='') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
  const text = (x,y,label,cls='',color=ink,anchor='middle') =>
    `<text x="${x}" y="${y}" class="${cls}" fill="${color}" text-anchor="${anchor}">${label}</text>`;
  const line = (x,y,u,v,color,width=1.5,extra='') =>
    `<path d="M${x},${y} L${u},${v}" stroke="${color}" stroke-width="${width}" fill="none" ${extra}/>`;
  const arrow = (x,y,u,v,c,w=2.5) => {
    const a = Math.atan2(v-y,u-x), dx = 10*Math.cos(a), dy = 10*Math.sin(a);
    return line(x,y,u-dx*.65,v-dy*.65,c,w) +
      `<path d="M${u},${v} l${-dx-dy*.52},${-dy+dx*.52} l${dy*1.04},${-dx*1.04} Z" fill="${c}"/>`;
  };
  const dashed = 'stroke-dasharray="5 5"';
  const translate = (x,y,body,cls='') =>
    `<g class="${cls}" transform="translate(${x} ${y})"><g>${body}</g></g>`;
  // Each tuple picks one column per species. Tuple ordering is fixed within a block.
  function queries(index) {
    const bit = (i,m) => (i >> (2-m)) & 1;
    const tuple = i => seq(3).map(m => 1+bit(i,m));
    const pos = i => [90+100*bit(i,0)-62*bit(i,1), 51+25*bit(i,0)+39*bit(i,1)+94*bit(i,2)];
    const [x,y] = pos(index);
    let svg = text(108,23,'Core entries','diagram-head') + text(394,23,'One AMP iteration','diagram-head');
    // The same projection is used for all eight views of the core.
    const face = (corners, tint) =>
      `<polygon points="${corners.map(i=>pos(i).join(',')).join(' ')}" fill="${blue}" opacity="${tint}"/>`;
    svg += face([0,4,6,2],.075)+face([2,6,7,3],.045)+face([6,4,5,7],.13);
    svg += paths(8,i=>paths(3,m=>{
      if (bit(i,m)) return '';
      const end=i|(4>>m);
      const hidden=i===1 || end===1;
      return line(...pos(i),...pos(end),colors[m],2,`opacity="${hidden ? .55 : .83}" ${hidden ? dashed : ''}`);
    }));
    svg += paths(8,i => point(...pos(i),6.5,paper,`stroke="${blue}" stroke-width="2"`));
    const left = 282, dx = 32;
    const cx = left + dx*index;
    svg += box(cx-15,57,30,144,'var(--walk-blue)',8,`stroke="${blue}" stroke-width="1.35"`);
    svg += paths(8,i => text(left+dx*i,47,i+1,'digits', i===index ? blue : muted));
    svg += paths(3,m => {
      const y0 = 84+45*m;
      return text(243,y0+6,['r₁','r₂','r₃'][m],'symbol',colors[m]) +
        paths(8,i => point(left+dx*i,y0,12,colors[m],`opacity="${i===index?1:.08}"`) +
          text(left+dx*i,y0+6,tuple(i)[m],'digits',i===index?paper:ink));
    });
    svg += point(x,y,17,blue,'opacity=".14"') + point(x,y,10,blue,'class="walk-pop"') +
      text(108,247,'('+tuple(index).join(', ')+')','symbol',blue) +
      text(394,247,'Channel tuples in query order','subtle');
    svg += paths(8,i => {
      const hint=`data-query="${i}"`;
      return point(...pos(i),19,'transparent',hint)+box(left+dx*i-16,29,32,176,'transparent',0,hint);
    });
    const [r1,r2,r3]=tuple(index);
    return [svg, `Query ${index+1} selects columns ${r1}, ${r2}, and ${r3} from the three modes. Select a vertex or a column to change the query.`];
  }

  // Lemma D.2. Each ordered term has coefficient 1/N after symmetrization.
  function symmetry(index) {
    const n = index+2;
    function word(x,y,bits,size) {
      return bits.map((b,i)=>{
        const u=x+(i-(n-1)/2)*(size+2);
        return box(u-size/2,y-size*.61,size,size*1.22,colors[b-1],4) +
          text(u,y+6,b,'digits',paper);
      }).join('');
    }
    let svg = text(84,25,'Indices','diagram-head') + text(355,25,'Distinct permutations','diagram-head');
    for(let j=0;j<2;j++){
      const y=80+77*j, repeated=j+1, single=2-j;
      const order = k=>seq(n).map(i=>i===k ? single : repeated);
      svg += text(14,y+7,j?'B':'A','symbol') + word(84,y,order(0),23) +
        arrow(148,y,180,y,muted,1.75);
      svg += paths(n,k=>{
        const x=363+(k-(n-1)/2)*Math.min(124,370/n);
        // Align matching terms in degree two.
        const bits=order(n===2 && j ? 1-k : k);
        return translate(x,y,word(0,0,bits,n===4?19:23),'walk-word');
      });
    }
    const symbol=n===2?'=':'≠';
    svg += paths(n,k=>text(363+(k-(n-1)/2)*Math.min(124,370/n),125,symbol,'symbol',n===2?red:teal));
    svg += line(22,204,538,204,edge) +
      text(280,242,'‖A − B‖²  =  '+['0','2/3','1/2'][index],'symbol',n===2?red:teal);
    const result=n===2 ? 'The two averages coincide. Their difference vanishes, so this lower-bound argument fails at order two.' :
      'The repeated index identifies the query. The two averages are orthogonal, each with squared norm 1/'+n+'.';
    return [svg,result];
  }

  // Illustration of (86), omitting the term that vanishes in normalized norm.
  // Subtract only the reaction. The Gaussian-history component remains.
  function conditioning(index) {
    const corrected = index===1, dy=corrected?0:-75;
    let svg = text(177,23,corrected?'Corrected response':'Raw response','diagram-head');
    svg += paths(6,i=>line(20,49+34*i,336,49+34*i,edge,1)) +
      paths(10,i=>line(25+34*i,43,25+34*i,224,edge,1));
    svg += line(48,211,280,69,muted,1.5,dashed);
    if (corrected) {
      svg += arrow(166,211,196,136,muted,1.5) + line(196,136,280,69,muted,1.5,dashed) +
        point(280,69,5,muted) + arrow(280,77,251,148,red,2);
    } else {
      svg += arrow(166,211,196,136,red,4);
    }
    svg += arrow(48,211,166,211,blue,4) + point(48,211,4,ink);
    const x=corrected?166:196;
    svg += translate(x,211+dy,arrow(0,0,84,-67,teal,4)+point(84,-67,6,teal),'walk-innovation');
    svg += text(192,249,'Schematic vector sum','subtle');
    const labels=['History regression',corrected?'Reaction removed':'Onsager reaction','Innovation'];
    svg += [blue,red,teal].map((c,i)=>{
      const y=78+54*i;
      return arrow(354,y,379,y,c,3)+text(390,y+6,labels[i],'',ink,'start');
    }).join('');
    return [svg, corrected ? 'The correction subtracts the reaction. The remaining field can still be correlated with earlier fields.' :
      'Reusing the tensor contributes a reaction term to the conditional mean. The dashed line shows the raw sum.'];
  }

  // A slice of three-species interaction amplitudes with the third index fixed.
  // The query sketch shows two coincident original queries separated by dither.
  function limits(index) {
    const fill = index<2, dither=index===0;
    let svg=text(125,25,'Interaction slice','diagram-head')+text(423,25,'Query directions','diagram-head');
    svg+=paths(9,i=>{
      const orig=i===1||i===3, x=45+(i%3)*55,y=46+Math.floor(i/3)*55;
      return box(x,y,50,50,orig?blue:fill?'var(--walk-blue)':paper,5,`stroke="${orig?blue:edge}" class="${orig?'active-entry':'fill-entry'}"`)+
        text(x+25,y+32,orig?(fill?'g<tspan dy="-9" font-size="15">ε</tspan>':'g'):(fill?'a':'0'),'symbol',orig?paper:fill?blue:muted);
    });
    svg+=line(271,43,271,219,edge);
    svg+=line(310,202,523,202,muted)+line(325,215,325,48,muted);
    svg+=translate(325,202,arrow(0,0,165,-100,blue,4),'walk-direction') +
      translate(325,202,dither?arrow(0,0,165,-100,teal,4):line(0,0,158,-96,teal,4,dashed),'walk-direction');
    svg+=dither ? text(450,55,'q₂','symbol',teal)+text(522,132,'q₁','symbol',blue) :
      text(468,83,'q₁ = q₂','symbol',teal);
    svg+=text(125,245,fill?'a = √(ετ) > 0':'Sparse interaction','subtle')+
      text(423,245,dither?'Independent dither':'Repeated queries allowed','subtle');
    const captions=[
      'First let dimension grow with positive fill and dither. Each active amplitude increases from g to √(g² + ετ).',
      'Next send the query dither δ to zero. Queries may coincide again while the interaction is still filled.',
      'Finally send the fill ε to zero. The source law now covers sparse interactions and singular query histories.'
    ];
    return [svg,captions[index]];
  }

  function transfer(index) {
    const labels=['Fixed oracle','Finite oracle','Actual AMP'];
    const finiteScale = 'g<tspan dy="5" font-size="15">I</tspan>';
    const scales=['g',finiteScale,finiteScale];
    const coeffs=['Population','Population','Empirical'];
    let svg=text(262,25,'Scale','diagram-head')+text(435,25,'Coefficients','diagram-head');
    for(const i of seq(3)){
      const y=68+64*i, color=i===index?blue:muted;
      if(i<2)svg+=arrow(22,y+12,22,y+51,i<index?teal:muted,1.8);
      svg+=point(22,y,9,i===index?blue:i<index?teal:edge,i===index?'class="walk-stage"':'')+
        text(44,y+6,labels[i],'',i===index?ink:muted,'start');
      const cell=(x,w,str,cls,change) => box(x-w/2,y-22,w,44,change?'var(--walk-blue)':paper,7,
        `stroke="${i===index?blue:edge}" stroke-width="${change?2:1}"`)+text(x,y+6,str,cls,change?blue:color);
      svg+=cell(262,104,scales[i],'symbol',i===1&&i===index)+cell(435,193,coeffs[i],'',i===2&&i===index);
    }
    svg+=text(280,252,'Same Gaussian tensor and initialization','subtle');
    return [svg,[
      'Combine corrected answers using the core. This oracle uses the limiting scale g and SE coefficients.',
      'Restore the finite interaction scale. Its ratio to the limiting scale tends to one.',
      'Replace the population coefficients with empirical ones. The normalized path discrepancy vanishes in probability for fixed T.'
    ][index]];
  }

  const scenes = [
    {
      question:'How can one tensor answer many queries?',
      answer:[
        'Every mode and iteration reuses the same Gaussian tensor. The proof embeds the modes as separate coordinate groups in a symmetric tensor and splits each vector update into a fixed list of scalar queries.',
        'With two channels in each of three modes, one iteration has eight queries. All columns are fixed before the first answer arrives. Weighting the corrected answers by the core recovers the vector update’s noise and reaction terms.'
      ],
      refs:[['Embedding',23],['Lemma D.1',25]],
      draw:queries, initial:0, sequence:seq(8), duration:11200,
      alt:'Eight vertices of a two-by-two-by-two core correspond to the eight columns of a channel-index schedule.'
    },{
      question:'Why does tensor order matter?',
      answer:[
        'The digits label two orthonormal basis vectors. A and B are the averages of the tensor products in each row. At order two the averages coincide. For N ≥ 3, the repeated index identifies the query.',
        'Fix N ≥ 3 and a query stack F in dimension d. Suppose the eigenvalues of the normalized Gram matrix FᵀF/d and the auxiliary interaction amplitudes lie between positive constants independent of d. Lemma D.3 gives bounds of the same form for the eigenvalues of the stacked response covariance.'
      ],
      refs:[['Lemma D.2',26],['Lemma D.3',27]],
      draw:symmetry, initial:1, sequence:[0,1,2], duration:15000,
      label:'Order N', options:['2','3','4'],
      alt:'Two symmetrized basis tensors have identical terms at order two and disjoint terms at higher orders.'
    },{
      question:'What does the Onsager term cancel?',
      answer:[
        'Conditioning on past answers fixes the queries already made. Those answers constrain the Gaussian tensor linearly. The part still free supplies a fresh Gaussian innovation.',
        'Integration by parts identifies two contributions to the conditional mean, up to a vanishing error. The Onsager correction removes the reaction to past queries and preserves the regression on past fields.'
      ],
      refs:[['Conditioning (75)',28],['Cancellation (86)',30]],
      draw:conditioning, initial:0, sequence:[0,1], duration:12000,
      label:'Response', options:['Raw','Corrected'],
      alt:'The raw vector adds regression, reaction and innovation. The corrected vector adds only regression and innovation in the limiting decomposition.'
    },{
      question:'What if queries become dependent?',
      answer:[
        'The original model can have zero interactions and repeated queries. In an auxiliary model, Gaussian noise of the same tensor order fills missing interactions. Independent noise added to each query makes the limiting Gram matrix positive definite.',
        'First take the dimension limit with both perturbations fixed. Equation (96) then removes the query noise and finally the interaction noise. A fixed number of iterations keeps the comparison error under control.'
      ],
      refs:[['Perturbations (90–92)',31],['Limit order (96)',33]],
      draw:limits, initial:0, sequence:[0,1,2], duration:14400,
      label:'Limit', options:['d → ∞','δ → 0','ε → 0'],
      alt:'A slice of a three-mode interaction and two example query directions show the effects of fill and dither.'
    },{
      question:'How does the result reach AMP?',
      answer:[
        'The proof first obtains the row law for an oracle that uses deterministic state evolution coefficients. It then restores the finite tensor scale and replaces those coefficients by estimates from the iterates.',
        'Coupling all three paths on the same randomness controls the error at every fixed horizon. In each mode, state evolution describes the joint history of planted rows, iterates and fields.'
      ],
      refs:[['Coupling (119–120)',37],['Theorem 4.3',6]],
      draw:transfer, initial:0, sequence:[0,1,2], duration:13500,
      label:'Recursion', options:['Fixed oracle','Finite oracle','Actual AMP'],
      alt:'The finite oracle changes the scale, then actual AMP changes the coefficients from population to empirical values.'
    }
  ];
  const linkIcon='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 18 6M6 6h12v12"/></svg>';
  let step=0, value=-1, playing=false, finished=false, elapsed=0, start=0, frame;

  function animate(previous, previousPoint) {
    const directions=art.querySelectorAll('.walk-direction > g');
    const rotation=(i,v)=>`rotate(${v===0 ? [13,-14][i] : 0}deg)`;
    directions.forEach((g,i)=>{g.style.transform=rotation(i,value);});
    if (reduced.matches) return;
    const ease='cubic-bezier(.22,.72,.28,1)';
    // Use a nested group so motion does not replace the SVG placement transform.
    for (const [i,g] of [...art.querySelectorAll('.walk-word')].entries()) {
      const x=g.transform.baseVal.getItem(0).matrix.e;
      g.firstElementChild.animate([
        {transform:`translateX(${84-x}px)`,opacity:0},{transform:'translateX(0)',opacity:1}
      ],{duration:530,delay:(i%(value+2))*95,easing:ease,fill:'backwards'});
    }
    const marker=art.querySelector('.walk-pop');
    if (marker && previousPoint) {
      const x=Number(marker.getAttribute('cx')),y=Number(marker.getAttribute('cy'));
      marker.animate([{transform:`translate(${previousPoint.x-x}px,${previousPoint.y-y}px)`},{transform:'translate(0,0)'}],
        {duration:440,easing:ease});
    }
    const innovation=art.querySelector('.walk-innovation');
    if (innovation && previous>=0) {
      const move=value ? 'translate(30px,-75px)' : 'translate(-30px,75px)';
      innovation.firstElementChild.animate([{transform:move},{transform:'translate(0,0)'}],{duration:780,easing:ease});
    }
    if(previous<0) return;
    if (step===3) {
      directions.forEach((g,i)=>g.animate([{transform:rotation(i,previous)},{transform:rotation(i,value)}],
        {duration:720,easing:ease}));
      if (previous===2 || value===2) {
        const tint=k=>k===2 ? paper : 'var(--walk-blue)';
        art.querySelectorAll('.fill-entry').forEach((cell,i)=>cell.animate(
          [{fill:tint(previous)},{fill:tint(value)}],{duration:550,delay:i*45,fill:'backwards'}));
      }
    }
    const stage=art.querySelector('.walk-stage');
    if(stage) stage.animate([{transform:`translateY(${(previous-value)*64}px)`},{transform:'translateY(0)'}],
      {duration:540,easing:ease});
  }

  function showValue(next, announce=false) {
    if (value===next) return;
    const old=art.querySelector('.walk-pop');
    const previous=value;
    const previousPoint=old && previous>=0 ? {x:Number(old.getAttribute('cx')),y:Number(old.getAttribute('cy'))} : null;
    value=next;
    const scene=scenes[step], [svg,caption]=scene.draw(value);
    art.innerHTML=`<svg viewBox="0 0 560 270" role="img" aria-label="${scene.alt}">${svg}</svg>`;
    el('caption').textContent=caption;
    if (step===0) {
      el('query').value=value+1;
      el('query').setAttribute('aria-valuetext',caption);
      el('number').textContent=(value+1)+' / 8';
    } else {
      [...tools.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===value)));
    }
    if (announce) el('status').textContent=caption;
    animate(previous, previousPoint);
  }

  function choose(next) {
    pause();
    finished=false;
    const scene=scenes[step];
    elapsed=scene.duration*scene.sequence.indexOf(next)/scene.sequence.length;
    showValue(next,step!==0);
    updatePlayer();
  }

  function select(next, auto=false, announce=true) {
    if(!auto) pause();
    step=next;
    value=-1;
    elapsed=0;
    finished=false;
    const scene=scenes[step];
    steps.forEach((button,i)=>{
      if (i===step) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    el('question').textContent=scene.question;
    el('answer').innerHTML=scene.answer.map(s=>'<p>'+s+'</p>').join('');
    el('sources').innerHTML=scene.refs.map(([label,page])=>
      `<a class="text-link" target="_blank" rel="noopener" href="assets/files/tensor-amp.pdf#page=${page}" title="Paper, page ${page}">${label}${linkIcon}</a>`
    ).join('');
    if (step===0) {
      tools.innerHTML='<label for="walk-query">Query <span id="walk-number"></span></label><input type="range" id="walk-query" min="1" max="8" step="1" title="Select a core entry or move the slider">';
      el('query').oninput=e=>choose(Number(e.target.value)-1);
    } else {
      const label = [1,3].includes(step) ? `<span class="walk-label">${scene.label}</span>` : '';
      tools.innerHTML=label+`<div class="walk-options" role="group" aria-label="${scene.label}">`+
        scene.options.map(name=>`<button type="button">${name}</button>`).join('')+'</div>';
      [...tools.querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>choose(i));
    }
    showValue(auto ? scene.sequence[0] : scene.initial);
    if (announce) el('status').textContent=`Step ${step+1} of 5. ${scene.question} ${el('caption').textContent}`;
    if (!reduced.matches) art.animate([{opacity:.3},{opacity:1}],{duration:310});
    updatePlayer();
  }

  function updatePlayer(){
    el('prev').disabled=step===0;
    el('next').disabled=step===scenes.length-1;
    play.querySelector('span').textContent=playing?'Pause':finished?'Replay':'Play';
    play.querySelector('path').setAttribute('d',playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4v16l13-8Z');
    root.style.setProperty('--elapsed',playing && !reduced.matches ? elapsed/scenes[step].duration : 0);
  }
  function pause() {
    playing=false;
    cancelAnimationFrame(frame);
    updatePlayer();
  }
  function tick(now) {
    if(!playing) return;
    elapsed=Math.max(0,now-start);
    const {sequence,duration}=scenes[step];
    if(elapsed>=duration){
      if(step===scenes.length-1){
        finished=true;
        pause();
        return;
      }
      select(step+1,true);
      start=now;
    } else {
      showValue(sequence[Math.floor(elapsed/duration*sequence.length)]);
      if(!reduced.matches) root.style.setProperty('--elapsed',elapsed/duration);
    }
    frame=requestAnimationFrame(tick);
  }
  play.onclick=()=>{
    if (playing) return pause();
    if (finished) select(0);
    playing=true;
    start=performance.now()-elapsed;
    updatePlayer();
    frame=requestAnimationFrame(tick);
  };
  el('prev').onclick=()=>select(step-1);
  el('next').onclick=()=>select(step+1);
  steps.forEach((button,i)=>button.onclick=()=>select(i));
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape') pause();
    if(e.target.tagName==='INPUT'||e.altKey||e.ctrlKey||e.metaKey) return;
    const i=e.key==='ArrowLeft'?step-1:e.key==='ArrowRight'?step+1:-1;
    if(steps[i]){e.preventDefault();select(i);steps[i].focus({preventScroll:true});}
  });
  tools.addEventListener('pointerdown',pause);
  tools.addEventListener('focusin',pause);
  art.addEventListener('click', e=>{
    const i=e.target.getAttribute('data-query');
    if (i!==null) choose(Number(i));
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();});
  window.addEventListener('hashchange',()=>{if(location.hash!=='#proof-idea') pause();});
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) pause();
  },{rootMargin:'-76px 0px 0px 0px'}).observe(art);
  reduced.addEventListener('change',pause);
  select(0,false,false);
})();
