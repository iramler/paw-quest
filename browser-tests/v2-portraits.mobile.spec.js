import {test,expect} from './helpers.js';
import {assertPortraits,portraitGeometry} from './v2-portraits.js';

for(const [orientation,viewport] of [
  ['portrait',{width:390,height:844}],
  ['landscape',{width:844,height:390}],
]){
  test('V2 all nine portrait sets fit phone '+orientation+' dialogue and preserve its anchor',async({page})=>{
    const results=await portraitGeometry(page,viewport);
    assertPortraits(results);
    if(orientation==='portrait'){
      const lyra=results.find(r=>r.character==='lyra'&&r.fallback);
      expect(lyra.slot.height).toBeGreaterThanOrEqual(75);
      expect(lyra.slot.width).toBeGreaterThanOrEqual(80);
      expect(lyra.dialogue.height).toBeGreaterThanOrEqual(100);
    }
  });
}
