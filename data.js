/* ===== Maple & Stay — shared data (used by index.html and destination.html) ===== */
const img = (id, w = 900) => `https://images.unsplash.com/${id}?w=${w}&q=75&auto=format&fit=crop`;

// Destinations with province tax info (GST/HST + provincial/municipal accommodation levies, approximate)
const DESTINATIONS = [
  { id: "banff",    name: "Banff",          prov: "Alberta",               img: "photo-1503614472-8c93d56e92ce", blurb: "Turquoise lakes & Rocky Mountain peaks", tag: "Most loved", gst: 0.05, levy: 0.04 },
  { id: "vancouver",name: "Vancouver",      prov: "British Columbia",      img: "photo-1559511260-66a654ae982a", blurb: "Ocean, forest & skyline in one city", gst: 0.05, levy: 0.11 },
  { id: "toronto",  name: "Toronto",        prov: "Ontario",               img: "photo-1517090504586-fde19ea6066f", blurb: "Canada’s biggest city & CN Tower views", hst: true, gst: 0.13, levy: 0.04 },
  { id: "montreal", name: "Montréal",       prov: "Québec",                img: "photo-1519178614-68673b201f36", blurb: "Festivals, bagels & European charm", gst: 0.05, levy: 0.13475 },
  { id: "niagara",  name: "Niagara Falls",  prov: "Ontario",               img: "photo-1489447068241-b3490214e879", blurb: "Thundering falls & icewine country", hst: true, gst: 0.13, levy: 0.04 },
  { id: "yukon",    name: "Whitehorse",     prov: "Yukon",                 img: "photo-1483347756197-71ef80e95f73", blurb: "Northern lights & midnight sun", tag: "Aurora season", gst: 0.05, levy: 0 },
  { id: "quebec",   name: "Québec City",    prov: "Québec",                img: "photo-1477601263568-180e2c6d046e", blurb: "Cobblestones & winter carnival", gst: 0.05, levy: 0.13475 },
  { id: "whistler", name: "Whistler",       prov: "British Columbia",      img: "photo-1551524559-8af4e6624178", blurb: "World-class skiing & alpine trails", gst: 0.05, levy: 0.11 },
  { id: "jasper",   name: "Jasper",         prov: "Alberta",               img: "photo-1502786129293-79981df4e689", blurb: "Dark-sky preserve & glacier lakes", gst: 0.05, levy: 0.04 },
  { id: "halifax",  name: "Halifax",        prov: "Nova Scotia",           img: "photo-1560813962-ff3d8fcf59ba", blurb: "Harbour life, lobster & lighthouses", hst: true, gst: 0.14, levy: 0.03 },
];

const ROOM_IMGS = ["photo-1582719478250-c89cae4dc85b", "photo-1590490360182-c33d57733427", "photo-1611892440504-42a792e24d32", "photo-1578683010236-d716f9a3f461", "photo-1496417263034-38ec4f0b665a"];

const HOTELS = [
  { id: 1,  name: "Glacier Peak Lodge",        dest: "banff",     type: "Lodge",    price: 489, rating: 4.9, reviews: 1284, img: "photo-1566073771259-6a8506099945", cancel: true,  badge: "Guest favourite", amen: ["Mountain view", "Hot tub", "Free Wi-Fi", "Ski storage", "Restaurant", "Free parking"], desc: "A timber-and-stone lodge minutes from Banff Avenue, with fire-lit lounges, a heated outdoor pool and rooms framed by Cascade Mountain." },
  { id: 2,  name: "Bow River Cabins",          dest: "banff",     type: "Cabin",    price: 265, rating: 4.7, reviews: 642,  img: "photo-1445019980597-93fa8acb246c", cancel: true,  amen: ["Kitchenette", "Fireplace", "Pet friendly", "Free parking", "BBQ"], desc: "Private log cabins along the Bow River with wood-burning fireplaces and elk wandering past in the morning." },
  { id: 3,  name: "The Harbourline",           dest: "vancouver", type: "Luxury",   price: 412, rating: 4.8, reviews: 2103, img: "photo-1542314831-068cd1dbfeeb", cancel: true,  badge: "Waterfront", amen: ["Ocean view", "Spa", "Indoor pool", "Fitness centre", "Room service", "EV charging"], desc: "Floor-to-ceiling views over Coal Harbour and the North Shore mountains, steps from Stanley Park’s seawall." },
  { id: 4,  name: "Gastown Loft Hotel",        dest: "vancouver", type: "Boutique", price: 229, rating: 4.5, reviews: 874,  img: "photo-1590490360182-c33d57733427", cancel: false, amen: ["Free Wi-Fi", "Rooftop bar", "Bike rental", "Coffee bar"], desc: "Exposed brick and local art in a restored 1900s warehouse in Vancouver’s oldest neighbourhood." },
  { id: 5,  name: "Lakeshore Grand",           dest: "toronto",   type: "Luxury",   price: 379, rating: 4.7, reviews: 3320, img: "photo-1571896349842-33c89424de2d", cancel: true,  amen: ["Lake view", "Spa", "Indoor pool", "Fine dining", "Valet parking", "Fitness centre"], desc: "Elegant rooms overlooking Lake Ontario, a short walk from the CN Tower, Rogers Centre and the Harbourfront." },
  { id: 6,  name: "Queen West House",          dest: "toronto",   type: "Boutique", price: 189, rating: 4.4, reviews: 512,  img: "photo-1611892440504-42a792e24d32", cancel: true,  amen: ["Free Wi-Fi", "Record lounge", "Breakfast included", "Pet friendly"], desc: "A design-forward boutique in the heart of Toronto’s gallery and café district." },
  { id: 7,  name: "Maison du Vieux-Port",      dest: "montreal",  type: "Boutique", price: 259, rating: 4.8, reviews: 1450, img: "photo-1582719478250-c89cae4dc85b", cancel: true,  badge: "Romantic", amen: ["Historic building", "Breakfast included", "Spa tub", "Free Wi-Fi", "Wine bar"], desc: "Stone walls, wrought iron and French-Canadian hospitality in a 19th-century merchant house in Old Montréal." },
  { id: 8,  name: "Falls View Tower Resort",   dest: "niagara",   type: "Resort",   price: 299, rating: 4.6, reviews: 4211, img: "photo-1564501049412-61c2a3083791", cancel: true,  amen: ["Falls view", "Indoor waterpark", "Casino shuttle", "Spa", "Family suites"], desc: "Wake up to the roar of Horseshoe Falls. Family suites, a waterpark and nightly illumination views from your balcony." },
  { id: 9,  name: "Aurora Dome Retreat",       dest: "yukon",     type: "Cabin",    price: 549, rating: 4.9, reviews: 388,  img: "photo-1517824806704-9040b037703b", cancel: false, badge: "Bucket list", amen: ["Glass ceiling", "Aurora alerts", "Sauna", "Dog-sled tours", "All meals"], desc: "Heated glass domes under the Yukon sky, with aurora wake-up calls and guided wilderness excursions." },
  { id: 10, name: "Château des Remparts",      dest: "quebec",    type: "Luxury",   price: 445, rating: 4.9, reviews: 2760, img: "photo-1578683010236-d716f9a3f461", cancel: true,  amen: ["River view", "Spa", "Fine dining", "Concierge", "Afternoon tea", "Valet parking"], desc: "A castle-like landmark above the St. Lawrence, inside the walls of Old Québec’s UNESCO district." },
  { id: 11, name: "Blackcomb Alpine Suites",   dest: "whistler",  type: "Resort",   price: 525, rating: 4.8, reviews: 1890, img: "photo-1561501900-3701fa6a0864", cancel: true,  badge: "Ski-in / ski-out", amen: ["Ski-in/ski-out", "Heated pool", "Hot tubs", "Ski valet", "Full kitchen", "Fireplace"], desc: "Slope-side suites with ski valet service, outdoor heated pools and village restaurants at the door." },
  { id: 12, name: "Maligne Lake Chalet",       dest: "jasper",    type: "Lodge",    price: 315, rating: 4.7, reviews: 905,  img: "photo-1584132967334-10e028bd69f7", cancel: true,  amen: ["Lake view", "Stargazing deck", "Canoe rental", "Restaurant", "Free parking"], desc: "A quiet lakeside chalet in Jasper’s dark-sky preserve. Canoe at dawn, stargaze at night." },
  { id: 13, name: "Harbourfront Inn Halifax",  dest: "halifax",   type: "Boutique", price: 219, rating: 4.6, reviews: 1104, img: "photo-1496417263034-38ec4f0b665a", cancel: true,  amen: ["Harbour view", "Seafood restaurant", "Free Wi-Fi", "Bike rental"], desc: "On the boardwalk steps from the Seaport Market. Lobster rolls downstairs, sailboats outside the window." },
  { id: 14, name: "Rockies Spa & Thermal",     dest: "banff",     type: "Resort",   price: 615, rating: 4.9, reviews: 1677, img: "photo-1529290130-4ca3753253ae", cancel: true,  amen: ["Nordic spa", "Indoor pool", "Mountain view", "Fine dining", "Yoga studio", "Valet parking"], desc: "Thermal pools, cedar saunas and treatment rooms looking out onto Mount Rundle." },
];

/* ===== Destination guides =====
   temps = approx. average daily high (°C), Jan → Dec */
const GUIDES = {
  banff: {
    tagline: "Where turquoise lakes meet the Rocky Mountains",
    intro: "Canada’s first national park is a postcard come to life: glacier-fed lakes in impossible shades of blue, elk grazing beside the main street, and jagged peaks in every direction. Banff town is small and walkable, with lodges, hot springs and cosy restaurants, while Lake Louise and Moraine Lake sit less than an hour away.",
    facts: { airport: "Calgary (YYC) · ~1.5 hr drive", language: "English", bestTime: "Jun–Sep for hiking · Dec–Mar for skiing", timezone: "Mountain Time (MT)", known: "Lake Louise, Moraine Lake, hot springs" },
    coords: [51.1784, -115.5708],
    gallery: ["photo-1503614472-8c93d56e92ce", "photo-1501785888041-af3ef285b470", "photo-1508739773434-c26b3d09e071", "photo-1551632811-561732d1e306", "photo-1519681393784-d120267933ba", "photo-1476514525535-07fb3b4ae5f1"],
    todo: [
      ["🏞️", "Moraine & Lake Louise", "Arrive early (or take the Parks Canada shuttle) for glassy reflections of the Valley of the Ten Peaks."],
      ["🚡", "Banff Gondola", "Ride to the summit of Sulphur Mountain for 360° views over six mountain ranges."],
      ["♨️", "Banff Upper Hot Springs", "Soak in naturally hot mineral water at 1,585 m with snowy peaks all around."],
      ["🥾", "Johnston Canyon", "An easy boardwalk trail past waterfalls — frozen into ice sculptures in winter."],
      ["⛷️", "Ski the Big Three", "Sunshine Village, Lake Louise and Mt. Norquay share one lift pass."],
      ["🛶", "Canoe Bow River", "Rent a canoe in town and paddle past Vermilion Lakes at sunset."]
    ],
    areas: [["Banff Avenue", "The heart of town — shops, restaurants and nightlife on your doorstep."], ["Tunnel Mountain", "Quieter, with big views and easy access to trails."], ["Lake Louise", "Village 45 min away, perfect for early starts at the lakes."]],
    food: ["Alberta beef steak", "Bison burgers", "Saskatoon berry pie", "Craft beer from local breweries"],
    tips: ["A Parks Canada pass is required to stop in the park.", "Never feed or approach wildlife — keep 100 m from bears.", "Book Moraine Lake shuttles weeks ahead in summer.", "Weather changes fast — always pack layers."],
    temps: [-5, -2, 3, 8, 14, 18, 22, 21, 16, 10, 1, -4]
  },
  vancouver: {
    tagline: "Ocean, rainforest and skyline in one city",
    intro: "Vancouver is wedged between the Pacific and the Coast Mountains, so you can kayak in the morning, ski in the afternoon and eat world-class sushi at night. Stanley Park’s seawall, Granville Island’s market and a mild climate make it one of the most liveable — and visitable — cities on earth.",
    facts: { airport: "Vancouver Intl (YVR) · 25 min to downtown", language: "English", bestTime: "Jun–Sep for sunshine · year-round mild", timezone: "Pacific Time (PT)", known: "Stanley Park, Granville Island, seafood" },
    coords: [49.2827, -123.1207],
    gallery: ["photo-1559511260-66a654ae982a", "photo-1609825488888-3a766db05542", "photo-1494500764479-0c8f2919a3d8", "photo-1414235077428-338989a2e8c0", "photo-1551632811-561732d1e306", "photo-1534447677768-be436bb09401"],
    todo: [
      ["🚲", "Stanley Park Seawall", "Cycle or walk 10 km around one of North America’s great urban parks."],
      ["🧺", "Granville Island", "Browse the public market, artisan studios and street performers."],
      ["🌉", "Capilano Suspension Bridge", "Cross a swaying bridge 70 m above a rainforest canyon."],
      ["🍣", "Eat your way through Richmond", "Some of the best Asian food outside Asia — try the night market in summer."],
      ["⛰️", "Grouse Mountain", "Hike the Grouse Grind or ride the Skyride for city views."],
      ["🐋", "Whale watching", "Spot orcas and humpbacks in the Salish Sea from April to October."]
    ],
    areas: [["Coal Harbour", "Waterfront luxury next to Stanley Park and the seawall."], ["Gastown", "Cobblestones, cocktail bars and boutique hotels."], ["Yaletown", "Trendy converted warehouses, restaurants and patios."]],
    food: ["Pacific salmon", "Sushi & the ‘BC roll’", "Nanaimo bars", "Spot prawns (May–June)"],
    tips: ["Bring a rain jacket from October to April.", "The SkyTrain Canada Line links the airport to downtown.", "Rent a bike — the city is full of protected lanes.", "Book Capilano tickets online to skip queues."],
    temps: [7, 8, 10, 13, 17, 19, 22, 22, 19, 14, 9, 7]
  },
  toronto: {
    tagline: "Canada’s biggest, most diverse city",
    intro: "Toronto is a city of neighbourhoods — Kensington Market, the Distillery District, Little Italy, Chinatown — where over half the residents were born outside Canada. Expect major-league sports, a booming food scene, galleries, festivals and the CN Tower rising over Lake Ontario.",
    facts: { airport: "Pearson (YYZ) · 25 min by UP Express", language: "English", bestTime: "May–Oct · TIFF in September", timezone: "Eastern Time (ET)", known: "CN Tower, food scene, festivals" },
    coords: [43.6532, -79.3832],
    gallery: ["photo-1517090504586-fde19ea6066f", "photo-1517935706615-2717063c2225", "photo-1519832979-6fa011b87667", "photo-1414235077428-338989a2e8c0", "photo-1611892440504-42a792e24d32"],
    todo: [
      ["🗼", "CN Tower EdgeWalk", "Walk hands-free around the outside of the tower, 356 m up — or just enjoy the glass floor."],
      ["⛴️", "Toronto Islands", "A 15-minute ferry to beaches, bike paths and the best skyline view."],
      ["🎨", "Art Gallery of Ontario", "Frank Gehry design and a superb Canadian collection."],
      ["🥪", "St. Lawrence Market", "Try the famous peameal bacon sandwich."],
      ["🏒", "Hockey Hall of Fame", "See the Stanley Cup up close."],
      ["🍺", "Distillery District", "Pedestrian lanes of Victorian brick, galleries and a winter Christmas market."]
    ],
    areas: [["Harbourfront", "Lake views, close to the CN Tower and island ferries."], ["Queen West", "Indie fashion, galleries and nightlife."], ["Yorkville", "Upscale shopping and luxury hotels."]],
    food: ["Peameal bacon sandwich", "Jamaican patties", "Butter tarts", "Global street food in Kensington"],
    tips: ["Use a PRESTO card or tap a credit card on the TTC.", "The PATH is 30 km of underground walkways — great in winter.", "Book CN Tower tickets for sunset.", "Niagara Falls is an easy day trip."],
    temps: [-1, 0, 5, 12, 19, 24, 27, 26, 21, 14, 7, 2]
  },
  montreal: {
    tagline: "European charm with a North American beat",
    intro: "Montréal mixes French flair with festival energy. Wander the cobbled lanes of Old Montréal, climb Mount Royal for the view, and eat your way from Saint-Viateur bagels to smoked-meat sandwiches. Summer brings the Jazz Fest and Just for Laughs; winter brings Igloofest and cosy bistros.",
    facts: { airport: "Montréal–Trudeau (YUL) · 25 min", language: "French (English widely spoken)", bestTime: "Jun–Sep festivals · Dec–Feb winter fun", timezone: "Eastern Time (ET)", known: "Old Montréal, bagels, festivals" },
    coords: [45.5019, -73.5674],
    gallery: ["photo-1519178614-68673b201f36", "photo-1414235077428-338989a2e8c0", "photo-1582719478250-c89cae4dc85b", "photo-1477601263568-180e2c6d046e", "photo-1540555700478-4be289fbecef"],
    todo: [
      ["⛪", "Notre-Dame Basilica", "A breathtaking Gothic Revival interior and the evening AURA light show."],
      ["🌳", "Mount Royal", "Hike up to the Kondiaronk Belvedere for the classic skyline view."],
      ["🥯", "Bagel showdown", "Taste St-Viateur vs. Fairmount and pick your side."],
      ["🎷", "Festival season", "Jazz Fest, Just for Laughs and Osheaga fill the summer calendar."],
      ["🧖", "Floating Nordic spa", "Relax on a spa-boat in the Old Port."],
      ["🛍️", "Underground City", "Over 30 km of tunnels linking shops, metro and malls."]
    ],
    areas: [["Old Montréal", "Romantic stone buildings and riverside strolls."], ["Plateau Mont-Royal", "Colourful staircases, cafés and local life."], ["Downtown", "Shopping, museums and the Bell Centre."]],
    food: ["Smoked meat sandwich", "Poutine", "Wood-fired bagels", "Maple taffy on snow"],
    tips: ["A simple “Bonjour!” goes a long way.", "Many restaurants are BYOB (‘Apportez votre vin’).", "The metro is the easiest way around.", "Book festivals and summer hotels early."],
    temps: [-5, -3, 3, 11, 19, 24, 26, 25, 20, 13, 5, -2]
  },
  niagara: {
    tagline: "Thundering falls and icewine country",
    intro: "Niagara Falls is pure spectacle — 2,800 cubic metres of water per second plunging over the Horseshoe Falls. Beyond the mist and the neon of Clifton Hill, the Niagara Peninsula hides charming Niagara-on-the-Lake, more than 100 wineries and the world’s best icewine.",
    facts: { airport: "Toronto Pearson (YYZ) · ~1.5 hr · or Buffalo (BUF)", language: "English", bestTime: "May–Oct · Winter Festival of Lights Nov–Jan", timezone: "Eastern Time (ET)", known: "Horseshoe Falls, wineries, boat tours" },
    coords: [43.0896, -79.0849],
    gallery: ["photo-1489447068241-b3490214e879", "photo-1564501049412-61c2a3083791", "photo-1414235077428-338989a2e8c0", "photo-1534447677768-be436bb09401", "photo-1501785888041-af3ef285b470"],
    todo: [
      ["🚤", "Boat to the falls", "Get soaked at the foot of Horseshoe Falls on the Niagara City Cruises boat."],
      ["🌊", "Journey Behind the Falls", "Tunnels lead to portals right behind the curtain of water."],
      ["🍷", "Icewine tasting", "Tour Niagara-on-the-Lake wineries and taste sweet icewine."],
      ["🎆", "Fireworks & illumination", "The falls glow in colour every night and fireworks light up summer evenings."],
      ["🦋", "Butterfly Conservatory", "Thousands of free-flying butterflies in a tropical greenhouse."],
      ["🚴", "Niagara Parkway", "Cycle the scenic 56 km route along the river."]
    ],
    areas: [["Fallsview", "High-rise hotels with direct views of the falls."], ["Clifton Hill", "Arcades, attractions and family fun."], ["Niagara-on-the-Lake", "Quiet heritage town surrounded by vineyards."]],
    food: ["Icewine", "Farm-to-table winery lunches", "Peaches & cherries in summer", "Fudge on Clifton Hill"],
    tips: ["Book a falls-view room — it’s worth it at night.", "Bring a passport if you want to cross to the US side.", "Visit the falls early to avoid crowds.", "The WEGO bus links most attractions."],
    temps: [0, 1, 6, 13, 19, 25, 28, 27, 22, 15, 8, 3]
  },
  yukon: {
    tagline: "Northern lights, midnight sun and true wilderness",
    intro: "Whitehorse is the gateway to the Yukon — a territory larger than Spain with fewer than 50,000 people. In winter, the aurora borealis dances overhead and dog-sled teams race across frozen lakes; in summer, the sun barely sets and the rivers call for canoe trips into gold-rush history.",
    facts: { airport: "Whitehorse (YXY) · 10 min to town", language: "English (French & Indigenous languages)", bestTime: "Late Aug–Apr for aurora · Jun–Jul for midnight sun", timezone: "Yukon Time (UTC−7, all year)", known: "Northern lights, dog sledding, gold rush" },
    coords: [60.7212, -135.0568],
    gallery: ["photo-1483347756197-71ef80e95f73", "photo-1531366936337-7c912a4589a7", "photo-1517824806704-9040b037703b", "photo-1519681393784-d120267933ba", "photo-1508739773434-c26b3d09e071", "photo-1534447677768-be436bb09401"],
    todo: [
      ["🌌", "Aurora viewing", "Head out of town at night with a guide — the darker the sky, the better the show."],
      ["🐕", "Dog sledding", "Mush your own team across snowy trails."],
      ["♨️", "Takhini Hot Pools", "Soak in hot springs as your hair freezes into wild shapes."],
      ["🛶", "Paddle the Yukon River", "Follow the route of the Klondike gold rush."],
      ["🚂", "White Pass & Yukon Route", "A historic narrow-gauge railway through mountain passes."],
      ["🏔️", "Kluane National Park", "Home to Canada’s highest peak and vast icefields."]
    ],
    areas: [["Downtown Whitehorse", "Walkable, with riverside trails and restaurants."], ["Wilderness lodges", "Remote cabins and domes with dark skies for aurora."], ["Takhini area", "Close to the hot springs and open northern views."]],
    food: ["Arctic char", "Bannock", "Sourdough pancakes", "Wild game stews"],
    tips: ["Dress in layers — winter can hit −30 °C.", "Check the aurora forecast each evening.", "Rent a vehicle with winter tires.", "Plan 3+ nights to improve your aurora odds."],
    temps: [-13, -9, -2, 6, 13, 18, 20, 18, 12, 4, -6, -11]
  },
  quebec: {
    tagline: "A fortified old town straight out of a storybook",
    intro: "Québec City is the only walled city north of Mexico, and its UNESCO-listed old town feels like a slice of Europe. Stroll Petit-Champlain’s cobbled lanes, admire the river from Dufferin Terrace, and in February join the Winter Carnival with ice palaces, snow baths and night parades.",
    facts: { airport: "Québec City Jean Lesage (YQB) · 20 min", language: "French (English in tourist areas)", bestTime: "Jun–Oct · Feb for Winter Carnival", timezone: "Eastern Time (ET)", known: "Old Québec, Winter Carnival, French cuisine" },
    coords: [46.8139, -71.2080],
    gallery: ["photo-1477601263568-180e2c6d046e", "photo-1519178614-68673b201f36", "photo-1414235077428-338989a2e8c0", "photo-1582719478250-c89cae4dc85b", "photo-1540555700478-4be289fbecef"],
    todo: [
      ["🏰", "Old Québec", "Walk the 4.6 km of fortification walls surrounding the old city."],
      ["🛍️", "Petit-Champlain", "One of North America’s oldest shopping streets."],
      ["❄️", "Winter Carnival", "Meet Bonhomme, slide down ice slides and watch the canoe race on the river."],
      ["💧", "Montmorency Falls", "Taller than Niagara — cross the suspension bridge over the top."],
      ["🍁", "Sugar shack", "Taste maple taffy and a traditional feast in spring."],
      ["🌾", "Île d’Orléans", "Farm stands, cideries and chocolate on a rural island minutes away."]
    ],
    areas: [["Upper Town", "Inside the walls, near the castle-like hotels."], ["Lower Town / Petit-Champlain", "Charming streets by the river."], ["Saint-Roch", "Trendy restaurants and better-value stays."]],
    food: ["Tourtière (meat pie)", "Poutine", "Maple everything", "Ice cider"],
    tips: ["Wear good shoes — the old town is hilly.", "The funicular saves your legs between Upper & Lower Town.", "Book Winter Carnival stays months ahead.", "Learn a few French phrases."],
    temps: [-8, -6, 0, 8, 17, 22, 25, 24, 18, 11, 3, -4]
  },
  whistler: {
    tagline: "World-class skiing and alpine adventures",
    intro: "Whistler Blackcomb is one of the largest ski resorts in North America, with over 200 runs and a lively pedestrian village at its base. In summer the slopes turn into a legendary mountain-bike park and the PEAK 2 PEAK gondola floats over alpine meadows and glacier views.",
    facts: { airport: "Vancouver (YVR) · ~2 hr via Sea-to-Sky Hwy", language: "English", bestTime: "Dec–Apr for skiing · Jul–Sep for hiking & biking", timezone: "Pacific Time (PT)", known: "Skiing, PEAK 2 PEAK, mountain biking" },
    coords: [50.1163, -122.9574],
    gallery: ["photo-1551524559-8af4e6624178", "photo-1519681393784-d120267933ba", "photo-1561501900-3701fa6a0864", "photo-1551632811-561732d1e306", "photo-1508739773434-c26b3d09e071", "photo-1494500764479-0c8f2919a3d8"],
    todo: [
      ["⛷️", "Ski Whistler Blackcomb", "Two mountains, 200+ runs and some of the longest seasons in North America."],
      ["🚠", "PEAK 2 PEAK Gondola", "A record-breaking span between the two summits."],
      ["🚵", "Whistler Bike Park", "Lift-served downhill trails for every level."],
      ["🧖", "Scandinave Spa", "Hot-cold-relax circuits in a forest setting."],
      ["🌲", "Lost Lake", "Easy forest trails, a swimming dock and cross-country skiing in winter."],
      ["🪂", "Zipline over the valley", "Fly between Whistler and Blackcomb mountains."]
    ],
    areas: [["Whistler Village", "Car-free, slope-side and buzzing with après-ski."], ["Upper Village", "Quieter, right at the Blackcomb base."], ["Creekside", "Relaxed, with its own gondola and better value."]],
    food: ["Après-ski fondue", "BC craft beer", "Pacific seafood", "Maple-glazed doughnuts"],
    tips: ["Buy lift tickets online in advance to save money.", "Sea-to-Sky Highway needs winter tires Oct–Mar.", "Book dinner reservations in peak season.", "Shuttles run from Vancouver and the airport."],
    temps: [-1, 2, 6, 11, 16, 20, 25, 25, 19, 11, 3, -2]
  },
  jasper: {
    tagline: "Wild lakes, glaciers and the darkest skies",
    intro: "Jasper is the largest and wildest of the Canadian Rocky Mountain parks. It is a designated Dark Sky Preserve, so stargazing here is unforgettable. Drive the Icefields Parkway — often called one of the most beautiful roads in the world — then paddle to Spirit Island on Maligne Lake.",
    facts: { airport: "Edmonton (YEG) · ~4 hr · or Calgary (YYC)", language: "English", bestTime: "Jun–Sep for hiking · Oct for the Dark Sky Festival", timezone: "Mountain Time (MT)", known: "Icefields Parkway, dark skies, wildlife" },
    coords: [52.8737, -118.0814],
    gallery: ["photo-1502786129293-79981df4e689", "photo-1534447677768-be436bb09401", "photo-1517824806704-9040b037703b", "photo-1476514525535-07fb3b4ae5f1", "photo-1501785888041-af3ef285b470", "photo-1508739773434-c26b3d09e071"],
    todo: [
      ["🛣️", "Icefields Parkway", "232 km of glaciers, waterfalls and turquoise lakes between Jasper and Lake Louise."],
      ["🛶", "Maligne Lake & Spirit Island", "Cruise or paddle to one of the most photographed spots in Canada."],
      ["🧊", "Columbia Icefield", "Walk on the Athabasca Glacier and the glass Skywalk."],
      ["🔭", "Stargazing", "Join a planetarium show or just look up — it’s a Dark Sky Preserve."],
      ["🦌", "Wildlife spotting", "Elk, bighorn sheep, bears and caribou roam the park."],
      ["🌊", "Maligne Canyon", "Bridges cross a deep limestone gorge — try the ice walk in winter."]
    ],
    areas: [["Jasper town", "Small and friendly, close to restaurants and tours."], ["Lakeside chalets", "Peaceful cabins with water and mountain views."], ["Along the Parkway", "Remote lodges for road-trippers."]],
    food: ["Alberta beef", "Elk burgers", "Wild berry desserts", "Hearty mountain breakfasts"],
    tips: ["A Parks Canada pass is required.", "Fill up on fuel — the Parkway has few services.", "Mobile signal is limited outside town.", "Check road conditions in winter."],
    temps: [-6, -1, 4, 10, 16, 20, 23, 22, 16, 9, 0, -5]
  },
  halifax: {
    tagline: "Harbour life, lighthouses and lobster",
    intro: "Halifax is a friendly Atlantic port city with a lively waterfront boardwalk, a historic hilltop citadel and some of the freshest seafood in Canada. It is also the perfect base for exploring Nova Scotia’s rugged coast — from Peggy’s Cove lighthouse to the colourful town of Lunenburg.",
    facts: { airport: "Halifax Stanfield (YHZ) · 30 min", language: "English", bestTime: "Jun–Oct · fall colours in October", timezone: "Atlantic Time (AT)", known: "Waterfront, Peggy’s Cove, lobster" },
    coords: [44.6488, -63.5752],
    gallery: ["photo-1560813962-ff3d8fcf59ba", "photo-1414235077428-338989a2e8c0", "photo-1494500764479-0c8f2919a3d8", "photo-1534447677768-be436bb09401", "photo-1496417263034-38ec4f0b665a"],
    todo: [
      ["🚶", "Waterfront Boardwalk", "4 km of shops, food stalls and harbour views."],
      ["🏯", "Halifax Citadel", "A star-shaped fort with costumed soldiers and the noon gun."],
      ["🗼", "Peggy’s Cove", "The famous red-and-white lighthouse on granite rocks, 45 min away."],
      ["🚢", "Pier 21", "Canada’s Museum of Immigration, where a million newcomers arrived."],
      ["🦞", "Lobster feast", "Try a lobster roll or a full lobster supper."],
      ["🎨", "Lunenburg", "UNESCO-listed colourful fishing town on the South Shore."]
    ],
    areas: [["Waterfront", "Right on the harbour boardwalk."], ["Downtown", "Pubs with live Celtic music and nightlife."], ["North End", "Hip cafés, breweries and local shops."]],
    food: ["Lobster rolls", "Donairs (Halifax’s official food)", "Digby scallops", "Blueberry grunt"],
    tips: ["Bring a windbreaker — the ocean breeze is cool.", "The harbour ferry to Dartmouth is a cheap scenic ride.", "Rent a car to explore the coast.", "Kitchen parties = live music, don’t miss one."],
    temps: [0, 0, 4, 9, 15, 20, 23, 24, 19, 13, 8, 3]
  }
};

/* ===== Guest feedback shown on the Hotels page (sample reviews) =====
   hotel = hotel id from HOTELS above · stars = 1–5 */
const REVIEWS = [
  { name: "Priya S.", from: "Calgary, AB", hotel: 1, stars: 5, date: "Nov 2026", text: "We woke up to mountains out of the window and a fire already lit in the lounge. Staff remembered our names by the second day." },
  { name: "Marc-André L.", from: "Montréal, QC", hotel: 9, stars: 5, date: "Feb 2026", text: "The aurora dome was the trip of a lifetime. They woke us at 2 a.m. when the lights came out. Absolutely magical." },
  { name: "Emily R.", from: "Boston, USA", hotel: 10, stars: 5, date: "Jan 2026", text: "Old Québec in the snow felt like a storybook. Breakfast in the castle dining room was worth the trip alone." },
  { name: "James T.", from: "Toronto, ON", hotel: 3, stars: 5, date: "Aug 2026", text: "Harbour views, a spotless room and the best pillows I’ve ever slept on. Booking and taxes were clear from the start." },
  { name: "Sofia M.", from: "Vancouver, BC", hotel: 11, stars: 5, date: "Jan 2026", text: "Ski-in, ski-out really means it. We clipped in at the door and the hot tubs after a long day were perfect." },
  { name: "Daniel K.", from: "London, UK", hotel: 7, stars: 5, date: "Jun 2026", text: "Romantic, quiet and so full of character. Walked to every restaurant in Old Montréal. Would book again tomorrow." },
  { name: "Aisha B.", from: "Ottawa, ON", hotel: 14, stars: 5, date: "Oct 2026", text: "The thermal pools overlooking Mount Rundle are unreal. I have never felt so relaxed. The spa team was wonderful." },
  { name: "Liam O.", from: "Halifax, NS", hotel: 13, stars: 5, date: "Sep 2026", text: "Lobster rolls downstairs and sailboats outside the window. Friendly staff and a great price for the location." },
  { name: "Hannah W.", from: "Seattle, USA", hotel: 12, stars: 5, date: "Jul 2026", text: "Paddled the lake at sunrise, then stargazed from the deck at night. Quiet, clean and perfectly peaceful." },
  { name: "Carlos V.", from: "Mexico City", hotel: 8, stars: 5, date: "May 2026", text: "Our kids loved the waterpark and we loved the view of the falls from the balcony. The family suite was huge." },
];
