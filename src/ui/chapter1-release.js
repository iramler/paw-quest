const regionalMap=new URL('../../assets/chapter1/whiskerpaw-regional-map.webp',import.meta.url);
const celebration=new URL('../../assets/chapter1/woodland-celebration.webp',import.meta.url);

function illustration(source,description,width,height) {
  const image=document.createElement('img');
  image.src=source.href;
  image.alt=description;
  image.width=width;
  image.height=height;
  image.draggable=false;
  return image;
}

export function mountRegionalMap(panel,button,close) {
  const header=document.createElement('header');
  const title=document.createElement('h2');
  title.textContent='Whiskerpaw’s Map';
  const actions=document.createElement('div');
  actions.className='row';
  header.append(title,actions);

  const viewport=document.createElement('div');
  viewport.className='regional-map-viewport';
  viewport.setAttribute('role','region');
  viewport.setAttribute('aria-label','The Woodland illustration');
  viewport.append(illustration(regionalMap,
    'Elder Whiskerpaw’s hand-drawn map of Willowbrook, Woodland Entrance, Brookside Trail, Ranger Encampment, Gathering Grounds, Beaver Workshop, Deep Woodland and Rocky Foothills.',
    1536,1024));
  const zoom=button('Zoom In',()=>{
    const zoomed=viewport.classList.toggle('zoomed');
    zoom.textContent=zoomed?'Fit Map':'Zoom In';
    if(zoomed){
      viewport.dataset.menuScroll='';
      viewport.tabIndex=0;
      viewport.scrollTo((viewport.scrollWidth-viewport.clientWidth)/2,(viewport.scrollHeight-viewport.clientHeight)/2);
      viewport.focus({preventScroll:true});
    }else{
      delete viewport.dataset.menuScroll;
      viewport.removeAttribute('tabindex');
      viewport.scrollTo(0,0);
      zoom.focus({preventScroll:true});
    }
  },actions);
  const closeButton=button('Close Map',close,actions);
  closeButton.dataset.menuBack='';
  panel.append(header,viewport);
  closeButton.focus({preventScroll:true});
  return {viewport,fit:()=>zoom.click()};
}

export function mountChapterEnding(panel,button,{explore,save,title}) {
  const image=illustration(celebration,
    'Lyra and Halo celebrate in a sunlit woodland alongside Tibbons, a raccoon in blue goggles and an orange scarf.',
    1672,941);
  image.className='chapter-ending-art';
  const heading=document.createElement('div');
  heading.className='chapter-ending-copy';
  const logo=document.createElement('p');
  logo.className='chapter-ending-logo';
  logo.textContent='Paw Quest';
  const complete=document.createElement('h1');
  complete.textContent='Chapter 1 Complete!';
  const goodbye=document.createElement('p');
  goodbye.textContent='See you soon for Chapter 2!';
  const teaser=document.createElement('p');
  teaser.className='chapter-ending-teaser';
  teaser.textContent='The adventure continues...';
  heading.append(logo,complete,goodbye,teaser);
  const actions=document.createElement('div');
  actions.className='chapter-ending-actions';
  if(explore){
    button('Continue Exploring',explore,actions);
    button('Save Game',save,actions);
  }
  button('Return to Title',title,actions);
  panel.append(image,heading,actions);
  actions.firstElementChild.focus({preventScroll:true});
}
