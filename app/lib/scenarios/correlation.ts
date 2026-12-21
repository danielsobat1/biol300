// Correlation and regression scenarios.
// [who, X measurement, X unit, Y measurement, Y unit, design (contains {n}), X range, Y range]
// Correlation renders: "A <who> measured <X> (<unit>) and <Y> (<unit>) <design>."
// Regression renders the same with "(X)" and "(Y)" markers.
export interface CorrelationScenario { sign: number; context: string; x: string; y: string; xSymbol: string; ySymbol: string; xRange: [number, number]; yRange: [number, number] }
export interface RegressionScenario { sign: number; context: string; x: string; y: string; xSym: string; ySym: string; xRange: [number, number]; yRange: [number, number] }

type Row = [string, string, string, string, string, string, [number, number], [number, number]];

const T: Row[] = [
  ["wildlife biologist", "body mass", "kg", "home range size", "km²", "for {n} GPS-collared grizzly bears", [100, 350], [200, 1500]],
  ["fisheries biologist", "female body length", "cm", "number of eggs", "eggs", "for {n} female coho salmon", [50, 75], [2000, 4500]],
  ["ornithologist", "tarsus length", "mm", "body mass", "g", "for {n} song sparrows", [20, 24], [18, 25]],
  ["plant ecologist", "soil nitrogen", "mg/kg", "plant biomass", "g", "in {n} grassland plots", [5, 40], [50, 250]],
  ["marine ecologist", "water depth", "m", "kelp density", "stipes/m²", "at {n} reef sites", [2, 15], [1, 12]],
  ["physiologist", "age", "years", "maximum heart rate", "bpm", "in {n} adult volunteers", [20, 70], [150, 200]],
  ["herpetologist", "female body length", "mm", "clutch size", "eggs", "in {n} painted turtles", [120, 190], [5, 15]],
  ["limnologist", "total phosphorus", "µg/L", "chlorophyll-a", "µg/L", "in {n} lakes", [5, 60], [2, 40]],
  ["forest ecologist", "tree diameter", "cm", "tree height", "m", "for {n} Douglas-fir trees", [10, 90], [8, 50]],
  ["entomologist", "temperature", "°C", "cricket chirp rate", "chirps/min", "at {n} sites on summer nights", [12, 28], [60, 180]],
  ["primatologist", "group size", "individuals", "daily travel distance", "km", "for {n} baboon troops", [10, 80], [3, 10]],
  ["sports scientist", "training hours", "h/week", "5 km run time", "min", "in {n} recreational runners", [2, 12], [18, 35]],
  ["soil scientist", "soil organic matter", "%", "water-holding capacity", "%", "in {n} soil samples", [1, 10], [20, 50]],
  ["evolutionary biologist", "beak depth", "mm", "seed size eaten", "mm", "in {n} ground finches", [7, 13], [2, 8]],
  ["stream ecologist", "canopy cover", "%", "stream temperature", "°C", "at {n} streams", [10, 95], [10, 20]],
  ["urban ecologist", "impervious surface", "%", "bird species richness", "species", "at {n} urban sites", [5, 90], [5, 30]],
  ["marine biologist", "sea surface temperature", "°C", "coral bleaching", "% of colonies", "at {n} reefs", [27, 32], [5, 80]],
  ["toxicologist", "fish length", "cm", "mercury concentration", "µg/kg", "in {n} walleye", [30, 65], [100, 800]],
  ["nutritionist", "daily sugar intake", "g", "body mass index", "kg/m²", "in {n} adults", [20, 120], [19, 34]],
  ["plant physiologist", "leaf nitrogen", "% dry mass", "photosynthetic rate", "µmol/m²/s", "in {n} tree species", [1, 4], [5, 25]],
  ["mammalogist", "latitude", "°N", "body mass", "kg", "in {n} white-tailed deer populations", [30, 55], [45, 100]],
  ["epidemiologist", "average daily steps", "steps", "resting heart rate", "bpm", "in {n} office workers", [3000, 14000], [55, 85]],
  ["pollination ecologist", "flower number", "flowers/plant", "bee visits", "visits/h", "for {n} lavender plants", [10, 120], [2, 40]],
  ["animal behaviourist", "dominance rank", "rank", "time spent foraging", "min/h", "for {n} hens in a flock", [1, 20], [10, 40]],
  ["ichthyologist", "water velocity", "cm/s", "fish body depth", "mm", "in {n} stream populations of dace", [10, 80], [8, 14]],
  ["glaciologist", "elevation", "m", "snow depth", "cm", "at {n} sites on a mountain", [800, 2500], [50, 400]],
  ["insect ecologist", "plant height", "cm", "caterpillar abundance", "caterpillars/plant", "for {n} milkweed plants", [30, 150], [0, 20]],
  ["coral reef ecologist", "coral cover", "%", "fish species richness", "species", "on {n} reef transects", [5, 70], [10, 60]],
  ["kinesiologist", "leg muscle mass", "kg", "vertical jump height", "cm", "in {n} athletes", [15, 30], [35, 75]],
  ["parasitologist", "host age", "years", "parasite load", "worms/host", "in {n} sheep", [1, 10], [10, 150]],
  ["arctic ecologist", "snow-free days", "days", "plant height", "cm", "at {n} tundra plots", [60, 120], [3, 20]],
  ["dendrochronologist", "summer rainfall", "mm", "ring width", "mm", "for {n} years of a tree-ring record", [50, 300], [0.5, 3]],
  ["oceanographer", "nitrate concentration", "µmol/L", "phytoplankton biomass", "µg/L", "at {n} ocean stations", [1, 25], [0.5, 10]],
  ["bat ecologist", "body mass", "g", "echolocation call frequency", "kHz", "for {n} bat species", [5, 40], [20, 60]],
  ["ecophysiologist", "body mass", "g", "metabolic rate", "mL O₂/h", "for {n} rodent species", [10, 500], [20, 400]],
  ["veterinary scientist", "dog body mass", "kg", "lifespan", "years", "for {n} dog breeds", [3, 60], [8, 16]],
  ["agronomist", "nitrogen fertilizer", "kg/ha", "corn yield", "t/ha", "in {n} field plots", [0, 200], [5, 12]],
  ["seed ecologist", "seed mass", "mg", "seedling survival", "%", "for {n} tree species", [1, 100], [10, 80]],
  ["behavioural ecologist", "distance to nearest road", "m", "elk vigilance", "% time", "for {n} elk herds", [100, 5000], [10, 40]],
  ["cell biologist", "drug concentration", "µM", "cell viability", "%", "in {n} cell cultures", [0, 50], [30, 100]],
  ["wetland ecologist", "water depth", "cm", "plant species richness", "species", "at {n} wetland plots", [5, 80], [3, 20]],
  ["fish physiologist", "water temperature", "°C", "oxygen consumption", "mg O₂/kg/h", "for {n} trout", [6, 20], [80, 250]],
  ["hydrologist", "watershed area", "km²", "stream discharge", "m³/s", "for {n} streams", [10, 500], [1, 60]],
  ["avian ecologist", "laying date", "day of year", "clutch size", "eggs", "for {n} great tit nests", [100, 140], [5, 12]],
  ["neuroscientist", "hours of sleep", "h", "reaction time", "ms", "in {n} students", [4, 9], [220, 340]],
  ["marine mammal biologist", "body length", "m", "dive duration", "min", "for {n} sperm whales", [10, 18], [30, 70]],
  ["herpetologist", "air temperature", "°C", "lizard sprint speed", "m/s", "for {n} lizards", [15, 35], [0.8, 3]],
  ["community ecologist", "island area", "km²", "number of bird species", "species", "for {n} islands", [1, 200], [5, 60]],
  ["sleep researcher", "caffeine intake", "mg/day", "sleep duration", "h", "in {n} adults", [0, 500], [5, 8.5]],
  ["entomologist", "wing length", "mm", "flight distance", "km", "for {n} dragonflies", [30, 50], [1, 15]],
  ["plant biologist", "light intensity", "µmol/m²/s", "stem elongation", "mm/day", "for {n} seedlings", [50, 800], [1, 8]],
  ["forest entomologist", "tree age", "years", "beetle attack density", "attacks/m²", "for {n} lodgepole pines", [40, 150], [5, 60]],
  ["dairy scientist", "feed intake", "kg/day", "milk yield", "L/day", "for {n} cows", [15, 28], [20, 40]],
  ["biogeographer", "elevation", "m", "air temperature", "°C", "at {n} weather stations", [0, 2500], [0, 18]],
  ["immunologist", "age", "years", "antibody response", "µg/mL", "in {n} vaccinated adults", [20, 80], [20, 100]],
  ["estuarine ecologist", "salinity", "ppt", "clam growth", "mm/month", "at {n} sites", [5, 30], [0.5, 3]],
  ["exercise physiologist", "VO₂max", "mL/kg/min", "marathon time", "min", "in {n} runners", [40, 70], [150, 270]],
  ["stream ecologist", "fine sediment", "% of streambed", "mayfly density", "nymphs/m²", "at {n} riffles", [5, 60], [20, 400]],
  ["mammalogist", "body length", "cm", "tail length", "cm", "for {n} river otters", [55, 80], [30, 45]],
  ["plant pathologist", "humidity", "%", "leaf disease severity", "% leaf area", "in {n} greenhouses", [50, 95], [2, 40]],
  ["bee biologist", "colony size", "workers", "honey production", "kg", "for {n} honey bee hives", [10000, 60000], [10, 50]],
  ["paleontologist", "femur length", "cm", "estimated body mass", "kg", "for {n} fossil specimens", [20, 120], [50, 3000]],
  ["ornithologist", "wing length", "mm", "migration distance", "km", "for {n} warbler species", [55, 75], [500, 6000]],
  ["marine ecologist", "distance from shore", "km", "plastic debris density", "items/km²", "at {n} ocean stations", [1, 100], [100, 5000]],
  ["agricultural scientist", "rainfall", "mm", "wheat yield", "t/ha", "in {n} growing seasons", [200, 600], [2, 6]],
  ["fish ecologist", "lake area", "ha", "number of fish species", "species", "in {n} lakes", [10, 2000], [3, 25]],
  ["clinical researcher", "body mass index", "kg/m²", "systolic blood pressure", "mmHg", "in {n} patients", [19, 36], [105, 150]],
  ["phycologist", "nutrient concentration", "µmol/L", "algal growth rate", "divisions/day", "in {n} cultures", [1, 30], [0.2, 1.5]],
  ["evolutionary biologist", "predator density", "predators/km²", "guppy colour spot area", "mm²", "in {n} streams", [0, 10], [2, 15]],
  ["urban ecologist", "distance from city centre", "km", "tree canopy cover", "%", "for {n} neighbourhoods", [1, 30], [10, 50]],
  ["insect physiologist", "body mass", "mg", "critical thermal maximum", "°C", "for {n} beetle species", [5, 200], [38, 50]],
  ["animal scientist", "piglet birth mass", "kg", "weaning mass", "kg", "for {n} piglets", [0.9, 1.8], [5, 9]],
  ["soil ecologist", "soil moisture", "%", "earthworm density", "worms/m²", "at {n} sites", [10, 40], [20, 250]],
  ["kinesiologist", "arm span", "cm", "height", "cm", "in {n} students", [150, 200], [150, 200]],
  ["wildlife biologist", "wolf density", "wolves/1000 km²", "elk calf survival", "%", "in {n} regions", [2, 20], [20, 70]],
  ["plant ecologist", "elevation", "m", "flowering date", "day of year", "for {n} populations of a wildflower", [500, 2500], [140, 200]],
  ["marine biologist", "body length", "mm", "swimming speed", "cm/s", "for {n} juvenile herring", [30, 90], [10, 50]],
  ["microbiologist", "antibiotic concentration", "µg/mL", "zone of inhibition", "mm", "in {n} plates", [1, 32], [6, 30]],
  ["ornithologist", "territory quality", "insects/m²", "nestling growth rate", "g/day", "for {n} territories", [5, 50], [1, 3]],
  ["nutritional scientist", "fibre intake", "g/day", "LDL cholesterol", "mmol/L", "in {n} adults", [10, 45], [2, 4.5]],
  ["forest ecologist", "stand age", "years", "lichen biomass", "kg/ha", "in {n} forest stands", [20, 300], [10, 400]],
  ["herpetologist", "pond area", "m²", "frog egg mass count", "masses", "for {n} ponds", [50, 2000], [2, 60]],
  ["environmental scientist", "traffic volume", "vehicles/day", "roadside lead concentration", "mg/kg", "at {n} roads", [1000, 40000], [20, 200]],
  ["ecologist", "latitude", "°", "ant species richness", "species", "at {n} sites", [5, 55], [5, 120]],
  ["behavioural scientist", "screen time", "h/day", "sleep quality score", "points", "in {n} teenagers", [1, 9], [40, 90]],
  ["fisheries scientist", "spawning stock size", "thousand fish", "number of recruits", "thousand fish", "in {n} years", [50, 400], [100, 1500]],
  ["physiologist", "altitude", "m", "blood oxygen saturation", "%", "in {n} hikers", [0, 4500], [80, 99]],
  ["botanist", "leaf area", "cm²", "leaf dry mass", "mg", "for {n} leaves", [5, 60], [20, 300]],
  ["ichthyologist", "fish age", "years", "body length", "cm", "for {n} lake trout", [2, 20], [25, 85]],
  ["coral biologist", "water depth", "m", "coral growth rate", "mm/yr", "for {n} coral colonies", [2, 30], [2, 12]],
  ["mammalogist", "brain mass", "g", "lifespan", "years", "for {n} primate species", [50, 1300], [15, 60]],
  ["avian biologist", "body mass", "g", "egg mass", "g", "for {n} bird species", [10, 2000], [1, 120]],
  ["epidemiologist", "PM2.5 air pollution", "µg/m³", "asthma visits", "per 10 000 people", "in {n} cities", [5, 40], [20, 120]],
  ["insect ecologist", "flower density", "flowers/m²", "butterfly abundance", "butterflies/transect", "on {n} transects", [5, 100], [2, 40]],
  ["exercise scientist", "squat strength", "kg", "sprint speed", "m/s", "in {n} athletes", [60, 200], [6.5, 9.5]],
  ["marine mammal biologist", "prey density", "fish/m³", "seal foraging time", "h/day", "at {n} sites", [1, 20], [3, 10]],
  ["tree physiologist", "tree height", "m", "sap flow", "L/day", "for {n} trees", [5, 45], [5, 120]],
  ["parasitologist", "host density", "hosts/ha", "tick abundance", "ticks/drag", "at {n} sites", [5, 80], [1, 40]],
];

// Expected direction of each relationship (row numbers, 1-based, that are negative).
const NEGATIVE = new Set([5, 6, 12, 15, 16, 22, 24, 25, 34, 36, 39, 40, 41, 44, 45, 49, 54, 55, 57, 58, 64, 69, 75, 80, 84, 85, 87, 96]);
const signOf = (i: number) => (NEGATIVE.has(i + 1) ? -1 : 1);

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const withUnit = (m: string, u: string) => `${m} (${u})`;

const aAn = (w: string) => (/^[aeiou]/i.test(w) ? "An" : "A");
export const CORRELATION_SCENARIOS: CorrelationScenario[] = T.map(([who, xm, xu, ym, yu, design, xr, yr], i) => ({
  sign: signOf(i),
  context: `${aAn(who)} ${who} measured ${withUnit(xm, xu)} and ${withUnit(ym, yu)} ${design}.`,
  x: cap(withUnit(xm, xu)), y: cap(withUnit(ym, yu)), xSymbol: xm, ySymbol: ym, xRange: xr, yRange: yr,
}));

export const REGRESSION_SCENARIOS: RegressionScenario[] = T.map(([who, xm, xu, ym, yu, design, xr, yr], i) => ({
  sign: signOf(i),
  context: `${aAn(who)} ${who} measured ${withUnit(xm, xu)} (X) and ${withUnit(ym, yu)} (Y) ${design}.`,
  x: cap(withUnit(xm, xu)), y: cap(withUnit(ym, yu)), xSym: xm, ySym: ym, xRange: xr, yRange: yr,
}));
