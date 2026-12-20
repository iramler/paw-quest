import {test} from './helpers.js';
import {assertPortraits,portraitGeometry} from './v2-portraits.js';

for(const [orientation,viewport] of [
  ['portrait',{width:390,height:844}],
  ['landscape',{width:844,height:390}],
]){
  test('V2 all nine portrait sets fit phone '+orientation+' dialogue and preserve its anchor',async({page})=>{
    assertPortraits(await portraitGeometry(page,viewport));
  });
}
