(() => {
  const $ = sel => document.querySelector(sel);
  const nav = $('#nav');
  const menu = $('.mobile');
  function showMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.onclick = () => showMenu(!nav.classList.contains('open'));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) showMenu(false);
  });
  document.addEventListener('keydown', e=>{
    if (e.key==='Escape' && nav.classList.contains('open')) { showMenu(false); menu.focus(); }
  });
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => $(link.hash));
  function markSection() {
    let i = sections.findLastIndex(el=>el.getBoundingClientRect().top < innerHeight*.25+50);
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 6) i=links.length-1;
    links.forEach((link, j) => {
      if (j===Math.max(i,0)) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',markSection,{passive:true});
  window.addEventListener('resize',markSection);
  markSection();
  const btn=$('.theme');
  function setMode(dark){
    document.documentElement.dataset.mode=dark?'dark':'light';
    btn.setAttribute('aria-pressed',String(dark));
    $('meta[name=theme-color]').content=dark?'#0b1528':'#ffffff';
  }
  try {setMode(localStorage.getItem('tensor-theme')==='dark');} catch {setMode(false);}
  btn.onclick=()=>{
    setMode(btn.getAttribute('aria-pressed')!=='true');
    try{localStorage.setItem('tensor-theme',document.documentElement.dataset.mode);}catch{}
  };
  $('#get-code').onclick=()=>$('#download').showModal();
  document.querySelectorAll('dialog').forEach(dlg => dlg.addEventListener('click', e=>{
    const r=dlg.getBoundingClientRect();
    if (e.target===dlg && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dlg.close();
  }));
  for(const button of document.querySelectorAll('[data-copy]')){
    button.onclick=async()=>{
      const code=button.closest('.code-head').nextElementSibling.querySelector('code');
      let done=false;
      try{await navigator.clipboard.writeText(code.textContent);done=true;}catch{
        const selection=window.getSelection();
        const range=document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();selection.addRange(range);
        try{done=document.execCommand('copy');}catch{}
        if(done)selection.removeAllRanges();
      }
      const message=done?'Copied':'Select and copy';
      button.querySelector('span').textContent=message;
      button.classList.toggle('copied',done);
      $('#status').textContent=message;
      clearTimeout(button.timer);
      button.timer=setTimeout(()=>{
        button.querySelector('span').textContent='Copy';
        button.classList.remove('copied');$('#status').textContent='';
      },2200);
    };
  }
})();
