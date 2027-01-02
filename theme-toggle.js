(()=>{const R=document.documentElement,B=document.getElementById('th'),M=matchMedia('(prefers-color-scheme: dark)');
const dark=()=>R.dataset.theme?R.dataset.theme=='dark':M.matches,label=()=>B.textContent=dark()?'☀️ สว่าง':'🌙 มืด';
try{const t=localStorage.getItem('gr-theme');if(t)R.dataset.theme=t}catch(e){}
B.onclick=()=>{R.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('gr-theme',R.dataset.theme)}catch(e){}label()};
M.addEventListener('change',label);label()})();
