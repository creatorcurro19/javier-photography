export interface SeriesTranslationEn {
  title: string;
  subtitle: string;
  discipline: string;
  location: string;
  description: string;
  seoDescription?: string;
  statement: string[];
}

export interface WorkTranslationEn {
  title: string;
  alt: string;
  description: string;
  story?: string;
}

export const SERIES_EN: Record<string, SeriesTranslationEn> = {
  custodios: {
    title: "Custodians: Crafts & Traditions",
    subtitle: "Handcrafted workshops, neighborhood shops, and enduring local customs",
    discipline: "DOCUMENTARY",
    location: "Spain & Morocco",
    description:
      "A series on traditional trades and everyday scenes: inside a blacksmith's forge, spice stalls, sun-dried pepper lofts, and local markets.",
    statement: [
      "There are workshops, shops, and customs that have barely changed in decades. This series gathers places where work is still done by hand: a dimly lit forge, a textile alley, a corner greengrocer, or traditional sun-dried peppers.",
      "Every photograph was made using only the available light on site, without asking anyone to pose, letting the natural rhythm of the workshop or street set the tone.",
      "Technical note: In dark workshops and covered markets I shot between ISO 1600 and 6400 with the 18-150mm and 50mm lenses, working with firelight or narrow shafts of daylight without flash so as not to intrude.",
    ],
  },
  "entre-la-bruma-y-el-volcan": {
    title: "Between Mist & Volcano: Island Landscape",
    subtitle: "Mount Teide at dawn, Anaga laurel cloud forests, and the Atlantic coast",
    discipline: "LANDSCAPE",
    location: "Tenerife & Canary Islands",
    description:
      "A journey across the contrasts of Tenerife and the Canary Islands: from the snow-dusted peak of Mount Teide and the wet mist of Anaga to black basalt cliffs meeting the Atlantic.",
    seoDescription:
      "Tenerife & Canary Islands landscape photography: Mount Teide at dawn, Anaga cloud forests, and basalt Atlantic cliffs shot in natural light.",
    statement: [
      "On an island, the landscape transforms completely within a few kilometers. High on Mount Teide, volcanic rock and crisp dawn cold dominate; mid-mountain, trade winds push mist through ancient twisted laurel trees.",
      "The series descends from those ridges to the shoreline, where late afternoon light settles over black cliffs and wet volcanic sand.",
      "Technical note: High on the summit I shot before sunrise stopped down for full slope detail; along Anaga's cloud trails the mist required careful highlight metering to preserve deep forest shadow.",
    ],
  },
  "trazadas-rally": {
    title: "Racing Lines & Paddock: Historic Rally",
    subtitle: "El Tanque stage, service park, and classics at the 52nd Rallye Orvecame Isla Tenerife Histórico",
    discipline: "MOTORSPORT",
    location: "52nd Rallye Orvecame Isla Tenerife Histórico · El Tanque, Tenerife",
    description:
      "Two sides of a classic rally: flat-out stage action—hard braking, slides, and three-wheel corners—alongside quiet preparation beneath the service tents.",
    statement: [
      "A rally begins long before the first car reaches turn one. In the service park the tempo shifts: mechanics tuning a classic engine, drivers checking pacenotes on the hood, chrome headlights, and weathered liveries.",
      "Pairing close paddock studies with 600mm stage frames captures both the mechanical beauty of historic rally cars and the people keeping them running.",
      "Technical note: On stage I alternate slow 1/60s panning shots for motion with 1/1000s frames at 600mm to freeze inside wheels lifting mid-corner.",
    ],
  },
  "silencio-del-desierto": {
    title: "Silence of the Desert",
    subtitle: "Dunes, wind patterns, and human scale at dusk in the Sahara",
    discipline: "LANDSCAPE",
    location: "Erg Chebbi, Sahara Desert, Morocco",
    description:
      "Wind-carved ripples across sand and tiny figures walking the ridges of the Sahara during the final minutes of sunlight.",
    statement: [
      "In the desert everything strips back to line, light, and proportion. Late in the afternoon, low sun ignites one slope of a dune in gold while plunging the other into deep shadow. Only when someone crosses the crest does the true scale reveal itself.",
    ],
  },
  "miradas-en-libertad": {
    title: "Wildlife Gazes: Observation at 600mm",
    subtitle: "Long-lens observation of mammals and birds across open terrain, parks, and sanctuaries",
    discipline: "WILDLIFE",
    location: "Iberian Peninsula & European Reserves",
    description:
      "600mm portraits and field moments of mammals and birdlife across open habitats, wildlife parks, and conservation centers—documenting real locations and conditions on every sheet.",
    seoDescription:
      "600mm wildlife and bird portraits in open country, parks, and sanctuaries—documenting real locations and conditions on every print.",
    statement: [
      "Working at distance with a 600mm telephoto lens is about waiting quietly for a natural gesture without disturbing the scene. This series brings together encounters in open mountain terrain, meadows, and wildlife sanctuaries, stating exact capture conditions on each work.",
    ],
  },
  "villanueva-de-la-vera": {
    title: "Villanueva de la Vera: Stone, Adobe & Timber",
    subtitle: "Vernacular Vera architecture, overhanging eaves, and village life beneath Gredos",
    discipline: "ARCHITECTURE",
    location: "Villanueva de la Vera, Cáceres",
    description:
      "A slow walk through the historic quarter of Villanueva de la Vera: granite arcades, timber-framed adobe houses, sun-cured peppers, and quiet shadowed alleys.",
    seoDescription:
      "Vernacular architecture of Villanueva de la Vera: granite arcades, timber-and-adobe houses, and sun-dried red peppers beneath Sierra de Gredos.",
    statement: [
      "Along the southern foothills of Sierra de Gredos, Villanueva de la Vera preserves distinctive vernacular architecture: ground floors built in heavy granite blocks topped by cantilevered timber and adobe upper stories.",
      "This series traces those textures—a weathered lintel, a wrought-iron lamp casting shadows on whitewash, clay pots by a threshold, strings of red peppers—as afternoon fades across the village.",
    ],
  },
  "medina-y-kasbah": {
    title: "Medina, Atlas & Kasbah",
    subtitle: "Souk workshops, tiled Marrakech courtyards, and High Atlas valleys",
    discipline: "DOCUMENTARY",
    location: "Marrakech & High Atlas, Morocco",
    description:
      "From the bustling lanes and artisans of Marrakech's Medina to the quiet symmetry of interior courtyards and High Atlas mountain passes.",
    statement: [
      "Within meters in Marrakech's Medina you step from lively covered souks—where shafts of sun stripe carpenters, weavers, and spice stalls—into cool inner courtyards lined with carved stucco and zellij tile.",
      "The series bridges those intimate urban spaces with red-earth kasbahs and palm oases rising toward the High Atlas.",
    ],
  },
  "biodiversidad-canaria": {
    title: "Macaronesia: Island Wildlife & Volcanic Coast",
    subtitle: "Birdlife over Anaga ridges and tidal life along Atlantic basalt",
    discipline: "WILDLIFE",
    location: "Tenerife & Canary Islands",
    description:
      "Island wildlife from mountain peaks to volcanic shore: Canary ravens gliding over Anaga ridges, bright red Sally Lightfoot crabs, turnstones, and Portuguese man-of-war on black basalt.",
    seoDescription:
      "Canary Islands wildlife from Anaga peaks to black basalt pools: wild ravens, crabs, shorebirds, and Atlantic marine life in natural light.",
    statement: [
      "Canarian nature is shaped by volcanic relief and the Atlantic. High in Anaga, ravens ride updrafts between misty rock pinnacles.",
      "Below at low tide on black lava pools, vivid colors cut against dark stone: crimson crabs, translucent blue Portuguese man-of-war, and shorebirds working the foam.",
    ],
  },
};

export const WORKS_EN: Record<string, WorkTranslationEn> = {
  "fn-01": {
    title: "Emerald Stillness",
    alt: "Rose-ringed parakeet perched quietly on a branch in warm late-afternoon light in Tenerife, shot at 600mm",
    description:
      "The day's last sunlight wraps the resting bird among the branches, blending emerald feathers into golden air.",
    story:
      "In the quiet of late afternoon, low light turned the background into a warm canvas where the silhouette hung still in silence.",
  },
  "fn-02": {
    title: "Green Pulse",
    alt: "Close profile of a rose-ringed parakeet showing emerald plumage and crimson beak against shadowed foliage at 600mm",
    description:
      "From woodland shadow emerge finely textured green feathers and a bright red beak, held in a moment of quiet attention.",
    story:
      "Between low shaded branches, a brief shaft of light revealed every feather barb and the alert gleam of its eye.",
  },
  "fn-04": {
    title: "Amber Eyes",
    alt: "Eurasian lynx resting on a moss-covered woodland rock looking directly into the lens at 232mm",
    description:
      "Set against damp moss and weathered rock, two amber pupils hold the forest's stillness.",
    story:
      "Photographed at a wildlife sanctuary in Austria among moss-draped rocks under soft forest light.",
  },
  "fn-05": {
    title: "Wardens of the Cliff",
    alt: "Pair of griffon vultures watching over the canyon from a limestone crag in Despeñaperros",
    description:
      "Two winged silhouettes keep watch along the limestone edge where the cliff drops into wind and open air.",
    story:
      "From the vantage overlooking Despeñaperros’s limestone crag, 150mm (f/6.3 · 1/800s) kept the steep rock face and canyon drop framing both griffon vultures.",
  },
  "fn-06": {
    title: "Poise on Stone",
    alt: "Spanish ibex descending a sheer rock cliff face with agility in Despeñaperros Natural Park",
    description:
      "High above the rock drop, a light step meets the vertical face with effortless mountain grace.",
    story:
      "Along a sheer wall offering barely a foothold, it paused for an instant on the rock edge before leaping across.",
  },
  "fn-07": {
    title: "Sentinels of the Crag",
    alt: "Two Spanish ibex standing alert atop rocky crags in Despeñaperros Natural Park",
    description:
      "Two motionless silhouettes perched on rough stone, merged with the silence of the mountain.",
    story:
      "At 92mm (f/8.0 · 1/1000s), balanced depth of field held both alert Spanish ibex and the rough rocky ridge of Despeñaperros in crisp focus.",
  },
  "fn-08": {
    title: "Shadow Through the Leaves",
    alt: "European wolf walking quietly across autumn leaf litter in deep forest shade at 600mm",
    description:
      "Silent paws across damp autumn leaves—an ancient presence drifting through woodland dusk.",
    story:
      "Observed from afar with a 600mm lens at an Alpine wildlife sanctuary in Austria along a leaf-strewn trail.",
  },
  "pd-01": {
    title: "Sentinels at Dusk",
    alt: "Two palm silhouettes framed against the Atlantic Ocean during a crimson and golden sunset in Tenerife",
    description:
      "Two dark silhouettes bid farewell to the day as the sky burns above a quiet Atlantic horizon.",
    story:
      "As sunset faded over Tenerife’s Atlantic horizon, shooting at 29mm and 1/25s (ISO 200) preserved the warm sky gradient while turning both palms into clean silhouettes.",
  },
  "pd-02": {
    title: "Dawn Over the Volcano",
    alt: "Snow-dusted volcanic cone of Mount Teide at sunrise above Tenerife's pine forest belt",
    description:
      "Snow on the summit wakes beneath rose and violet skies while the pine forest below still sleeps in shadow.",
    story:
      "Minutes before sunrise, high clouds caught soft pastel warmth above the snow cone while the pine belt stayed in deep twilight.",
  },
  "pd-03": {
    title: "Salt Wind",
    alt: "Backlit wooden coastal boardwalk facing the Atlantic Ocean with a kitesurf sail on the horizon",
    description:
      "The wooden walkway leads the eye straight toward sea glare and a solitary sail suspended in the sky.",
    story:
      "The wooden boardwalk leads straight toward the Atlantic glare; at 50mm and 1/1250s (ISO 100), crisp coastal light holds clean silver reflections.",
  },
  "pd-04": {
    title: "Golden Sea Mist",
    alt: "Volcanic coastal cliffs wrapped in ocean spray and golden sunset light on Tenerife's north shore",
    description:
      "Atlantic mist wraps black volcanic cliffs in salt and gold as evening settles over the water.",
    story:
      "At wide 18mm (1/1250s · ISO 250), fine sea spray drifting across Tenerife’s dark northern cliffs softened the late-afternoon contrast into natural golden haze.",
  },
  "pd-05": {
    title: "Fire in Shadow",
    alt: "Bird of paradise flowers lit by grazing sunlight against a dark architectural wall in Tenerife",
    description:
      "Like tongues of living flame, orange petals ignite against a shadowed backdrop.",
    story:
      "Metering directly for the sunlit orange petals at 35mm (f/5.0 · 1/400s · ISO 200) let the shaded wall fall naturally into a clean dark backdrop.",
  },
  "pd-06": {
    title: "Path of Light",
    alt: "Setting sun over the Atlantic casting a golden trail across wet black volcanic sand",
    description:
      "The sun sinks to touch the sea and lays a trail of liquid gold across wet volcanic sand.",
    story:
      "With low sun brushing the ocean, stopping down to f/7.1 at 1/1250s (18mm) preserved both the luminous trail across receding surf and the wet volcanic shore.",
  },
  "pd-07": {
    title: "Wind Calligraphy",
    alt: "Wind-sculpted ripples and textures across warm Sahara sand dunes in low grazing light",
    description:
      "Delicate lines written and erased each day by desert wind across warm reddish sand.",
    story:
      "Low raking light across the Sahara reveals every wind-carved ripple; at 18mm (f/6.3 · 1/640s), the frame isolates the quiet geometric rhythm of the sand.",
  },
  "pd-08": {
    title: "Age of Limestone",
    alt: "Sheer limestone mountain walls and winter forest beneath brooding storm skies",
    description:
      "Ancient stone faces where every fissure and fold holds the geological memory of the range.",
    story:
      "Under overcast winter skies, soft diffused light revealed every scar in the limestone wall without harsh shadow.",
  },
  "cr-01": {
    title: "Calm Before the Stage",
    alt: "Classic historic rally car parked in the service area beneath mountain ridges",
    description:
      "Beneath mountain peaks, the classic rally machine waits quietly before its engine roars back to life.",
    story:
      "Inside the 52nd Rallye Isla Tenerife Histórico service park, 18mm at f/8.0 frames the resting classic against the mountain backdrop moments before the stage.",
  },
  "cr-02": {
    title: "Reflections of a Legend",
    alt: "Close-up of the chrome headlight and front fender on classic Porsche 911 #52 in the service tent",
    description:
      "Glass and chrome reflect the quiet pre-stage tension inside the shaded service tent.",
    story:
      "In the focused quiet of the service park, the curve of the fender and round headlamp captured an entire era of rallying.",
  },
  "cr-03": {
    title: "Waiting in the Tent",
    alt: "Symmetrical rear view of historic rally car #30 inside the service marquee during pre-stage checks",
    description:
      "Classic bodywork and rally numbers lined up in paddock twilight minutes before hitting the tarmac.",
    story:
      "Under subdued service-tent light, 31mm (f/8.0 · 1/160s · ISO 320) keeps everything from door numbers to the paddock background sharp without intruding on the crew.",
  },
  "cr-04": {
    title: "On the Apex Limit",
    alt: "Classic rally car #29 carving a hairpin turn on three wheels with the inside front tire airborne",
    description:
      "With one tire suspended clear of the tarmac, the classic coupe leans hard through the heart of the bend.",
    story:
      "From a safe elevated bank along the El Tanque stage, 150mm at 1/1000s (f/5.6 · ISO 400) freezes hard chassis roll and the inside tire lifting clean off the tarmac.",
  },
  "cr-05": {
    title: "The Hand Ritual",
    alt: "Hands applying competition decals and rally numbers to bodywork before scrutineering",
    description:
      "Quiet attention to every number and stripe before the stage stopwatch begins.",
    story:
      "At 56mm (f/8.0 · 1/160s · ISO 160), the frame focuses closely on the unhurried craft of bodywork preparations before engines fire up.",
  },
  "cr-06": {
    title: "Period Spirit",
    alt: "Three-quarter view of classic rally car #5 with deep-dish red wheels in parc fermé",
    description:
      "Vintage colors standing in clean sunlight, keeping the character of classic tarmac stages alive.",
    story:
      "Shot at 30mm and f/8.0 (1/160s · ISO 160), clean daylight renders every crease of classic metalwork and period livery with documentary clarity.",
  },
  "cr-07": {
    title: "Committed Through the Bend",
    alt: "Classic Volkswagen Golf GTI Mk1 rally car leaning firmly through a tight mountain bend with auxiliary lamps",
    description:
      "Four round lamps lock onto the exit while the chassis settles cleanly onto the asphalt.",
    story:
      "From a safe elevated vantage on the El Tanque stage, 150mm at 1/1000s (f/5.6 · ISO 400) locks onto the four lamps and crisp chassis load through the apex.",
  },
  "cr-08": {
    title: "Tension in the Hairpin",
    alt: "Historic rally car #77 under heavy braking compressing front suspension on hairpin entry",
    description:
      "The split second where brakes and scuffed tarmac decide the line through the tightest corner.",
    story:
      "Shot with the Sigma 150-600mm at 150mm and 1/1000s (f/5.6 · ISO 400), a fast shutter freezes hard braking right into the painted hairpin.",
  },
  "cr-09": {
    title: "Command Post",
    alt: "Classic rally cockpit seen through the side window showing suede steering wheel and analog gauges",
    description:
      "Through the window appear the dished wheel, dials, and stripped-back cabin where everything comes down to driver feel.",
    story:
      "At 24mm and f/8.0 (1/160s · ISO 1000) in the 52nd Rallye Isla Tenerife Histórico service area, the classic cockpit stays crisp from wheel to gauges in natural light.",
  },
  "cr-10": {
    title: "Final Pacenotes",
    alt: "Driver and co-driver reviewing roadbook and pacenotes over the yellow hood of a rally car",
    description:
      "Spread across a warm hood, every upcoming bend is quietly rehearsed before the stage begins.",
    story:
      "A quiet moment before the stage: shooting at 44mm (f/8.0 · 1/160s · ISO 160) records pacenotes checked across the hood without intruding on the crew.",
  },
  "cr-11": {
    title: "Colors of Memory",
    alt: "Classic hatchback rally car in historic Martini Racing stripes cornering on a mountain tarmac stage",
    description:
      "Iconic racing stripes sweep across the mountain road like a living echo of another decade.",
    story:
      "Smooth panning at 1/160s (50mm · f/8.0 · ISO 125) preserves natural wheel rotation while keeping the historic livery crisp across El Tanque.",
  },
  "cr-12": {
    title: "Pulse of the Junction",
    alt: "Rally car #35 loading exterior suspension through a fast asphalt junction",
    description:
      "Full weight transfers onto the outer tire to carve the fast turn in a fraction of a second.",
    story:
      "At 86mm and 1/800s (f/6.3 · ISO 1000) through the El Tanque junction, fast shutter speed freezes weight transfer and suspension load on the tarmac.",
  },
  "cr-13": {
    title: "Smoke & Asphalt",
    alt: "Controlled drift of rally car #50 sliding sideways out of an asphalt bend through tire smoke",
    description:
      "On corner exit, rear tires paint white smoke into the air while quick hands balance the slide.",
    story:
      "The moment power went down over rubber-marked tarmac, the tail stepped out cleanly into drifting smoke.",
  },
  "cr-14": {
    title: "Airborne Crest",
    alt: "600mm telephoto compression of a classic rally car lifting its inside front tire over a loaded crest",
    description:
      "Mid-transition, the inner wheel leaves the tarmac behind while the mountain horizon opens wide.",
    story:
      "From down the road, a sharp dip and camber change lifted the front tire clear of the asphalt for an instant.",
  },
  "au-01": {
    title: "Gold on Ceramic",
    alt: "Classic wrought-iron streetlamp illuminating historic facade tiles and balcony grille at night in El Puerto de Santa María, Cádiz",
    description:
      "A lit streetlamp wakes old glazed tiles and ironwork in the quiet of an Andalusian night.",
    story:
      "At night in El Puerto de Santa María, warm lantern light illuminates glazed tile and wrought iron without flash; 45mm (1/60s · ISO 5000) preserves the quiet nocturnal glow.",
  },
  "au-02": {
    title: "Night Footsteps",
    alt: "Silhouettes of two pedestrians with a bicycle under warm streetlights along a cobbled street in El Puerto de Santa María, Cádiz",
    description:
      "Two figures drift under warm lamp light while damp cobblestones hold the quiet hum of conversation.",
    story:
      "Warm amber streetlamps turned wet paving stones into an intimate stage with silhouettes backlit against the glow.",
  },
  "au-03": {
    title: "Memory of the Forest",
    alt: "Symmetrical window openings inside a dark ruined structure framed by bright green laurel forest foliage",
    description:
      "Where roofs and voices once stood, luminous woodland pours through shadowed openings to reclaim its space.",
    story:
      "From the darkness inside the ruin, the twin open windows read like living paintings framed in green and sun.",
  },
  "au-04": {
    title: "Breath of the Forest",
    alt: "Narrow road winding through a mossy laurel forest tunnel shrouded in mist in Anaga, Tenerife",
    description:
      "A corridor draped in moss and cloud mist where ancient laurel trees seem to slow time itself.",
    story:
      "Deep inside Tenerife’s misty Anaga massif, wide 18mm at 1/40s (f/3.5 · ISO 640) draws the viewer beneath moss-covered ancient laurel trees.",
  },
  "au-05": {
    title: "Light Through Laurel Mist",
    alt: "Sunken trail carved between mossy rock banks beneath morning rays in the Anaga laurel forest",
    description:
      "Between damp rock walls cut into the mountainside, morning light filters through the green canopy.",
    story:
      "Careful metering at 24mm (f/4.0 · 1/40s · ISO 250) let morning light filter down through the canopy while retaining texture along Anaga’s damp trail walls.",
  },
  "au-06": {
    title: "Autumn Behind Iron",
    alt: "Symmetrical view through a wrought-iron brick-wall grille looking onto bright autumn foliage",
    description:
      "Through dark wrought-iron geometry, glowing autumn leaves signal the turn of the season.",
    story:
      "The iron lattice acts as a natural geometric frame for autumn leaves; at 28mm and f/8.0 (1/1250s), both foreground ironwork and garden depth stay crisp.",
  },
  "au-07": {
    title: "Crescent Above the Walk",
    alt: "Tree-lined urban promenade lit by streetlamps beneath a crisp crescent moon at night",
    description:
      "Above glowing trees and receding streetlamps, a slender silver crescent watches over the night walk.",
    story:
      "Handheld with stabilization at 79mm and 1/15s (f/6.3 · ISO 6400), gentle telephoto compression draws the crescent moon down above the lit boulevard trees and streetlamps.",
  },
  "vc-01": {
    title: "Colors on the Corner",
    alt: "Vibrant neighborhood fruit shop display during morning market hours",
    description:
      "Simple neighborhood life distilled into bright seasonal fruit and unhurried morning conversation.",
    story:
      "Captured at 50mm (f/5.6 · 1/640s · ISO 500) in natural street light with zero posing, documenting the everyday rhythm of a neighborhood corner shop in El Puerto de Santa María.",
  },
  "vc-02": {
    title: "Stillness by the Door",
    alt: "Elderly local resident resting beside an open doorway in slanted afternoon light along a historic lane",
    description:
      "Seated beside a familiar threshold as slanted afternoon sun slides quietly down the narrow street.",
    story:
      "Shooting at 100mm (f/6.3 · 1/640s · ISO 160) kept respectful distance so the scene stayed undisturbed as late side light traced the doorway.",
  },
  "vc-03": {
    title: "Prayer in Gold",
    alt: "Dim church interior with worshippers gathered quietly before an illuminated baroque altarpiece during May Crosses in Los Realejos, Tenerife",
    description:
      "Inside the shadowed nave, warm candlelight on the gilded altarpiece gathers a moment of quiet devotion.",
    story:
      "Photographed quietly without flash during Los Realejos’ Cruces de Mayo at 28mm (1/40s · ISO 5000), preserving the warm candlelit hush of the altarpiece.",
  },
  "vc-04": {
    title: "Night of Vow & Fire",
    alt: "Nighttime religious procession beneath dramatic fireworks during the Cruces de Mayo festival in Los Realejos, Tenerife",
    description:
      "The procession moves across a sea of heads as May night sky erupts in fire and drifting smoke above Los Realejos.",
    story:
      "Every May in Los Realejos, quiet devotion in the street and thunderous fireworks overhead fuse into one unforgettable night.",
  },
  "vc-05": {
    title: "Smoke at Dusk",
    alt: "Backlit columns of charcoal grill smoke rising at dusk across Jemaa el-Fna Square in Marrakech",
    description:
      "Warm charcoal smoke rises into evening backlight as the square wakes beneath the distant minaret.",
    story:
      "Shooting into dusk backlight across Jemaa el-Fna, stopping down to f/11.0 (86mm · 1/100s · ISO 100) gave texture to rising grill smoke against the distant minaret silhouette.",
  },
  "vc-07": {
    title: "Whisper in Fog",
    alt: "Great tit perched on a lichen-covered twig in minimalist composition against white morning fog",
    description:
      "On a lichen-coated branch, a tiny silhouette holds the white hush of a foggy morning.",
    story:
      "At 562mm on the Sigma 150-600mm (f/5.6 · 1/1250s · ISO 160), morning fog turns into a minimalist white backdrop isolating the wild bird on its lichen-draped branch.",
  },
  "vc-08": {
    title: "Calm in the Meadow",
    alt: "White stork photographed in profile at 600mm against lush blurred green grass in Germany's Black Forest",
    description:
      "Crisp white plumage stands quietly against a soft, deep green carpet of meadow grass.",
    story:
      "Observed from afar in a Black Forest meadow at 600mm (f/5.6 · 1/1000s · ISO 1250), telephoto compression softens the wet grass into a seamless green backdrop.",
  },
  "vc-09": {
    title: "Thread of Light",
    alt: "Artisan seated at work in a narrow textile lane of the Marrakech souk surrounded by hanging fabrics",
    description:
      "A single shaft of sunlight falls straight onto the tailor's hands, carving calm amid hanging textiles.",
    story:
      "Inside the covered lane, one narrow roof opening lit only his hands and needle, untouched by passing foot traffic.",
  },
  "vc-10": {
    title: "Stream Mirror",
    alt: "Frog peering just above clear mountain stream water and submerged pebbles",
    description:
      "Flush with crystal mountain water, two still eyes break the surface among submerged granite stones.",
    story:
      "Low along a Sierra de Gredos mountain stream at 54mm (f/6.3 · 1/250s · ISO 6400) without flash, critical focus locks onto the eyes breaking the clear water surface.",
  },
  "vc-11": {
    title: "Shared Bread",
    alt: "Two young craftsmen sharing lunch on the threshold of a traditional workshop in the Medina of Marrakech",
    description:
      "At the workshop door, tools rest briefly for shared lunch and midday conversation.",
    story:
      "At 50mm (f/5.0 · 1/250s · ISO 2000) in soft doorway daylight inside Marrakech’s medina, the frame captures an unhurried midday break without interrupting the moment.",
  },
  "vc-12": {
    title: "Crown of the Woodland",
    alt: "Iberian red deer stag with wide antlers standing tall on a dehesa ridge looking straight at camera",
    description:
      "At the crest of the slope, the royal silhouette of antlers rises cleanly against morning mist.",
    story:
      "Across Extremadura’s oak pastures, 283mm at 1/1000s (f/5.0 · ISO 320) kept respectful distance from the wild stag while open sky cleanly outlined its antlers.",
  },
  "vc-13": {
    title: "Wild Nobility",
    alt: "Tight 600mm profile portrait of an Iberian red deer stag highlighting antlers in warm afternoon sun",
    description:
      "Warm late light traces the stag's profile and branching antlers against shadowed woodland.",
    story:
      "At 600mm on the Sigma 150-600mm (f/5.6 · 1/1000s · ISO 250), warm afternoon light cleanly separates the red stag’s profile against the woodland backdrop.",
  },
  "vc-14": {
    title: "Toward the Setting Sun",
    alt: "Backlit silhouette of a hat-wearing walker casting a long shadow down sunlit cobblestones at dusk",
    description:
      "A lone silhouette walks straight into the day's final glare across bronze-lit cobblestones.",
    story:
      "As the sun reached the foot of the street, every cobblestone burned like bronze and the shadow stretched right to my lens.",
  },
  "vc-15": {
    title: "Sun-Cured Harvest",
    alt: "Strings of red peppers drying in autumn sunlight for smoked paprika in Villanueva de la Vera",
    description:
      "Suspended in crisp autumn air, deep red peppers ripen slowly beneath mountain sunshine.",
    story:
      "Late summer brings brilliant red garlands drying along balconies—unmistakable scent and color of La Vera's harvest.",
  },
  "vc-16": {
    title: "Carved Stillness",
    alt: "Symmetrical colonnade with zellij tilework, carved stucco, and arches in a Marrakech madrasa courtyard",
    description:
      "Marble, glazed tile, and carved cedar arrange into quiet harmony where afternoon light rests across the courtyard.",
    story:
      "An ultra-wide 10mm lens (f/4.5 · 1/160s · ISO 4000) takes in the full symmetry of marble columns, zellij tilework, and carved cedar lit solely by natural courtyard daylight.",
  },
  "vc-17": {
    title: "Bronze Sculpture",
    alt: "Macro side profile of a grasshopper perched on granite stone revealing fine exoskeleton texture",
    description:
      "Close to warm stone, light reveals the miniature sculpted armor of a life that usually goes unseen.",
    story:
      "Dropping down to stone level at 92mm (f/8.0 · 1/1250s · ISO 400) revealed the bronze sheen of scales under crisp Mediterranean mountain sunlight.",
  },
  "vc-18": {
    title: "Shadow & Whitewash",
    alt: "Wrought-iron lantern casting sharp geometric shadow onto a whitewashed facade in Villanueva de la Vera",
    description:
      "Afternoon sun sketches the crisp shadow twin of wrought iron across a limewashed wall.",
    story:
      "Under clear afternoon sun in Villanueva de la Vera, exposing for the whitewashed wall at 44mm (f/8.0 · 1/1250s · ISO 200) turns the iron lamp’s shadow into a sharp graphic silhouette.",
  },
  "vc-19": {
    title: "Stone Lane",
    alt: "Cobbled country track flanked by mossy dry-stone granite walls in Villanueva de la Vera",
    description:
      "Centuries-old granite walls and trailing ivy border the lane where village gives way to open countryside.",
    story:
      "Along the outskirts of Villanueva de la Vera, stopping down to f/8.0 at 35mm (1/1250s · ISO 1000) keeps weathered granite walls and trailing ivy sharp into the distance.",
  },
  "vc-20": {
    title: "Toward the Bell Tower",
    alt: "Cobbled alley framed by timber eaves leading to the sunlit church bell tower in Villanueva de la Vera",
    description:
      "From the cool shade of cobbled walls, overhanging timber eaves guide the eye straight to the sunlit tower.",
    story:
      "From the shaded cobbled street of Villanueva de la Vera, 39mm at f/8.0 (1/1250s · ISO 1250) contrasts overhanging eaves against the sunlit bell tower.",
  },
  "vc-21": {
    title: "Granite Threshold",
    alt: "Side light raking across a dressed granite lintel and weathered timber door in Villanueva de la Vera",
    description:
      "Raking light grazes hand-cut stone and timber grain on a door crossed by generations.",
    story:
      "At 18mm and f/8.0 (1/1250s · ISO 2000), low grazing sunlight picks out hand-dressed granite masonry and decades of weathered timber grain on an old portal in Villanueva de la Vera. Working purely with directional natural daylight—without fill lighting or artificial sharpening—preserves true stone relief and recessed shadow detail all the way to the corners for archival cotton prints.",
  },
  "vc-22": {
    title: "Clay & Granite",
    alt: "Traditional earthenware clay jugs and potted plants arranged on a sunlit stone wall in Villanueva de la Vera",
    description:
      "Earthenware jars and courtyard blooms soften a granite wall like a small street-side garden.",
    story:
      "At wide 18mm (f/8.0 · 1/1250s · ISO 400), clay pitchers, potted blooms, and stone masonry compose a quiet street-level corner of Villanueva de la Vera.",
  },
  "vc-23": {
    title: "Geometry of Time",
    alt: "Traditional half-timbered and adobe houses with cantilevered balconies lining a cobbled street in Villanueva de la Vera",
    description:
      "Timber beams, whitewash, and overhanging balconies lean together over cobblestones keeping local memory intact.",
    story:
      "Half-timbered beams, adobe, and stone call for crisp depth of field: at 18mm and f/8.0 (1/1250s · ISO 1250), every overhang and balcony retains its authentic geometry.",
  },
  "vc-24": {
    title: "When Evening Falls",
    alt: "Golden sunset light bathing stone-and-timber homes in Villanueva de la Vera with a local resident walking uphill",
    description:
      "Low sunlight washes timber and stone in warm honey tones as quiet footsteps head up the lane.",
    story:
      "As late sun lowers over Villanueva de la Vera, 92mm (f/8.0 · 1/1250s · ISO 2000) compresses the cobbled lane and bathes timber facades in warm golden light.",
  },
  "vc-25": {
    title: "Scents of the Earth",
    alt: "Merchant seated inside his Marrakech souk stall surrounded by woven baskets filled with spices, herbs, and dried rosebuds",
    description:
      "Among woven baskets brimming with dried petals, roots, and ground spice, the market preserves the colors of the south.",
    story:
      "Inside Marrakech’s souk, 100mm (f/6.3 · 1/1000s · ISO 2500) isolates woven baskets of spices and petals lit solely by overhead daylight.",
  },
  "vc-26": {
    title: "Pages of Earth & Salt",
    alt: "Layered volcanic strata cliffs beside the sea illuminated by warm afternoon sun in the Canary Islands",
    description:
      "Ancient volcanic ash strata carved by ocean wind, lit gold by low afternoon light.",
    story:
      "At 50mm, f/5.6 and 1/800s (ISO 250) along the volcanic Canary coast, low afternoon light carves out every ancient ash layer above the ocean.",
  },
  "vc-27": {
    title: "Sky Between Eaves",
    alt: "Low-angle upward view of overhanging wooden roof eaves nearly meeting over whitewashed facades in Villanueva de la Vera",
    description:
      "Looking straight up, wide timber eaves nearly touch overhead, leaving only a bright ribbon of blue sky.",
    story:
      "Tilting upward at 24mm (f/8.0 · 1/800s · ISO 1000) in Villanueva de la Vera, overhanging wooden eaves frame a narrow ribbon of clear blue sky.",
  },
  "vc-28": {
    title: "Beneath the Beams",
    alt: "View from inside a timber-and-granite colonnade looking onto a festive decorated street in Villanueva de la Vera",
    description:
      "From cool timbered shade beneath granite pillars, the street opens bright with banners and daylight.",
    story:
      "From beneath the shaded timber arcade at 35mm (f/8.0 · 1/100s · ISO 4000), balancing beam shadows against bright street light preserves the festive mood.",
  },
  "vc-29": {
    title: "Stone & Clay Lacework",
    alt: "Architectural close-up of glazed zellij geometric mosaic and carved plaster arch in a historic Marrakech courtyard",
    description:
      "Thousands of hand-cut tiles and carved stucco come together in a patient geometry of shadow and light.",
    story:
      "Shot with the Canon EF-S 10-18mm at 18mm (f/5.6 · 1/320s · ISO 100) in Marrakech, crisp daylight reveals the intricate geometry of hand-cut zellij tile and carved plaster.",
  },
  "vc-30": {
    title: "Festival Day",
    alt: "Calle Real in Villanueva de la Vera lined with timber-framed houses adorned with balconies, flowers, and bunting",
    description:
      "Paper bunting and flower-filled balconies stretch across old timber facades under clear midday light.",
    story:
      "At 43mm and f/8.0 (1/800s · ISO 1000) under bright midday sun in Villanueva de la Vera, banners and flower-lined balconies animate the historic facades.",
  },
  "vc-31": {
    title: "Red on Whitewash",
    alt: "Garlands of red drying peppers hanging beside an iron balcony over a whitewashed wall in Villanueva de la Vera",
    description:
      "Beside wrought-iron railings, strings of crimson peppers strike a bright note against quiet whitewash.",
    story:
      "The vivid contrast between sun-drying red peppers and whitewashed plaster in La Vera was captured at 39mm (f/8.0 · 1/800s · ISO 125) in pure natural light.",
  },
  "cr-15": {
    title: "Little Giant",
    alt: "Classic Autobianchi A112 Abarth rally car #78 lifting its inside rear wheel mid-corner on tarmac",
    description:
      "One rear tire dangling clear of the road, compact agility turns straight into pure cornering speed.",
    story:
      "Captured at 150mm and 1/1000s (f/5.6 · ISO 400) with the Sigma 150-600mm on the El Tanque stage, fast shutter speed freezes the inside rear wheel lifting mid-corner.",
  },
  "vc-33": {
    title: "Heart of the Village",
    alt: "Arcaded Plaza Mayor of Villanueva de la Vera with granite colonnades and traditional balconies beneath Gredos",
    description:
      "Granite arcades and timber balconies frame the town square where daily life keeps its unhurried pace.",
    story:
      "Those granite pillars have carried the cool shade of the arcades and generations of village conversation.",
  },
  "vc-34": {
    title: "Sunlight on the Rooftops",
    alt: "Chiaroscuro contrast between shaded cobbled street below and sunlit upper timber stories in Villanueva de la Vera",
    description:
      "While cobblestones keep their evening coolness, the day's last sunlight catches upper balconies.",
    story:
      "At dusk in Villanueva de la Vera, 32mm (f/8.0 · 1/800s · ISO 6400) contrasts the shaded stone street below against the final gleam of sun across upper rooftops.",
  },
  "vc-35": {
    title: "Still Hour",
    alt: "Quiet perspective down an empty cobbled lane in historic Villanueva de la Vera at dusk",
    description:
      "Once the heat fades and the lane empties, ancient flagstones seem to exhale in silence.",
    story:
      "During the quiet late afternoon in Villanueva de la Vera, 44mm (f/8.0 · 1/800s · ISO 500) conveys the unhurried stillness of empty cobblestones and porches.",
  },
  "vc-36": {
    title: "Scale of Time",
    alt: "Single figure climbing the monumental symmetrical stone staircase of a traditional kasbah in Morocco",
    description:
      "One solitary figure crossing the wide steps gives quiet measure to monumental earth walls.",
    story:
      "Waiting for a single figure to pause on the High Atlas kasbah stairs at 47mm (f/8.0 · 1/640s · ISO 125) provided true human scale against the monumental earthen walls.",
  },
  "vc-37": {
    title: "Green Among Granite",
    alt: "Narrow passage between rough granite masonry walls brightened by neighborhood flowerpots in Villanueva de la Vera",
    description:
      "In the tightest stone alley, potted greenery tended by neighbors softens rough-hewn granite.",
    story:
      "At 18mm and f/8.0 (1/800s · ISO 3200), the wide view enters a narrow lane of Villanueva de la Vera, balancing tended greenery against rough granite walls.",
  },
  "vc-38": {
    title: "Facing Vastness",
    alt: "Two human silhouettes standing on a shadowed dune ridge against the giant setting sun in the Sahara",
    description:
      "Two small figures pause along the dark sand crest facing an immense sun sinking over the desert.",
    story:
      "At 111mm (f/6.3 · 1/1600s · ISO 100) in the Sahara, telephoto reach magnifies the setting sun while turning two figures along the ridge into tiny silhouettes.",
  },
  "vc-39": {
    title: "Waves of Gold",
    alt: "Endless sweep of golden sand dunes at sunset in the Sahara with tiny figures along a distant crest",
    description:
      "Sand ridges roll outward like a motionless ocean under the last golden light of afternoon.",
    story:
      "At 70mm and 1/1600s (f/6.3 · ISO 100), low golden sunset light across the Sahara sculpts layered dune crests like frozen ocean swells.",
  },
  "vc-40": {
    title: "Amber Veil",
    alt: "Layered Sahara dunes and distant desert ridges dissolving into warm amber twilight haze",
    description:
      "Successive planes of sand and stone dissolve into golden haze as dusk closes across the desert.",
    story:
      "With the sun almost down and fine sand suspended in the air, the horizon flattened into soft painted layers.",
  },
  "vc-41": {
    title: "Footsteps in Vastness",
    alt: "Vertical composition emphasizing the towering scale of a Sahara sand dune beneath two hikers on the ridge",
    description:
      "The sheer sweep of the great dune reduces two walking figures to a faint whisper along its crest.",
    story:
      "At 150mm (f/6.3 · 1/1600s · ISO 2000), telephoto compression across the towering Sahara dune highlights fragile footprints against vast untouched sand.",
  },
  "vc-42": {
    title: "Last Gleam Over the Erg",
    alt: "Final sunbeam dipping behind distant mountains over shaded wind ripples in the Sahara Desert",
    description:
      "Sun drops behind distant mountains while evening shadow glides smoothly across wind-rippled sand.",
    story:
      "Captured at 150mm (f/6.3 · 1/1600s · ISO 320) the exact moment sunlight slips behind the distant range, letting shadow sweep silently across Sahara dunes.",
  },
  "vc-44": {
    title: "Where Sparks Fly",
    alt: "Ironworker shaping glowing metal inside a dark Marrakech smithy lit by a shower of hot sparks",
    description:
      "Inside the ancestral darkness of the forge, a burst of sparks lights hands and glowing iron for an instant.",
    story:
      "In the dim workshop you heard only hammer on anvil; each strike lit drifting smoke and lifetime tools in orange fire.",
  },
  "au-08": {
    title: "From Shadow to Sun",
    alt: "Monumental shaded horseshoe arch framing busy sunlit street life in the Medina of Marrakech",
    description:
      "Deep shadow inside the arch opens like a bright window onto golden stone and passing life.",
    story:
      "From the dark interior of an arch in Marrakech’s medina, exposing for the sunlit street at 24mm (f/4.0 · 1/500s · ISO 160) turns the doorway into a natural frame.",
  },
  "au-11": {
    title: "Stained-Glass Light",
    alt: "Lone figure walking past courtyard pillars seen through an open carved timber door crowned with stained glass in Marrakech",
    description:
      "Through carved wood and colored glass, jewel tones frame a quiet figure crossing the tiled courtyard.",
    story:
      "Inside Marrakech’s Bahia Palace, ultra-wide 10mm (f/4.5 · 1/250s · ISO 800) sweeps from courtyard floor to stained-glass windows without disturbing the quiet space.",
  },
  "vc-45": {
    title: "Dance of Cedar",
    alt: "Master woodturner shaping cedar wood using a bow lathe and hand chisel in his Marrakech souk stall",
    description:
      "Amid fragrant cedar shavings and well-worn gouges, raw wood spins cleanly into shape by hand.",
    story:
      "Working in a tiny street-level nook, the lathe spun effortlessly at the pace of a craft learned since childhood.",
  },
  "vc-46": {
    title: "Rain of Light in the Souk",
    alt: "Shafts of sunlight cutting through reed roofing slats onto pedestrians and cobblestones in a Marrakech souk lane",
    description:
      "Sunlight pierces overhead reed slats to paint bright bars of gold and dust over old paving stones.",
    story:
      "At 18mm (f/4.5 · 1/320s · ISO 1250) in Marrakech’s souk, highlight metering preserved luminous shafts of sunlight cutting through dust beneath the slatted reed roof.",
  },
  "pd-10": {
    title: "Folds of the Earth",
    alt: "Folded mountain ridges and deep ravines across the High Atlas range carved by late afternoon sun",
    description:
      "Low afternoon sun sculpts folded ridges and deep mineral gorges across the High Atlas mountains.",
    story:
      "Late afternoon sidelight across the High Atlas carves out deep mineral ridges and gullies; at 35mm and f/8.0 (1/640s · ISO 400), the entire range stays tack sharp.",
  },
  "pd-11": {
    title: "At the Foot of Snows",
    alt: "Green palm oasis and red-earth adobe village resting before snowcapped High Atlas peaks in Morocco",
    description:
      "From red mud walls and palm canopy, the horizon climbs straight to snowcapped Atlas ridges.",
    story:
      "At 50mm and f/8.0 (1/800s · ISO 500), one frame layers southern Morocco’s contrasts: earthen red walls, palm oasis greenery, and snow-capped High Atlas peaks.",
  },
  "pd-12": {
    title: "The Sun's Edge",
    alt: "Sinuous crest line of a giant Sahara dune dividing its sunlit golden slope from cool blue shadow",
    description:
      "A single winding razor edge splits burning afternoon gold from deep cool shadow.",
    story:
      "At 62mm (f/5.6 · 1/1000s · ISO 250) in the Sahara, a single sinuous dune crest splits the frame into warm sunlit gold and cool blue shadow.",
  },
  "fn-14": {
    title: "Dance in the Rain",
    alt: "White stork striding across a green meadow through a curtain of falling rain droplets at 600mm in Germany's Black Forest",
    description:
      "Through curtains of suspended raindrops, calm white strides cross the rain-soaked meadow.",
    story:
      "Under steady rain in Germany’s Black Forest, 600mm at 1/1250s (f/6.3 · ISO 2000) froze falling rain streaks around the white stork’s calm stride.",
  },
  "fn-15": {
    title: "Warden of the Ridges",
    alt: "Canary Islands raven perched in the foreground overlooking volcanic rock spires and misty gorges in Anaga, Tenerife",
    description:
      "Black feathers look across emerald ravines while trade-wind mist wraps Anaga's volcanic peaks.",
    story:
      "Along the windswept ridges of Anaga, shooting at 50mm (f/5.6 · 1/800s) from a respectful distance preserved the Canary raven’s true scale against mist and volcanic cliffs.",
  },
  "fn-16": {
    title: "Wind Fan",
    alt: "Canary Islands raven spreading primary flight feathers against mountain wind on a volcanic Anaga crest",
    description:
      "Jet-black primaries fan wide against moist summit wind in a single gesture of strength and lift.",
    story:
      "Along Anaga’s mountain ridges, anticipating the Canary raven at 44mm and 1/1250s (f/4.5 · ISO 160) froze its full wingspan against misty summit slopes.",
  },
  "fn-17": {
    title: "Sail of Glass",
    alt: "Macro detail of the translucent blue and violet float of a Portuguese man-of-war resting on wet volcanic rock in Güímar, Tenerife",
    description:
      "A translucent flash of cobalt and violet, cast ashore by Atlantic swell like delicate glass on wet lava.",
    story:
      "Found along Güímar’s volcanic shoreline in Tenerife, 86mm (f/5.6 · 1/500s · ISO 800) recorded the translucent blue-violet Portuguese man o’ war untouched on wet volcanic rock.",
  },
  "fn-18": {
    title: "Crimson on Basalt",
    alt: "Close frontal view of a vivid red-and-violet Sally Lightfoot crab on wet intertidal black basalt in Tenerife",
    description:
      "Freshly washed by ocean swell on black lava rock, crimson armor glows against volcanic stone.",
    story:
      "On wet black basalt along Tenerife’s shoreline, 150mm (f/5.6 · 1/800s · ISO 800) captured the red rock crab undisturbed against stark volcanic stone.",
  },
  "fn-19": {
    title: "Sunlit Stained Glass",
    alt: "Monarch butterfly wings backlit by natural sunlight among garden foliage in Tenerife",
    description:
      "Sunlight passes straight through open wings, turning them into a delicate stained-glass mosaic.",
    story:
      "Using natural backlight in Tenerife at 150mm and 1/1000s (f/7.1 · ISO 800), sunlight shines straight through open wings like tiny stained glass.",
  },
  "fn-20": {
    title: "Stroke on Cobalt",
    alt: "Minimalist profile portrait of a yellow-legged gull set cleanly against deep cobalt Atlantic sky",
    description:
      "Clean white wing and bill suspended in the stillness of an unbroken cobalt sky.",
    story:
      "At 150mm and 1/1600s (f/5.6 · ISO 320) along Tenerife’s Atlantic coast, high shutter speed locked onto clean flight lines against an unbroken cobalt sky.",
  },
  "fn-21": {
    title: "Edge of the Atlantic",
    alt: "Ruddy turnstone standing on black coastal lava with silver Atlantic glare blurred behind at 600mm",
    description:
      "Between silver sea spray and dark basalt, a brief pause beside Atlantic surf.",
    story:
      "Low along wet volcanic rock in Tenerife, 150mm at 1/1000s (f/5.6 · ISO 400) turned silver Atlantic surf into a clean backdrop behind the ruddy turnstone.",
  },
  "fn-22": {
    title: "Gaze Among Holm Oaks",
    alt: "Young fallow deer pausing between Mediterranean holm oaks to look toward the 600mm telephoto lens",
    description:
      "Its step pauses for a second in woodland shade to trade one clear, curious glance.",
    story:
      "Standing quietly beneath Iberian holm oaks at 62mm (f/5.0 · 1/500s · ISO 1600) earned a brief pause and calm curious glance from the wild animal.",
  },
  "cr-16": {
    title: "Amber Stare",
    alt: "Low symmetrical front view of a classic BMW E30 rally car with yellow headlights glowing over damp tarmac at dusk",
    description:
      "Four warm amber lamps cut through damp dusk tarmac, ready for the closing stage.",
    story:
      "At 18mm and 1/160s (f/4.5 · ISO 800) in El Tanque’s damp twilight, tight front framing accentuates the glowing amber quad lamps of the classic BMW E30.",
  },
  "vc-47": {
    title: "Faith & Breath",
    alt: "Chiaroscuro portrait of a bearer beneath heavy procession floats during the nighttime Cruces de Mayo in Los Realejos, Tenerife",
    description:
      "Out of festival darkness, one shaft of warm light reveals weight, effort, and quiet devotion.",
    story:
      "During Los Realejos’ Cruces de Mayo at night, flash-free 150mm (f/5.6 · 1/250s · ISO 3200) used a single beam of warm light to honor quiet exertion and devotion.",
  },
  "pd-13": {
    title: "Sea of Silence & Sand",
    alt: "Rolling sea of golden dunes and soft evening shadows across the Sahara Desert — photograph by Javier Espinosa",
    description:
      "An ocean of golden curves where desert wind and fading afternoon sun sculpt endless horizons.",
    story:
      "From the top of the main crest, the dunes stretched away like frozen waves lit sideways by sunset.",
  },
  "pd-14": {
    title: "Along the Razor of Light",
    alt: "Solitary figure atop the winding crest of a vast Sahara dune dividing sunlight and deep shadow — photograph by Javier Espinosa",
    description:
      "Human scale set against immense sand, suspended on the thin line between burning gold and night shadow.",
    story:
      "The crest curve split the dune cleanly in half—deep darkness to one side, living gold to the other, and one lone silhouette.",
  },
  "pd-15": {
    title: "Memory of the Wind",
    alt: "Warm sunset backlight raking across wind ripples at the foot of Sahara sand dunes — photograph by Javier Espinosa",
    description:
      "Low sun drops behind high crests and grazes fine sand ripples, dressing the desert in antique gold.",
    story:
      "At 60mm (f/6.3 · 1/1600s · ISO 320) in late Sahara sun, low golden haze washes across the ridges and reveals soft footprints etched in the sand.",
  },
  "pd-16": {
    title: "Halo of the Full Moon",
    alt: "Full moon at 600mm ringed by a silver atmospheric halo in night mist above Puerto de la Cruz, Tenerife — photograph by Javier Espinosa",
    description:
      "The full moon opens a silver ring inside drifting night clouds, suspended in deep cobalt hush.",
    story:
      "At 600mm, a thin veil of high cloud left lunar craters crisp while wrapping the disk in a glowing silver crown.",
  },
  "fn-23": {
    title: "Emerald in Half-Light",
    alt: "Minimalist parakeet portrait against dark neutral shade highlighting vivid green feathers and red bill — photograph by Javier Espinosa",
    description:
      "A bright splash of emerald emerges from quiet shadow in the split second before taking flight.",
    story:
      "At 451mm on the Sigma 150-600mm in woodland shade (f/6.3 · 1/1000s · ISO 6400), embracing high ISO without flash preserved emerald plumage emerging from darkness.",
  },
  "fn-25": {
    title: "Watchman in the Palms",
    alt: "Male rose-ringed parakeet facing forward on a dried palm frond showing its black neck ring against soft green blur at 600mm",
    description:
      "Perched atop a weathered palm frond, the parakeet keeps quiet watch against deep green canopy blur.",
    story:
      "At full 600mm (f/6.3 · 1/500s · ISO 6400) among Tenerife palms, telephoto compression lifts the perched parakeet cleanly from the dense green canopy behind.",
  },
  "pd-17": {
    title: "Gold on Volcanic Spires",
    alt: "Volcanic spires of Roques de García bathed in low golden sunset light beneath Mount Teide in Tenerife",
    description:
      "Late afternoon sunlight kindles the volcanic spires of Roques de García as twilight rises across Mount Teide's slope.",
    story:
      "Waiting out the last minutes of sun above the viewpoint turned weathered lava towers into warm copper against the calm caldera.",
  },
  "au-12": {
    title: "Three Brass Lanterns",
    alt: "Three gilded street lanterns with ornamental metalwork arranged in minimalist rhythm against clear blue sky in Marrakech",
    description:
      "Three gilded brass lanterns with pierced scrollwork ascend cleanly against unbroken blue sky, distilling the avenue to pure rhythm.",
    story:
      "Looking up at 115mm stopped down to f/8 isolated all three bronze arms in calm geometry with nothing behind them but open sky.",
  },
  "fn-26": {
    title: "King of the Ridge",
    alt: "Male Iberian ibex standing proud atop a lichen-covered rock crest looking straight toward the lens under cloudy skies in Despeñaperros Natural Park",
    description:
      "Standing alone atop weathered rock and moss, the wild Iberian ibex holds an unwavering gaze against the open sky of Despeñaperros.",
    story:
      "Encountered in full freedom along a high ridge in Despeñaperros; stopping down to f/8.0 at 100mm and 1/1000s (ISO 500) rendered every contour of horn and stone against overcast skies.",
  },
  "fn-27": {
    title: "Emerald Glance",
    alt: "Rose-ringed parakeet glancing back over its shoulder from a dry palm frond, bright crimson beak contrasting with soft neutral bokeh at 451mm",
    description:
      "Perched on a weathered palm branch, a gentle turn of the head reveals the crimson beak and calm emerald plumage against an uncluttered background.",
    story:
      "Captured at 451mm with the Sigma 150-600mm (f/6.3 · 1/500s · ISO 6400) without flash, allowing telephoto reach to dissolve the background into soft neutral tones.",
  },
  "pd-18": {
    title: "Light Over Las Cañadas",
    alt: "Golden panoramic view of snow-dusted Mount Teide and Roques de García lit by low angled sunlight beneath banded clouds in Tenerife",
    description:
      "Low golden light ignites the snow-dusted slopes of Mount Teide and the rocky spires of Roques de García while the volcanic caldera rests in shadow.",
    story:
      "From the floor of Las Cañadas del Teide at 18mm (f/6.3 · 1/1000s · ISO 6400), a wide panoramic frame contrasts the dark stillness of the caldera against warm sunlight across snow and volcanic rock.",
  },
  "pd-19": {
    title: "Silver Halo",
    alt: "Vertical full moon study glowing softly behind drifting nocturnal cloud veils photographed at 600mm from Tenerife",
    description:
      "Suspended in vertical night stillness, the full moon shines through drifting high clouds with a soft silver halo.",
    story:
      "Shot vertically at 600mm and 1/500s (f/6.3 · ISO 2500) with the Sigma 150-600mm, high shutter speed locked sharp lunar relief while letting nocturnal clouds frame the glow.",
  },
  "pd-20": {
    title: "Architecture of Sand",
    alt: "Vertical minimalist study of Sahara desert dunes showing deep black shadows and warm ochre crests against a clear blue sky",
    description:
      "Warm ochre curves and ink-dark shadows overlap beneath clear Sahara skies like pure architecture sculpted by wind.",
    story:
      "Under low Sahara sunlight at 62mm (f/6.3 · 1/1600s · ISO 250), vertical framing stacks successive dune ridges into a clean interplay of shadow, geometry, and blue sky.",
  },
  "pd-21": {
    title: "Track to the Crest",
    alt: "Vertical Sahara desert dunes where curved tracks across golden sand lead the eye toward razor-sharp crests and deep shadows",
    description:
      "A sweeping curve etched across the sand leads the eye upward toward razor-sharp ridges and deep desert shadows.",
    story:
      "Captured moments later along the same ridge at 62mm (f/6.3 · 1/1600s · ISO 250), using the foreground track as a leading line draws depth toward the distant dunes.",
  },
  "pd-22": {
    title: "Crossroads in Gold",
    alt: "Vertical minimalist abstract view at 141mm of sweeping curves intersecting across golden Sahara sand dunes under a clear blue sky",
    description:
      "Interweaving lines across golden dunes compose a quiet graphic score before the desert wind erases them again.",
    story:
      "At 141mm (f/6.3 · 1/1600s · ISO 500), telephoto compression flattens the Sahara dune planes and turns intersecting tracks into pure light and shadow abstraction.",
  },
  "vc-48": {
    title: "Shelter in the Sunbeam",
    alt: "Two ginger tabby cats huddled peacefully together with closed eyes inside a sharp triangular beam of golden sunlight in Morocco",
    description:
      "Curled together right where a single beam of sun meets the floor, mother and kitten turn a shaded corner into a quiet sanctuary of warmth.",
    story:
      "Observed quietly from afar at 150mm (f/8.0 · 1/640s · ISO 500), metering for the sunlit diagonal let the surrounding wall fall naturally into deep shadow.",
  },
  "vc-49": {
    title: "Afternoon Nap in the Medina",
    alt: "White and ginger kitten curled asleep in sunlight on a woven grey rug beside handcrafted palm baskets and cobblestones in Marrakech medina",
    description:
      "Beside handwoven baskets on a flat-weave rug, a small kitten sleeps undisturbed along the sunlit cobblestones of the medina.",
    story:
      "Captured at 31mm (f/6.3 · 1/500s · ISO 100) in crisp midday Marrakech sunlight, pairing the diagonal geometry of rug and shadow with the quiet curled silhouette.",
  },
  "fn-28": {
    title: "Breeze Among the Reeds",
    alt: "Wild Atlantic canary perched in profile on a pale dry reed stem surrounded by warm golden and green bokeh in Tenerife",
    description:
      "Framed in clean profile on a dry stem, the wild Atlantic canary rests inside a warm golden-green veil of reeds.",
    story:
      "Observed wild in Tenerife at 600mm (f/6.3 · 1/1250s · ISO 4000), letting the long focal length dissolve the background reeds into soft amber light without disturbing its perch.",
  },
  "fn-29": {
    title: "Silhouette in Deep Green",
    alt: "Minimalist vertical portrait of a rose-ringed parakeet perched on a curved branch against a deep teal-green background in Tenerife at 600mm",
    description:
      "Suspended above the clean arc of a curved branch, the parakeet sets its bright emerald plumage against the dark stillness of distant foliage.",
    story:
      "Captured in Tenerife at 600mm (f/6.3 · 1/1250s · ISO 6400) beneath shaded woodland, isolating the clean line of the branch in a minimalist vertical composition.",
  },
  "fn-30": {
    title: "Turn of Amber & Green",
    alt: "Wild Atlantic canary perched from behind on an angled green stem turning its head right among soft vertical grasses in Tenerife",
    description:
      "Perched along an angled green stem, a slight turn of the head reveals the bright yellow crown and calm presence of the wild canary.",
    story:
      "Stopping down to f/8.0 at 600mm (1/640s · ISO 4000) in Tenerife kept the streaked plumage crisp while surrounding reeds softened into vertical brushstrokes.",
  },
  "fn-31": {
    title: "Rest on the Dry Palm Arch",
    alt: "Wild Atlantic canary resting in soft shade atop a curved dry palm frond in the foreground in Tenerife",
    description:
      "A pale dry palm arch carries the quiet silhouette of the wild Atlantic canary bathed in soft, glare-free shade.",
    story:
      "Shot at 600mm (f/8.0 · 1/640s · ISO 2500) under diffused island shade in Tenerife, balancing the fibrous sweep of the palm frond with fine feather detail.",
  },
  "fn-32": {
    title: "Gold Among Palm Fruit",
    alt: "Wild Atlantic canary leaning among dark palm date clusters in Tenerife photographed at 600mm",
    description:
      "Leaning in among dense dark palm fruit clusters, the bird's warm yellow breast illuminates the frame in natural chiaroscuro.",
    story:
      "Deep within the shaded palm crown at 600mm (f/8.0 · 1/800s · ISO 6400), locking the gaze just before the wild canary took flight.",
  },
  "fn-33": {
    title: "Step Across Basalt",
    alt: "Ruddy turnstone walking left in profile over damp volcanic shore rock with the Atlantic Ocean behind in Tenerife",
    description:
      "Stepping across wet black volcanic lava left exposed by the tide, the turnstone moves in calm profile before the open Atlantic.",
    story:
      "Shot low along Tenerife's volcanic shoreline at 150mm (f/6.3 · 1/800s · ISO 6400), timing the bird's stride beside glistening shore rock and ocean spray.",
  },
  "fn-34": {
    title: "Lookout of Foam & Lava",
    alt: "Ruddy turnstone standing facing forward on a dark volcanic basalt crest with blurred white ocean surf behind in Tenerife",
    description:
      "Standing alert atop dark coastal basalt, the shorebird holds its ground against the sea breeze and white veil of breaking surf.",
    story:
      "Captured along the same Tenerife volcanic coast at 150mm (f/6.3 · 1/800s · ISO 6400), aligning the white Atlantic surf directly behind the bird's crest.",
  },
  "fn-35": {
    title: "Wildcat in Vigil",
    alt: "European wildcat stretched quietly along a weathered wooden beam surrounded by sunlit green leaves at a wildlife sanctuary in Austria",
    description:
      "Stretched silently along weathered timber beneath translucent green leaves, the European wildcat holds an unblinking vigil.",
    story:
      "Photographed at a wildlife sanctuary in Austria at 335mm (f/5.6 · 1/1250s · ISO 1250), waiting for filtered sunlight through the canopy to catch its pale amber-green gaze.",
  },
  "fn-40": {
    title: "Songbird on Moss",
    alt: "Song thrush standing upright on a thick green moss-covered branch against a warm amber backdrop in Germany at 600mm",
    description:
      "Perched upright on a branch carpeted with bright moss, the song thrush shows its speckled chest against warm woodland amber tones.",
    story:
      "Captured wild in German woodland at 600mm (f/6.3 · 1/800s · ISO 2500), pairing damp green moss beneath its feet with softly dissolved warm foliage behind.",
  },
  "fn-41": {
    title: "Balance in Warm Backlight",
    alt: "Eurasian blue tit facing forward balanced between fine twigs in warm golden backlight in Germany at 600mm",
    description:
      "Balanced lightly between two slender twigs, a blue tit glances forward as warm golden backlight outlines its cobalt crown.",
    story:
      "Photographed wild in Germany at 600mm (f/6.3 · 1/1250s · ISO 800), using gentle golden backlighting to halo the fine feathers along its wings and cheek.",
  },
  "fn-42": {
    title: "Pair on Emerald Lawn",
    alt: "Two western jackdaws side by side on vibrant green grass in Germany photographed at 600mm",
    description:
      "Side by side across vivid spring grass, two jackdaws pair slate-grey plumage and pale irises against deep emerald turf.",
    story:
      "Observed wild in Germany at 600mm (f/6.3 · 1/8000s · ISO 2500), with AI noise reduction applied cleanly to preserve the subtle sheen of their slate plumage.",
  },
  "au-13": {
    title: "Pink Dusk & Tall Palm",
    alt: "Vertical dusk street view of a traditional Canarian pink facade with white balconies and a tall palm against a rose-violet sky in Tenerife",
    description:
      "At dusk in Tenerife, white balconies against pink plaster answer the tall vertical silhouette of a palm and a soft rose-violet sky.",
    story:
      "Photographed at blue hour at 50mm (f/5.6 · 1/640s · ISO 6400), when evening quiet deepens the pink stucco and turns palm fronds graphic against the fading light.",
  },
  "vc-50": {
    title: "Golden Afternoon Through Palms",
    alt: "Late-afternoon golden backlit documentary scene through palms and agave as a child slides down a coastal playground slide in Tenerife",
    description:
      "Low afternoon sun threads through palm fronds and agave while childhood play leaves brief silhouettes across Tenerife's coastal light.",
    story:
      "Captured at 62mm (f/6.3 · 1/200s · ISO 200) toward the warm glow behind island foliage. Held strictly in the documentary portfolio archive.",
  },
  "vc-51": {
    title: "Bench in Golden Canopy",
    alt: "Wide vertical frame of a man in a light hat seated seen from behind on a tree-lined walkway bench lit by golden sunlight in Tenerife",
    description:
      "Seated from behind beneath a luminous tree canopy, a man in a white hat inhabits the warm golden quiet of an afternoon walkway.",
    story:
      "Composed as an open vertical frame at 54mm (f/5.6 · 1/2500s · ISO 6400) in Tenerife so sunlit leaves and golden trunks carry the stillness around the bench.",
  },
  "fn-43": {
    title: "Canary in Amber Light",
    alt: "Wild Atlantic canary perched on a diagonal dried palm frond looking upward against a warm amber bokeh backdrop in Tenerife",
    description:
      "Balanced along the diagonal of a dried palm frond, a wild Atlantic canary lifts its gaze toward the last amber light of late afternoon in Tenerife.",
    story:
      "Photographed wild at 600mm (f/6.3 · 1/500s · ISO 320), isolating the male's bright yellow plumage against a creamy backdrop of sunlit palms.",
  },
  "pd-23": {
    title: "Botanical Chiaroscuro",
    alt: "Vertical minimalist study of giant variegated green and gold pothos leaves lit sideways against deep black shadow in Tenerife",
    description:
      "A sharp shaft of side sunlight carves yellow-marbled veins out of deep tropical shadow, turning giant foliage into a study in relief and stillness.",
    story:
      "Exposed in vertical 4:5 at 18mm (f/8.0 · 1/500s · ISO 1600) in Tenerife, metering for the bright variegated leaf so the surrounding shade falls to clean black.",
  },
  "fn-45": {
    title: "Eye of the Canopy",
    alt: "Macro side profile of an owl butterfly showing its compound eye, coiled proboscis, and wing eyespots against a warm golden backdrop in Tenerife",
    description:
      "A tight 150mm side profile reveals the matte texture of the compound eye, the coiled proboscis, and crimson leg accents set against a clean golden wash.",
    story:
      "Photographed without flash inside a botanical butterfly house in Tenerife at 150mm, stopped down to f/10.0 (1/125s · ISO 6400) to hold tack-sharp head detail against distant foliage.",
  },
  "fn-46": {
    title: "Gold and Ink Symmetry",
    alt: "Overhead symmetrical vertical photograph of a black-and-yellow swallowtail butterfly resting flat on a deep green tropical leaf in Tenerife",
    description:
      "Resting open in crisp natural symmetry over dark tropical foliage, golden-yellow bands trace an architectural arc across black velvet wings.",
    story:
      "Composed as a vertical 4:5 overhead study in a Tenerife butterfly conservatory at 44mm (f/6.3 · 1/800s · ISO 6400), aligned parallel to the wings from antennae to swallowtails.",
  },
  "fn-47": {
    title: "Emerald & Proboscis",
    alt: "Close-up of an emerald-green, yellow, and black birdwing butterfly with crimson thorax spots clinging to sunlit palm stems in Tenerife",
    description:
      "Clinging lightly to slender palm fronds, iridescent green scales, sunlit yellow markings, and a bright crimson thorax catch soft diffused daylight.",
    story:
      "Captured without flash in a Tenerife butterfly house at 118mm (f/8.0 · 1/100s · ISO 1600), resolving individual iridescent wing scales and delicate coiled proboscis.",
  },
  "fn-48": {
    title: "Feathered Antenna on Bark",
    alt: "Vertical macro study of a giant silk moth clinging to rough tree bark, revealing its dark compound eye, woolly thorax, and golden feathered antenna",
    description:
      "Anchored vertically to textured tree bark, a giant silk moth reveals its glossy eye, woolly thorax, and a comb-like golden antenna.",
    story:
      "Captured without flash inside a Tenerife butterfly conservatory at 100mm (f/6.3 · 1/800s · ISO 6400), locking focus on the head and feathered antenna as the sweeping forewing softens into shade.",
  },
  "fn-49": {
    title: "Crimson on the Proboscis",
    alt: "Vertical side profile of a black birdwing butterfly with cream forewing markings and scarlet thorax perched on a green leaf against warm amber bokeh",
    description:
      "Wings folded neatly along a tropical leaf, vivid crimson along the thorax and a tight spiral proboscis stand clear against warm amber foliage.",
    story:
      "Photographed at 150mm without flash in Tenerife (f/6.3 · 1/800s · ISO 6400), using gentle backlight to separate every leg, antenna, and crimson scale from the warm amber backdrop.",
  },
  "fn-50": {
    title: "Velvet Swallowtail on Leaf",
    alt: "Vertical portrait of a velvety black swallowtail butterfly with pale blue-white hindwing striations perched along a leaf edge against chartreuse foliage",
    description:
      "Balanced on a sunlit leaf rib, velvety black wings open into pale striated tails against soft chartreuse foliage.",
    story:
      "Handheld without flash in a Tenerife butterfly house at 95mm (f/8.0 · 1/100s · ISO 6400), stopping down to f/8 to hold crisp wing-scale dusting alongside the coiled proboscis.",
  },
  "au-14": {
    title: "Candelaria Bell Tower",
    alt: "White bell tower of the Basilica of Our Lady of Candelaria in Tenerife with dark wooden balconies, carved stone finials, and a warm late-afternoon sky",
    description:
      "The white bell tower of the Basilica of Candelaria lifts its carved wooden balconies and stone crosses against the warm gradient of late afternoon.",
    story:
      "Shot at 29mm (f/4.5 · 1/160s · ISO 100) from the plaza in Candelaria in December, framing the stone finials, terracotta eaves, and carved rosette crosses.",
  },
  "pd-24": {
    title: "Gold & Granite Gorge",
    alt: "Clear mountain stream stepping down lichen-covered granite boulders beneath sunlit green trees in La Vera, Cáceres",
    description:
      "Water steps down lichen-dusted granite boulders as late-afternoon sun lights the riverbank canopy above the gorge.",
    story:
      "Composed vertically at 35mm (f/8.0 · 1/800s · ISO 2500) in late August in La Vera, freezing the cascade across dark boulders and green foliage.",
  },
  "pd-25": {
    title: "Granite Pothole",
    alt: "Circular pothole carved into dark granite reflecting the sky above silky long-exposure cascades in a La Vera gorge, Cáceres",
    description:
      "Centuries of current carved a circular basin into dark granite, holding a quiet mirror of sky directly above the rushing foam.",
    story:
      "Shot at 18mm with a 1/4s shutter (f/8.0 · ISO 125) late in the afternoon in La Vera, softening the falling stream while keeping the sculpted rock sharp.",
  },
  "vc-52": {
    title: "Three Clay Jars of Peppers",
    alt: "Three clustered terracotta jars on a granite wall overflowing with bright red peppers beneath a vine trellis in Villanueva de la Vera, Cáceres",
    description:
      "Three terracotta jars rest on a weathered granite wall, brimming with red peppers beneath the shade of a backyard vine trellis.",
    story:
      "Captured at 18mm (f/8.0 · 1/1250s · ISO 2000) in early September in Villanueva de la Vera, where warm clay and bright peppers mark the close of summer.",
  },
  "fn-51": {
    title: "Against the Breaking Wave",
    alt: "Red-legged Sally Lightfoot crab gripping an algae-covered volcanic rock as a white Atlantic wave bursts behind it in Bocacangrejo, Tenerife",
    description:
      "Red legs anchor the rock crab onto algae-coated volcanic basalt in the exact split second a white wave breaks behind it.",
    story:
      "Shot at 150mm and 1/1600s (f/9.0 · ISO 640) along the coast of Bocacangrejo, freezing flying spray around the speckled carapace.",
  },
  "fn-52": {
    title: "Wren on Mossy Branch",
    alt: "Eurasian wren with upright tail perched on a mossy branch against soft green ferns and autumn leaf litter at 600mm in Triberg, Germany",
    description:
      "Tail cocked straight up, a Eurasian wren pauses briefly on a mossy branch before disappearing back into the ferns.",
    story:
      "Photographed at 600mm (f/6.3 · 1/2000s · ISO 6400) in shaded woodland, letting ferns and fallen leaves dissolve into soft bokeh behind the brown plumage.",
  },
  "fn-53": {
    title: "Obsidian Eyes",
    alt: "Black panther gazing directly toward the lens between warm rock and illuminated green foliage with piercing amber eyes in Puerto de la Cruz, Tenerife",
    description: "Between warm stone and sunlit foliage, the dark coat of the melanistic jaguar dissolves into shadow, leaving every ounce of tension in its amber gaze.",
    story: "Captured at 150mm (f/6.3 · 1/320s · ISO 6400) in Puerto de la Cruz, waiting for the exact pause when the panther locked eyes through the leaves.",
  },
  "fn-54": {
    title: "Stride of Fire",
    alt: "Bengal tiger walking head-on among fallen logs and dense green foliage with a locked gaze in Puerto de la Cruz, Tenerife",
    description: "Moving unhurriedly through fallen timber and lush greenery, a Bengal tiger holds a direct frontal gaze that commands the vertical frame.",
    story: "Shot vertically at 150mm (f/6.3 · 1/640s · ISO 3200) to follow the tiger's measured stride through branches and foliage, keeping crisp focus on the eyes.",
  },
  "fn-55": {
    title: "Balance in Pink",
    alt: "Pink flamingo poised on one leg with a curved neck against a clean minimalist deep-green meadow in Puerto de la Cruz, Tenerife",
    description: "A single slender leg, a sweep of coral-pink plumage, and unbroken deep green create a minimalist study in stillness and color contrast.",
    story: "Photographed at 150mm (f/6.3 · 1/320s · ISO 400), isolating the flamingo against an uncluttered green backdrop so the coral feathers stand alone.",
  },
  "fn-56": {
    title: "Sand Sentinel",
    alt: "Meerkat standing upright in profile on warm earth with golden side light illuminating its fur in Puerto de la Cruz, Tenerife",
    description: "Standing upright in alert profile, a meerkat catches warm golden side light that outlines every strand of fur against deep earthy shadows.",
    story: "Captured at 100mm (f/6.3 · 1/320s · ISO 3200), using a shaft of warm side light to carve out the fur texture against a dark ochre backdrop.",
  },
  "fn-57": {
    title: "Spectrum Feather",
    alt: "Close-up side profile of a rainbow lorikeet showing cobalt-blue head, vibrant orange breast, coral beak, and emerald wings against soft dark bokeh",
    description: "Cobalt blue, fiery orange, and emerald green weave feather by feather in a tight profile portrait that glows like pigment over a quiet backdrop.",
    story: "Shot at 150mm (f/6.3 · 1/250s · ISO 6400) in tight side profile to reveal the crisp feather structure and vivid natural color transitions.",
  },
  "fn-58": {
    title: "Cloud Sanctuary",
    alt: "Soft pink-and-white cockatoo nestled peacefully inside the dark hollow of an aged tree trunk in Puerto de la Cruz, Tenerife",
    description: "Tucked inside the dark hollow of an aged trunk, a soft blush-white cockatoo sits framed like a quiet chiaroscuro gallery portrait.",
    story: "Photographed at 150mm (f/6.3 · 1/250s · ISO 1000), letting the dark bark enclose the pale pastel plumage for natural dramatic framing.",
  },
  "fn-59": {
    title: "Crimson and Cobalt",
    alt: "Vertical portrait of a female eclectus parrot with deep crimson plumage and cobalt-blue shoulder band against dark blurred forest foliage",
    description: "Set against deep shadowed foliage, the saturated crimson and electric cobalt plumage of a female eclectus parrot creates an unmistakable study in color.",
    story: "Captured at 118mm (f/6.3 · 1/250s · ISO 5000), separating the rich red and cobalt feathers from a quiet dark woodland background.",
  },
  "fn-60": {
    title: "Embrace in Stone",
    alt: "Fine art black-and-white photograph of two primates embracing quietly beneath textured pale stone in Puerto de la Cruz, Tenerife",
    description: "Rendered in pure monochrome, two primates locked in a quiet embrace beneath raw stone take on a sculptural stillness defined by gesture, light, and fur texture.",
    story: "Photographed at 150mm (f/6.3 · 1/200s · ISO 2000) and graded in rich black and white to strip away distraction and leave only the embrace.",
  },
  "fn-61": {
    title: "Northern Stillness",
    alt: "Atlantic puffin resting in side profile on dark stone with soft light touching its colorful beak in Puerto de la Cruz, Tenerife",
    description: "Resting quietly on dark rock, an Atlantic puffin balances crisp monochrome feathers against the subtle warmth of its sculpted beak.",
    story: "Captured at 62mm (f/6.3 · 1/40s · ISO 2500) during a calm pause, preserving fine white feather detail and gentle lighting across the beak.",
  },
  "fn-62": {
    title: "Nocturnal Emerald",
    alt: "Green birdwing butterfly with open iridescent emerald and velvety black wings resting on pale stone in Tenerife",
    description: "Spread wide in crisp symmetry on pale rock, this birdwing butterfly reveals luminous emerald bands inlaid across velvety black wings.",
    story: "Shot at 150mm (f/8.0 · 1/250s · ISO 4000), stopping down to f/8 to resolve the shimmering mosaic of iridescent wing scales from tip to tip.",
  },
  "fn-63": {
    title: "Paper Lace",
    alt: "Black-and-white paper kite butterfly resting in crisp profile atop a luminous green tropical leaf in Tenerife",
    description: "Like India ink drawn on rice paper, a paper kite butterfly rests lightly on a bright green leaf with striking graphic clarity.",
    story: "Photographed at 45mm (f/6.3 · 1/800s · ISO 4000) from a low angle across the leaf, setting the graphic black-and-white wing pattern against soft emerald bokeh.",
  },
  "fn-64": {
    title: "Bark Wings",
    alt: "Giant silk moth with wide outstretched wings in earthy umber, ivory, and sienna tones resting symmetrically on warm tree bark in Tenerife",
    description: "With broad outstretched wings patterned in umber, ivory, and warm sienna, a giant silk moth appears sculpted directly out of the tree bark beneath it.",
    story: "Captured at 54mm (f/6.3 · 1/800s · ISO 3200) parallel to the wing plane so every organic vein and fine velvet hair stays razor sharp.",
  },
  "fn-65": {
    title: "Flame in the Air",
    alt: "Tropical butterfly with vibrant orange and white-spotted black wings poised on a leaf edge against creamy warm bokeh in Tenerife",
    description: "A flare of vivid orange and obsidian poised on the tip of a green leaf, suspended against soft golden bokeh.",
    story: "Shot at 150mm (f/8.0 · 1/250s · ISO 4000), using the 150mm reach to melt the background into warm cream behind the crisp orange wing scales.",
  },
  "fn-66": {
    title: "Sentinel of the Seine",
    alt: "Black cormorant perched calmly atop a red-and-white river buoy surrounded by calm silver-grey water on the Seine in Paris, France",
    description: "A touch of red, a white marker, and the dark silhouette of a still cormorant over silvery water—quiet minimalism along the Seine.",
    story: "Captured on an April morning along the Seine at 150mm (f/6.3 · 1/1000s · ISO 1250), leaving generous negative space around the bird to emphasize the stillness of the river.",
  },
  "au-15": {
    title: "Cedar Geometry",
    alt: "Symmetrical overhead view of an octagonal Mudéjar carved and gilded wooden coffered ceiling in San Cristóbal de La Laguna, Tenerife",
    description: "An octagonal labyrinth of hand-carved timber and floral motifs converging toward a central gilded boss like an architectural mandala.",
    story: "Shot straight upward at 18mm (f/3.5 · 1/80s · ISO 6400) in San Cristóbal de La Laguna, aligning the frame to the exact symmetry of the historic timber ceiling.",
  },
  "au-16": {
    title: "Nave of Silence",
    alt: "Vertical symmetrical perspective down the central nave of La Laguna Cathedral with checkered marble floor and illuminated neo-Gothic vaults in Tenerife",
    description: "A checkered marble aisle draws the gaze from deep foreground shadow toward soaring neo-Gothic vaults and the warm glow of the high altar.",
    story: "Captured at dusk at 18mm (f/4.0 · 1/40s · ISO 6400) from the exact centerline of La Laguna Cathedral to emphasize vertical scale and rhythmic columns.",
  },
  "au-17": {
    title: "Light on the Historic Lane",
    alt: "Cobblestone lane lined with historic Canarian stone and timber facades bathed in crisp afternoon sunlight in San Cristóbal de La Laguna, Tenerife",
    description: "Crisp sunlight skims across worn cobblestones and historic Canarian balconies while a lone passerby lends quiet scale to the lane.",
    story: "Photographed at 18mm (f/8.0 · 1/800s · ISO 1600), waiting for a diagonal shadow to slice the street in two and highlight the timber balconies.",
  },
  "au-18": {
    title: "Terracotta Balcony",
    alt: "Traditional dark-wood Canarian balcony overflowing with cascading green plants against a warm terracotta facade in late-afternoon sun in Tenerife",
    description: "A cascade of vibrant greenery spills over carved dark timber, glowing against sun-warmed terracotta walls in late-afternoon light.",
    story: "Captured looking upward at 62mm (f/6.3 · 1/160s · ISO 125) as low afternoon sunlight lit the hanging foliage and sculpted facade shadows.",
  },
  "pd-26": {
    title: "Scale of the Volcano",
    alt: "Towering sunlit volcanic rock wall glowing gold above a tiny lone figure standing on a rocky crest in Teide National Park, Tenerife",
    description: "Before a sheer volcanic monolith lit gold by low afternoon sun, a single tiny figure on the ridge reveals the true monumental scale of the mountain.",
    story: "Shot at 95mm (f/8.0 · 1/800s · ISO 4000) in Teide National Park, using telephoto compression to make the weathered volcanic wall rise dramatically behind the lone hiker.",
  },
  "vc-53": {
    title: "Two Suns in the Shade",
    alt: "Two ginger cats sitting close together inside a sharp diagonal shaft of golden sunlight surrounded by deep afternoon shadow in Morocco",
    description: "Two ginger cats gather inside the exact same wedge of afternoon sun, creating a minimalist scene of warmth and quiet companionship.",
    story: "Captured at 150mm (f/8.0 · 1/640s · ISO 500) in Morocco, framing the crisp diagonal light shaft so the pair of cats glow against the shadowed wall.",
  },
  "vc-54": {
    title: "Cloak of Stars",
    alt: "Symmetrical rear view of the gold-brocaded cloak and metallic starry halo of Our Lady of Candelaria inside the sanctuary chamber in Tenerife",
    description: "Seen from the stillness of the sanctuary chamber, the sweeping folds of gold brocade and the halo of stars compose a solemn study of Canarian heritage.",
    story: "Photographed at 18mm (f/3.5 · 1/160s · ISO 6400) inside the camarín of the Basilica of Candelaria, aligning the exact symmetry of the cloak and warm sanctuary lights.",
  },
  "vc-55": {
    title: "Shadow of Thorns",
    alt: "Chiaroscuro study where a crown of thorns casts its crisp silhouette across a richly patterned golden wall in San Cristóbal de La Laguna, Tenerife",
    description: "Sometimes the story lives in the shadow rather than the sculpture itself: the sharp outline of a crown of thorns falls in ink and gold across the ornate wall.",
    story: "Captured at 150mm (f/6.3 · 1/50s · ISO 640), isolating the graphic interplay of side light, cast shadow, and antique wall texture.",
  },
  "vc-56": {
    title: "Pause Beneath the Hat",
    alt: "Rear portrait of a man in a pale fedora resting on a sunlit park bench framed by dark foreground foliage in Tenerife",
    description: "Framed by shadowed leaves and sunlit trees, a man in a pale hat rests quietly on a bench in a moment of stillness straight out of classic cinema.",
    story: "Shot at 100mm (f/6.3 · 1/2500s · ISO 6400), using foreground leaves to naturally frame the quiet silhouette and late-afternoon glow.",
  },
};
