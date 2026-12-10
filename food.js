/* ===== Maple & Stay Kitchen — menu data (Restaurants page) =====
   Each dish: meal, cuisine, emoji, name [EN, FR], description [EN, FR], price (CAD), diet tags.
   meal   = breakfast | brunch | lunch | dinner | cafe | drinks
   diet   = "v" vegetarian · "vg" vegan · "gf" gluten-free
   Add a dish by adding one line to MENU. */
const MEALS = [
  { id: "breakfast", icon: "🍳", name: "Breakfast", hours: "7:00 – 10:30", days: "Every day" },
  { id: "brunch", icon: "🥂", name: "Brunch", hours: "10:00 – 14:00", days: "Saturday & Sunday" },
  { id: "lunch", icon: "🥪", name: "Lunch", hours: "11:30 – 15:00", days: "Every day" },
  { id: "dinner", icon: "🍽️", name: "Dinner", hours: "17:00 – 22:00", days: "Every day" },
  { id: "cafe", icon: "☕", name: "Café", hours: "7:00 – 20:00", days: "Every day" },
  { id: "drinks", icon: "🍹", name: "Drinks", hours: "11:00 – 24:00", days: "Every day" },
];
const CUISINES = ["Canadian", "French", "Italian", "Asian", "Indian", "Mexican", "Mediterranean"];

const MENU = [
  // ----- Breakfast -----
  { meal: "breakfast", cuisine: "Canadian", e: "🥞", n: ["Maple Pancake Stack", "Pile de crêpes à l’érable"], d: ["Buttermilk pancakes, Québec maple syrup and whipped butter.", "Crêpes au babeurre, sirop d’érable du Québec et beurre fouetté."], p: 14, diet: ["v"] },
  { meal: "breakfast", cuisine: "Canadian", e: "🥓", n: ["Peameal Bacon Benny", "Bénédictine au bacon de dos"], d: ["Poached eggs, peameal bacon and hollandaise on an English muffin.", "Œufs pochés, bacon de dos et sauce hollandaise sur muffin anglais."], p: 17, diet: [] },
  { meal: "breakfast", cuisine: "French", e: "🥐", n: ["Butter Croissant & Jam", "Croissant au beurre et confiture"], d: ["Flaky all-butter croissant with Okanagan berry jam.", "Croissant feuilleté pur beurre avec confiture de petits fruits de l’Okanagan."], p: 8, diet: ["v"] },
  { meal: "breakfast", cuisine: "Canadian", e: "🥣", n: ["Steel-Cut Oatmeal", "Gruau d’avoine coupé à l’acier"], d: ["Slow-cooked oats with roasted apples, walnuts and brown sugar.", "Avoine mijotée avec pommes rôties, noix et cassonade."], p: 11, diet: ["vg"] },
  { meal: "breakfast", cuisine: "Mexican", e: "🌯", n: ["Breakfast Burrito", "Burrito du déjeuner"], d: ["Scrambled eggs, black beans, cheddar, salsa and potatoes.", "Œufs brouillés, haricots noirs, cheddar, salsa et pommes de terre."], p: 15, diet: ["v"] },
  { meal: "breakfast", cuisine: "Mediterranean", e: "🥑", n: ["Avocado Toast", "Rôtie à l’avocat"], d: ["Sourdough with smashed avocado, lemon, chili flakes and seeds.", "Pain au levain, avocat écrasé, citron, flocons de piment et graines."], p: 13, diet: ["vg"] },

  // ----- Brunch -----
  { meal: "brunch", cuisine: "Canadian", e: "🍳", n: ["Lumberjack Skillet", "Poêlée du bûcheron"], d: ["Eggs, sausage, bacon, home fries and baked beans.", "Œufs, saucisse, bacon, patates rissolées et fèves au lard."], p: 19, diet: [] },
  { meal: "brunch", cuisine: "French", e: "🍞", n: ["Brioche French Toast", "Pain doré à la brioche"], d: ["Vanilla custard brioche with berries and maple cream.", "Brioche à la crème vanillée avec petits fruits et crème à l’érable."], p: 16, diet: ["v"] },
  { meal: "brunch", cuisine: "Mediterranean", e: "🍅", n: ["Shakshuka", "Shakshuka"], d: ["Eggs baked in spiced tomato sauce with feta and warm pita.", "Œufs cuits dans une sauce tomate épicée avec feta et pita chaud."], p: 17, diet: ["v"] },
  { meal: "brunch", cuisine: "Canadian", e: "🐟", n: ["Smoked Salmon Bagel", "Bagel au saumon fumé"], d: ["Montréal-style bagel, cream cheese, capers and red onion.", "Bagel style montréalais, fromage à la crème, câpres et oignon rouge."], p: 18, diet: [] },
  { meal: "brunch", cuisine: "Canadian", e: "🍟", n: ["Brunch Poutine", "Poutine du brunch"], d: ["Fries, cheese curds, gravy and a fried egg on top.", "Frites, fromage en grains, sauce brune et œuf frit sur le dessus."], p: 16, diet: [] },

  // ----- Lunch -----
  { meal: "lunch", cuisine: "Canadian", e: "🥪", n: ["Smoked Meat Sandwich", "Sandwich à la viande fumée"], d: ["Hand-sliced brisket on rye with mustard and a pickle.", "Poitrine tranchée à la main sur pain de seigle avec moutarde et cornichon."], p: 18, diet: [] },
  { meal: "lunch", cuisine: "Canadian", e: "🍟", n: ["Classic Poutine", "Poutine classique"], d: ["Crispy fries, squeaky cheese curds and rich gravy.", "Frites croustillantes, fromage en grains et sauce brune riche."], p: 13, diet: [] },
  { meal: "lunch", cuisine: "Canadian", e: "🍔", n: ["Bison Burger", "Burger de bison"], d: ["Alberta bison, aged cheddar, caramelized onions, brioche bun.", "Bison de l’Alberta, cheddar vieilli, oignons caramélisés, pain brioché."], p: 21, diet: [] },
  { meal: "lunch", cuisine: "Asian", e: "🍜", n: ["Miso Ramen", "Ramen au miso"], d: ["Noodles in miso broth with soft egg, corn and scallions.", "Nouilles dans un bouillon au miso avec œuf mollet, maïs et oignons verts."], p: 19, diet: [] },
  { meal: "lunch", cuisine: "Mediterranean", e: "🥗", n: ["Harvest Grain Bowl", "Bol de céréales de la récolte"], d: ["Quinoa, roasted squash, kale, chickpeas and tahini.", "Quinoa, courge rôtie, chou frisé, pois chiches et tahini."], p: 16, diet: ["vg", "gf"] },
  { meal: "lunch", cuisine: "Italian", e: "🍕", n: ["Margherita Pizza", "Pizza Margherita"], d: ["Wood-fired, with tomato, fior di latte and basil.", "Cuite au feu de bois, avec tomate, fior di latte et basilic."], p: 17, diet: ["v"] },

  // ----- Dinner -----
  { meal: "dinner", cuisine: "Canadian", e: "🥩", n: ["Alberta Beef Striploin", "Faux-filet de bœuf de l’Alberta"], d: ["Grilled striploin, peppercorn sauce and seasonal vegetables.", "Faux-filet grillé, sauce au poivre et légumes de saison."], p: 38, diet: ["gf"] },
  { meal: "dinner", cuisine: "Canadian", e: "🐟", n: ["Pacific Salmon", "Saumon du Pacifique"], d: ["Cedar-planked salmon with maple glaze and wild rice.", "Saumon sur planche de cèdre, glaçage à l’érable et riz sauvage."], p: 32, diet: ["gf"] },
  { meal: "dinner", cuisine: "Canadian", e: "🦞", n: ["Atlantic Lobster", "Homard de l’Atlantique"], d: ["Half lobster with drawn butter, corn and roasted potatoes.", "Demi-homard avec beurre clarifié, maïs et pommes de terre rôties."], p: 45, diet: ["gf"] },
  { meal: "dinner", cuisine: "French", e: "🥧", n: ["Tourtière", "Tourtière"], d: ["Traditional Québec meat pie with tomato chutney.", "Tourte à la viande traditionnelle du Québec avec chutney aux tomates."], p: 24, diet: [] },
  { meal: "dinner", cuisine: "French", e: "🍲", n: ["Coq au Vin", "Coq au vin"], d: ["Chicken braised in red wine with mushrooms and bacon.", "Poulet braisé au vin rouge avec champignons et lard."], p: 29, diet: [] },
  { meal: "dinner", cuisine: "Italian", e: "🍝", n: ["Wild Mushroom Pappardelle", "Pappardelle aux champignons sauvages"], d: ["Fresh pasta with wild mushrooms, thyme and parmesan.", "Pâtes fraîches aux champignons sauvages, thym et parmesan."], p: 26, diet: ["v"] },
  { meal: "dinner", cuisine: "Indian", e: "🍛", n: ["Butter Chicken", "Poulet au beurre"], d: ["Tandoori chicken in creamy tomato sauce with basmati and naan.", "Poulet tandoori dans une sauce tomate crémeuse avec basmati et naan."], p: 25, diet: [] },
  { meal: "dinner", cuisine: "Indian", e: "🫘", n: ["Chana Masala", "Chana masala"], d: ["Chickpeas in a spiced tomato gravy with rice.", "Pois chiches dans une sauce tomate épicée avec riz."], p: 21, diet: ["vg", "gf"] },
  { meal: "dinner", cuisine: "Asian", e: "🍣", n: ["Sushi Platter", "Plateau de sushis"], d: ["Chef’s selection of nigiri and rolls with local seafood.", "Sélection du chef de nigiri et de rouleaux avec fruits de mer locaux."], p: 34, diet: [] },
  { meal: "dinner", cuisine: "Mexican", e: "🌮", n: ["Fish Tacos", "Tacos au poisson"], d: ["Three soft tacos with cabbage slaw, lime crema and salsa verde.", "Trois tacos mous avec salade de chou, crème à la lime et salsa verde."], p: 22, diet: [] },
  { meal: "dinner", cuisine: "Mediterranean", e: "🍆", n: ["Stuffed Eggplant", "Aubergine farcie"], d: ["Roasted eggplant with lentils, herbs and pomegranate.", "Aubergine rôtie avec lentilles, herbes et grenade."], p: 23, diet: ["vg", "gf"] },

  // ----- Café -----
  { meal: "cafe", cuisine: "Café", e: "☕", n: ["Flat White", "Flat white"], d: ["Double espresso with silky steamed milk.", "Double espresso avec lait vapeur soyeux."], p: 5, diet: ["v"] },
  { meal: "cafe", cuisine: "Café", e: "🍁", n: ["Maple Latte", "Latte à l’érable"], d: ["Espresso, steamed milk and a spoon of maple syrup.", "Espresso, lait vapeur et une cuillère de sirop d’érable."], p: 6, diet: ["v"] },
  { meal: "cafe", cuisine: "Café", e: "🍵", n: ["Matcha Latte", "Latte au matcha"], d: ["Ceremonial matcha with oat or dairy milk.", "Matcha cérémonial avec lait d’avoine ou lait de vache."], p: 6, diet: ["v"] },
  { meal: "cafe", cuisine: "Café", e: "🥧", n: ["Butter Tart", "Tarte au beurre"], d: ["Canada’s classic: flaky pastry and a gooey caramel filling.", "Le classique canadien : pâte feuilletée et garniture caramel fondante."], p: 4, diet: ["v"] },
  { meal: "cafe", cuisine: "Café", e: "🍫", n: ["Nanaimo Bar", "Barre Nanaimo"], d: ["Chocolate, custard and coconut layers from British Columbia.", "Couches de chocolat, de crème et de noix de coco venues de la Colombie-Britannique."], p: 5, diet: ["v"] },
  { meal: "cafe", cuisine: "Café", e: "🍪", n: ["Chocolate Chip Cookie", "Biscuit aux pépites de chocolat"], d: ["Warm, chewy and baked all day.", "Chaud, moelleux et cuit toute la journée."], p: 4, diet: ["v"] },

  // ----- Drinks -----
  { meal: "drinks", cuisine: "Drinks", e: "🍷", n: ["Icewine Glass", "Verre de vin de glace"], d: ["Sweet Niagara icewine, served chilled.", "Vin de glace sucré du Niagara, servi frais."], p: 16, diet: ["vg"] },
  { meal: "drinks", cuisine: "Drinks", e: "🍺", n: ["Craft Beer Flight", "Dégustation de bières artisanales"], d: ["Four local beers, 4 oz each.", "Quatre bières locales de 4 oz chacune."], p: 15, diet: ["vg"] },
  { meal: "drinks", cuisine: "Drinks", e: "🍅", n: ["Caesar", "Caesar"], d: ["Canada’s cocktail: vodka, Clamato, spice and celery.", "Le cocktail du Canada : vodka, Clamato, épices et céleri."], p: 12, diet: [] },
  { meal: "drinks", cuisine: "Drinks", e: "🥃", n: ["Maple Old Fashioned", "Old fashioned à l’érable"], d: ["Rye whisky, maple syrup, bitters and orange.", "Whisky de seigle, sirop d’érable, amer et orange."], p: 14, diet: ["vg"] },
  { meal: "drinks", cuisine: "Drinks", e: "🧃", n: ["Fresh Pressed Juice", "Jus pressé frais"], d: ["Orange, apple, or carrot and ginger.", "Orange, pomme, ou carotte et gingembre."], p: 7, diet: ["vg", "gf"] },
  { meal: "drinks", cuisine: "Drinks", e: "☕", n: ["Hot Chocolate", "Chocolat chaud"], d: ["Rich dark chocolate topped with whipped cream.", "Chocolat noir riche garni de crème fouettée."], p: 6, diet: ["v", "gf"] },
  { meal: "drinks", cuisine: "Drinks", e: "🍋", n: ["Sparkling Lemonade", "Limonade pétillante"], d: ["Lemon, mint and sparkling water, alcohol-free.", "Citron, menthe et eau pétillante, sans alcool."], p: 6, diet: ["vg", "gf"] },
];
