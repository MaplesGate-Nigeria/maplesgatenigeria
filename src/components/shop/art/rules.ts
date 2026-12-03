// Which drawing a product shows: matched on the product's own name (then its web address), so a water tank shows a
// water tank and a truck crane a truck crane, not their subcategory's picture (owner, 2026-12-03). The subcategory's
// drawing is only the fallback for products no rule recognises, e.g. after a rename. Order matters: the more specific
// pattern comes first ("mining dump truck" before "dump truck", "foam and water tank" before "water tank").
// Text is matched lower-case with hyphens turned into spaces.

const RULES: [RegExp, string][] = [
  // Power generating sets: configuration × fuel
  [/open type diesel/, "genset-open-diesel"],
  [/soundproof canopy diesel|canopy diesel/, "diesel-generators"],
  [/containeri[sz]ed diesel/, "genset-container-diesel"],
  [/portable diesel/, "genset-portable-diesel"],
  [/open type gas/, "genset-open-gas"],
  [/soundproof canopy gas|canopy gas/, "gas-generators"],
  [/containeri[sz]ed gas/, "genset-container-gas"],
  [/portable gas/, "genset-portable-gas"],

  // Earthmoving and construction
  [/bulldozer/, "bulldozer"],
  [/mining dump truck/, "mining-dump-truck"],
  [/dump truck|tipper/, "dump-truck"],
  [/motor grader|grader/, "motor-grader"],
  [/excavator/, "earthmoving-construction"],
  [/compactor|roller/, "compactor"],
  [/wheel loader/, "wheel-loader"],
  [/road construction|asphalt|paver/, "asphalt-paver"],

  // Mobile elevating work platforms
  [/micro scissor/, "scissor-micro"],
  [/lithium scissor/, "scissor-lithium"],
  [/heavy duty scissor/, "scissor-heavy"],
  [/rough terrain scissor/, "scissor-rough-terrain"],
  [/crawler scissor/, "scissor-crawler"],
  [/scissor/, "mobile-elevating-work-platforms"],
  [/diesel articulating/, "boom-articulating-diesel"],
  [/electric articulating|articulating boom/, "boom-articulating-electric"],
  [/rough terrain boom|telescopic boom lift/, "boom-telescopic-rt"],
  [/spider lift/, "spider-lift"],

  // Lifting
  [/telescopic crawler crane/, "crane-telescopic-crawler"],
  [/truck crane/, "crane-truck"],
  [/crawler crane/, "crane-crawler"],
  [/rough terrain crane/, "crane-rough-terrain"],
  [/all terrain crane/, "crane-all-terrain"],
  [/luffing/, "tower-crane-luffing"],
  [/flat top tower crane|tower crane/, "lifting-equipment"],
  [/construction hoist|hoist/, "construction-hoist"],

  // Concrete
  [/city pump/, "concrete-pump-city"],
  [/trailer pump/, "concrete-pump-trailer"],
  [/truck mounted (concrete )?pump|concrete pump/, "concrete-pump-truck"],
  [/truck mixer|concrete mixer/, "concrete-equipment"],
  [/placing boom/, "placing-boom"],
  [/batching plant/, "batching-plant"],

  // Foundation, mining and industrial
  [/rotary drilling rig|piling rig/, "foundation-mining-industrial"],
  [/diaphragm wall/, "d-wall-grab"],
  [/pile pressing/, "pile-press"],
  [/full rotary casing|casing rig/, "casing-rig"],
  [/trench cutter/, "trench-cutter"],
  [/oscillator/, "oscillator"],
  [/horizontal directional|\bhdd\b/, "hdd-rig"],
  [/mining drill|drill rig/, "mining-drill"],
  [/crushing|screening|crusher/, "crusher"],
  [/internal combustion forklift|diesel forklift|lpg forklift/, "forklift-ic"],
  [/electric forklift|forklift/, "forklift-electric"],

  // Emergency response
  [/aerial ladder/, "emergency-response-equipment"],
  [/aerial platform/, "fire-aerial-platform"],
  [/water tower/, "fire-water-tower"],
  [/foam and water tank|foam tender|water tanker fire/, "fire-foam-tanker"],
  [/rescue fire truck|rescue truck/, "fire-rescue"],
  [/lighting tower/, "fire-lighting-tower"],
  [/fire fighting robot|firefighting robot/, "fire-robot"],
  [/specialist rescue|rescue tool/, "rescue-tools"],
  [/water rescue|rescue boat/, "water-rescue"],
  [/forest fire/, "forest-fire-tender"],
  [/disaster response/, "disaster-response"],

  // Tractors: the larger series shown with a cab
  [/\bmf 6000\b/, "tractor-cab"],

  // Agricultural implements
  [/disc plough/, "disc-plough"],
  [/disc harrow/, "agricultural-implements"],
  [/chisel/, "chisel"],
  [/ditcher/, "ditcher"],
  [/ridger/, "ridger"],
  [/farm trailer|tipping trailer/, "farm-trailer"],
  [/dozer blade/, "dozer-blade"],
  [/tractor loader|front loader/, "tractor-loader"],
  [/fertili[sz]er spreader|spreader/, "fertiliser-spreader"],
  [/laser leveller/, "laser-leveller"],
  [/levelling blade|grader blade/, "rear-blade"],
  [/boom sprayer/, "boom-sprayer"],
  [/power sprayer/, "power-sprayer"],
  [/knapsack/, "knapsack-sprayer"],
  [/orchard sprayer|air ?blast/, "orchard-sprayer"],
  [/mist sprayer|mist blower/, "mist-sprayer"],
  [/\bblowers?\b/, "blower"],
  [/maize sheller|sheller/, "maize-sheller"],
  [/\bmb plough|mouldboard/, "mb-plough"],
  [/post hole/, "post-hole-digger"],
  [/potato digger/, "potato-digger"],
  [/potato planter/, "potato-planter"],
  [/groundnut digger/, "groundnut-digger"],
  [/seed drill/, "seed-drill"],
  [/pneumatic|multicrop planter/, "pneumatic-planter"],
  [/cotton planter/, "cotton-planter"],
  [/straw chopper|straw reaper/, "straw-chopper"],
  [/wheat reaper/, "wheat-reaper"],
  [/rice reaper|reaper/, "rice-reaper"],
  [/tine cultivator|cultivator/, "tine-cultivator"],
  [/tine tiller/, "tine-tiller"],
  [/rice thresher/, "rice-thresher"],
  [/rice planter|transplanter/, "rice-planter"],
  [/groundnut thresher/, "groundnut-thresher"],
  [/multi ?crop thresher/, "multi-crop-thresher"],
  [/huller|polisher/, "rice-huller-polisher"],
  [/soybean/, "soybean-thresher"],
  [/sunflower/, "sunflower-thresher"],
  [/wheat thresh|thresher/, "wheat-thresher"],
  [/rotary tiller|rotavator/, "rotary-tiller"],
  [/road sweeper|sweeper/, "road-sweeper"],
  [/backhoe/, "backhoe"],
  [/water bowser|bowser/, "water-bowser"],
  [/water tank|storage tank/, "water-tank"],
  [/slasher/, "slasher"],
  [/lawn mower|mower/, "lawn-mower"],
  [/harvester|combine/, "harvester"],

  // Solar: the domestic pumping variant
  [/water pumping for domestic|domestic water pumping/, "solar-water-pumping-domestic"],
];

const norm = (s: string) => s.toLowerCase().replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();

/** The drawing a product's own name (or web address) calls for, or null to fall back to its category's. */
export function productArtKey(product: { name?: string | null; slug?: string | null } | null | undefined): string | null {
  if (!product) return null;
  for (const text of [product.name, product.slug]) {
    if (!text) continue;
    const t = norm(text);
    const hit = RULES.find(([re]) => re.test(t));
    if (hit) return hit[1];
  }
  return null;
}
