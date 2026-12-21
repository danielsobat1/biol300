// Probability (Ch. 5) scenario banks.

// ── Independent repeated trials (for "none" and "at least one") ──────────────
// text uses {n} and {p} (p shown as a percentage if pct is true, else as a decimal).
// none / atLeast are question endings using {n}.
export interface RepeatSpec {
  text: string; ps: number[]; n: [number, number]; pct?: boolean; frac?: [string, string]; // LaTeX for p and 1 − p
  trial: string; trials: string; none: string; atLeast: string;
}

export const REPEAT_SPECS: RepeatSpec[] = [
  { text: "Each salmon egg in a hatchery tray independently fails to hatch with probability {p}. A technician checks {n} eggs.", ps: [0.05, 0.1, 0.15, 0.2], n: [4, 12], trial: "egg", trials: "eggs", none: "none of the {n} eggs fail to hatch", atLeast: "at least one of the {n} eggs fails to hatch" },
  { text: "{p} of Lyme-area ticks carry the Lyme bacterium. A hiker removes {n} ticks after a walk (assume independence).", ps: [0.1, 0.15, 0.2, 0.25, 0.3], pct: true, n: [2, 8], trial: "tick", trials: "ticks", none: "none of the {n} ticks carry the bacterium", atLeast: "at least one of the {n} ticks carries the bacterium" },
  { text: "A bird feeder camera records a squirrel raid on any given day with probability {p}, independently of other days. The camera runs for {n} days.", ps: [0.1, 0.15, 0.2, 0.3], n: [3, 10], trial: "day", trials: "days", none: "there are no squirrel raids in the {n} days", atLeast: "there is at least one squirrel raid in the {n} days" },
  { text: "Each pea seed from a cross has a 1/4 chance of being wrinkled. A student opens pods containing {n} seeds.", ps: [0.25], frac: ["\\tfrac{1}{4}", "\\tfrac{3}{4}"], n: [3, 10], trial: "seed", trials: "seeds", none: "none of the {n} seeds are wrinkled", atLeast: "at least one of the {n} seeds is wrinkled" },
  { text: "{p} of people in a region have blood type B. A blood bank tests {n} randomly chosen donors.", ps: [0.08, 0.1, 0.12, 0.15], pct: true, n: [5, 20], trial: "donor", trials: "donors", none: "none of the {n} donors have type B blood", atLeast: "at least one of the {n} donors has type B blood" },
  { text: "A flu vaccine prevents illness in each vaccinated person with probability {p}. In a family of {n} vaccinated people, assume independence.", ps: [0.5, 0.6, 0.7], n: [2, 6], trial: "person", trials: "people", none: "the vaccine protects none of the {n} people", atLeast: "the vaccine protects at least one of the {n} people" },
  { text: "Each frog in a pond independently has a {p} chance of carrying chytrid fungus. A researcher swabs {n} frogs.", ps: [0.05, 0.1, 0.2, 0.3], n: [3, 15], trial: "frog", trials: "frogs", none: "none of the {n} frogs carry chytrid", atLeast: "at least one of the {n} frogs carries chytrid" },
  { text: "Two carriers of cystic fibrosis (Cc × Cc) have {n} children. Each child independently has a 1/4 chance of having cystic fibrosis.", ps: [0.25], frac: ["\\tfrac{1}{4}", "\\tfrac{3}{4}"], n: [2, 5], trial: "child", trials: "children", none: "none of the {n} children have cystic fibrosis", atLeast: "at least one of the {n} children has cystic fibrosis" },
  { text: "A rapid test gives a false positive {p} of the time when used on healthy people. A healthy person takes the test {n} times (assume independence).", ps: [0.02, 0.03, 0.05], pct: true, n: [3, 10], trial: "test", trials: "tests", none: "none of the {n} tests give a false positive", atLeast: "at least one of the {n} tests gives a false positive" },
  { text: "Each oyster on a farm independently contains a pearl with probability {p}. A diver opens {n} oysters.", ps: [0.01, 0.02, 0.05], n: [10, 40], trial: "oyster", trials: "oysters", none: "none of the {n} oysters contain a pearl", atLeast: "at least one of the {n} oysters contains a pearl" },
  { text: "Each sea turtle hatchling independently survives to adulthood with probability {p}. A nest produces {n} hatchlings.", ps: [0.01, 0.02], n: [50, 120], trial: "hatchling", trials: "hatchlings", none: "none of the {n} hatchlings survive to adulthood", atLeast: "at least one of the {n} hatchlings survives to adulthood" },
  { text: "A trail camera photographs a wolverine on any given night with probability {p}, independently of other nights. It is left out for {n} nights.", ps: [0.02, 0.03, 0.05], n: [10, 30], trial: "night", trials: "nights", none: "the camera never photographs a wolverine in {n} nights", atLeast: "the camera photographs a wolverine on at least one of the {n} nights" },
  { text: "{p} of a lake's trout are infected with a parasite. An angler keeps {n} trout (assume independence).", ps: [0.1, 0.2, 0.3], pct: true, n: [2, 6], trial: "trout", trials: "trout", none: "none of the {n} trout are infected", atLeast: "at least one of the {n} trout is infected" },
  { text: "You roll two fair dice {n} times. On each roll, the probability of a double six is 1/36.", ps: [1 / 36], frac: ["\\tfrac{1}{36}", "\\tfrac{35}{36}"], n: [10, 40], trial: "roll", trials: "rolls", none: "you never roll a double six in {n} rolls", atLeast: "you roll at least one double six in {n} rolls" },
  { text: "A fair coin is flipped {n} times.", ps: [0.5], frac: ["\\tfrac{1}{2}", "\\tfrac{1}{2}"], n: [3, 10], trial: "flip", trials: "flips", none: "none of the {n} flips are heads", atLeast: "at least one of the {n} flips is heads" },
  { text: "Each acorn independently has a {p} chance of being eaten by a weevil. A squirrel caches {n} acorns.", ps: [0.2, 0.3, 0.4], n: [3, 10], trial: "acorn", trials: "acorns", none: "none of the {n} acorns are eaten by weevils", atLeast: "at least one of the {n} acorns is eaten by a weevil" },
  { text: "{p} of students in a large class have read the textbook chapter before lecture. A TA randomly calls on {n} students.", ps: [0.2, 0.3, 0.4], pct: true, n: [3, 8], trial: "student", trials: "students", none: "none of the {n} students have read the chapter", atLeast: "at least one of the {n} students has read the chapter" },
  { text: "Each PCR reaction in a lab independently fails with probability {p}. A technician runs {n} reactions.", ps: [0.02, 0.05, 0.1], n: [6, 24], trial: "reaction", trials: "reactions", none: "none of the {n} reactions fail", atLeast: "at least one of the {n} reactions fails" },
  { text: "Each Pacific tree frog egg in a pond hatches independently with probability {p}. A researcher marks {n} eggs.", ps: [0.6, 0.7, 0.8], n: [3, 10], trial: "egg", trials: "eggs", none: "none of the {n} eggs hatch", atLeast: "at least one of the {n} eggs hatches" },
  { text: "{p} of cars on a highway are electric. A biologist counting roadkill notes the next {n} cars to pass (assume independence).", ps: [0.05, 0.1, 0.15], pct: true, n: [5, 15], trial: "car", trials: "cars", none: "none of the {n} cars are electric", atLeast: "at least one of the {n} cars is electric" },
  { text: "Each transplanted kelp plant survives the winter independently with probability {p}. A team plants {n} kelp.", ps: [0.3, 0.4, 0.5], n: [3, 10], trial: "kelp plant", trials: "kelp plants", none: "none of the {n} kelp plants survive", atLeast: "at least one of the {n} kelp plants survives" },
  { text: "A rare mutation appears in each bacterial culture with probability {p}. A lab grows {n} independent cultures.", ps: [0.01, 0.02, 0.05], n: [10, 50], trial: "culture", trials: "cultures", none: "the mutation appears in none of the {n} cultures", atLeast: "the mutation appears in at least one of the {n} cultures" },
  { text: "Each bat caught in a cave independently has white-nose syndrome with probability {p}. A researcher catches {n} bats.", ps: [0.1, 0.2, 0.3], n: [3, 12], trial: "bat", trials: "bats", none: "none of the {n} bats have white-nose syndrome", atLeast: "at least one of the {n} bats has white-nose syndrome" },
  { text: "A smoke detector fails to sound in a fire with probability {p}. A house has {n} independent detectors.", ps: [0.05, 0.1, 0.2], n: [2, 5], trial: "detector", trials: "detectors", none: "none of the {n} detectors fail", atLeast: "at least one of the {n} detectors fails" },
  { text: "{p} of adults in a country are left-handed. A lab section has {n} students (assume independence).", ps: [0.1], pct: true, n: [10, 30], trial: "student", trials: "students", none: "none of the {n} students are left-handed", atLeast: "at least one of the {n} students is left-handed" },
  { text: "Each seed of a rare alpine plant germinates independently with probability {p}. A botanist sows {n} seeds.", ps: [0.05, 0.1, 0.15], n: [5, 20], trial: "seed", trials: "seeds", none: "none of the {n} seeds germinate", atLeast: "at least one of the {n} seeds germinates" },
  { text: "Each hummingbird egg independently fails to hatch with probability {p}. A hummingbird lays 2 eggs per nest; a researcher monitors {n} eggs in total.", ps: [0.1, 0.2], n: [4, 12], trial: "egg", trials: "eggs", none: "none of the {n} eggs fail to hatch", atLeast: "at least one of the {n} eggs fails to hatch" },
  { text: "A drug causes a rare side effect in each patient with probability {p}. A doctor prescribes it to {n} patients.", ps: [0.01, 0.02, 0.03], n: [20, 80], trial: "patient", trials: "patients", none: "none of the {n} patients have the side effect", atLeast: "at least one of the {n} patients has the side effect" },
  { text: "Each mosquito trap independently catches a malaria-carrying mosquito on a given night with probability {p}. {n} traps are set.", ps: [0.05, 0.1], n: [5, 20], trial: "trap", trials: "traps", none: "none of the {n} traps catch a malaria carrier", atLeast: "at least one of the {n} traps catches a malaria carrier" },
  { text: "Each worker honey bee independently returns with pollen with probability {p}. A beekeeper watches {n} returning bees.", ps: [0.3, 0.4, 0.5], n: [3, 10], trial: "bee", trials: "bees", none: "none of the {n} bees carry pollen", atLeast: "at least one of the {n} bees carries pollen" },
  { text: "Each bird species in a forest independently goes locally extinct over a decade with probability {p}. The forest has {n} species.", ps: [0.02, 0.05], n: [10, 40], trial: "species", trials: "species", none: "none of the {n} species go extinct", atLeast: "at least one of the {n} species goes extinct" },
  { text: "Each sample sent to a lab is independently contaminated with probability {p}. A study sends {n} samples.", ps: [0.01, 0.02, 0.05], n: [10, 40], trial: "sample", trials: "samples", none: "none of the {n} samples are contaminated", atLeast: "at least one of the {n} samples is contaminated" },
  { text: "A salmon passing a waterfall independently succeeds on each jump with probability {p}. A fish makes {n} jumps.", ps: [0.1, 0.2, 0.3], n: [3, 10], trial: "jump", trials: "jumps", none: "the fish fails on all {n} jumps", atLeast: "the fish succeeds on at least one of the {n} jumps" },
];

// ── Card targets for "at least one" without replacement ─────────────────────
export const CARD_TARGETS = [
  { name: "Ace", plural: "Aces", m: 4 },
  { name: "King", plural: "Kings", m: 4 },
  { name: "Queen", plural: "Queens", m: 4 },
  { name: "heart", plural: "hearts", m: 13 },
  { name: "spade", plural: "spades", m: 13 },
  { name: "red card", plural: "red cards", m: 26 },
  { name: "face card (J, Q or K)", plural: "face cards", m: 12 },
  { name: "card numbered 2–5", plural: "cards numbered 2–5", m: 16 },
];

// Drawing without replacement from biological "urns"
export interface UrnSpec { text: string; total: [number, number]; special: [number, number]; draw: [number, number]; item: string; items: string; specialName: string }
export const URN_SPECS: UrnSpec[] = [
  { text: "A pond contains {T} tagged-and-released frogs, {M} of which carry a PIT tag. A student catches {d} frogs without putting any back.", total: [20, 40], special: [3, 8], draw: [3, 6], item: "frog", items: "frogs", specialName: "tagged frog" },
  { text: "A seed packet holds {T} seeds, {M} of which are a white-flowered variety. A gardener plants {d} seeds chosen at random.", total: [20, 50], special: [3, 10], draw: [3, 6], item: "seed", items: "seeds", specialName: "white-flowered seed" },
  { text: "A lab freezer box holds {T} tubes, {M} of which are mislabelled. A student pulls out {d} tubes at random.", total: [30, 81], special: [2, 6], draw: [3, 8], item: "tube", items: "tubes", specialName: "mislabelled tube" },
  { text: "A class of {T} students includes {M} who are colour-blind. The instructor randomly chooses {d} students for a demonstration.", total: [30, 60], special: [2, 5], draw: [3, 6], item: "student", items: "students", specialName: "colour-blind student" },
  { text: "An aquarium tank holds {T} guppies, {M} of which are albino. A student nets {d} guppies at random.", total: [20, 40], special: [2, 6], draw: [2, 5], item: "guppy", items: "guppies", specialName: "albino guppy" },
];

// ── Two-way tables for conditional probability ───────────────────────────────
export interface CondSpec { intro: string; rowVar: string; rows: [string, string]; cols: [string, string]; A: string; B: string; aShort: string; bShort: string; unit: string }
export const COND_SPECS: CondSpec[] = [
  { intro: "A wildlife veterinarian tested every raccoon trapped in a city for roundworm and recorded where it was caught:", rowVar: "Area", rows: ["Downtown", "Suburbs"], cols: ["Roundworm", "No roundworm"], A: "has roundworm", B: "was caught downtown", aShort: "\\text{roundworm}", bShort: "\\text{downtown}", unit: "raccoon" },
  { intro: "A hospital recorded whether each patient in a study received a flu vaccine and whether they caught the flu:", rowVar: "Vaccine", rows: ["Vaccinated", "Not vaccinated"], cols: ["Flu", "No flu"], A: "caught the flu", B: "was vaccinated", aShort: "\\text{flu}", bShort: "\\text{vaccinated}", unit: "patient" },
  { intro: "A marine biologist surveyed every sea star at two sites and recorded signs of wasting disease:", rowVar: "Site", rows: ["Sheltered", "Exposed"], cols: ["Diseased", "Healthy"], A: "is diseased", B: "is from the sheltered site", aShort: "\\text{diseased}", bShort: "\\text{sheltered}", unit: "sea star" },
  { intro: "A geneticist scored every fruit fly in a population for eye colour and sex:", rowVar: "Sex", rows: ["Male", "Female"], cols: ["White eyes", "Red eyes"], A: "has white eyes", B: "is male", aShort: "\\text{white}", bShort: "\\text{male}", unit: "fly" },
  { intro: "A survey asked every student in a residence whether they drink coffee and whether they sleep less than 7 hours a night:", rowVar: "Coffee", rows: ["Drinks coffee", "No coffee"], cols: ["< 7 h sleep", "≥ 7 h sleep"], A: "sleeps less than 7 hours", B: "drinks coffee", aShort: "\\text{short sleep}", bShort: "\\text{coffee}", unit: "student" },
  { intro: "An ornithologist recorded the nest site and outcome of every robin nest in a park:", rowVar: "Nest site", rows: ["Tree", "Shrub"], cols: ["Failed", "Fledged"], A: "failed", B: "was in a tree", aShort: "\\text{failed}", bShort: "\\text{tree}", unit: "nest" },
  { intro: "A fisheries officer recorded the species and fin-clip status of every salmon caught in a test fishery:", rowVar: "Species", rows: ["Coho", "Chinook"], cols: ["Clipped (hatchery)", "Unclipped (wild)"], A: "is a hatchery fish", B: "is a coho", aShort: "\\text{hatchery}", bShort: "\\text{coho}", unit: "salmon" },
  { intro: "A plant pathologist inspected every apple tree in an orchard and recorded variety and scab infection:", rowVar: "Variety", rows: ["Gala", "Honeycrisp"], cols: ["Scab", "No scab"], A: "has scab", B: "is a Gala tree", aShort: "\\text{scab}", bShort: "\\text{Gala}", unit: "tree" },
  { intro: "A clinic recorded smoking status and whether each patient had a chronic cough:", rowVar: "Smoking", rows: ["Smoker", "Non-smoker"], cols: ["Cough", "No cough"], A: "has a chronic cough", B: "is a smoker", aShort: "\\text{cough}", bShort: "\\text{smoker}", unit: "patient" },
  { intro: "A herpetologist recorded the colour morph and survival of every lizard released on an island:", rowVar: "Morph", rows: ["Brown", "Green"], cols: ["Survived", "Eaten"], A: "survived", B: "is brown", aShort: "\\text{survived}", bShort: "\\text{brown}", unit: "lizard" },
  { intro: "A dog shelter recorded the size and adoption outcome of every dog over a year:", rowVar: "Size", rows: ["Small", "Large"], cols: ["Adopted", "Not adopted"], A: "was adopted", B: "is small", aShort: "\\text{adopted}", bShort: "\\text{small}", unit: "dog" },
  { intro: "An entomologist recorded the host plant and parasitism of every caterpillar collected in a meadow:", rowVar: "Host plant", rows: ["Milkweed", "Thistle"], cols: ["Parasitized", "Healthy"], A: "is parasitized", B: "was on milkweed", aShort: "\\text{parasitized}", bShort: "\\text{milkweed}", unit: "caterpillar" },
  { intro: "A sports clinic recorded the sport and injury status of every athlete on a university's teams:", rowVar: "Sport", rows: ["Soccer", "Swimming"], cols: ["Injured", "Not injured"], A: "was injured", B: "plays soccer", aShort: "\\text{injured}", bShort: "\\text{soccer}", unit: "athlete" },
  { intro: "A coral reef survey recorded depth and bleaching for every coral colony on a reef:", rowVar: "Depth", rows: ["Shallow", "Deep"], cols: ["Bleached", "Healthy"], A: "is bleached", B: "is shallow", aShort: "\\text{bleached}", bShort: "\\text{shallow}", unit: "colony" },
  { intro: "A microbiologist classified every bacterial isolate from a study by source and antibiotic resistance:", rowVar: "Source", rows: ["Farm", "Hospital"], cols: ["Resistant", "Susceptible"], A: "is resistant", B: "came from a farm", aShort: "\\text{resistant}", bShort: "\\text{farm}", unit: "isolate" },
  { intro: "A plant breeder recorded the flower colour and seed shape of every plant from a cross:", rowVar: "Flower colour", rows: ["Purple", "White"], cols: ["Round seeds", "Wrinkled seeds"], A: "has round seeds", B: "has purple flowers", aShort: "\\text{round}", bShort: "\\text{purple}", unit: "plant" },
];

// ── Groups for the law of total probability / Bayes ─────────────────────────
// Intro is built as: "<setting> <list of "<pct> <prep> <group>">. <condIntro> <list of "<c> for <group>">."
export interface TotalSpec {
  setting: string; prep: string; groups: string[]; priorSets: number[][]; condRange: [number, number];
  condIntro: string; outcome: string; outcomeLatex: string; unit: string; isGroup: string[];
}
export const TOTAL_SPECS: TotalSpec[] = [
  { setting: "Salmon returning to a river mouth are", prep: "", groups: ["sockeye", "pink", "coho"], priorSets: [[0.5, 0.3, 0.2], [0.6, 0.3, 0.1], [0.4, 0.4, 0.2]], condRange: [0.05, 0.4], condIntro: "The probability that a fish carries sea lice is", outcome: "carries sea lice", outcomeLatex: "\\text{lice}", unit: "fish", isGroup: ["is a sockeye", "is a pink", "is a coho"] },
  { setting: "Patients at a walk-in clinic are", prep: "", groups: ["children", "adults", "seniors"], priorSets: [[0.3, 0.5, 0.2], [0.2, 0.6, 0.2], [0.25, 0.45, 0.3]], condRange: [0.05, 0.4], condIntro: "The probability that a patient has the flu is", outcome: "has the flu", outcomeLatex: "\\text{flu}", unit: "patient", isGroup: ["is a child", "is an adult", "is a senior"] },
  { setting: "Trees in a forest are", prep: "", groups: ["Douglas-fir", "western hemlock", "western redcedar"], priorSets: [[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.6, 0.25, 0.15]], condRange: [0.02, 0.3], condIntro: "The probability that a tree is infected with root rot is", outcome: "has root rot", outcomeLatex: "\\text{root rot}", unit: "tree", isGroup: ["is a Douglas-fir", "is a western hemlock", "is a western redcedar"] },
  { setting: "Bees visiting a blueberry field are", prep: "", groups: ["honey bees", "bumblebees", "mason bees"], priorSets: [[0.6, 0.3, 0.1], [0.5, 0.35, 0.15], [0.7, 0.2, 0.1]], condRange: [0.1, 0.7], condIntro: "The probability that a visit results in pollination is", outcome: "pollinates the flower it visits", outcomeLatex: "\\text{pollinates}", unit: "bee", isGroup: ["is a honey bee", "is a bumblebee", "is a mason bee"] },
  { setting: "Ticks collected at a park are", prep: "", groups: ["larvae", "nymphs", "adults"], priorSets: [[0.4, 0.4, 0.2], [0.3, 0.5, 0.2], [0.5, 0.35, 0.15]], condRange: [0.01, 0.4], condIntro: "The probability that a tick carries Lyme bacteria is", outcome: "carries Lyme bacteria", outcomeLatex: "\\text{Lyme}", unit: "tick", isGroup: ["is a larva", "is a nymph", "is an adult"] },
  { setting: "Eggs in a hatchery come from three broodstock groups:", prep: "from", groups: ["River A", "River B", "River C"], priorSets: [[0.5, 0.3, 0.2], [0.4, 0.35, 0.25], [0.3, 0.3, 0.4]], condRange: [0.6, 0.95], condIntro: "The probability that an egg hatches is", outcome: "hatches", outcomeLatex: "\\text{hatches}", unit: "egg", isGroup: ["came from River A", "came from River B", "came from River C"] },
  { setting: "Mosquitoes caught in a trap are", prep: "", groups: ["*Culex*", "*Aedes*"], priorSets: [[0.7, 0.3], [0.6, 0.4], [0.55, 0.45]], condRange: [0.01, 0.15], condIntro: "The probability that a mosquito carries West Nile virus is", outcome: "carries West Nile virus", outcomeLatex: "\\text{WNV}", unit: "mosquito", isGroup: ["is *Culex*", "is *Aedes*"] },
  { setting: "Students in BIOL 300 are", prep: "in", groups: ["second year", "third year", "fourth year"], priorSets: [[0.5, 0.35, 0.15], [0.4, 0.4, 0.2], [0.6, 0.3, 0.1]], condRange: [0.3, 0.9], condIntro: "The probability that a student has used R before is", outcome: "has used R before", outcomeLatex: "\\text{used R}", unit: "student", isGroup: ["is in second year", "is in third year", "is in fourth year"] },
  { setting: "Deer harvested in a region come from three management units:", prep: "from", groups: ["unit 1", "unit 2", "unit 3"], priorSets: [[0.5, 0.3, 0.2], [0.3, 0.4, 0.3], [0.45, 0.35, 0.2]], condRange: [0.01, 0.2], condIntro: "The probability that a deer tests positive for chronic wasting disease is", outcome: "tests positive for CWD", outcomeLatex: "\\text{CWD}", unit: "deer", isGroup: ["came from unit 1", "came from unit 2", "came from unit 3"] },
  { setting: "Plants in a greenhouse are", prep: "", groups: ["tomatoes", "peppers", "cucumbers"], priorSets: [[0.5, 0.3, 0.2], [0.4, 0.3, 0.3], [0.6, 0.2, 0.2]], condRange: [0.05, 0.5], condIntro: "The probability that a plant has aphids is", outcome: "has aphids", outcomeLatex: "\\text{aphids}", unit: "plant", isGroup: ["is a tomato", "is a pepper", "is a cucumber"] },
  { setting: "Dogs at a large kennel are", prep: "", groups: ["puppies", "adults"], priorSets: [[0.3, 0.7], [0.4, 0.6], [0.25, 0.75]], condRange: [0.05, 0.5], condIntro: "The probability that a dog catches kennel cough is", outcome: "catches kennel cough", outcomeLatex: "\\text{cough}", unit: "dog", isGroup: ["is a puppy", "is an adult"] },
  { setting: "Fish in a lake are", prep: "", groups: ["rainbow trout", "kokanee", "suckers"], priorSets: [[0.4, 0.4, 0.2], [0.5, 0.3, 0.2], [0.3, 0.5, 0.2]], condRange: [0.05, 0.6], condIntro: "The probability that a fish is caught by an angler in a season is", outcome: "is caught by an angler", outcomeLatex: "\\text{caught}", unit: "fish", isGroup: ["is a rainbow trout", "is a kokanee", "is a sucker"] },
  { setting: "Lab mice in a facility are", prep: "", groups: ["wild type", "knockout"], priorSets: [[0.6, 0.4], [0.7, 0.3], [0.5, 0.5]], condRange: [0.05, 0.6], condIntro: "The probability that a mouse develops a tumour by 1 year of age is", outcome: "develops a tumour", outcomeLatex: "\\text{tumour}", unit: "mouse", isGroup: ["is wild type", "is a knockout"] },
  { setting: "Birds hitting windows on campus are", prep: "", groups: ["thrushes", "warblers", "sparrows"], priorSets: [[0.4, 0.35, 0.25], [0.3, 0.4, 0.3], [0.5, 0.3, 0.2]], condRange: [0.2, 0.8], condIntro: "The probability that a bird dies from the collision is", outcome: "dies from the collision", outcomeLatex: "\\text{dies}", unit: "bird", isGroup: ["is a thrush", "is a warbler", "is a sparrow"] },
];

// ── Diagnostic tests for Bayes' theorem ─────────────────────────────────────
export const DIAGNOSTIC_SPECS = [
  { disease: "chronic wasting disease", host: "deer", test: "a rapid tonsil-biopsy test" },
  { disease: "white-nose syndrome", host: "bats", test: "a PCR swab test" },
  { disease: "phenylketonuria (PKU)", host: "newborns", test: "a newborn screening test" },
  { disease: "tuberculosis", host: "people in a community", test: "a skin test" },
  { disease: "chytrid fungus", host: "frogs in a wetland", test: "a skin-swab PCR test" },
  { disease: "Lyme disease", host: "patients with a rash", test: "a blood antibody test" },
  { disease: "strep throat", host: "children with sore throats", test: "a rapid strep test" },
  { disease: "avian influenza", host: "wild ducks", test: "a cloacal swab test" },
  { disease: "breast cancer", host: "women aged 50–60", test: "a mammogram" },
  { disease: "COVID-19", host: "people without symptoms", test: "a rapid antigen test" },
  { disease: "a heartworm infection", host: "dogs in a region", test: "a blood test" },
  { disease: "varroa mite infestation", host: "honey bee hives", test: "a sugar-roll test" },
  { disease: "sea star wasting disease", host: "sea stars", test: "a visual field test" },
  { disease: "prostate cancer", host: "men aged 60–70", test: "a PSA blood test" },
  { disease: "anaemia", host: "university students", test: "a finger-prick haemoglobin test" },
  { disease: "a drug-resistant infection", host: "hospital patients", test: "a rapid resistance test" },
  { disease: "Down syndrome", host: "pregnancies", test: "a prenatal screening test" },
  { disease: "a rare genetic variant", host: "people in a population", test: "a genetic screening chip" },
  { disease: "mastitis", host: "dairy cows", test: "a milk somatic cell test" },
  { disease: "sudden oak death", host: "oak trees", test: "a leaf-sample DNA test" },
];
