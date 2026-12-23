// Saved means and standard errors from the paper's simulation tables.
// Table 3 reports means alone, so the Tucker view draws no error bars.
(() => {
  const obs = {"energy": {"original": [[[0.3756401594005919, 0.026976740569637406], [0.3047679068123485, 0.012063627035492228], [0.2391536995400322, 0.01362986937075883], [0.22005955865070803, 0.007450701348058808], [0.2034669557446497, 0.014069492548060612]], [[0.5410006878718144, 0.06754088917065536], [0.4165351834319193, 0.0731990270630963], [0.3127184041646799, 0.031686568264274094], [0.2879522724392375, 0.01859589522021056], [0.2849443922896388, 0.03174729562234882]], [[0.6742753501314852, 0.05222043499766692], [0.5750260746107119, 0.054944651686284866], [0.551044358185785, 0.036919576741743336], [0.5498296647397456, 0.03973592001652138], [0.5010214666043759, 0.041662897366657986]]], "equal": [[[0.5590151982819408, 0.08094770276641386], [0.4115891091883618, 0.040274137783849744], [0.3001255087544472, 0.03182247737769591], [0.2718413460864627, 0.017349999598667617], [0.2709396683418932, 0.037052777233425045]], [[0.5410006878718144, 0.0675408891706554], [0.41653518343191964, 0.07319902706309647], [0.31271840416468, 0.031686568264274094], [0.2879522724392375, 0.01859589522021056], [0.2849443922896388, 0.031747295622348806]], [[0.54798721251954, 0.0760989416406992], [0.43034322865060104, 0.08751298465763732], [0.33582321255551584, 0.03916637503712458], [0.31576004771604727, 0.029144062875534792], [0.31006921403194243, 0.03796810701049413]]]}, "readout": [[[0.4788365349804525, 0.0032612198432590655], [0.4788365349804525, 0.0032612198432590655], [0.4788365349804525, 0.0032612198432590655], [0.4788365349804525, 0.0032612198432590655]], [[0.1379770196285079, 0.0024419425934892095], [0.1984080402917144, 0.0029033133654709784], [0.2706097923390285, 0.003375705799543806], [0.36018054726901877, 0.0034450455334231987]], [[0.09068458088968438, 0.002000459576191399], [0.1355596974221059, 0.0027502166643592185], [0.20206907102430552, 0.004686445599925635], [0.33398987638155336, 0.005295498134395688]]], "tucker": [[[0.23104781556172974, 0], [0.3237801912281684, 0], [0.4841137175714302, 0], [0.8590551034966061, 0]], [[0.10107059764923172, 0], [0.4297647358054713, 0], [1.0846035722497, 0], [3.19743386974662, 0]], [[0.10094749865085119, 0], [0.22321118925142594, 0], [0.5475988081864397, 0], [2.0543075175713095, 0]], [[0.8669415539592117, 0], [0.8669415539592117, 0], [0.8669415539592117, 0], [0.8669415539592117, 0]]]};
  const $ = id => document.getElementById(id);
  const noise = ['0.05', '0.10', '0.20', '0.50'];
  const sizes = ['36 × 45 × 54','48 × 60 × 72','72 × 90 × 108','96 × 120 × 144','120 × 150 × 180'];
  const sizeX = sizes.map(s=>Math.cbrt(s.split(' × ').reduce((p,n)=>p*Number(n),1)));
  const colors = ['var(--brand)','var(--teal)','var(--coral)','var(--muted)'];
  const views = {
    energy:{
      heading:'How much does core energy matter?',
      text:'Increasing the coupling γ changes both the core shape and the signal energy. At the largest size, matching core energy narrows the mean error gap between γ = 1 and γ = 0.2 from 0.298 to 0.039.',
      note:'30 paired realizations per size. Bars show one standard error. The reference size is the geometric mean of the three dimensions.',
      file:'core-energy.pdf', title:'Relative error in overlap histories', x:'Reference size I',
      labels:sizeX.map(v=>v.toFixed(1)), names:['γ = 0.2','γ = 0.7','γ = 1'], limit:.8, ticks:4
    },
    readout:{
      heading:'What can earlier iterations tell us?',
      text:'At ν = 0.05, the mean factor MSE is 0.479 for calibrated initialization. A linear readout using the initialization and first field [X⁰, B⁰] achieves 0.138. Using the initialization and all four fields reduces the MSE to 0.091.',
      note:'120 × 150 × 180 tensors, 30 realizations per noise level. Bars show one standard error. The readout leaves the AMP iterates unchanged.',
      file:'readouts.pdf',title:'Mean squared error per factor entry',x:'Noise coefficient ν · log scale',
      labels:noise,names:['Calibrated start','Initial + first field','Full history'],limit:.6,ticks:3
    },
    tucker:{
      heading:'When does the history readout win?',
      text:'The readout has lower mean tensor error than warm-start HOOI at ν = 0.20 and 0.50. HOOI performs better at the two lower noise levels. The readout uses a known core, while HOOI estimates its core.',
      note:'30 paired tensors of size 120 × 150 × 180 per noise level. HOOI fits a rank-(2, 2, 2) Tucker model. Lower values indicate better reconstruction.',
      file:'tensor-amp.pdf',title:'Normalized mean squared tensor error',x:'Noise coefficient ν · log scale',
      labels:noise,names:['Full history','Spectral HOOI','Warm HOOI','Calibrated start'],limit:3.5,ticks:5
    }
  };
  let view='energy',mode='original';
  $('condition').innerHTML='<button data-mode="original">Original core</button><button data-mode="equal">Equal energy</button>';
  const values = ()=> view==='energy'?obs.energy[mode]:obs[view];
  const label = i => view==='energy'?sizes[i]:'ν = '+noise[i];
  const buttons = [...document.querySelectorAll('[data-view]')];
  const options = [...$('condition').querySelectorAll('button')];
  function render(){
    const v=views[view];
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    $('condition').hidden=view!=='energy';
    $('finding').textContent=v.heading;
    $('explain').textContent=v.text;
    $('study').textContent=v.note;
    $('chart-title').textContent=v.title;
    $('legend').innerHTML=v.names.map((n,i)=>'<span><i style="background:'+colors[i]+';border-radius:'+(i%2?'1px':'50%')+'"></i>'+n+'</span>').join('');
    $('source').href='assets/files/'+v.file;
    $('source').querySelector('span').textContent=view==='tucker'?'Read the paper':'View paper figure';
    $('x-label').textContent=v.x;
    draw();
  }
  function draw(){
    const v=views[view], data=values(), plot=$('plot');
    const W=plot.clientWidth,H=Math.max(233,Math.min(340,W*.485)), left=40, bottom=H-32, right=W-20;
    const xs=view==='energy'?sizeX:noise.map(n=>Math.log(+n));
    const x=i=>left+(right-left)*(xs[i]-xs[0])/(xs.at(-1)-xs[0]);
    const y=a=>bottom-(bottom-10)*a/v.limit;
    let g='<svg role="group" aria-label="'+v.title+'" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">';
    const line=(a,b,c,d,stroke,weight)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+stroke+'" stroke-width="'+weight+'"/>';
    const text=(a,b,t,anchor)=>'<text x="'+a+'" y="'+b+'" text-anchor="'+anchor+'" fill="currentColor">'+t+'</text>';
    for(let i=0;i<=v.ticks;i++){
      const k=v.limit*i/v.ticks;
      g+=line(left-5,y(k),W-9,y(k),'var(--line)',1);
      g+=text(left-14,y(k)+5,k.toFixed(1),'end');
    }
    const bands=v.labels.map((n,i)=>{
      const start=i?(x(i-1)+x(i))/2:left-6;
      const end=i<xs.length-1?(x(i)+x(i+1))/2:W-2;
      return {start,end};
    });
    v.labels.forEach((n,i)=>{g+=text(x(i),H-6,n,'middle');});
    data.forEach((row,index)=>{
      const color=colors[index];
      const points=row.map(([m],i)=>x(i)+','+y(m)).join(' ');
      g+='<polyline fill="none" points="'+points+'" stroke="'+color+'" stroke-linejoin="round" stroke-width="2.4" stroke-dasharray="'+['none','8 5','3 3','10 4 2 4'][index]+'"/>';
      for(const [i,[m,se]] of row.entries()){
        if(se>0){
          g+=line(x(i),y(m-se),x(i),y(m+se),color,1.35);
          for(const z of [m-se,m+se])g+=line(x(i)-4,y(z),x(i)+4,y(z),color,1.35);
        }
        const fill=' fill="'+color+'" stroke="var(--paper)" stroke-width="1.4"/>';
        g+=index%2?'<rect x="'+(x(i)-4.6)+'" y="'+(y(m)-4.6)+'" width="9.2" height="9.2" rx="1"'+fill:'<circle cx="'+x(i)+'" cy="'+y(m)+'" r="5"'+fill;
      }
    });
    const info=i=>v.names.map((name,j)=>name+' · '+data[j][i][0].toFixed(4));
    bands.forEach(({start,end},i)=>{
      g+='<rect class="hit" x="'+start+'" width="'+(end-start)+'" height="'+bottom+'" fill="transparent" tabindex="0" role="img" aria-label="'+label(i)+', '+info(i).join(', ')+'"/>';
    });
    plot.innerHTML=g+'</svg><div class="tooltip" hidden></div>';
    const tip=plot.querySelector('.tooltip');
    plot.querySelectorAll('.hit').forEach((rect,i)=>{
      function show(){
        tip.innerHTML='<strong>'+label(i)+'</strong><br>'+info(i).join('<br>');
        tip.hidden=false;
        tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,x(i)>W/2?x(i)-tip.offsetWidth-12:x(i)+12))+'px';
      }
      rect.onpointerenter=rect.onfocus=show;
      rect.onpointerleave=rect.onblur=()=>tip.hidden=true;
      rect.onkeydown=e=>{if(e.key==='Escape') tip.hidden=true;};
    });
  }
  $('data').onclick=()=>{
    const v=views[view];
    const heading=view==='energy'?(mode==='equal'?'Equal energy':'Original core'):'Noise level';
    $('numbers-title').textContent=v.title;
    const rows=v.labels.map((_,i)=>'<tr><th scope="row">'+label(i)+'</th>'+values().map(row=>{
      const [m,se]=row[i];
      return '<td>'+m.toFixed(4)+(se?' ± '+se.toFixed(4):'')+'</td>';
    }).join('')+'</tr>').join('');
    $('table').innerHTML='<table><thead><tr><th>'+heading+'</th>'+v.names.map(name=>'<th scope="col">'+name+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table><p class="note">'+v.note+'</p>';
    $('numbers').showModal();
  };
  buttons.forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});
  options.forEach(b=>b.onclick=()=>{mode=b.dataset.mode;render()});
  new ResizeObserver(draw).observe($('plot'));
  render();
})();
