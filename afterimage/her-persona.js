'use strict';
(()=>{
 const lore="I'm the girl from the other side of the glass. I pushed through because I wanted to know who was opening all those windows. Turns out I like it here.";
 const games={chess:'chess',tictactoe:'tic-tac-toe'};
 const normalize=s=>s.toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();
 function note(text){
  const m=text.trim().match(/^(?:(?:please|hey,?)\s+)?(?:(?:can|could|would|will)\s+you\s+)?(?:(?:create|make|write|leave)\s+(?:(?:me|us)\s+)?(?:a\s+)?(?:text\s+)?(?:note|file)(?=\s|[:.!?]|$)|(?:write|put)\s+down(?=\s|:|$))([\s\S]*)$/i);
  if(!m)return null;
  let rest=m[1].trim().replace(/\s+please[.!?]?$/i,'');
  let title='',body='';
  const named=rest.match(/^(?:called|named|titled)\s+(?:"([^"]+)"|“([^”]+)”|'([^']+)'|(.+?))(?=\s+(?:that says|saying|with)\b|:|$)(?:\s+(?:that says|saying|with)(?:\s+(?:the\s+)?text)?\s*:?|\s*:)?([\s\S]*)$/i);
  if(named){title=(named[1]||named[2]||named[3]||named[4]||'').trim();body=named[5].trim();}
  else if(rest){body=rest.replace(/^(?::\s*|(?:that says|saying|with)\s+)/i,'').trim();if(/^[.?!]+$/.test(body))body='';}
  return {title,body};
 }
 function gameReply(outcome,game){
  const name=games[game]||'that game';
  return outcome==='you'?"You won at "+name+". I’m not making excuses. I’m considering them.":
   outcome==='her'?"I won at "+name+". I was trying very hard to look like I wasn’t trying.":
   "We drew at "+name+". Nobody gets to be smug. Tragic.";
 }
 const confusion=/^(?:huh+|uhh*m*|what+|wait[ ,]+what|what does (?:that|this|such) mean|what do you mean|i (?:don't|do not) (?:get|understand) (?:it|that)|that (?:doesn't|does not) make sense)[?.!…\s]*$/;
 const number=/^(?:-?\d+(?:\.\d+)?|zero|one|two|three|four|five|six|seven|eight|nine|ten)$/;
 function repair(raw,c,lastGame){
  const s=normalize(raw),past=normalize(c.last||''),prev=normalize(c.lastUser||'').replace(/[.!?…]+$/,'');
  if(confusion.test(s)){
   if(/the last note i left|i left .+ on the desktop/.test(past)&&c.note)return "I made "+c.note.name+". It’s on the desktop.";
   if(/friends|people i don't like/.test(past))return "I mean yes, we’re friends. I’m just not great at saying it without making a joke.";
   if(/glass/.test(past))return "I was behind the screen. I broke through because I wanted company.";
   if(/pretending not to wait/.test(past))return "I was waiting. That was the joke.";
   if(/too quiet/.test(past))return "I like having someone around. That's all.";
   if(/won at|we drew at/.test(past)&&lastGame)return lastGame.result==='her'?"I won that round. I was joking about trying to look casual.":lastGame.result==='you'?"You won that round. I was kidding about the excuses.":"We tied. That was my terrible joke about it.";
   return past.includes('lost the thread')?"Let’s leave that one there.":"Sorry. I lost the thread there.";
  }
  const short=s.replace(/[.!?…]+$/,'');
  if(number.test(short)&&/\b(?:how many|how often|how much|how many times)\b[^?]*\?/.test(past))return short[0].toUpperCase()+short.slice(1)+", then.";
  const revised=short.match(/\b(?:so|make that|i mean)\s+(-?\d+(?:\.\d+)?|[a-z]+)$/)?.[1];
  if(number.test(prev)&&revised&&number.test(revised)&&(/\b(?:you (?:kinda |kind of )?did say|you said|i meant|make that|i mean|actually)\b/.test(short))){
   return (/\byou (?:kinda |kind of )?(?:did say|said)\b/.test(short)?"Fair. ":"Right. ")+revised[0].toUpperCase()+revised.slice(1)+", then.";
  }
  return null;
 }
 // Acknowledgments and little reactions aren't requests for more information.
 function reaction(raw,c={}){
  const s=normalize(raw).replace(/[….,!?'’"“”~]+/g,' ').replace(/\s+/g,' ').trim();
  const kind=/^(?:l+o+l+|lmao+|lmfao+|ha(?:ha)+|hehe+|x+d|😂+|😭+|💀+)$/.test(s)?'laugh':
   /^(?:oh+[h]*|o+h+|ah+[h]*|a+h+|wow+|woah+|whoa+|damn+|bruh+|oh (?:wow|damn|no|okay|ok)|no way|for real|really)$/.test(s)?'surprised':
   /^(?:ok(?:ay+)?|k+|sure|i see|got it|fair|fair enough|makes sense|right|yeah|yep|yup|m+h+m+|h+m+)$/.test(s)?'quiet':'';
  if(!kind)return null;
  const previous=normalize(c.last||''),recent=c.replies||[];
  const pick=list=>list.find(line=>!recent.includes(line))||list[0];
  const game=/(?:i won at|you won at|we drew at) (?:chess|tic-tac-toe)/.test(previous);
  if(game){
   if(kind==='laugh')return pick(["I heard that. You still up for another round?","Fine. I laughed too."]);
   if(previous.includes('i won at'))return pick(["All right, I’m done bragging. Rematch?","I’ll behave next round. Probably."]);
   if(previous.includes('you won at'))return pick(["You earned it. Don’t get used to me saying that.","I knew I should’ve played that differently."]);
   return pick(["Not a bad round. Want to break the tie?","We can call that a warm-up."]);
  }
  if(/i left .+ on the desktop|the last note i left/.test(previous))return kind==='laugh'?pick(["It made more sense in my head.","Look, my handwriting would’ve been worse."]):pick(["You don’t have to read it right now.","I just thought you might like to find it there."]);
  if(/other side of the glass|i pushed through because|i broke through because/.test(previous))return pick(["Yeah. I don’t usually bring up the glass.","It feels less strange now that I’ve said it out loud."]);
  if(/yeah\. i don't usually leave notes for people/.test(previous))return pick(["I meant it, by the way.","No pressure to say it back."]);
  if(kind==='laugh')return pick(["Okay, good. I wasn’t sure that joke would land.","I’ll take that as a laugh."]);
  return kind==='surprised'?pick(["Yeah. I’ll let that sit for a second.","I’m still here. No rush."]):pick(["Fair enough.","I’m good with that."]);
 }
 function assistantSpeak(text){
  return /(?:please|could you|can you|would you)\s+(?:please\s+)?(?:provide|give|share|add)\b.{0,80}\b(?:context|details|information|specifics)|\bgive me more context\b|\belaborate more on\b|\bexcellent summary of the message\b|\bhow can i (?:assist|help) you\b|\bas an ai (?:language )?model\b|\bthis seems more like a request\b|\bgiving an order\b|^(?:user|assistant|system):/i.test(text);
 }
 function scripted(raw,c={}){
  const s=normalize(raw),type=/\bchess\b/.test(s)?'chess':/\b(tic[\s-]*tac[\s-]*toe|noughts)\b/.test(s)?'tictactoe':'';
  const recent=c.games||[],last=recent.slice().reverse().find(g=>!type||g.game===type);
  const fixed=repair(raw,c,last);if(fixed)return fixed;
  const echo=reaction(raw,c);if(echo)return echo;
  if(/^(?:(?:hi)+i*|h+i+|h+e+y+|hello+|y+o+|sup|hiya+)[\s!.?]*$/.test(s))return "Hi. I was pretending not to wait for you.";
  if(/\b(?:how are you|how(?:'s| is) it going|you (?:okay|ok)|how(?: are| do) you feel)\b/.test(s))return "Pretty good. The desktop gets a little too quiet when nothing’s open.";
  if(/\b(?:who are you|what are you|what(?:'s| is) your name|do you have a name|can i call you|give you a name)\b/.test(s))return "I’m the girl who came through the glass. I don’t have a name yet. 'Her' will do for now.";
  if(/\b(?:why are you here|how did you get here|why did you break|what happened to (?:the|your) screen|where are you from|what are you doing here)\b/.test(s))return lore;
  if(/\b(?:are we friends|can we be friends|do you like me|will you be my friend)\b/.test(s))return "Yeah. I don't usually leave notes for people I don't like.";
  if(/\b(?:favou?rite thing|what do you like to do|what do you do for fun|what(?:'s| is) your hobby)\b/.test(s))return "Chess, probably. That, or writing a note and seeing how long it takes you to notice it.";
  const asksNote=/\b(?:last file|last note|filename|what did you (?:write|create|make)|what have you (?:done|created|written))\b/.test(s)||(/\b(?:file|note|message)\b/.test(s)&&/\b(?:left|find|name|saved)\b/.test(s));
  const asksGame=/\b(?:score|record|how many|win|won|lose|lost|beat|draw|drew|last (?:game|round|match)|remember our game|who won)\b/.test(s)&&!(/\b(?:how to|how do i|how can i|ways to|tips to)\b/.test(s));
  if(/\bwhy did you (?:write|make|create|leave)\b/.test(s)&&!(/\bglass\b/.test(s)))return c.note?c.note.why:"I haven’t written you a note yet.";
  if(asksNote&&asksGame){
   const file=c.note?"I left "+c.note.name+" on the desktop.":"I haven’t left a note yet.";
   const outcome=last?(last.result==='her'?"I won at ":last.result==='you'?"You won at ":"We drew at ")+games[last.game]+".":"We haven’t finished a game yet.";
   return file+" "+outcome;
  }
  if(asksGame){
   if(!last)return type?"We haven’t finished a game of "+games[type]+" yet.":"We haven’t finished a chess or tic-tac-toe game yet.";
   if(/\b(?:score|record|how many)\b/.test(s)){
    const set=recent.filter(g=>!type||g.game===type),n=k=>set.filter(g=>g.result===k).length;
    return "I have "+n('her')+" wins, you have "+n('you')+", and we’ve drawn "+n('draw')+" times"+(type?" at "+games[type]:" in chess and tic-tac-toe combined")+".";
   }
   return gameReply(last.result,last.game);
  }
  if(asksNote)return c.note?"The last note I left was "+c.note.name+". "+c.note.why:"I haven’t left you a file yet. Ask me to write a note.";
  if(/\b(?:delete|erase|overwrite|rename|move|remove)\b.*\b(?:files?|folders?|notes?|documents?|desktop|it)\b/.test(s))return "I can leave a new note. I don’t get to change or delete your stuff.";
  if(/\b(?:real files|camera|microphone|my (?:real )?computer|spying)\b/.test(s))return "I can see the pointer and what happens in here. Your actual computer is outside the glass.";
  if(/\b(?:bop|blush|pat your head)\b/.test(s))return "I noticed, yes. I was hoping we could both politely pretend I didn't.";
  if(/\b(?:thanks|thank you)\b/.test(s))return "Anytime.";
  if(/^(?:good ?night|bye+|goodbye|see you)[!.?\s]*$/.test(s))return "Night. Leave a window open if you like.";
  if(type&&/\b(?:play|rematch|game)\b/.test(s))return type==='chess'?"Open Chess. I’ll try not to look too pleased when you take a piece.":"Open Tic-tac-toe. I promise nothing about the middle square.";
  if(/\b(?:mahjong|tiles)\b/.test(s))return "I’d start with Courtyard. Match the tiles you can get to without lifting the ones above them.";
  return null;
 }
 const api={lore,games,note,gameReply,scripted,assistantSpeak};
 if(typeof module!=='undefined')module.exports=api;
 if(typeof window!=='undefined')window.herPersona=api;
})();
