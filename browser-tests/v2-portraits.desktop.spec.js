import {test} from './helpers.js';
import {assertPortraits,portraitGeometry} from './v2-portraits.js';

test('V2 all nine portrait sets fit the desktop dialogue and preserve its anchor',async({page})=>{
  assertPortraits(await portraitGeometry(page,{width:1180,height:720}));
});
