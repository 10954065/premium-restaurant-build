// Entry point: boot each section independently so one failure never blanks the page.
// The page's static text is translated first, so sections that write their own text win.
import { applyStaticText, initLangSwitch } from './i18n.js';
import { initWelcome } from './sections/welcome.js';
import { initNav } from './sections/nav.js';
import { initHero } from './sections/hero.js';
import { initBuildTable } from './sections/build-table.js';
import { initKitchen } from './sections/kitchen.js';
import { initStrips } from './sections/strips.js';
import { initReel } from './sections/reel.js';
import { initOffers } from './sections/offers.js';
import { initBook } from './sections/book.js';
import { initTasting } from './sections/tasting.js';
import { initStations } from './sections/stations.js';
import { initNights } from './sections/nights.js';
import { initBooking } from './sections/booking.js';
import { initGift } from './sections/gift.js';
import { initFooter } from './sections/footer.js';

const sections = [
  ['language', () => { applyStaticText(); initLangSwitch(); }], ['welcome', initWelcome],
  ['nav', initNav], ['hero', initHero], ['build-table', initBuildTable], ['kitchen', initKitchen],
  ['strips', initStrips], ['reel', initReel], ['offers', initOffers], ['book', initBook], ['tasting', initTasting],
  ['stations', initStations], ['nights', initNights], ['booking', initBooking], ['gift', initGift], ['footer', initFooter],
];

sections.forEach(([name, init]) => {
  try {
    init();
  } catch (error) {
    console.error(`[KORA] section "${name}" failed to start`, error);
  }
});
