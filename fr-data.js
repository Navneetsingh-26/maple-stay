/* ===== Maple & Stay — French versions of the site content =====
   Only does anything when the language is French. It replaces the English text in
   DESTINATIONS, HOTELS, REVIEWS and GUIDES (data.js) with French text, in place.
   To fix a French wording, edit it here. Hotel names, photos, prices and map points stay the same. */
if (LANG === "fr") {
  const PROV = { "Alberta": "Alberta", "British Columbia": "Colombie-Britannique", "Ontario": "Ontario", "Québec": "Québec", "Yukon": "Yukon", "Nova Scotia": "Nouvelle-Écosse" };
  const TYPE = { Lodge: "Auberge", Resort: "Complexe hôtelier", Boutique: "Boutique", Luxury: "Luxe", Cabin: "Chalet" };
  Object.assign(FR, TYPE); // so the "Type" filter menu matches the hotel types

  const DEST = {
    banff: { blurb: "Lacs turquoise et sommets des Rocheuses", tag: "Coup de cœur" },
    vancouver: { blurb: "Océan, forêt et gratte-ciel réunis" },
    toronto: { blurb: "La plus grande ville du Canada et vues sur la tour CN" },
    montreal: { blurb: "Festivals, bagels et charme européen" },
    niagara: { name: "Chutes du Niagara", blurb: "Chutes grondantes et vignobles de vin de glace" },
    yukon: { blurb: "Aurores boréales et soleil de minuit", tag: "Saison des aurores" },
    quebec: { name: "Ville de Québec", blurb: "Rues pavées et Carnaval d’hiver" },
    whistler: { blurb: "Ski de calibre mondial et sentiers alpins" },
    jasper: { blurb: "Réserve de ciel étoilé et lacs glaciaires" },
    halifax: { blurb: "Vie portuaire, homard et phares" },
  };
  DESTINATIONS.forEach((d) => { Object.assign(d, DEST[d.id]); d.prov = PROV[d.prov] || d.prov; });

  const AMEN = {
    "Mountain view": "Vue sur les montagnes", "Hot tub": "Bain à remous", "Free Wi-Fi": "Wi-Fi gratuit", "Ski storage": "Rangement pour skis",
    "Restaurant": "Restaurant", "Free parking": "Stationnement gratuit", "Kitchenette": "Cuisinette", "Fireplace": "Foyer", "Pet friendly": "Animaux acceptés",
    "BBQ": "Barbecue", "Ocean view": "Vue sur l’océan", "Spa": "Spa", "Indoor pool": "Piscine intérieure", "Fitness centre": "Salle d’entraînement",
    "Room service": "Service aux chambres", "EV charging": "Recharge pour véhicules électriques", "Rooftop bar": "Bar sur le toit", "Bike rental": "Location de vélos",
    "Coffee bar": "Café-bar", "Lake view": "Vue sur le lac", "Fine dining": "Fine cuisine", "Valet parking": "Service de voiturier", "Record lounge": "Salon de vinyles",
    "Breakfast included": "Déjeuner inclus", "Historic building": "Bâtiment historique", "Spa tub": "Bain thérapeutique", "Wine bar": "Bar à vin", "Falls view": "Vue sur les chutes",
    "Indoor waterpark": "Parc aquatique intérieur", "Casino shuttle": "Navette vers le casino", "Family suites": "Suites familiales", "Glass ceiling": "Plafond vitré",
    "Aurora alerts": "Alertes d’aurores boréales", "Sauna": "Sauna", "Dog-sled tours": "Excursions en traîneau à chiens", "All meals": "Tous les repas", "River view": "Vue sur le fleuve",
    "Concierge": "Conciergerie", "Afternoon tea": "Thé de l’après-midi", "Ski-in/ski-out": "Accès direct aux pistes", "Heated pool": "Piscine chauffée", "Hot tubs": "Bains à remous",
    "Ski valet": "Service de valet de ski", "Full kitchen": "Cuisine complète", "Stargazing deck": "Terrasse d’observation des étoiles", "Canoe rental": "Location de canots",
    "Harbour view": "Vue sur le port", "Seafood restaurant": "Restaurant de fruits de mer", "Nordic spa": "Spa nordique", "Yoga studio": "Studio de yoga",
  };
  const BADGE = { "Guest favourite": "Coup de cœur des clients", "Waterfront": "Au bord de l’eau", "Romantic": "Romantique", "Bucket list": "À faire une fois dans sa vie", "Ski-in / ski-out": "Accès direct aux pistes" };
  const DESC = {
    1: "Un lodge en bois et en pierre à quelques minutes de la rue Banff, avec salons au coin du feu, piscine extérieure chauffée et chambres encadrées par le mont Cascade.",
    2: "Chalets en bois rond privés le long de la rivière Bow, avec foyers au bois et wapitis qui passent le matin.",
    3: "Vues du sol au plafond sur Coal Harbour et les montagnes de la Rive-Nord, à deux pas de la digue de Stanley Park.",
    4: "Briques apparentes et art local dans un entrepôt restauré des années 1900, dans le plus ancien quartier de Vancouver.",
    5: "Chambres élégantes donnant sur le lac Ontario, à courte distance à pied de la tour CN, du Rogers Centre et du Harbourfront.",
    6: "Un hôtel-boutique au design avant-gardiste au cœur du quartier des galeries et des cafés de Toronto.",
    7: "Murs de pierre, fer forgé et hospitalité canadienne-française dans une maison de marchand du XIXe siècle dans le Vieux-Montréal.",
    8: "Réveillez-vous au grondement des chutes Horseshoe. Suites familiales, parc aquatique et vue sur l’illumination nocturne depuis votre balcon.",
    9: "Dômes vitrés chauffés sous le ciel du Yukon, avec réveils pour les aurores boréales et excursions guidées en pleine nature.",
    10: "Un monument en forme de château au-dessus du Saint-Laurent, dans l’arrondissement historique du Vieux-Québec classé à l’UNESCO.",
    11: "Suites au pied des pistes avec service de valet de ski, piscines extérieures chauffées et restaurants du village à la porte.",
    12: "Un chalet paisible au bord du lac dans la réserve de ciel étoilé de Jasper. Canot à l’aube, observation des étoiles la nuit.",
    13: "Sur la promenade, à deux pas du marché du Seaport. Sandwichs au homard en bas, voiliers devant la fenêtre.",
    14: "Bassins thermaux, saunas au cèdre et salles de soins avec vue sur le mont Rundle.",
  };
  HOTELS.forEach((h) => {
    h.type = TYPE[h.type] || h.type;
    if (h.badge) h.badge = BADGE[h.badge] || h.badge;
    h.amen = h.amen.map((a) => AMEN[a] || a);
    h.desc = DESC[h.id] || h.desc;
  });

  const MON = { Jan: "janv.", Feb: "févr.", Mar: "mars", Apr: "avr.", May: "mai", Jun: "juin", Jul: "juill.", Aug: "août", Sep: "sept.", Oct: "oct.", Nov: "nov.", Dec: "déc." };
  const RV = [
    ["Nous nous sommes réveillés devant les montagnes, avec un feu déjà allumé dans le salon. Le personnel connaissait nos noms dès le deuxième jour."],
    ["Le dôme aurore a été le voyage d’une vie. On nous a réveillés à 2 h du matin quand les lumières sont apparues. Absolument magique."],
    ["Le Vieux-Québec sous la neige, on se croirait dans un conte. Le déjeuner dans la salle à manger du château valait à lui seul le voyage."],
    ["Vue sur le port, chambre impeccable et les meilleurs oreillers sur lesquels j’ai dormi. La réservation et les taxes étaient claires dès le départ."],
    ["Accès direct aux pistes, c’est vrai. On chaussait les skis à la porte, et les bains à remous après une longue journée étaient parfaits."],
    ["Romantique, calme et plein de caractère. Nous sommes allés à pied à tous les restaurants du Vieux-Montréal. Je réserverais de nouveau demain."],
    ["Les bassins thermaux avec vue sur le mont Rundle sont irréels. Je ne me suis jamais sentie aussi détendue. L’équipe du spa était merveilleuse."],
    ["Sandwichs au homard en bas et voiliers devant la fenêtre. Personnel sympathique et excellent prix pour l’emplacement."],
    ["Canot sur le lac au lever du soleil, puis observation des étoiles depuis la terrasse le soir. Calme, propre et parfaitement paisible."],
    ["Nos enfants ont adoré le parc aquatique et nous avons adoré la vue sur les chutes depuis le balcon. La suite familiale était immense."],
  ];
  const FROM = { "Calgary, AB": "Calgary (AB)", "Montréal, QC": "Montréal (QC)", "Boston, USA": "Boston, États-Unis", "Toronto, ON": "Toronto (ON)", "Vancouver, BC": "Vancouver (C.-B.)", "London, UK": "Londres, Royaume-Uni", "Ottawa, ON": "Ottawa (ON)", "Halifax, NS": "Halifax (N.-É.)", "Seattle, USA": "Seattle, États-Unis", "Mexico City": "Mexico, Mexique" };
  REVIEWS.forEach((r, i) => {
    r.text = RV[i][0];
    r.from = FROM[r.from] || r.from;
    r.date = r.date.replace(/^(\w{3})/, (m) => MON[m] || m);
  });

  const G = {
    banff: {
      tagline: "Là où les lacs turquoise rencontrent les Rocheuses",
      intro: "Le premier parc national du Canada est une carte postale vivante : des lacs glaciaires aux bleus improbables, des wapitis qui broutent près de la rue principale et des sommets déchiquetés dans toutes les directions. La petite ville de Banff, facile à parcourir à pied, offre lodges, sources chaudes et restaurants chaleureux, tandis que le lac Louise et le lac Moraine se trouvent à moins d’une heure.",
      facts: { airport: "Calgary (YYC) · environ 1 h 30 de route", language: "Anglais", bestTime: "Juin à sept. pour la randonnée · déc. à mars pour le ski", timezone: "Heure des Rocheuses (HR)", known: "Lac Louise, lac Moraine, sources chaudes" },
      todo: [
        ["Lac Moraine et lac Louise", "Arrivez tôt (ou prenez la navette de Parcs Canada) pour des reflets de miroir sur la vallée des Dix Pics."],
        ["Gondole de Banff", "Montez au sommet de la montagne Sulphur pour une vue à 360° sur six chaînes de montagnes."],
        ["Sources thermales de Banff", "Baignez-vous dans l’eau minérale naturellement chaude à 1 585 m, entouré de sommets enneigés."],
        ["Canyon Johnston", "Un sentier de passerelles facile devant des chutes, transformées en sculptures de glace l’hiver."],
        ["Skier les « Big Three »", "Sunshine Village, Lake Louise et Mt. Norquay partagent un même laissez-passer de remontées."],
        ["Canot sur la rivière Bow", "Louez un canot en ville et pagayez devant les lacs Vermilion au coucher du soleil."],
      ],
      areas: [["Rue Banff", "Le cœur de la ville — boutiques, restaurants et vie nocturne à votre porte."], ["Montagne Tunnel", "Plus calme, avec de grandes vues et un accès facile aux sentiers."], ["Lac Louise", "Village à 45 min, idéal pour des départs matinaux vers les lacs."]],
      food: ["Steak de bœuf de l’Alberta", "Burgers de bison", "Tarte aux amélanches", "Bières artisanales de brasseries locales"],
      tips: ["Un laissez-passer de Parcs Canada est obligatoire pour s’arrêter dans le parc.", "Ne nourrissez jamais la faune et ne vous en approchez pas — gardez 100 m des ours.", "Réservez les navettes du lac Moraine des semaines à l’avance en été.", "Le temps change vite — apportez toujours des couches de vêtements."],
    },
    vancouver: {
      tagline: "Océan, forêt pluviale et gratte-ciel dans une seule ville",
      intro: "Vancouver est coincée entre le Pacifique et la chaîne côtière : on peut faire du kayak le matin, du ski l’après-midi et manger d’excellents sushis le soir. La digue de Stanley Park, le marché de Granville Island et un climat doux en font l’une des villes les plus agréables à vivre — et à visiter — du monde.",
      facts: { airport: "Vancouver int’l (YVR) · 25 min du centre-ville", language: "Anglais", bestTime: "Juin à sept. pour le soleil · doux toute l’année", timezone: "Heure du Pacifique (HP)", known: "Stanley Park, Granville Island, fruits de mer" },
      todo: [
        ["Digue de Stanley Park", "Parcourez à vélo ou à pied 10 km autour de l’un des grands parcs urbains d’Amérique du Nord."],
        ["Granville Island", "Flânez au marché public, dans les ateliers d’artisans et parmi les artistes de rue."],
        ["Pont suspendu de Capilano", "Traversez un pont oscillant à 70 m au-dessus d’un canyon de forêt pluviale."],
        ["Un parcours gourmand à Richmond", "Parmi la meilleure cuisine asiatique hors d’Asie — essayez le marché de nuit en été."],
        ["Montagne Grouse", "Montez le Grouse Grind à pied ou prenez le Skyride pour la vue sur la ville."],
        ["Observation des baleines", "Repérez orques et rorquals à bosse dans la mer des Salish d’avril à octobre."],
      ],
      areas: [["Coal Harbour", "Luxe en bord de mer à côté de Stanley Park et de la digue."], ["Gastown", "Pavés, bars à cocktails et hôtels-boutiques."], ["Yaletown", "Anciens entrepôts branchés, restaurants et terrasses."]],
      food: ["Saumon du Pacifique", "Sushis et « BC roll »", "Barres Nanaimo", "Crevettes tachetées (mai-juin)"],
      tips: ["Apportez un imperméable d’octobre à avril.", "La ligne Canada du SkyTrain relie l’aéroport au centre-ville.", "Louez un vélo — la ville regorge de pistes protégées.", "Réservez vos billets de Capilano en ligne pour éviter les files."],
    },
    toronto: {
      tagline: "La plus grande ville du Canada, la plus diversifiée",
      intro: "Toronto est une ville de quartiers — Kensington Market, le Distillery District, la Petite Italie, Chinatown — où plus de la moitié des résidents sont nés à l’extérieur du Canada. Attendez-vous à du sport professionnel, à une scène gastronomique en plein essor, à des galeries, à des festivals et à la tour CN qui domine le lac Ontario.",
      facts: { airport: "Pearson (YYZ) · 25 min par l’UP Express", language: "Anglais", bestTime: "Mai à oct. · TIFF en septembre", timezone: "Heure de l’Est (HE)", known: "Tour CN, scène gastronomique, festivals" },
      todo: [
        ["EdgeWalk de la tour CN", "Marchez les mains libres autour de l’extérieur de la tour, à 356 m — ou profitez simplement du plancher de verre."],
        ["Îles de Toronto", "Un traversier de 15 minutes vers des plages, des pistes cyclables et la plus belle vue sur les gratte-ciel."],
        ["Musée des beaux-arts de l’Ontario", "Une architecture signée Frank Gehry et une superbe collection canadienne."],
        ["Marché St. Lawrence", "Goûtez le célèbre sandwich au bacon de dos."],
        ["Temple de la renommée du hockey", "Voyez la coupe Stanley de près."],
        ["Distillery District", "Ruelles piétonnes de briques victoriennes, galeries et marché de Noël en hiver."],
      ],
      areas: [["Harbourfront", "Vue sur le lac, près de la tour CN et des traversiers vers les îles."], ["Queen West", "Mode indépendante, galeries et vie nocturne."], ["Yorkville", "Boutiques haut de gamme et hôtels de luxe."]],
      food: ["Sandwich au bacon de dos", "Pâtés jamaïcains", "Tartelettes au beurre", "Cuisine de rue du monde à Kensington"],
      tips: ["Utilisez une carte PRESTO ou payez par carte de crédit sans contact dans la TTC.", "Le PATH compte 30 km de passages souterrains — idéal en hiver.", "Réservez vos billets de la tour CN pour le coucher du soleil.", "Les chutes du Niagara se font facilement en une journée."],
    },
    montreal: {
      tagline: "Charme européen sur un rythme nord-américain",
      intro: "Montréal marie le chic français et l’énergie des festivals. Flânez dans les ruelles pavées du Vieux-Montréal, montez au mont Royal pour la vue et passez des bagels de Saint-Viateur aux sandwichs à la viande fumée. L’été apporte le Festival de jazz et Juste pour rire ; l’hiver, Igloofest et des bistros chaleureux.",
      facts: { airport: "Montréal–Trudeau (YUL) · 25 min", language: "Français (anglais très répandu)", bestTime: "Juin à sept. pour les festivals · déc. à févr. pour l’hiver", timezone: "Heure de l’Est (HE)", known: "Vieux-Montréal, bagels, festivals" },
      todo: [
        ["Basilique Notre-Dame", "Un intérieur néogothique à couper le souffle et le spectacle de lumière AURA en soirée."],
        ["Mont Royal", "Montez jusqu’au belvédère Kondiaronk pour la vue classique sur la ville."],
        ["Duel de bagels", "Goûtez St-Viateur et Fairmount, puis choisissez votre camp."],
        ["Saison des festivals", "Le Festival de jazz, Juste pour rire et Osheaga remplissent le calendrier d’été."],
        ["Spa nordique flottant", "Détendez-vous sur un bateau-spa dans le Vieux-Port."],
        ["Ville souterraine", "Plus de 30 km de tunnels reliant boutiques, métro et centres commerciaux."],
      ],
      areas: [["Vieux-Montréal", "Bâtiments de pierre romantiques et promenades au bord du fleuve."], ["Plateau-Mont-Royal", "Escaliers colorés, cafés et vie de quartier."], ["Centre-ville", "Magasinage, musées et Centre Bell."]],
      food: ["Sandwich à la viande fumée", "Poutine", "Bagels cuits au feu de bois", "Tire d’érable sur la neige"],
      tips: ["Un simple « Bonjour ! » fait beaucoup.", "Beaucoup de restaurants sont en apportez votre vin.", "Le métro est le moyen le plus simple de se déplacer.", "Réservez tôt les festivals et les hôtels d’été."],
    },
    niagara: {
      tagline: "Chutes grondantes et pays du vin de glace",
      intro: "Les chutes du Niagara sont un pur spectacle — 2 800 mètres cubes d’eau par seconde se jettent par-dessus les chutes Horseshoe. Au-delà de la brume et des néons de Clifton Hill, la péninsule du Niagara cache le charmant Niagara-on-the-Lake, plus de 100 vignobles et le meilleur vin de glace du monde.",
      facts: { airport: "Toronto Pearson (YYZ) · environ 1 h 30 · ou Buffalo (BUF)", language: "Anglais", bestTime: "Mai à oct. · Festival des lumières d’hiver de nov. à janv.", timezone: "Heure de l’Est (HE)", known: "Chutes Horseshoe, vignobles, croisières" },
      todo: [
        ["En bateau jusqu’aux chutes", "Faites-vous tremper au pied des chutes Horseshoe sur le bateau de Niagara City Cruises."],
        ["Journey Behind the Falls", "Des tunnels mènent à des ouvertures juste derrière le rideau d’eau."],
        ["Dégustation de vin de glace", "Visitez les vignobles de Niagara-on-the-Lake et goûtez le vin de glace."],
        ["Feux d’artifice et illumination", "Les chutes s’illuminent en couleurs chaque soir et des feux d’artifice éclairent les soirées d’été."],
        ["Conservatoire des papillons", "Des milliers de papillons en liberté dans une serre tropicale."],
        ["Promenade Niagara Parkway", "Parcourez à vélo les 56 km de route panoramique le long de la rivière."],
      ],
      areas: [["Fallsview", "Hôtels en hauteur avec vue directe sur les chutes."], ["Clifton Hill", "Salles de jeux, attractions et plaisirs en famille."], ["Niagara-on-the-Lake", "Paisible ville patrimoniale entourée de vignobles."]],
      food: ["Vin de glace", "Déjeuners de la ferme à la table dans les vignobles", "Pêches et cerises en été", "Fudge sur Clifton Hill"],
      tips: ["Réservez une chambre avec vue sur les chutes — ça vaut le coup le soir.", "Apportez votre passeport pour traverser du côté américain.", "Visitez les chutes tôt pour éviter la foule.", "L’autobus WEGO relie la plupart des attractions."],
    },
    yukon: {
      tagline: "Aurores boréales, soleil de minuit et nature sauvage",
      intro: "Whitehorse est la porte d’entrée du Yukon — un territoire plus grand que l’Espagne avec moins de 50 000 habitants. L’hiver, les aurores boréales dansent dans le ciel et les attelages de chiens filent sur les lacs gelés ; l’été, le soleil se couche à peine et les rivières invitent à des expéditions en canot dans l’histoire de la ruée vers l’or.",
      facts: { airport: "Whitehorse (YXY) · 10 min de la ville", language: "Anglais (français et langues autochtones)", bestTime: "Fin août à avril pour les aurores · juin-juillet pour le soleil de minuit", timezone: "Heure du Yukon (UTC−7, toute l’année)", known: "Aurores boréales, traîneau à chiens, ruée vers l’or" },
      todo: [
        ["Observation des aurores", "Sortez de la ville la nuit avec un guide — plus le ciel est sombre, meilleur est le spectacle."],
        ["Traîneau à chiens", "Conduisez votre propre attelage sur des sentiers enneigés."],
        ["Sources chaudes Takhini", "Baignez-vous dans les sources chaudes pendant que vos cheveux gèlent en formes folles."],
        ["Descente du fleuve Yukon", "Suivez la route de la ruée vers l’or du Klondike."],
        ["White Pass & Yukon Route", "Un chemin de fer historique à voie étroite à travers les cols de montagne."],
        ["Parc national Kluane", "Abrite le plus haut sommet du Canada et d’immenses champs de glace."],
      ],
      areas: [["Centre-ville de Whitehorse", "Accessible à pied, avec sentiers riverains et restaurants."], ["Lodges en pleine nature", "Chalets et dômes isolés au ciel sombre, parfaits pour les aurores."], ["Secteur Takhini", "Près des sources chaudes et de vues nordiques dégagées."]],
      food: ["Omble chevalier", "Bannock", "Crêpes au levain", "Ragoûts de gibier"],
      tips: ["Habillez-vous en couches — l’hiver peut atteindre −30 °C.", "Consultez les prévisions d’aurores chaque soir.", "Louez un véhicule muni de pneus d’hiver.", "Prévoyez 3 nuits ou plus pour augmenter vos chances de voir les aurores."],
    },
    quebec: {
      tagline: "Une vieille ville fortifiée tout droit sortie d’un conte",
      intro: "La ville de Québec est la seule ville fortifiée au nord du Mexique, et son vieux quartier classé à l’UNESCO a des airs d’Europe. Promenez-vous dans les rues pavées du Petit-Champlain, admirez le fleuve depuis la terrasse Dufferin et, en février, joignez-vous au Carnaval d’hiver avec ses palais de glace, ses bains de neige et ses défilés nocturnes.",
      facts: { airport: "Aéroport Jean-Lesage de Québec (YQB) · 20 min", language: "Français (anglais dans les zones touristiques)", bestTime: "Juin à oct. · févr. pour le Carnaval d’hiver", timezone: "Heure de l’Est (HE)", known: "Vieux-Québec, Carnaval d’hiver, cuisine française" },
      todo: [
        ["Vieux-Québec", "Parcourez les 4,6 km de fortifications qui entourent la vieille ville."],
        ["Petit-Champlain", "L’une des plus anciennes rues commerçantes d’Amérique du Nord."],
        ["Carnaval d’hiver", "Rencontrez Bonhomme, glissez sur les glissades de glace et regardez la course en canot sur le fleuve."],
        ["Chute Montmorency", "Plus haute que Niagara — traversez le pont suspendu au sommet."],
        ["Cabane à sucre", "Goûtez la tire d’érable et un repas traditionnel au printemps."],
        ["Île d’Orléans", "Kiosques de ferme, cidreries et chocolat sur une île rurale à quelques minutes."],
      ],
      areas: [["Haute-Ville", "Dans les murs, près des hôtels en forme de château."], ["Basse-Ville / Petit-Champlain", "Rues charmantes au bord du fleuve."], ["Saint-Roch", "Restaurants branchés et séjours plus avantageux."]],
      food: ["Tourtière", "Poutine", "De l’érable partout", "Cidre de glace"],
      tips: ["Portez de bonnes chaussures — la vieille ville est vallonnée.", "Le funiculaire vous épargne les jambes entre la Haute-Ville et la Basse-Ville.", "Réservez vos séjours du Carnaval d’hiver des mois à l’avance.", "Apprenez quelques phrases en français."],
    },
    whistler: {
      tagline: "Ski de calibre mondial et aventures alpines",
      intro: "Whistler Blackcomb est l’une des plus grandes stations de ski d’Amérique du Nord, avec plus de 200 pistes et un village piéton animé à sa base. L’été, les pentes se transforment en un légendaire parc de vélo de montagne et la gondole PEAK 2 PEAK flotte au-dessus de prairies alpines avec vue sur les glaciers.",
      facts: { airport: "Vancouver (YVR) · environ 2 h par la route Sea-to-Sky", language: "Anglais", bestTime: "Déc. à avril pour le ski · juillet à sept. pour la randonnée et le vélo", timezone: "Heure du Pacifique (HP)", known: "Ski, PEAK 2 PEAK, vélo de montagne" },
      todo: [
        ["Skier à Whistler Blackcomb", "Deux montagnes, plus de 200 pistes et l’une des plus longues saisons d’Amérique du Nord."],
        ["Gondole PEAK 2 PEAK", "Une portée record entre les deux sommets."],
        ["Parc de vélo de Whistler", "Pistes de descente desservies par remontée pour tous les niveaux."],
        ["Spa Scandinave", "Circuits chaud-froid-détente dans un décor de forêt."],
        ["Lost Lake", "Sentiers forestiers faciles, quai de baignade et ski de fond en hiver."],
        ["Tyrolienne au-dessus de la vallée", "Volez entre les montagnes Whistler et Blackcomb."],
      ],
      areas: [["Village de Whistler", "Sans voitures, au pied des pistes et animé par l’après-ski."], ["Upper Village", "Plus calme, juste à la base de Blackcomb."], ["Creekside", "Détendu, avec sa propre gondole et un meilleur rapport qualité-prix."]],
      food: ["Fondue d’après-ski", "Bières artisanales de C.-B.", "Fruits de mer du Pacifique", "Beignes glacés à l’érable"],
      tips: ["Achetez vos billets de remontée en ligne à l’avance pour économiser.", "La route Sea-to-Sky exige des pneus d’hiver d’octobre à mars.", "Réservez vos soupers en haute saison.", "Des navettes partent de Vancouver et de l’aéroport."],
    },
    jasper: {
      tagline: "Lacs sauvages, glaciers et les ciels les plus sombres",
      intro: "Jasper est le plus grand et le plus sauvage des parcs des Rocheuses canadiennes. C’est une réserve de ciel étoilé désignée, si bien que l’observation des étoiles y est inoubliable. Parcourez la promenade des Glaciers — souvent citée parmi les plus belles routes du monde — puis pagayez jusqu’à l’île Spirit sur le lac Maligne.",
      facts: { airport: "Edmonton (YEG) · environ 4 h · ou Calgary (YYC)", language: "Anglais", bestTime: "Juin à sept. pour la randonnée · oct. pour le Festival du ciel étoilé", timezone: "Heure des Rocheuses (HR)", known: "Promenade des Glaciers, ciel étoilé, faune" },
      todo: [
        ["Promenade des Glaciers", "232 km de glaciers, de chutes et de lacs turquoise entre Jasper et le lac Louise."],
        ["Lac Maligne et île Spirit", "Naviguez ou pagayez jusqu’à l’un des endroits les plus photographiés du Canada."],
        ["Champ de glace Columbia", "Marchez sur le glacier Athabasca et sur la passerelle de verre Skywalk."],
        ["Observation des étoiles", "Assistez à un spectacle de planétarium ou levez simplement les yeux — c’est une réserve de ciel étoilé."],
        ["Observation de la faune", "Wapitis, mouflons, ours et caribous parcourent le parc."],
        ["Canyon Maligne", "Des ponts franchissent une gorge calcaire profonde — essayez la marche sur glace en hiver."],
      ],
      areas: [["Ville de Jasper", "Petite et conviviale, près des restaurants et des excursions."], ["Chalets au bord du lac", "Chalets paisibles avec vue sur l’eau et les montagnes."], ["Le long de la promenade", "Lodges isolés pour les voyageurs en voiture."]],
      food: ["Bœuf de l’Alberta", "Burgers de wapiti", "Desserts aux petits fruits sauvages", "Copieux déjeuners de montagne"],
      tips: ["Un laissez-passer de Parcs Canada est obligatoire.", "Faites le plein — il y a peu de services sur la promenade.", "Le signal cellulaire est limité hors de la ville.", "Vérifiez l’état des routes en hiver."],
    },
    halifax: {
      tagline: "Vie portuaire, phares et homard",
      intro: "Halifax est une sympathique ville portuaire de l’Atlantique, avec une promenade animée au bord de l’eau, une citadelle historique sur la colline et certains des fruits de mer les plus frais du Canada. C’est aussi la base parfaite pour explorer la côte accidentée de la Nouvelle-Écosse — du phare de Peggy’s Cove à la colorée Lunenburg.",
      facts: { airport: "Halifax Stanfield (YHZ) · 30 min", language: "Anglais", bestTime: "Juin à oct. · couleurs d’automne en octobre", timezone: "Heure de l’Atlantique (HA)", known: "Front de mer, Peggy’s Cove, homard" },
      todo: [
        ["Promenade du front de mer", "4 km de boutiques, de kiosques de nourriture et de vues sur le port."],
        ["Citadelle d’Halifax", "Un fort en forme d’étoile avec soldats en costume et le coup de canon de midi."],
        ["Peggy’s Cove", "Le célèbre phare rouge et blanc sur des rochers de granit, à 45 min."],
        ["Quai 21", "Le Musée canadien de l’immigration, où un million de nouveaux arrivants ont débarqué."],
        ["Festin de homard", "Essayez un sandwich au homard ou un souper de homard complet."],
        ["Lunenburg", "Colorée ville de pêche de la côte sud classée à l’UNESCO."],
      ],
      areas: [["Front de mer", "Directement sur la promenade du port."], ["Centre-ville", "Pubs avec musique celtique en direct et vie nocturne."], ["Secteur nord", "Cafés branchés, brasseries et commerces locaux."]],
      food: ["Sandwichs au homard", "Donairs (plat officiel d’Halifax)", "Pétoncles de Digby", "Grunt aux bleuets"],
      tips: ["Apportez un coupe-vent — la brise océanique est fraîche.", "Le traversier du port vers Dartmouth est une balade panoramique économique.", "Louez une voiture pour explorer la côte.", "Kitchen party = musique en direct, n’en manquez pas une."],
    },
  };
  Object.entries(G).forEach(([id, fr]) => {
    const g = GUIDES[id];
    g.tagline = fr.tagline; g.intro = fr.intro; g.facts = fr.facts;
    g.todo = g.todo.map((row, i) => [row[0], fr.todo[i][0], fr.todo[i][1]]); // keep the emoji
    g.areas = fr.areas; g.food = fr.food; g.tips = fr.tips;
  });
}
