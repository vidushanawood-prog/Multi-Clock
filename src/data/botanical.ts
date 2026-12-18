export interface BotanicalPlant {
  id: string;
  commonName: string;
  botanicalName: string;
  origin: string;
  ecologicalBenefit: string;
  careTip: string;
  sunlight: string;
  watering: string;
}

export interface ForestZone {
  id: string;
  name: string;
  shortLabel: string;
  region: string;
  countryIso: string;
  timezone: string;
  lat: number;
  lng: number;
  biome: string;
  keyFlora: string;
  conservationNote: string;
}

export const BOTANICAL_PLANTS: readonly BotanicalPlant[] = [
  {
    id: 'kohomba-neem',
    commonName: 'Kohomba / Neem',
    botanicalName: 'Azadirachta indica',
    origin: 'Sri Lanka & South Asia',
    ecologicalBenefit: 'Purifies warm urban air, absorbs high CO₂ loads, and provides cooling evergreen shade.',
    careTip: 'Plant in full sun with well-draining sandy loam; water deeply once weekly once established.',
    sunlight: 'Full Sun',
    watering: 'Low–Moderate',
  },
  {
    id: 'moringa-murunga',
    commonName: 'Moringa (Murunga)',
    botanicalName: 'Moringa oleifera',
    origin: 'Sri Lanka & Tropical Belt',
    ecologicalBenefit: 'Fast-growing nitrogen-friendly canopy that stabilizes dry topsoil and enriches garden biodiversity.',
    careTip: 'Prune top shoots lightly at 1.2 m to encourage bushy foliage; avoid waterlogged roots.',
    sunlight: 'Bright Sun',
    watering: 'Light / Drought-Hardy',
  },
  {
    id: 'giant-bamboo',
    commonName: 'Giant Tropical Bamboo',
    botanicalName: 'Dendrocalamus giganteus',
    origin: 'Sri Lanka & Southeast Asia',
    ecologicalBenefit: 'Generates up to 35% more oxygen than equivalent hardwood stands while preventing riverbank erosion.',
    careTip: 'Mulch the base with fallen leaves to lock moisture and leave space for dense clumping culms.',
    sunlight: 'Full to Partial Sun',
    watering: 'Regular Moisture',
  },
  {
    id: 'jackfruit-kos',
    commonName: 'Jackfruit (Kos)',
    botanicalName: 'Artocarpus heterophyllus',
    origin: 'Sri Lanka & Western Ghats',
    ecologicalBenefit: 'Long-lived evergreen carbon sink whose broad leaves cool microclimates and shelter songbirds.',
    careTip: 'Start saplings in rich compost during rainy seasons and protect young stems from wind gusts.',
    sunlight: 'Full Sun',
    watering: 'Moderate Weekly',
  },
  {
    id: 'banyan-nuga',
    commonName: 'Banyan (Nuga)',
    botanicalName: 'Ficus benghalensis',
    origin: 'Tropical Asia Heritage',
    ecologicalBenefit: 'Creates a sprawling micro-forest ecosystem supporting pollinators, figs, and year-round O₂ output.',
    careTip: 'Give wide root space away from foundations; aerial prop roots thrive in humid morning air.',
    sunlight: 'Full Sun',
    watering: 'Moderate',
  },
  {
    id: 'sinharaja-hora',
    commonName: 'Sinharaja Hora Tree',
    botanicalName: 'Dipterocarpus zeylanicus',
    origin: 'Sinharaja Rainforest, Sri Lanka',
    ecologicalBenefit: 'Endemic rainforest giant capturing deep wet-zone carbon and regulating monsoon watershed flow.',
    careTip: 'Thrives in humid acidic forest soil with dappled canopy shade during its sapling years.',
    sunlight: 'Filtered Canopy',
    watering: 'High Humidity',
  },
  {
    id: 'amazon-kapok',
    commonName: 'Amazon Kapok',
    botanicalName: 'Ceiba pentandra',
    origin: 'Amazon & Equatorial Tropics',
    ecologicalBenefit: 'Emergent rainforest guardian storing massive biomass carbon and hosting nocturnal pollinators.',
    careTip: 'Requires deep fertile loam and warm rainfall cycles; young trunks benefit from morning sun.',
    sunlight: 'Full Canopy Sun',
    watering: 'Regular Tropical',
  },
  {
    id: 'kadol-mangrove',
    commonName: 'Red Mangrove (Kadol)',
    botanicalName: 'Rhizophora mucronata',
    origin: 'Sri Lankan Lagoons & Coasts',
    ecologicalBenefit: 'Sequesters up to 4× more coastal blue carbon per hectare than inland forests while buffering waves.',
    careTip: 'Grows naturally in brackish intertidal mudflats with calm water exchange and full coastal light.',
    sunlight: 'Full Coastal Sun',
    watering: 'Brackish Tidal',
  },
];

export const GLOBAL_FOREST_ZONES: readonly ForestZone[] = [
  {
    id: 'sinharaja',
    name: 'Sinharaja Rainforest',
    shortLabel: 'Sinharaja',
    region: 'Sabaragamuwa & Southern, Sri Lanka',
    countryIso: 'lk',
    timezone: 'Asia/Colombo',
    lat: 6.41,
    lng: 80.5,
    biome: 'Tropical Wet Evergreen',
    keyFlora: 'Endemic Dipterocarpus (Hora), Kekuna, wild palms, and over 60% endemic tree species.',
    conservationNote:
      'UNESCO World Heritage biosphere reserve protecting Sri Lanka’s last primary lowland rainforest watershed.',
  },
  {
    id: 'knuckles',
    name: 'Knuckles Cloud Forest',
    shortLabel: 'Knuckles',
    region: 'Central Highlands, Sri Lanka',
    countryIso: 'lk',
    timezone: 'Asia/Colombo',
    lat: 7.45,
    lng: 80.78,
    biome: 'Montane Cloud Forest',
    keyFlora: 'Dwarf cloud canopy, mossy Calophyllum trees, tree ferns, and endemic highland orchids.',
    conservationNote:
      'Misty mountain ridge capturing monsoon moisture that feeds Sri Lanka’s major eastern river basins.',
  },
  {
    id: 'amazon',
    name: 'Amazon Basin',
    shortLabel: 'Amazon',
    region: 'Northern South America',
    countryIso: 'br',
    timezone: 'America/Manaus',
    lat: -3.47,
    lng: -62.22,
    biome: 'Equatorial Rainforest',
    keyFlora: 'Kapok, Brazil nut, rubber trees, açaí palms, and Victoria amazonica aquatic flora.',
    conservationNote:
      'Earth’s largest tropical forest biome cycling vast atmospheric moisture rivers and continental rainfall.',
  },
  {
    id: 'congo',
    name: 'Congo Basin',
    shortLabel: 'Congo',
    region: 'Central Africa',
    countryIso: 'cd',
    timezone: 'Africa/Kinshasa',
    lat: -0.23,
    lng: 23.6,
    biome: 'Equatorial Peat & Rainforest',
    keyFlora: 'African mahogany, iroko, okoumé, raffia palms, and ancient swamp peatland flora.',
    conservationNote:
      'World’s second-largest tropical rainforest and critical peatland carbon vault regulating global climate.',
  },
  {
    id: 'borneo',
    name: 'Borneo Rainforest',
    shortLabel: 'Borneo',
    region: 'Heart of Borneo, SE Asia',
    countryIso: 'my',
    timezone: 'Asia/Kuching',
    lat: 1.55,
    lng: 114.42,
    biome: 'Old-Growth Dipterocarp',
    keyFlora: 'Shorea giants, lowland dipterocarps, wild figs, rattan vines, and Nepenthes pitcher plants.',
    conservationNote:
      '130-million-year-old rainforest corridor preserving irreplaceable biodiversity and peat-swamp watersheds.',
  },
  {
    id: 'sundarbans',
    name: 'Sundarbans Mangrove',
    shortLabel: 'Sundarbans',
    region: 'Bengal Delta, South Asia',
    countryIso: 'bd',
    timezone: 'Asia/Dhaka',
    lat: 21.95,
    lng: 89.18,
    biome: 'Tidal Mangrove Forest',
    keyFlora: 'Sundari (Heritiera fomes), Gewa, Goran, Nipa palms, and salt-tolerant Rhizophora.',
    conservationNote:
      'Largest contiguous mangrove forest on Earth shielding millions along the coast from cyclones and surge.',
  },
  {
    id: 'daintree',
    name: 'Daintree Rainforest',
    shortLabel: 'Daintree',
    region: 'Queensland, Australia',
    countryIso: 'au',
    timezone: 'Australia/Brisbane',
    lat: -16.17,
    lng: 145.42,
    biome: 'Ancient Coastal Rainforest',
    keyFlora: 'Idiot fruit (Idiospermum), fan palms, kauri pines, and Gondwanan primitive ferns.',
    conservationNote:
      'World’s oldest continually surviving tropical rainforest meeting the coastal coral reef ecosystem.',
  },
  {
    id: 'tongass',
    name: 'Tongass Temperate Forest',
    shortLabel: 'Tongass',
    region: 'Southeast Alaska, North America',
    countryIso: 'us',
    timezone: 'America/Sitka',
    lat: 57.05,
    lng: -135.33,
    biome: 'Coastal Temperate Rainforest',
    keyFlora: 'Sitka spruce, Western hemlock, Yellow cedar, and dense bryophyte moss carpets.',
    conservationNote:
      'Largest intact temperate rainforest in North America storing centuries of dense old-growth carbon.',
  },
];

export const BOTANICAL_FACTS: readonly string[] = [
  'Photosynthesis in a single mature canopy tree absorbs roughly 21 kg of CO₂ each year while releasing fresh oxygen.',
  'Urban tree shade can lower local street and rooftop surface temperatures by 6°C to 11°C on sunny afternoons.',
  'Sri Lanka’s Sinharaja Rainforest holds over 60% endemic tree species found nowhere else on Earth.',
  'Healthy tropical bamboo groves release up to 35% more oxygen than comparable stands of slow-growing timber trees.',
  'Plants transpire cooling water vapor through microscopic leaf stomata, naturally humidifying dry city air.',
  'Coastal mangroves store up to four times more carbon per hectare in their root mud than most upland forests.',
  'Chlorophyll reflects green wavelengths (around 550 nm) while harvesting red and blue sunlight to build plant sugars.',
  'Underground mycorrhizal fungi connect forest tree roots, sharing water, phosphorus, and stress signals across groves.',
  'Morning watering reduces evaporation loss and gives leaves time to dry gently in early sunlight.',
  'A diverse home balcony of Moringa, Neem, and herbs creates vital stepping-stone shelter for native pollinators.',
];

export function getPlantOfTheDay(date: Date = new Date()): { plant: BotanicalPlant; index: number } {
  const dayEpoch = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
  );
  const index = ((dayEpoch % BOTANICAL_PLANTS.length) + BOTANICAL_PLANTS.length) % BOTANICAL_PLANTS.length;
  return { plant: BOTANICAL_PLANTS[index], index };
}
