// Shared battlefield markup. The sandbox supplies its comparison controls
// and production supplies Settings and Inspection.
export function mountBattleInterface(root,{tools,demo='',before=null}) {
  const template=document.createElement('template');
  template.innerHTML=`
  <section id="battlefield" aria-label="Battlefield">
    <header id="toolbar">
      <div id="speed" class="speed panel" role="group" aria-label="Battle speed">
        <button type="button" data-speed="1">1×</button>
        <button type="button" data-speed="1.5">1.5×</button>
        <button type="button" data-speed="2">2×</button>
        <button type="button" data-speed="3">3×</button>
      </div>
      <div class="tools">
${tools}
        <button id="log" class="panel icon" type="button" aria-label="Open battle log" title="Battle log">
          <svg width="21" height="19" viewBox="0 0 24 22" fill="none" aria-hidden="true"><path d="M12 5c-3-2-7-3-10-2v15c3-1 7 0 10 2 3-2 7-3 10-2V3c-3-1-7 0-10 2Zm0 0v15M5 7l4 1m6 0 4-1M5 11l4 1m6 0 4-1" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        </button>
      </div>
    </header>
    <p id="narration" class="panel" role="status" aria-live="polite">Preparing the encounter…</p>
    <div id="stage">
      <canvas aria-hidden="true"></canvas>
      <div id="fighters"></div>
    </div>
${demo}
    <div id="commands" class="panel" aria-label="Battle commands"></div>
  </section>
  <div id="party" aria-label="Party status"></div>
`;
  root.insertBefore(template.content,before);
}
