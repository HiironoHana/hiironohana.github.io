'use strict';
(()=>{
 const icon=(name,size=18)=>'<svg width="'+size+'" height="'+size+'" aria-hidden="true"><use href="#'+name+'"/></svg>';
 const svgIcon=(name,x,y,size=26)=>'<use class="rm-icon" href="#'+name+'" x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'"/>';
 const box=(x,y,w,h,body,style='box')=>'<rect class="rm-'+style+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5"/>'+body;
 const text=(x,y,copy,style='line')=>'<text class="rm-'+style+'" x="'+x+'" y="'+y+'">'+copy+'</text>';
 const pin=(x,y,n)=>'<circle class="rm-pin" cx="'+x+'" cy="'+y+'" r="13"/><text class="rm-pin-text" x="'+x+'" y="'+y+'">'+n+'</text>';
 const arrow=(line)=>'<path class="rm-arrow" d="'+line+'" marker-end="url(#rm-arrow-tip)"/>';
 const art=(what,body)=>'<svg class="rm-diagram" viewBox="0 0 600 216" role="img" aria-label="'+what+'"><defs><marker id="rm-arrow-tip" viewBox="0 0 9 9" markerWidth="7" markerHeight="7" refX="8" refY="4.5" orient="auto-start-reverse"><path d="M1 1L8 4.5 1 8" fill="none" stroke="#dac6fa" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>'+body+'</svg>';
 const pages=[
  {
   tab:'Portfolio',icon:'ex-folder',title:'Find Nick’s work',
   body:'My Portfolio is Nick’s stuff.',
   art:()=>art('The My Portfolio desktop shortcut opens a folder with Read Me, Skills, and My Projects.',
    box(25,27,210,165,text(42,53,'Desktop','small')+
     box(44,68,170,67,svgIcon('ex-folder',56,87,27)+text(91,108,'My Portfolio'),'highlight')+
     '<path class="rm-divider" d="M25 154h210"/>'+text(42,179,'Menu','small')+svgIcon('ex-folder',99,162,20))+
    box(349,23,224,172,text(367,49,'My Portfolio','small')+'<path class="rm-divider" d="M349 58h224"/>'+
     svgIcon('ex-text',367,77,21)+text(400,94,'Read Me.txt')+
     svgIcon('ex-text',367,113,21)+text(400,130,'Skills.txt')+
     svgIcon('ex-folder',367,149,21)+text(400,166,'My Projects'))+
    pin(234,102,1)+arrow('M253 102H329')+pin(350,102,2)),
   steps:['Open <strong>My Portfolio</strong> on the desktop.','Open <strong>Read Me.txt</strong> for Nick’s intro or <strong>Skills.txt</strong> for what he works with. <strong>My Projects</strong> is where the projects will go.'],
   actions:[['workspace','Open My Portfolio','ex-folder']]
  },
  {
   tab:'Search',icon:'ex-search',title:'Find an app or a file',
   body:'Can’t find something? Search in Menu.',
   art:()=>art('Open Menu on the taskbar, then type in Search apps and files to find Chess.',
    box(23,26,226,164,text(43,54,'Taskbar','small')+
     box(43,125,94,44,text(61,153,'Menu'),'highlight')+
     svgIcon('ex-folder',153,134,25)+svgIcon('ex-web',195,134,25))+
    box(320,25,254,166,text(338,51,'Menu','small')+
     box(338,63,218,40,svgIcon('ex-search',346,73,20)+text(376,89,'Search apps and files','small'),'highlight')+
     text(340,132,'Programs','small')+
     svgIcon('ex-chess',345,142,24)+text(380,161,'Chess'))+
    pin(68,114,1)+arrow('M146 147h128V83h50')+pin(558,83,2)),
   steps:['Choose <strong>Menu</strong> in the taskbar.','Use <strong>Search apps and files</strong>. Try typing <strong>Chess</strong>, <strong>Skills</strong>, or the name of a note you made.'],
   actions:[['explorer','Open File Explorer','ex-folder']]
  },
  {
   tab:'Files',icon:'ex-text',title:'Make a folder or a note',
   body:'Files here stay in this browser. Your real desktop is safe.',
   art:()=>art('A blank desktop opens the right-click menu. Choose New for New folder or New text document.',
    box(26,22,223,174,text(44,51,'Blank desktop','small')+
     '<path class="rm-cursor" d="M89 69v32l8-7 6 13 6-3-7-13h12z"/>'+
     box(119,87,111,85,text(131,115,'New','line')+'<path class="rm-divider" d="M126 126h96"/>'+text(131,153,'Personalize','small'),'highlight'))+
    box(339,48,234,121,text(356,77,'New','small')+
     svgIcon('ex-folder',355,89,25)+text(388,108,'New folder')+
     svgIcon('ex-text',355,126,25)+text(388,145,'New text document'))+
    pin(103,69,1)+arrow('M232 113h81')+pin(335,113,2)),
   steps:['<strong>Right-click</strong> an empty part of the desktop. On a phone, <strong>press and hold</strong>.','Choose <strong>New</strong>, then <strong>New folder</strong> or <strong>New text document</strong>. Give it a name. To toss it, right-click it and choose <strong>Move to Recycle Bin</strong>. You can restore it until you empty the bin.'],
   actions:[['explorer','Open File Explorer','ex-folder']]
  },
  {
   tab:'Play & chat',icon:'ex-chess',title:'Play me. Or say hi.',
   body:'If you want to tell me I’m bad at chess, open Talk with HER first. At least let me defend myself.',
   art:()=>art('Chess is among the desktop shortcuts. Talk with HER is the black shortcut on the right side of the desktop.',
    box(24,22,551,173,text(43,49,'Desktop','small')+
     box(49,67,157,53,svgIcon('ex-chess',61,79,27)+text(96,100,'Chess'),'highlight')+
     '<path class="rm-divider" d="M24 161h551"/>'+text(46,184,'Menu','small')+
     box(375,101,175,46,'<rect x="387" y="115" width="17" height="17" fill="#030305" stroke="#81728f"/>'+text(415,130,'Talk with HER'),'highlight'))+
    pin(93,143,1)+arrow('M111 138l16-15')+pin(480,70,2)+arrow('M476 86l-8 12')),
   steps:['Open <strong>Chess</strong> or <strong>Tic-tac-toe</strong> from the desktop to play me. <strong>Mahjong</strong> is the solo one.','Open the black <strong>Talk with HER</strong> shortcut to the right of me. Try asking me to leave you a note. No download needed.'],
   actions:[['chess','Play Chess','ex-chess'],['talk','Talk with HER','ex-screen']]
  }
 ];
 function mount(host,open){
  host.classList.add('readme-guide');
  host.innerHTML='<header class="rm-head"><div class="rm-kicker"><span aria-hidden="true"></span>A note from HER</div><h1>Start here.</h1><p>Nick made the desktop. I wrote the instructions.</p></header><nav class="rm-tabs" aria-label="Desktop tutorials"></nav><section class="rm-page" aria-labelledby="rm-lesson"></section>';
  const nav=host.querySelector('.rm-tabs'), page=host.querySelector('.rm-page');
  const tabs=pages.map((item,i)=>{
   const button=document.createElement('button');button.type='button';
   button.innerHTML=icon(item.icon)+'<span>'+item.tab+'</span>';button.onclick=()=>show(i);
   nav.append(button);return button;
  });
  function show(i){
   const item=pages[i];if(!item)return;
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   page.innerHTML='<h2 id="rm-lesson">'+item.title+'</h2><p class="rm-intro">'+item.body+'</p><figure>'+item.art()+'</figure><ol class="rm-steps">'+item.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol><div class="rm-actions"></div>';
   const actions=page.querySelector('.rm-actions');
   for(const [id,label,mark] of item.actions){
    const button=document.createElement('button');button.type='button';button.innerHTML=icon(mark)+'<span>'+label+'</span>';button.onclick=()=>open(id);actions.append(button);
   }
  }
  show(0);
 }
 window.mountAfterimageReadme=mount;
})();
