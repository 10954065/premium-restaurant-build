// Every image the site uses, with one shared visual style per family so they sit together.
// Paths match js/data.js. Edit a prompt and delete its file to regenerate just that image.

const DISH_STYLE = [
  'High-end editorial food photography for a five-star restaurant in Accra, Ghana.',
  'Camera exactly straight down (90-degree top-down flat lay), no perspective, no tilt.',
  'One round handmade matte charcoal-black stoneware plate or bowl with a thin brushed-gold rim,',
  'perfectly centred and filling the frame so the rim almost touches all four edges of the square.',
  'Soft warm daylight from the top-left, short soft shadow toward the bottom-right. Same light in every image.',
  'Photorealistic, very sharp, rich natural colour, appetising, refined plating.',
  'Outside the plate: plain flat deep espresso-brown surface. No text, no hands, no cutlery, no logos.',
].join(' ');

const VENUE_STYLE = [
  'Photorealistic editorial interior photograph of a luxury restaurant and sky bar on the 12th floor in Airport City, Accra, Ghana.',
  'Warm low evening light, brass and gold accents, dark walnut, deep green and terracotta, subtle kente-pattern textile details.',
  'Full-frame camera, 35mm, shallow depth of field, cinematic and calm.',
  'No text, no logos, no signage. Any people are out of focus or seen from behind; no recognisable faces.',
].join(' ');

const DRINK_STYLE = [
  'Luxury cocktail photography: a single glass on a dark walnut bar top, warm golden backlight,',
  'gold accents, moody dark background with soft bokeh of city lights, photorealistic, very sharp,',
  'vertical composition with the glass centred in the lower two thirds. No text, no logos, no hands.',
].join(' ');

const NIGHT_STYLE = [
  'Photorealistic nightlife photograph at a luxury rooftop restaurant and bar in Accra, Ghana.',
  'Warm golden light, deep green and brass tones, cinematic, vertical composition.',
  'People only as soft silhouettes or out of focus; no recognisable faces, no text, no logos.',
].join(' ');

const SQUARE = '1024x1024';
const PORTRAIT = '1024x1536';
const LANDSCAPE = '1536x1024';

const dish = (id, description) => ({ path: `images/dishes/${id}.webp`, size: SQUARE, kind: 'dish', prompt: `${DISH_STYLE} The dish: ${description}` });
const venue = (id, description) => ({ path: `images/venue/${id}.webp`, size: PORTRAIT, kind: 'photo', prompt: `${VENUE_STYLE} The scene: ${description}` });
const drink = (id, description) => ({ path: `images/drinks/${id}.webp`, size: PORTRAIT, kind: 'photo', prompt: `${DRINK_STYLE} The drink: ${description}` });
const night = (id, description) => ({ path: `images/nights/${id}.webp`, size: PORTRAIT, kind: 'photo', prompt: `${NIGHT_STYLE} The moment: ${description}` });
const scene = (id, description, style = VENUE_STYLE) => ({ path: `images/scenes/${id}.webp`, size: LANDSCAPE, kind: 'photo', prompt: `${style} The scene: ${description}` });

export const IMAGES = [
  // ---- Dishes (top-down plates) ----
  dish('dimsum-basket', 'a round bamboo steamer, lid off, lined with a cabbage leaf, holding 3 translucent prawn har gow and 3 chicken-and-prawn siu mai topped with orange roe.'),
  dish('peking-duck', 'sliced Peking duck with lacquered mahogany skin fanned in an arc, a small stack of thin pancakes, cucumber and spring-onion batons, a dish of hoisin.'),
  dish('pepper-beef', 'black pepper beef fillet strips glossy from the wok with red and green capsicum, onion petals and cracked black pepper.'),
  dish('mapo-tofu', 'mapo tofu in a shallow bowl: silky tofu cubes in glossy red chilli-bean sauce, ground Sichuan pepper, sliced spring onion.'),
  dish('yangzhou-rice', 'Yangzhou fried rice: golden smoky jasmine rice with pink prawns, egg, peas and spring onion, a spoon of dark XO sauce on top.'),
  dish('truffle-tagliolini', 'a neat nest of fresh egg tagliolini in butter and parmesan sauce, generously topped with thin shavings of black truffle.'),
  dish('burrata-pizza', 'a whole wood-fired Neapolitan pizza with leopard-spotted puffy crust, San Marzano tomato, a whole burrata torn open in the centre, fresh basil, olive oil.'),
  dish('osso-buco', 'osso buco: a braised veal shank with marrow bone on golden saffron risotto, glossy jus, bright lemon gremolata.'),
  dish('burrata-tomato', 'creamy burrata surrounded by sliced red, yellow and green heirloom tomatoes, basil oil droplets, toasted sourdough crumbs.'),
  dish('mezze-board', 'a Turkish mezze plate: hummus with olive oil swirl, red muhammara, smoked aubergine, white haydari yoghurt dip, olives, warm pide wedges.'),
  dish('lamb-adana', 'two long hand-minced lamb Adana kebabs charred from charcoal, on flatbread with sumac onions, parsley, grilled long green pepper and tomato.'),
  dish('iskender', 'İskender kebab: thin shaved beef over pide cubes, red tomato butter sauce, a generous spoon of white garlic yoghurt, grilled pepper.'),
  dish('lahmacun', 'a round paper-thin lahmacun flatbread with spiced minced lamb topping, parsley and lemon wedge on the side.'),
  dish('lobster-jollof', 'Ghanaian party jollof rice, smoky orange-red, mounded in the centre with a split chargrilled lobster tail on top, fried sweet plantain slices, a small heap of dark shito chilli sauce.'),
  dish('tilapia-banku', 'a whole grilled Volta tilapia with charred skin, two smooth balls of banku, fresh red pepper relish with onion and tomato, sliced avocado.'),
  dish('light-soup', 'Ghanaian goat light soup: a deep bowl of clear red-orange tomato and pepper broth with tender goat pieces, a smooth round ball of white fufu in the centre.'),
  dish('kelewele', 'kelewele: cubes of ripe plantain fried golden-brown and spiced with ginger and pepper, a small pile of roasted groundnuts.'),
  dish('red-red', 'Ghanaian red-red: black-eyed bean stew in red palm oil, fried ripe plantain slices, a sprinkle of gari.'),
  dish('cocoa-sphere', 'a glossy dark Ghana chocolate dome on a plate, warm chocolate sauce just starting to melt it open, a few cocoa nibs and gold leaf.'),
  dish('tiramisu', 'a neat square of tiramisù dusted with bitter cocoa, layers visible at the edge, a few coffee beans.'),
  dish('kunefe', 'a round künefe: crisp golden kadayıf pastry glistening with syrup, melted cheese visible at a cut edge, crushed green pistachio on top.'),
  dish('mango-pudding', 'a bowl of bright mango pudding with coconut cream swirl, sago pearls, fresh mango cubes, lime zest, a small mint leaf.'),

  // ---- Venue / dining spaces (also used as menu-book chapter photos and booking zones) ----
  venue('terrace', 'the rooftop sky terrace at sunset: low lounge tables with candles, brass railings, the Accra skyline glowing below.'),
  venue('counter', 'the chef’s counter: eight leather stools facing an open kitchen pass with copper lamps and plated dishes waiting.'),
  venue('wok', 'a Chinese wok station: a chef tossing a wok with tall orange flames, steam rising, stainless steel and copper.'),
  venue('oven', 'a hand-built wood-fired pizza oven glowing with fire, a pizza peel, flour on a marble counter.'),
  venue('grill', 'a Turkish ocakbaşı open charcoal grill with lamb skewers over glowing embers, smoke rising, a copper hood.'),
  venue('husk', 'Ghanaian tilapia grilling over a coconut-husk fire, glowing embers and smoke, rustic yet refined open kitchen.'),
  venue('cellar', 'a glass-walled wine cellar with backlit bottles in walnut racks and a single tasting table.'),
  venue('private', 'a private dining room for 24 with a long table, gold cutlery, and wall panels in muted kente-pattern fabric.'),
  venue('lounge', 'a low-lit lounge with deep velvet chairs, brass lamps, and a small stage with a guitar on a stand.'),

  // ---- Cocktails ----
  drink('sobolo-negroni', 'a deep ruby hibiscus Negroni on a large clear ice block in a rocks glass, dried hibiscus flower garnish.'),
  drink('asaana-spritz', 'a golden caramel-coloured spritz in a large wine glass with ice and an orange slice, gentle bubbles.'),
  drink('palm-bellini', 'a pale cloudy-white peach Bellini in a tall flute, fine bubbles, a thin slice of white peach.'),
  drink('lychee-martini', 'a pale lychee jasmine martini in a coupe glass, a single lychee on a gold pick.'),
  drink('turkish-sour', 'a soft-pink rose sour in a coupe with a thick white foam top, crushed pistachio and a rose petal.'),
  drink('gold-old-fashioned', 'an amber Old Fashioned on a large clear ice cube in a heavy crystal glass, a flake of gold leaf and an orange twist.'),
  drink('amalfi-spritz', 'a bright orange-yellow limoncello spritz in a large glass with ice, lemon wheel and a basil sprig.'),
  drink('kelewele-mule', 'a copper mug ginger-beer mule with crushed ice, lime wedge, and a small crisp spiced plantain chip garnish.'),

  // ---- Bar nights ----
  night('jazz', 'a jazz quartet playing in a warm lounge, a saxophone catching the light, wine glasses in the foreground.'),
  night('highlife', 'a highlife band with guitars and horns playing on a rooftop terrace at night, city lights behind.'),
  night('afrohouse', 'a DJ booth at sunset on a rooftop, hands on the mixer, golden sky and silhouettes dancing.'),
  night('chefs-table', 'a chef plating a tasting course at a counter for a small group, close-up of hands and tweezers.'),
  night('brunch', 'a Sunday brunch table with stacked bamboo dim sum steamers and glasses of sparkling wine in daylight.'),
  night('golden-hour', 'two cocktails on a terrace ledge at golden hour, the sun setting over Accra.'),

  // ---- Wide scenes ----
  scene('kitchen', 'a wide view of an open luxury kitchen at full service: flames from a wok station, chefs in dark aprons, warm light, motion.'),
  scene('station-wok', 'a close, dramatic shot of a carbon-steel wok mid-toss with tall orange flames and flying rice.'),
  scene('station-oven', 'a close, dramatic shot into a wood-fired oven: a pizza blistering beside live flames.'),
  scene('combo-tasting', 'an elegant table set for two with several small tasting plates from Chinese, Italian, Turkish and Ghanaian cuisine.'),
  scene('combo-grill', 'a sharing table loaded with Turkish mezze bowls, kebabs on flatbread and künefe, hands of friends reaching in, faces not shown.'),
  scene('combo-dimsum', 'bamboo dim sum steamers stacked on a table with two flutes of sparkling wine in soft daylight.'),
  scene('combo-date', 'a candlelit table for two on a rooftop terrace with pasta, burrata and two cocktails, city lights bokeh behind.'),
  scene('og', 'a wide hero shot of the rooftop restaurant at blue hour, tables glowing with candles and the Accra skyline behind.'),
];
