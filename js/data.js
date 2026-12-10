// All site content lives here. Edit names, prices, hours or nights without touching layout.
// KORA is a fictional restaurant created as a demo by Sunleon Router Enterprise.
// English is written here; French overrides live in i18n/content-fr.js and are merged in at the
// bottom of this file when the page is in French.
import { LANG, localize } from './i18n.js';
import { FR } from './i18n/content-fr.js';

const BRAND_EN = {
  name: 'KORA',
  tagline: 'World Kitchen & Sky Bar',
  place: 'Airport City, Accra',
  story: 'Named for the 21-string kora: four kitchens, one table, played in harmony.',
  phoneDisplay: '+233 (0) 30 000 0000', // placeholder for the demo
  whatsapp: '+233 30 000 0000', // placeholder: the restaurant's WhatsApp number, international format
  email: 'hello@kora.example',
  address: 'Level 12, Airport City, Accra, Ghana',
  agency: {
    name: 'Sunleon Router Enterprise',
    url: 'https://www.sunleonrouterenterprise.com/?utm_source=kora-demo&utm_medium=demo-site&utm_campaign=restaurant',
  },
};

// Keys follow Date#getUTCDay(): 0 = Sunday. Use null for a closed day.
export const HOURS = {
  0: { open: '11:00', close: '22:30' },
  1: { open: '12:00', close: '23:00' },
  2: { open: '12:00', close: '23:00' },
  3: { open: '12:00', close: '23:00' },
  4: { open: '12:00', close: '23:00' },
  5: { open: '12:00', close: '00:30' },
  6: { open: '12:00', close: '00:30' },
};

const CUISINES_EN = {
  china: { label: 'China', native: '中国厨房', accent: '#c0392b' },
  italy: { label: 'Italy', native: 'Cucina', accent: '#2f6b4f' },
  turkiye: { label: 'Türkiye', native: 'Mutfak', accent: '#b5543a' },
  ghana: { label: 'Ghana', native: 'Gold Coast', accent: '#c9a25a' },
  sweet: { label: 'Sweet', native: 'Dolci · Tatlı', accent: '#8a5a44' },
};

// For the dish dialog: where the dish comes from, and what the sommelier would pour with it.
const DISH_NOTES = {
  'dimsum-basket': { story: 'Har gow is the test of a dim sum chef: a pleated wrapper thin enough to read through. Ours are folded by hand every morning.', pairWith: 'Champagne, blanc de blancs', pairNote: 'fine bubbles and chalk for the delicate prawn.' },
  'peking-duck': { story: 'The duck hangs for two days so the skin dries to lacquer, as it did in the old roast houses of Beijing.', pairWith: 'Pinot Noir, Burgundy', pairNote: 'red fruit and soft tannin to meet the fat and the hoisin.' },
  'pepper-beef': { story: 'Cracked pepper meets wok hei, the “breath of the wok” that only a roaring flame can give.', pairWith: 'Syrah, Northern Rhône', pairNote: 'its own black-pepper note answers the sauce.' },
  'mapo-tofu': { story: 'A Chengdu classic, named for the grandmother who first cooked it for travellers in the 1860s.', pairWith: 'Riesling Kabinett', pairNote: 'a touch of sweetness cools the Sichuan tingle.' },
  'yangzhou-rice': { story: 'From the canal city of Yangzhou, where fried rice is judged grain by grain: each one separate, each one glossed.', pairWith: 'Lychee Jasmine Martini', pairNote: 'floral and cool beside the smoky rice.' },
  'truffle-tagliolini': { story: 'Forty egg yolks to the kilo, rolled and cut by hand as in Piedmont, where the truffle hunters still go out at dawn.', pairWith: 'Barolo', pairNote: 'Nebbiolo’s rose and tar were made for truffle.' },
  'burrata-pizza': { story: 'Neapolitan dough rested for forty-eight hours, then baked for ninety seconds at 450°.', pairWith: 'Amalfi Spritz', pairNote: 'lemon and basil, from the coast that inspired the pizza.' },
  'osso-buco': { story: 'Milan’s Sunday braise: veal shank cooked until the marrow is the richest bite on the plate.', pairWith: 'Barbera d’Alba', pairNote: 'bright acidity to cut through saffron and marrow.' },
  'burrata-tomato': { story: 'Burrata was born in Puglia as a way to use the trimmings of mozzarella. Now it is the cream of the table.', pairWith: 'Vermentino, Sardinia', pairNote: 'saline and herbal, like tomatoes in high summer.' },
  'mezze-board': { story: 'The meze table is Anatolian hospitality: small plates that keep arriving for as long as the conversation does.', pairWith: 'Rakı with iced water', pairNote: 'the aniseed spirit every meze table in Istanbul is built around.' },
  'lamb-adana': { story: 'From the city of Adana, where the lamb is minced by hand with a curved zırh blade and grilled over charcoal.', pairWith: 'Öküzgözü, Anatolia', pairNote: 'a juicy Turkish red for charcoal and sumac.' },
  'iskender': { story: 'Created in Bursa in 1867 by İskender Efendi, who turned the spit upright and sliced the meat thin.', pairWith: 'Kalecik Karası', pairNote: 'a light Anatolian red that leaves room for the yoghurt.' },
  'lahmacun': { story: 'The street food of southeastern Türkiye: rolled around parsley and lemon, and eaten with the hands.', pairWith: 'Ayran', pairNote: 'salted yoghurt, as it is drunk in Gaziantep.' },
  'lobster-jollof': { story: 'Party jollof is smoked where it catches at the bottom of the pot, the part everyone fights over. We cook ours over firewood and crown it with Atlantic lobster.', pairWith: 'Sobolo Negroni', pairNote: 'hibiscus and bitter orange lift the smoke and the shito.' },
  'tilapia-banku': { story: 'Tilapia from Lake Volta, grilled over coconut husk the way it is done by the roadside in Ada.', pairWith: 'Sancerre', pairNote: 'citrus and flint for charred fish and pepper.' },
  'light-soup': { story: 'Nkrakra is the Sunday soup of Ashanti homes: light in body, generous with pepper.', pairWith: 'Palm Wine Bellini', pairNote: 'the gentle sourness of palm wine soothes the pepper.' },
  'kelewele': { story: 'Accra’s night-market favourite: ripe plantain tossed in ginger, chilli and anise, fried until the edges caramelise.', pairWith: 'Kelewele Mule', pairNote: 'the same spices in a glass, lengthened with ginger beer.' },
  'red-red': { story: 'Named for its colours: beans in red palm oil beside red fried plantain. A Ghanaian lunch that carries you to dinner.', pairWith: 'Asaana Spritz', pairNote: 'caramelised corn and bubbles against the palm oil.' },
  'cocoa-sphere': { story: 'Ghana grows some of the world’s finest cocoa; ours comes from a single cooperative in the Ashanti region.', pairWith: 'Gold Coast Old Fashioned', pairNote: 'cocoa-nib bourbon, to finish on chocolate.' },
  'tiramisu': { story: 'Tiramisù means “pick me up”. It was first served in Treviso in the 1960s.', pairWith: 'Vin Santo', pairNote: 'Tuscany’s dessert wine, honeyed and nutty.' },
  'kunefe': { story: 'From Hatay, near the Syrian border, served straight from the copper pan while the cheese still stretches.', pairWith: 'Turkish coffee', pairNote: 'thick and bitter, the classic answer to the syrup.' },
  'mango-pudding': { story: 'A Hong Kong teahouse favourite, made here with Ghanaian Kent mangoes in season.', pairWith: 'Moscato d’Asti', pairNote: 'lightly sparkling, peach and blossom to meet the mango.' },
};

const dish = (id, cuisine, name, native, price, desc, flags = {}) => ({
  id,
  cuisine,
  name,
  native,
  price,
  desc,
  veg: Boolean(flags.veg),
  spicy: Boolean(flags.spicy),
  img: `images/dishes/${id}.webp`,
  imgSm: `images/dishes/${id}-sm.webp`,
  ...DISH_NOTES[id],
});

const DISHES_EN = [
  // China
  dish('dimsum-basket', 'china', 'Dim Sum Basket', '点心', 320, 'Prawn har gow and chicken-and-prawn siu mai, steamed to order in bamboo.'),
  dish('peking-duck', 'china', 'Peking Duck', '北京烤鸭', 980, 'Lacquered 48-hour duck carved at the table, pancakes, cucumber, hoisin.'),
  dish('pepper-beef', 'china', 'Black Pepper Beef', '黑椒牛柳', 620, 'Fillet tossed in a roaring wok with cracked pepper, onion and capsicum.', { spicy: true }),
  dish('mapo-tofu', 'china', 'Mapo Tofu', '麻婆豆腐', 340, 'Silken tofu, fermented bean chilli, numbing Sichuan pepper.', { veg: true, spicy: true }),
  dish('yangzhou-rice', 'china', 'Yangzhou Fried Rice', '扬州炒饭', 290, 'Smoky wok rice with prawn, egg, spring onion and a spoon of XO.'),
  // Italy
  dish('truffle-tagliolini', 'italy', 'Truffle Tagliolini', 'Tagliolini al tartufo', 640, 'Hand-cut egg pasta, aged parmesan, butter and shaved black truffle.', { veg: true }),
  dish('burrata-pizza', 'italy', 'Burrata Pizza', 'Pizza con burrata', 520, 'Wood-fired Neapolitan base, San Marzano tomato, whole burrata, basil.', { veg: true }),
  dish('osso-buco', 'italy', 'Osso Buco', 'Ossobuco alla milanese', 890, 'Slow-braised veal shank, saffron risotto, lemon gremolata.'),
  dish('burrata-tomato', 'italy', 'Burrata & Heirloom', 'Burrata e pomodori', 360, 'Creamy burrata, heirloom tomatoes, basil oil, sourdough crumbs.', { veg: true }),
  // Türkiye
  dish('mezze-board', 'turkiye', 'Mezze Board', 'Meze tabağı', 420, 'Hummus, muhammara, smoked aubergine, haydari and warm pide.', { veg: true }),
  dish('lamb-adana', 'turkiye', 'Lamb Adana Kebab', 'Adana kebap', 560, 'Hand-minced lamb from the ocakbaşı grill, sumac onions, charred pepper.', { spicy: true }),
  dish('iskender', 'turkiye', 'İskender Beef', 'İskender kebap', 590, 'Shaved beef over pide, tomato butter and cool garlic yoghurt.'),
  dish('lahmacun', 'turkiye', 'Lahmacun', 'Lahmacun', 260, 'Paper-thin flatbread, spiced minced lamb, parsley, lemon.'),
  // Ghana
  dish('lobster-jollof', 'ghana', 'Lobster Jollof', 'Party jollof', 890, 'Smoky party jollof, chargrilled lobster tail, sweet plantain, house shito.', { spicy: true }),
  dish('tilapia-banku', 'ghana', 'Tilapia & Banku', 'Banku ne tilapia', 480, 'Whole Volta tilapia charred over coconut husk, banku, pepper relish.', { spicy: true }),
  dish('light-soup', 'ghana', 'Goat Light Soup & Fufu', 'Aponkye nkrakra', 420, 'Fragrant tomato-pepper broth, tender goat, hand-pounded fufu.', { spicy: true }),
  dish('kelewele', 'ghana', 'Kelewele & Groundnuts', 'Kelewele', 180, 'Ginger-and-pepper spiced ripe plantain, roasted groundnuts.', { veg: true, spicy: true }),
  dish('red-red', 'ghana', 'Red-Red', 'Red-red', 260, 'Black-eyed beans in red palm oil, fried plantain, gari crumb.', { veg: true }),
  // Sweet
  dish('cocoa-sphere', 'sweet', 'Ghana Cocoa Sphere', 'Ashanti cocoa', 260, 'Single-origin Ghana chocolate shell, warm sauce poured at the table.', { veg: true }),
  dish('tiramisu', 'sweet', 'Tiramisù', 'Tiramisù', 210, 'Mascarpone, espresso-soaked savoiardi, bitter cocoa.', { veg: true }),
  dish('kunefe', 'sweet', 'Künefe', 'Künefe', 240, 'Crisp kadayıf, melted cheese, rose syrup, crushed pistachio.', { veg: true }),
  dish('mango-pudding', 'sweet', 'Mango & Coconut', '芒果布丁', 180, 'Mango pudding, coconut cream, sago pearls, lime zest.', { veg: true }),
];

// The 8 plates on the rotating hero table, in seat order.
export const SIGNATURES = [
  'lobster-jollof', 'peking-duck', 'truffle-tagliolini', 'lamb-adana',
  'dimsum-basket', 'tilapia-banku', 'burrata-pizza', 'mezze-board',
];

const TICKER_EN = [
  'Golden hour on the sky terrace · 5–7 pm daily',
  'Live highlife every Thursday',
  'Sunday dim sum & bubbles · 11 am–4 pm',
  'Private dining for 6–24 guests',
  'Four kitchens · one table',
];

const COMBOS_EN = [
  { title: 'Four Kitchens Tasting', note: 'Seven courses across China, Italy, Türkiye and Ghana, for two.', tag: "Chef's pick", rating: 4.9, price: 2400, was: 2900, img: 'images/scenes/combo-tasting.webp' },
  { title: 'Mezze & Grill Feast', note: 'Mezze board, Adana, İskender and künefe for four.', tag: 'Group', rating: 4.8, price: 2150, was: 2560, img: 'images/scenes/combo-grill.webp' },
  { title: 'Sunday Dim Sum & Bubbles', note: 'Bottomless dim sum baskets and a glass of fizz.', tag: 'Signature', rating: 4.9, price: 650, was: 820, img: 'images/scenes/combo-dimsum.webp' },
  { title: 'Sky Terrace Date Night', note: 'Burrata, truffle tagliolini, cocoa sphere, two cocktails.', tag: 'Date night', rating: 5.0, price: 1690, was: 1980, img: 'images/scenes/combo-date.webp' },
];

const SPACES_EN = [
  { id: 'terrace', name: 'Sky Terrace', note: 'Twelve floors above Airport City, sunset over Accra.', img: 'images/venue/terrace.webp' },
  { id: 'counter', name: "Chef's Counter", note: 'Eight stools facing the pass.', img: 'images/venue/counter.webp' },
  { id: 'wok', name: 'The Wok Line', note: 'Three woks, 400° of flame.', img: 'images/venue/wok.webp' },
  { id: 'oven', name: 'Wood-fired Oven', note: 'Neapolitan dome, hand-built.', img: 'images/venue/oven.webp' },
  { id: 'grill', name: 'Ocakbaşı Grill', note: 'Open charcoal, Turkish style.', img: 'images/venue/grill.webp' },
  { id: 'husk', name: 'Coconut Husk Grill', note: 'Volta tilapia, the Ghanaian way.', img: 'images/venue/husk.webp' },
  { id: 'cellar', name: 'Wine Cellar', note: '400 labels, glass walls.', img: 'images/venue/cellar.webp' },
  { id: 'private', name: 'Private Dining', note: 'Kente-panelled room for 24.', img: 'images/venue/private.webp' },
  { id: 'lounge', name: 'The Lounge', note: 'Low light, deep chairs, live sets.', img: 'images/venue/lounge.webp' },
];

const COCKTAILS_EN = [
  { name: 'Sobolo Negroni', notes: 'Hibiscus-infused gin, Campari, sweet vermouth', price: 220, img: 'images/drinks/sobolo-negroni.webp' },
  { name: 'Asaana Spritz', notes: 'Caramelised corn cordial, prosecco, orange', price: 190, img: 'images/drinks/asaana-spritz.webp' },
  { name: 'Palm Wine Bellini', notes: 'Fresh palm wine, white peach, sparkling', price: 210, img: 'images/drinks/palm-bellini.webp' },
  { name: 'Lychee Jasmine Martini', notes: 'Vodka, lychee, jasmine tea, dry vermouth', price: 230, img: 'images/drinks/lychee-martini.webp' },
  { name: 'Turkish Delight Sour', notes: 'Rose, pistachio orgeat, lemon, egg white', price: 220, img: 'images/drinks/turkish-sour.webp' },
  { name: 'Gold Coast Old Fashioned', notes: 'Cocoa-nib bourbon, demerara, gold leaf', price: 260, img: 'images/drinks/gold-old-fashioned.webp' },
  { name: 'Amalfi Spritz', notes: 'Limoncello, Aperol, soda, basil', price: 200, img: 'images/drinks/amalfi-spritz.webp' },
  { name: 'Kelewele Mule', notes: 'Spiced-plantain rum, ginger beer, lime', price: 190, img: 'images/drinks/kelewele-mule.webp' },
];

const OFFERS_EN = [
  { kicker: 'Sundays · 11 am–4 pm', title: 'Dim Sum & Bubbles', text: 'Bottomless baskets from the steam station with a glass of fizz.', badge: 'Save 25%', img: 'images/dishes/dimsum-basket.webp' },
  { kicker: 'Daily · 5–7 pm', title: 'Golden Hour', text: 'Signature cocktails at GH₵ 120 on the sky terrace.', badge: 'GH₵ 120', img: 'images/drinks/gold-old-fashioned.webp' },
  { kicker: 'Thursdays', title: 'Pasta Night', text: 'Second plate of fresh pasta at half price, all evening.', badge: '½ price', img: 'images/dishes/truffle-tagliolini.webp' },
  { kicker: 'Mon–Fri · 12–3 pm', title: 'Business Lunch', text: 'Three courses from any kitchen, served in 50 minutes.', badge: 'GH₵ 450', img: 'images/dishes/lamb-adana.webp' },
];

// Menu book: one spread per chapter (photo page + dish list).
const MENU_CHAPTERS_EN = [
  { id: 'china', title: 'China', native: '中国厨房', line: 'Wok fire and bamboo steam', img: 'images/venue/wok.webp' },
  { id: 'italy', title: 'Italy', native: 'Cucina', line: 'Fresh pasta, wood-fired dough', img: 'images/venue/oven.webp' },
  { id: 'turkiye', title: 'Türkiye', native: 'Mutfak', line: 'Charcoal, spice and mezze', img: 'images/venue/grill.webp' },
  { id: 'ghana', title: 'Ghana', native: 'Gold Coast', line: 'Coconut husk, palm and pepper', img: 'images/venue/husk.webp' },
  { id: 'sweet', title: 'Sweet', native: 'Dolci · Tatlı', line: 'Ghana cocoa and old-world sugar', img: 'images/dishes/cocoa-sphere.webp' },
  { id: 'bar', title: 'The Bar', native: 'Sky Bar', line: 'Gold Coast cocktails', img: 'images/drinks/sobolo-negroni.webp' },
];

const STATIONS_EN = {
  left: { num: '02', title: 'Fire', line: 'Wok hei at 400°', img: 'images/scenes/station-wok.webp', video: '' },
  right: { num: '03', title: 'Flame', line: 'Neapolitan stone at 450°', img: 'images/scenes/station-oven.webp', video: '' },
  marquee: ['Wok Hei', 'Wood Fire', 'Ocakbaşı', 'Coconut Husk'],
};

const KITCHEN_EN = {
  headline: 'Four kitchens. One fire. Honest ingredients.',
  img: 'images/scenes/kitchen.webp',
  video: '', // optional: path to an .mp4 kitchen loop; the still image is used when empty
};

const NIGHTS_EN = [
  { day: 'Wed', title: 'Jazz & Wine', category: 'Live music', when: 'Wednesdays · 7–11 pm', text: 'A quartet in the lounge and half-bottle pours from the cellar.', img: 'images/nights/jazz.webp' },
  { day: 'Thu', title: 'Highlife on the Terrace', category: 'Live band', when: 'Thursdays · 8 pm–late', text: 'A seven-piece highlife band and the city lights below.', img: 'images/nights/highlife.webp' },
  { day: 'Fri', title: 'Afro-House Sunset', category: 'DJ', when: 'Fridays · 6 pm–00:30', text: 'Resident DJs from golden hour until close.', img: 'images/nights/afrohouse.webp' },
  { day: 'Sat', title: "Chef's Table", category: 'Tasting', when: 'Saturdays · 7:30 pm', text: 'Eight guests, nine courses, every kitchen at the counter.', img: 'images/nights/chefs-table.webp' },
  { day: 'Sun', title: 'Dim Sum Brunch', category: 'Brunch', when: 'Sundays · 11 am–4 pm', text: 'Baskets, bubbles and a slow afternoon.', img: 'images/nights/brunch.webp' },
  { day: 'Daily', title: 'Golden Hour', category: 'Cocktails', when: 'Every day · 5–7 pm', text: 'Signature cocktails at GH₵ 120 as the sun drops.', img: 'images/nights/golden-hour.webp' },
];

const ZONES_EN = [
  { id: 'terrace', name: 'Sky Terrace', where: 'on the Sky Terrace', note: 'Open air, city lights', img: 'images/venue/terrace.webp' },
  { id: 'counter', name: "Chef's Counter", where: "at the Chef's Counter", note: 'Eight seats at the pass', img: 'images/venue/counter.webp' },
  { id: 'private', name: 'Private Room', where: 'in the Private Room', note: 'Up to twenty-four, by candlelight', img: 'images/venue/private.webp' },
  { id: 'lounge', name: 'Lounge', where: 'in the Lounge', note: 'Deep velvet, late cocktails', img: 'images/venue/lounge.webp' },
];

// Optional; the maître d' reads them before the guest arrives.
const OCCASIONS_EN = [
  { id: 'birthday', label: 'Birthday', noted: 'the birthday' },
  { id: 'anniversary', label: 'Anniversary', noted: 'the anniversary' },
  { id: 'business', label: 'Business', noted: 'that it is a business dinner' },
  { id: 'proposal', label: 'Proposal', noted: 'the proposal' },
  { id: 'celebration', label: 'Celebration', noted: 'the celebration' },
];

export const LARGE_PARTY = 9; // from here our events team calls to plan the evening

const HOUSE_NOTES_EN = [
  'Smart elegant dress',
  'Your table is held for fifteen minutes',
  'We confirm every request by phone within the hour',
];

// Le menu dégustation: courses keep their French names in English too, as on a printed carte.
const TASTING_EN = {
  pricePerGuest: 1200,
  pairingPerGuest: 650,
  courses: [
    { id: 'amuse', course: 'Amuse-bouche', name: 'Kelewele, ginger dust', line: 'Ripe plantain, anise, a breath of chilli', kitchen: 'ghana' },
    { id: 'cold', course: 'Entrée', name: 'Burrata & heirloom tomato', line: 'Basil oil, sourdough crumb', kitchen: 'italy' },
    { id: 'steam', course: 'Vapeur', name: 'Prawn har gow', line: 'XO butter, spring onion', kitchen: 'china' },
    { id: 'fish', course: 'Poisson', name: 'Volta tilapia', line: 'Coconut-husk smoke, pepper relish, banku', kitchen: 'ghana' },
    { id: 'pasta', course: 'Pâtes', name: 'Truffle tagliolini', line: 'Aged parmesan, black truffle', kitchen: 'italy' },
    { id: 'main', course: 'Plat', name: 'Lamb Adana', line: 'Ocakbaşı charcoal, sumac onion, pide', kitchen: 'turkiye' },
    { id: 'dessert', course: 'Dessert', name: 'Ghana cocoa sphere', line: 'Ashanti chocolate, warm sauce poured at the table', kitchen: 'sweet' },
  ],
  mignardises: 'Künefe bites, mango pearls and palm-sugar fudge, with coffee',
};

// "Offrir KORA": the gift vouchers on offer.
const GIFTS_EN = [
  { id: 'g500', amount: 500 },
  { id: 'g1000', amount: 1000 },
  { id: 'g2500', amount: 2500 },
  { id: 'tasting', amount: 2400, title: 'The tasting menu for two' },
];

// ---------- Localised exports ----------
const L = LANG === 'fr' ? FR : {};
const byIndex = (_, i) => i;
const merge = (base, over) => ({ ...base, ...(over ?? {}) });

export const BRAND = merge(BRAND_EN, L.brand);
export const CUISINES = Object.fromEntries(Object.entries(CUISINES_EN).map(([k, c]) => [k, merge(c, L.cuisines?.[k])]));
export const DISHES = localize(DISHES_EN, L.dishes);
export const DISHES_BY_ID = Object.fromEntries(DISHES.map((d) => [d.id, d]));
export const TICKER = L.ticker ?? TICKER_EN;
export const COMBOS = localize(COMBOS_EN, L.combos, byIndex);
export const SPACES = localize(SPACES_EN, L.spaces);
export const COCKTAILS = localize(COCKTAILS_EN, L.cocktails, byIndex);
export const OFFERS = localize(OFFERS_EN, L.offers, byIndex);
export const MENU_CHAPTERS = localize(MENU_CHAPTERS_EN, L.chapters);
export const STATIONS = {
  left: merge(STATIONS_EN.left, L.stations?.left),
  right: merge(STATIONS_EN.right, L.stations?.right),
  marquee: L.stations?.marquee ?? STATIONS_EN.marquee,
};
export const KITCHEN = merge(KITCHEN_EN, L.kitchen);
export const NIGHTS = localize(NIGHTS_EN, L.nights, byIndex);
export const ZONES = localize(ZONES_EN, L.zones);
export const OCCASIONS = localize(OCCASIONS_EN, L.occasions);
export const HOUSE_NOTES = L.houseNotes ?? HOUSE_NOTES_EN;
export const TASTING = {
  ...TASTING_EN,
  courses: localize(TASTING_EN.courses, L.tasting?.courses),
  mignardises: L.tasting?.mignardises ?? TASTING_EN.mignardises,
};
export const GIFTS = localize(GIFTS_EN, L.gifts);
