'use strict';
// One illustrated title plate per reading, with a common screen-print palette.
function landscape(name) {
  const train = name === 'train', home = name === 'home';
  let seed = train ? 82 : home ? 47 : 31;
  function rand() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }
  function f(n) { return n.toFixed(1); }
  function repeat(n, fn){return Array.from({length:n}, (_,i)=>fn(i)).join('');}
  const colors = train ? ['#20233e','#635378','#ed9078','#e3b584','#3a4764','#323553','#1e283b','#0f1e2e','#ffcf95'] :
     home ? ['#153a49','#387277','#c08a68','#f7c181','#497175','#325b60','#1b4646','#0a302e','#ffe7af'] :
     ['#102e3e','#225167','#518394','#b5cbb2','#4c858b','#326375','#1e4759','#102f3a','#fff1b2'];
  const [top,sky,edge,glow,far,middle,front,dark,cream] = colors;
  const cx=train?681:home?604:652,cy=train?126:home?85:99,cr=train?47:home?27:48;
  function strip(points,rough=0){
    let result='M-5 320';
    for(let i=0;i<points.length-1;i++){
      const [x,y]=points[i], [x2,y2]=points[i+1];
      for(let j=0;j<9;j++) result+=' L'+f(x+(x2-x)*j/9)+' '+f(y+(y2-y)*j/9+(rand()-.5)*rough);
    }
    return result+' L'+points.at(-1).join(' ')+' L906 320Z';
  }
  function pine(x,y,h,ink) {
    const k = h/110;
    let body='M-1.2 2 L-1.1 -98 L1 -98 L1.8 2Z';
    for(const side of [-1,1]){
      let branch=' M0 -110';
      for(let j=0;j<15;j++){
        const yy=-105+6.4*j;
        const w=(3+1.25*j)*(.6+.5*rand());
        branch+='L'+f(side*w*.85)+' '+f(yy+3)+'l'+f(-side*w*.28)+' -1.4L'+f(side*w)+' '+f(yy+6)+'L'+f(side*w*.23)+' '+f(yy+2);
      }
      body+=branch+'L0 -7Z';
    }
    return '<path fill="'+ink+'" transform="translate('+f(x)+' '+f(y)+') scale('+f(k)+')" d="'+body+'"/>';
  }
  const trees=(n,x,span,y,h,c,drift=0)=>repeat(n,i=>pine(x+i/n*span,y+drift*i/n+rand()*6,10+rand()*h,c));
  const ridge1=strip([[-5,124],[101,128],[203,159],[260,137],[342,164],[421,120],[475,150],[553,125],[598,156],[636,163],[694,149],[761,120],[795,129],[855,102],[906,136]],6);
  const ridge2=strip([[-5,149],[157,165],[213,180],[305,168],[408,153],[483,175],[517,162],[604,190],[650,198],[738,160],[768,170],[824,144],[906,109]],4);
  const ridge3=strip([[-5,180],[221,150],[300,191],[440,177],[531,196],[590,205],[655,211],[718,196],[790,187],[846,170],[906,151]],4);
  const stars=repeat(130,()=>{
    const x=rand()*910, y=rand()*153, r=rand()**3*1.4+.3;
    if(Math.hypot(x-cx,y-cy)<cr+4) return '';
    if (r>1.48) return '<path transform="translate('+f(x)+' '+f(y)+')" fill="#fff4ce" opacity=".88" d="M0 -4L.85 -1 3.4 0 .85 .85 0 4 -1 .85 -3.4 0 -1 -1Z"/>';
    return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" opacity="'+f(.35+rand()*.55)+'" fill="white"/>';
  });
  const texture=repeat(90,()=>{
    const x=rand()*900,y=210+rand()*100;
    return '<path stroke="#99d1cb" stroke-width="'+f(rand()*1.2+.35)+'" opacity="'+f(.06+rand()*.21)+'" d="M'+f(x)+' '+f(y)+'h'+f(6+rand()*50)+'"/>';
  });
  const shine=repeat(32,i=>{
    const w=rand()*(55-i*1.1)+6;
    return '<path d="M'+f(cx-w/2+(rand()-.5)*(12+i*1.1))+' '+f(213+i*2.55)+'h'+f(w)+'" stroke="'+cream+'" stroke-linecap="round" stroke-width="'+f(rand()*2.4+.4)+'" opacity="'+f(.92-i*.021)+'"/>';
  });
  const cabin='<g transform="translate('+(home?'708 231) scale(1.42)':'777 220) scale(.53)')+'">'+
    '<path fill="'+dark+'" d="M-37 2V-32L-14 -58H30L53 -31V2Z"/><path d="M-46 -29L-17 -60H33L59 -30H13L-15 -57L-39 -29Z" fill="#796456"/>'+
    '<path d="M-36 -31L-15 -54L8 -31V1H-36Z" fill="#4c4540"/><path fill="'+dark+'" d="M20 -56V-69H28V-53Z"/>'+
    '<path fill="#ffb655" d="M-28 -26h10v12h-10zM-12 -26h10v12h-10zM17 -26h20v12h-20zM-18 -39h7v7h-7z"/>'+
    '<path opacity=".45" fill="url(#lamp)" d="M-75 -78H81V48H-75Z"/><path stroke="#553c31" d="M-23 -26v12M-7 -26v12M27 -26v12M17 -20h20M-28 -20H-2"/></g>';
  const bridge='<g fill="'+dark+'"><path d="M360 177H900V187H360Z"/>'+repeat(6,i=>'<path d="M'+(370+i*96)+' 245v-60h96v60h-8v-12a40 40 0 00-80 0v12Z"/>')+
    '<path d="M362 170h540M362 167h540" stroke="'+dark+'" stroke-width="1.5"/>'+repeat(49,i=>'<path d="M'+(363+11*i)+' 168v13" stroke="'+dark+'"/>')+
    '<g transform="translate(507 151)">'+repeat(3,i=>'<rect x="'+i*91+'" width="89" height="24" rx="4" fill="#263342"/><path fill="#e3b385" d="M'+(i*91+3)+' 3h82v2h-82Z"/>'+repeat(8,j=>'<rect x="'+(i*91+6+j*10)+'" y="7" height="8" width="7" rx="1.5" fill="'+(rand()>.17?'#ffda83':'#556370')+'"/>'))+
    '<path fill="#263342" d="M272 0h18q9 0 14 8l8 15h-40Z"/><path fill="'+cream+'" d="M295 6h6l5 9h-11ZM306 18h7v3h-7Z"/><circle fill="url(#lamp)" cx="314" cy="19" r="19"/></g></g>';
  return '<svg viewBox="0 0 900 300" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
  '<defs><linearGradient id="sky" x2="0%" y2="100%"><stop stop-color="'+top+'"/><stop offset=".37" stop-color="'+sky+'"/><stop offset=".61" stop-color="'+edge+'"/><stop offset=".8" stop-color="'+glow+'"/></linearGradient>'+
  '<radialGradient id="halo"><stop stop-color="'+cream+'" stop-opacity=".64"/><stop offset=".42" stop-color="'+cream+'" stop-opacity=".19"/><stop offset="1" stop-color="'+cream+'" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="lamp"><stop stop-color="#ffbb55"/><stop offset="1" stop-color="#ffbb55" stop-opacity="0"/></radialGradient>'+
  '<linearGradient id="water" x2="0%" y2="100%"><stop stop-color="'+(train?'#c98584':'#649796')+'"/><stop offset="1" stop-color="'+front+'"/></linearGradient>'+
  '<linearGradient id="veil"><stop stop-color="'+dark+'" stop-opacity=".8"/><stop offset=".43" stop-color="'+dark+'" stop-opacity=".54"/><stop offset=".74" stop-color="'+dark+'" stop-opacity="0"/></linearGradient>'+
  '<filter id="texture"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch"/></filter></defs>'+
  '<rect width="900" height="300" fill="url(#sky)"/>'+stars+
  '<circle cx="'+cx+'" cy="'+cy+'" r="158" fill="url(#halo)"/><circle cx="'+cx+'" cy="'+cy+'" r="'+cr+'" fill="'+cream+'"/>'+
  '<g fill="#fff7cb" opacity=".16"><path d="M409 113q37 -10 50 -9q48 -19 82 -5l73 3l-127 7Z M690 83q39 -7 70 -6l17 -5q15 -5 38 -1l20 2l65 -3v7Z M555 138q57 -7 91 -4q21 -7 36 -3l72 5l-76 3Z"/></g>'+
  '<path d="M520 18l-54 25 51 -22Z" fill="#fff" opacity=".8"/>'+
  '<path d="'+ridge1+'" fill="'+far+'"/><path d="'+ridge2+'" fill="'+middle+'"/><path d="'+ridge3+'" fill="'+front+'"/>'+
  '<path fill="url(#water)" d="M0 210H900V306H0Z"/>'+texture+shine+(train?bridge:'')+
  '<path fill="'+dark+'" d="M0 176L192 151L338 185L468 216L570 237 457 240L374 259L520 300H0Z"/>'+
  trees(25,288,205,179,39,dark,50)+trees(16,382,143,219,25,dark,12)+
  '<path fill="'+front+'" d="M900 155L828 179L750 210L672 226L777 231 900 221Z"/>'+
  trees(18,782,134,213,55,front,-37)+(train?'':cabin)+
  '<path fill="'+dark+'" d="M900 188L815 222 733 235L671 252L756 255L613 300H900Z"/>'+
  trees(11,803,110,245,103,dark,-32)+trees(9,15,107,256,145,dark,-20)+
  pine(871,229,184,dark)+pine(824,249,117,dark)+pine(893,224,247,dark)+
  '<path d="M0 289Q239 258 491 294L529 300H0Z M900 243Q800 253 658 300H900Z" fill="'+dark+'"/>'+
  '<rect width="900" height="300" fill="url(#veil)"/><rect width="900" height="300" filter="url(#texture)" opacity=".12" style="mix-blend-mode:soft-light"/></svg>';
}
