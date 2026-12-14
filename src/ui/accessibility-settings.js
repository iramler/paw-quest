const textSizes=[['standard','Standard'],['large','Large'],['extra-large','Extra Large']];
const palettes=[['standard','Standard'],['blue-amber','Blue / amber'],['magenta-green','Magenta / green'],['high-contrast','High contrast']];
const choice=(options,value)=>options.some(([key])=>key===value)?value:options[0][0];

export function accessibilityPreferences(saved={}) {
  return {textSize:choice(textSizes,saved.textSize),palette:choice(palettes,saved.palette),
    reducedMotion:saved.reducedMotion===true,screenShake:saved.screenShake!==false,
    brightEffects:saved.brightEffects!==false,showCompass:saved.showCompass!==false,movement:saved.movement==='run'?'run':'walk'};
}

export const movementDelay=movement=>movement==='run'?140:215;
export const textScale=size=>size==='extra-large'?1.55:size==='large'?1.33:1;

export function applyAccessibility(root,settings) {
  root.dataset.textSize=settings.textSize;
  root.dataset.palette=settings.palette;
  root.toggleAttribute('data-reduced-motion',settings.reducedMotion);
  root.style.setProperty('--text-scale',textScale(settings.textSize));
}

export function accessibilityControls(settings,change,{includeMovement=false,includeCompass=false,restoreDefaults=false}={}) {
  const group=document.createElement('fieldset');
  group.className='accessibility-controls';
  const legend=document.createElement('legend');
  legend.textContent='Accessibility';
  group.append(legend);
  const controls=new Map();
  function options(key,title,choices){
    const label=document.createElement('label'), select=document.createElement('select');
    select.setAttribute('aria-label',title);
    label.append(title,select);
    for(const [value,text] of choices)select.add(new Option(text,value));
    controls.set(key,select);
    select.value=settings[key];
    select.onchange=()=>{
      change({[key]:select.value});
      if(key==='palette')paintPalette(select.value);
    };
    group.append(label);
  }
  options('textSize','Text size',textSizes);
  options('palette','Color and contrast',palettes);
  const toggles=[['reducedMotion','Reduce motion'],['screenShake','Screen shake'],['brightEffects','Bright battle effects']];
  if(includeCompass)toggles.push(['showCompass','Show Compass']);
  for(const [key,title] of toggles){
    const label=document.createElement('label'), input=document.createElement('input');
    label.className='check';
    input.type='checkbox';
    controls.set(key,input);
    input.checked=settings[key];
    input.onchange=()=>change({[key]:input.checked});
    label.append(input,title);
    group.append(label);
  }
  if(includeMovement)options('movement','Keyboard and touch movement',[['walk','Walk'],['run','Run']]);
  const preview=document.createElement('div');
  preview.className='battle-palette-preview';
  preview.dataset.theme=settings.battleTheme;
  preview.setAttribute('aria-label','Battle palette preview');
  const paintPalette=palette=>{
    preview.dataset.samplePalette=palette;
    preview.replaceChildren();
    for(const [className,label] of [['healthy','Healthy'],['wounded','Wounded'],['critical','Critical'],['magic','MP']]){
      const chip=document.createElement('span');
      chip.className=className;
      chip.textContent=label;
      preview.append(chip);
    }
  };
  paintPalette(settings.palette);
  group.append(preview);
  const note=document.createElement('p');
  note.textContent='Battle themes affect the battle interface. High Contrast overrides both themes.';
  group.append(note);
  const sample=document.createElement('p');
  sample.className='text-sample';
  sample.textContent='Lyra follows the path. A little further and she’ll be home.';
  group.append(sample);
  if(restoreDefaults){
    const restore=document.createElement('button');
    restore.type='button';
    restore.textContent='Restore Defaults';
    restore.onclick=()=>{
      const defaults=accessibilityPreferences(), patch={};
      for(const [key,control] of controls){
        const value=defaults[key];
        patch[key]=value;
        if(control.type==='checkbox')control.checked=value;
        else control.value=value;
      }
      change(patch);
      paintPalette(defaults.palette);
    };
    group.append(restore);
  }
  return group;
}
