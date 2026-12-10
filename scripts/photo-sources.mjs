// Which Wikimedia Commons photo fills each image slot, and how it is cropped.
// Used by scripts/fetch-photos.mjs. Paths match js/data.js and scripts/image-manifest.mjs.
//
// crop: { x, y } is the focus point (0–1 across and down the original photo);
//       zoom is the share of the largest box of the output's shape that fits (1 = as wide as possible).
// Dishes are cropped tight on the food: the site serves each one inside a CSS stoneware bowl.
// People: chosen so nobody is the subject of the shot (hands, silhouettes or empty rooms), since
// this is an advert and the photos must not suggest anyone works at or endorses the restaurant.

const dish = (id, file, crop) => ({ path: `images/dishes/${id}.webp`, kind: 'dish', file, crop });
const tall = (dir, id, file, crop) => ({ path: `images/${dir}/${id}.webp`, kind: 'portrait', file, crop });
const wide = (id, file, crop) => ({ path: `images/scenes/${id}.webp`, kind: 'landscape', file, crop });

export const PHOTOS = [
  // ---- Dishes: China ----
  dish('dimsum-basket', 'File:Steamed prawn dumplings.jpg', { x: 0.5, y: 0.55, zoom: 0.85 }),
  dish('peking-duck', 'File:Sliced Peking Roasted Duck from Peking Garden.jpg', { x: 0.55, y: 0.48, zoom: 0.8 }),
  dish('pepper-beef', 'File:Beef and Pea Pod Stir Fry (4423896316).jpg', { x: 0.62, y: 0.55, zoom: 0.8 }),
  dish('mapo-tofu', 'File:Authentic Mapo Tofu.jpg', { x: 0.5, y: 0.5, zoom: 0.85 }),
  dish('yangzhou-rice', 'File:Yeung Chow Fried Rice in Hong Kong Fast Food Shop.JPG', { x: 0.5, y: 0.55, zoom: 0.85 }),
  // ---- Dishes: Italy ----
  dish('truffle-tagliolini', 'File:Shaved black truffles with pasta - Spago Las Vegas - March 2022 - Sarah Stierch.jpg', { x: 0.5, y: 0.45, zoom: 0.75 }),
  dish('burrata-pizza', 'File:Burrata on pizza.jpg', { x: 0.43, y: 0.55, zoom: 1 }),
  dish('osso-buco', 'File:Risot e oss bus.jpg', { x: 0.55, y: 0.45, zoom: 0.85 }),
  dish('burrata-tomato', 'File:Burrata, Rocket and Tomatoes salad in Brisbane, Australia, 2026.jpg', { x: 0.5, y: 0.5, zoom: 0.75 }),
  // ---- Dishes: Türkiye ----
  dish('mezze-board', 'File:Cold platter from Turkey.jpg', { x: 0.5, y: 0.55, zoom: 0.95 }),
  dish('lamb-adana', 'File:Adana kebab in Ankara.jpg', { x: 0.5, y: 0.5, zoom: 1 }),
  dish('iskender', 'File:Iskender Kebap Bursa Iskender.JPG', { x: 0.5, y: 0.5, zoom: 0.95 }),
  dish('lahmacun', 'File:Acılı Lahmacun.jpg', { x: 0.5, y: 0.65, zoom: 0.85 }),
  // ---- Dishes: Ghana ----
  dish('lobster-jollof', 'File:Jollof rice and tomato stew.jpg', { x: 0.6, y: 0.5, zoom: 0.7 }),
  dish('tilapia-banku', 'File:Banku and tilapia.jpg', { x: 0.5, y: 0.55, zoom: 1 }),
  dish('light-soup', 'File:Fufu serving 04.jpg', { x: 0.46, y: 0.46, zoom: 0.8 }),
  dish('kelewele', 'File:“Kelewele” in Ghana.jpg', { x: 0.5, y: 0.5, zoom: 0.9 }),
  dish('red-red', 'File:Beans.jpg', { x: 0.5, y: 0.5, zoom: 0.85 }),
  // ---- Dishes: sweet ----
  dish('cocoa-sphere', 'File:Chocolate Fondant.jpg', { x: 0.6, y: 0.5, zoom: 0.75 }),
  dish('tiramisu', 'File:Dessert Tiramisu.jpg', { x: 0.55, y: 0.45, zoom: 0.7 }),
  dish('kunefe', 'File:Künefe 20230904.jpg', { x: 0.5, y: 0.55, zoom: 0.8 }),
  dish('mango-pudding', 'File:Mango pudding.JPG', { x: 0.45, y: 0.4, zoom: 0.8 }),

  // ---- Rooms (strips, menu-book chapters, booking zones) ----
  tall('venue', 'terrace', 'File:Sunset by Westlight (explore) - Flickr - Maria Eklind.jpg', { x: 0.55 }),
  tall('venue', 'counter', 'File:Kitchen counter of Bucci Restaurant, Brisbane.jpg', { x: 0.65 }),
  tall('venue', 'wok', 'File:129lr JWGB.jpg', { x: 0.22 }),
  tall('venue', 'oven', 'File:Wood fire brick oven for baking pizza.jpg', { x: 0.4 }),
  tall('venue', 'grill', 'File:Diyarbakır\'da ocakbaşı bir ciğerci (66235).jpg', { x: 0.14 }),
  tall('venue', 'husk', 'File:Fish grilled at open fire.jpg', { x: 0.5 }),
  tall('venue', 'cellar', 'File:Antoine\'s Wine Cellar 2010.jpg', { x: 0.5 }),
  tall('venue', 'private', 'File:King\'s Private Dining Room, Hampton Court Palace - 2.jpg', { x: 0.5 }),
  tall('venue', 'lounge', 'File:Bar & lounge area of Palace on Wheels Luxury Train India.jpg', { x: 0.5 }),

  // ---- Cocktails ----
  tall('drinks', 'sobolo-negroni', 'File:Negroni served in Vancouver BC.jpg', { x: 0.3 }),
  tall('drinks', 'asaana-spritz', 'File:Aperol Spritz - July 2024 - Sarah Stierch.jpg', { x: 0.5 }),
  tall('drinks', 'palm-bellini', 'File:Bellini Cipriani, Macaroni Grill, Dunwoody GA.jpg', { x: 0.5 }),
  tall('drinks', 'lychee-martini', 'File:Lychee cocktail.jpg', { x: 0.52, y: 0.6 }),
  tall('drinks', 'turkish-sour', 'File:Pisco Sour 2.jpg', { x: 0.5 }),
  tall('drinks', 'gold-old-fashioned', 'File:Whiskey Old Fashioned1.jpg', { x: 0.5 }),
  tall('drinks', 'amalfi-spritz', 'File:Limoncello Spritz mit Prosecco.jpg', { x: 0.3 }),
  tall('drinks', 'kelewele-mule', 'File:Moscow Mule at Rye, San Francisco.jpg', { x: 0.45 }),

  // ---- Bar nights ----
  tall('nights', 'jazz', 'File:Elegance-cafe-jazz-club-roma-2025.jpg', { x: 0.55 }),
  tall('nights', 'highlife', 'File:Ulikhanyan Jazz Club – interior and stage.jpg', { x: 0.5 }),
  tall('nights', 'afrohouse', 'File:NI Traktor Kontrol S4 - angled (2015-03-13 17.33.47 by nikkolodeon @pixabay 688550).jpg', { x: 0.55 }),
  tall('nights', 'chefs-table', 'File:Eighth Army Chef of the Year competition (9182185).jpg', { x: 0.45 }),
  tall('nights', 'brunch', 'File:Dim Sum Dinner (Unsplash).jpg', { x: 0.4 }),
  tall('nights', 'golden-hour', 'File:Sunset cocktails at Jimbaran Beach.JPG', { x: 0.5 }),

  // ---- Wide scenes ----
  wide('kitchen', 'File:Chiang Mai restaurant kitchen.JPG', { x: 0.5 }),
  wide('station-wok', 'File:Wok Fire (7992923523).jpg', { x: 0.5 }),
  wide('station-oven', 'File:Punch Neapolitan Pizza (2257039638).jpg', { x: 0.5 }),
  wide('combo-tasting', 'File:Rokusan-tei first course.JPG', { x: 0.5 }),
  wide('combo-grill', 'File:Traditional lebanese cuisine table setting.jpg', { y: 0.45 }),
  wide('combo-dimsum', 'File:Dim Sum Breakfast.jpg', { y: 0.6, zoom: 0.9 }),
  wide('combo-date', 'File:DZ6 2648 A cozy candlelit dinner setup a delicate orchid soft lamp glow and an empty wine glass waiting for the evening to begin.jpg', { y: 0.6, zoom: 0.9 }),
  wide('og', 'File:Accra Skyline - Ghana.jpg', { x: 0.5 }),
];
