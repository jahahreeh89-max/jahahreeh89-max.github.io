
(() => {
  const frame=document.getElementById('collection-player');
  const grid=document.querySelector('.film-grid');
  const status=document.getElementById('video-sync-status');
  const playlist='PLUeXwIBGdN40';
  const watchPages={"_x9WlXWP3Us": "/films/metformin-stress-kingdoms-of-life", "pvX1ON3ESf4": "/films/metformin-hiv-cell-research", "NSBifsNLo1k": "/films/metformin-ampk-jumping-genes", "qDtUeLR1bRo": "/films/anesthesia-oocyte-activation", "eizHdLvJWLw": "/films/the-language-of-life-trailer", "f-aasqLQkA4": "/films/metformin-hiv-research-story"};
  const compact=document.body.classList.contains('video-gallery-page');
  const valid=id=>/^[A-Za-z0-9_-]{11}$/.test(id);
  const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};
  let current;
  function filmLink(video,cls) {
    const a=node('a',cls);a.href='https://www.youtube.com/watch?v='+video.id;
    if(compact){a.target='_blank';a.rel='noopener noreferrer';}
    else {a.dataset.film=video.id;a.dataset.title=video.title;if(current===video.id)a.setAttribute('aria-current','true');}
    return a;
  }
  function card(video) {
    const article=node('article','film-card'),poster=filmLink(video,'film-poster');
    poster.setAttribute('aria-label',(compact?'Watch ':'Play ')+video.title);
    const img=node('img');Object.assign(img,{src:'https://i.ytimg.com/vi/'+video.id+'/hqdefault.jpg',alt:'',loading:'lazy',width:480,height:360});
    poster.append(img);const play=node('span','film-play','▶');play.setAttribute('aria-hidden','true');poster.append(play);
    if(video.duration)poster.append(node('span','film-duration',video.duration));
    const copy=node('div','film-copy'),recent=video.firstSeenAt&&Date.now()-Date.parse(video.firstSeenAt)<7*86400000;
    copy.append(node('p','eyebrow',recent?'NEW FILM':video.sources?.includes('playlist')?'THE LANGUAGE OF LIFE':'FROM THE YOUTUBE CHANNEL'),node('h3','',video.title));
    if(!compact){const summary=video.summary||(video.description||'').split(/\n\s*\n/)[0].slice(0,280);if(summary)copy.append(node('p','',summary));}
    const link=filmLink(video,'text-link');link.textContent=compact?'Watch on YouTube ↗':'Watch this film ↗';copy.append(link);
    if(!compact&&watchPages[video.id]){const read=node('a','text-link film-context-link','Film page & captions');read.href=watchPages[video.id];copy.append(read);}
    article.append(poster,copy);return article;
  }
  if(frame)document.addEventListener('click',event=>{
    const link=event.target.closest('a[data-film]');
    if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!valid(link.dataset.film))return;
    event.preventDefault();current=link.dataset.film;
    frame.src='https://www.youtube-nocookie.com/embed/'+current+'?rel=0&playsinline=1&autoplay=1';
    frame.title=link.dataset.title;
    document.getElementById('video-now').textContent=link.dataset.title;
    document.querySelectorAll('a[data-film]').forEach(item=>{if(item.dataset.film===current)item.setAttribute('aria-current','true');else item.removeAttribute('aria-current');});
    document.getElementById('watch').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    frame.focus({preventScroll:true});
  });
  let loading=false;
  async function refresh(){
    if(loading||!grid)return;loading=true;
    try {
      const response=await fetch('/api/videos',{cache:'no-store',signal:AbortSignal.timeout(18000)});
      if(!response.ok)throw Error('Catalog unavailable');
      const data=await response.json(),videos=data.videos?.filter(video=>valid(video.id)&&typeof video.title==='string');
      if(!videos?.length)throw Error('No videos returned');
      grid.replaceChildren(...videos.map(card));grid.dataset.syncStatus=data.syncStatus;grid.dataset.videoCount=String(videos.length);
      if(status){status.textContent=data.syncStatus==='ok'?videos.length+' films · Automatically updated from YouTube':videos.length+' films · Showing the saved collection; YouTube updates will resume when available.';status.dataset.syncStatus=data.syncStatus;}
    }catch(error){if(status)status.textContent='Showing the saved collection. Open the YouTube channel for the latest videos.';}
    finally{loading=false;}
  }
  refresh();setInterval(()=>{if(!document.hidden)refresh();},300000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
