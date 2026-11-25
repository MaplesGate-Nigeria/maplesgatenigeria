// Services sub-pages (the live site's Services dropdown), verbatim and in page order, footer excluded.
// Sources: maplesgatenigeria.com/power-generating-sets-diesel-and-gas-gensets, /equipment-machinery,
// /agricultural-equipment. (The live /green-energy-and-solar-system page is empty: banner only.)
// Edits: spelling (Plie→Pile, Dirll→Drill, Chiesels→Chisels, Orchid→Orchard, Boozers→Bowsers), punctuation,
// sentence case for all-caps / Title-Case runs, brands listed twice shown once, and run-on lists split into items.
// Not changed, flagged CONFIRM: "Wanchai" (probably Weichai) and authorised-dealer status for every brand named
// (brands are shown as text only, never logos). The gensets page's two images are Google ImageFX AI renders and
// are not used.

export const gensetsPage = {
  banner: "Power Generating Sets – Diesel and Gas Gensets.",
  crumb: "Power Generating Sets",
  spec: "10 kVA – 2 MVA",
  intro:
    "Maplesgate Nigeria is a known name in “Sales and Servicing of Power Generating Sets 10kVA to 2MVA Diesel and Gas Gensets”. Focusing on selling and providing maintenance services for diesel and gas powered generators ranging in size from 10 kilovolt amperes (kVA) to 2 mega volt amperes (MVA). Essentially, we offer a comprehensive solution for backup power needs for homes, businesses, and industrial facilities, with the ability to handle a wide range of power requirements depending on the generator size chosen.",
  lists: [
    {
      title: "Product Range",
      items: [
        "Diesel generators: from 10kVA to 2MVA",
        "Gas generators: from 10kVA to 2MVA",
        "Different configurations like open type, soundproof canopy, containerized, portable",
      ],
    },
    {
      title: "Sales Services",
      items: [
        "Consulting to determine power needs and select appropriate generators",
        "Customized generator packages based on specific requirements",
        "Installation and commissioning of generators",
        "Delivery and site setup",
      ],
    },
    {
      title: "Service and Maintenance",
      items: [
        "Regular preventative maintenance checks",
        "Repair and parts replacement",
        "Emergency repair services",
        "Load testing and performance monitoring",
      ],
    },
    {
      title: "Potential Customer Base",
      items: [
        "Residential homes requiring backup power",
        "Small businesses",
        "Large industrial facilities",
        "Construction sites",
        "Healthcare facilities",
        "Data centers",
      ],
    },
  ],
  considerations: {
    title: "Important Considerations",
    items: [
      {
        title: "Brand Partnerships",
        // CONFIRM: "Wanchai" is probably Weichai; dealer status for each brand (CONTENT_GAPS)
        body: "We have industry knowledge of reputable generator manufacturers such as Caterpillar, Cummins, Perkins, Kohler, Wanchai, Yanmar, etc.",
      },
      { title: "Technical Expertise", body: "We have a team of qualified technicians for installation, maintenance, and repair." },
      { title: "After-Sales Support", body: "We provide excellent customer service, including prompt response to service calls." },
      {
        title: "Compliance with Regulations",
        body: "Adhering to local electrical safety standards and permitting requirements is an essential practice that sets us apart.",
      },
    ],
  },
} as const;

export const machineryPage = {
  banner: "Equipment & Machinery.",
  crumb: "Equipment & Machinery",
  spec: "3S · Sales · Service · Spares",
  intro: [
    "Maplesgate has established a reputation as a preferred one-stop solution partner for the marketing and distribution of industrial machinery and heavy equipment used for earthmoving – concreting, earthmoving, road construction and mining. We have 3S – sales, service and spares – operations and also offer business support services such as operator training and after-sales support for an extensive range of such equipment through long-term strategic partnerships with reputed manufacturers for the Africa market. We equip our customers’ businesses with world-class products, and support them throughout the life-cycle of the products.",
    "We track the latest technological developments based on our customers’ needs and enhance our product basket as required. We are constantly sourcing and offering the most advanced mechanisation systems to industry professionals and infrastructure development, mining and construction industries. Our complete solutions for heavy-duty equipment, construction and earthmoving equipment make us the perfect partner to our customers.",
  ],
  productsTitle: "Products",
  // The live page gives a short summary (Earthmoving / MEWP / Mobile Crane / Tower crane / Concrete) followed by
  // the full lists; merged so every item appears once (the summary's "4×4 Mobile Crane" joins Mobile Crane).
  products: [
    { title: "Earthmoving", items: ["Bull Dozer", "Dump Trucks", "Motor Graders", "Hydraulic Excavators", "Compactors", "Wheel Loaders"] },
    {
      title: "MEWP",
      items: [
        "Micro Scissor Lifts",
        "DC/DC-Li Scissor Series",
        "HD/HD-Li Scissor Series",
        "AC/AC-Li Scissor Series",
        "Rough Terrain Scissor Lift",
        "Crawler Scissor Lifts",
        "Diesel Articulating Boom Lifts",
        "Electric Articulating Boom Lifts",
        "Rough Terrain Electric Articulating Boom Lifts",
        "Spider Lift",
      ],
    },
    {
      title: "Mobile Crane",
      items: ["Truck Crane", "Crawler Crane", "Rough-Terrain Crane", "All Terrain Crane", "Telescopic Crawler Crane", "4×4 Mobile Crane"],
    },
    { title: "Tower Crane", items: ["Flat-top Tower Crane", "Luffing-jib Tower Crane", "Topless Hydraulic Luffing Jib Crane", "Construction Hoist"] },
    { title: "Concrete", items: ["Truck Mounted Pumps", "Truck Mixer", "Trailer Pumps", "Placing Booms", "City Pumps", "Batching Plants"] },
    { title: "Agriculture", items: ["Wheeled Tractor", "Combine Harvester", "Sugarcane Harvester", "Baler", "Grain Dryer"] },
    {
      title: "Foundation",
      items: [
        "Rotary Drilling Rig",
        "Hydraulic Diaphragm Wall Grab",
        "Hydraulic Pile Pressing Machine",
        "Full Rotary Casing Drill",
        "Trench Cutter",
        "Oscillator",
        "Horizontal Directional Drilling Rig",
      ],
    },
    { title: "Mining", items: ["Mining Drills", "Mining Dump Trucks", "Crushing & Screening Equipment"] },
    { title: "Forklift", items: ["Internal Combustion Forklift", "Electric Forklift"] },
    {
      title: "Emergency Equipment",
      items: [
        "Aerial ladder fire truck",
        "Aerial platform fire truck",
        "Water tower fire truck",
        "Urban combat fire truck",
        "Emergency rescue fire truck",
        "Foam/water tank fire truck",
        "Lighting tower fire truck",
        "Special fire truck",
        "Specialized support equipment",
        "Hazardous chemical accident rescue equipment",
        "Geological and meteorological disaster rescue equipment",
        "Water rescue equipment",
        "All-terrain rescue equipment",
        "Dry powder/nitrogen fire truck",
        "Forest fire rescue equipment",
        "Fire-fighting robot",
        "Fire-fighting equipment",
      ],
    },
  ],
  brandsTitle: "Brands That We Sell",
  // CONFIRM: authorised-dealer status for each (CONTENT_GAPS). Duplicates on the live page (SANY/Sany, XCMG,
  // ZOOMLION/Zoomlion, Volvo/Volvo Construction Equipment) are shown once.
  brands: [
    "Caterpillar",
    "Zoomlion",
    "SANY",
    "XCMG",
    "John Deere",
    "Komatsu",
    "Liebherr",
    "Hitachi Construction Machinery",
    "Volvo Construction Equipment",
    "JCB",
    "Sandvik",
    "Doosan Infracore",
    "CNH Industrial",
    "Kobelco",
    "Terex",
    "Develon",
    "Kubota Corp",
  ],
} as const;

export const agriPage = {
  banner: "Agricultural Equipment.",
  crumb: "Agricultural Equipment",
  spec: "Tractors 45 – 130 HP",
  intro: [
    "Every farmer knows the importance of having quality farming equipment that is in good working order at all times. When something goes wrong, it can mean downtime and serious losses in productivity, crops, and income. A malfunctioning tractor, combine or another piece of equipment can mean an extra trip for repairs or waiting on a service call, all while getting behind on important farm chores.",
    "Fortunately, keeping up with preventative maintenance of farm equipment can help prevent some of these disturbances, keeping your farm running smoothly and decreasing downtime.",
  ],
  tips: {
    title: "10 Farm Equipment Maintenance Tips",
    // On the live page this line follows the list; it introduces it, so it leads here.
    lead: "Proper maintenance of farm machinery and equipment is crucial, and we’ve gathered some of our favorite maintenance tips to help you remain organized and keep your equipment in optimal shape. Follow these maintenance tips to protect your farm equipment:",
    items: [
      "Keep All Documents Organized",
      "Perform Regular Oil Changes",
      "Lubricate Moving Parts",
      "Check All Hitches and Tires",
      "Inspect Any Lights on the Vehicle and the Batteries",
      "Calibrate Special Equipment",
      "Keep Machinery Clean",
      "Inspect For Damage",
      "Store Equipment Indoors When Possible",
      "Avoid Customizing Or Modifying Engines",
    ],
  },
  rangeTitle: "Product Range",
  tractors: [
    {
      title: "Tractor Supply Range",
      spec: "45 – 130 HP · 2WD & 4WD",
      models: ["MF 6000 Series", "MF 4000 Series", "MF 425", "MF 435", "MF 440", "MF 455", "MF 460", "MF 470", "MF 480", "MF 390", "MF 375", "MF 290", "MF 385", "MF 360", "MF 260", "MF 240"],
    },
    {
      title: "AGRI Tractors Supply Range",
      spec: "50 – 90 HP · 2WD & 4WD",
      models: ["AGRI 290-s", "AGRI 390-s", "AGRI 375-s", "AGRI 360-s", "AGRI 350-s", "AGRI 260-s", "AGRI 240-s"],
    },
  ],
  implements: {
    title: "Agricultural Implements",
    items: [
      "Disc Plough", "Disc Harrow", "Chisels", "Ditchers", "Ridgers", "Farm Trailers", "Dozer Blades", "Tractor Loaders",
      "Fertilizer Spreaders", "Laser Levelers", "Rear Leveling Blades", "Boom Sprayers", "Power Sprayers", "Knapsack Sprayers",
      "Orchard Sprayers", "Blowers and Mist Sprayers", "Maize Shellers", "MB Ploughs", "Post Hole Diggers", "Potato Digger",
      "Potato Planter", "Ground Nut Digger", "Seed Drills", "Pneumatic Multicrop Planters", "Cotton Planters",
      "Wheat and Rice Reapers", "Tine Cultivators", "Tine Tillers", "Rice Threshers", "Rice Planters", "Ground Nut Threshers",
      "Multi Crop Thresher", "Rice Huller Polisher", "Soyabean Thresher", "Sun Flower Thresher", "Wheat Straw Chopper",
      "Rotary Tillers", "Rotavators", "Road Sweepers", "Back Hoe", "Water Bowsers", "Water Tanks", "Slashers", "Lawn Mowers",
      "Harvesters",
    ],
    more: "And many more.",
  },
  // The live paragraph is in Title Case throughout; sentence case here, every word kept.
  closing:
    "For agriculture, so that it can help these farmers in growing crops such as groundnuts, maize, cashew, rice, wheat, vegetables, yam, rubber etc. to grow efficiently, effecting and increasing alternatively the demand of African crops, thus raising the economy of the country. Although it has been a long thought and an approach of Maplesgate Nigeria to the farmers of Nigeria, we are happy to reach to you as soon as possible because, as we believe, one who strives and runs the land to grow crops generates the country more wealth by health.",
} as const;
