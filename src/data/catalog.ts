export interface PhoneModel {
  id: string;
  name: string;
  brand: string;
  chipset: string;
  gpu: string;
  ramGb: number;
  displayHz: number;
  cooling: 'Active Fan' | 'Vapor Chamber' | 'Graphite Pad';
  year: number;
  antutu: {
    total: number;
    cpu: number;
    gpu: number;
    mem: number;
    ux: number;
  };
  accentHex: string;
}

export interface GtaPortPackage {
  id: string;
  tier: 'lite' | 'mid' | 'ultimate';
  name: string;
  sizeLabel: string;
  sizeGb: number;
  priceBdt: number;
  minAnTuTu: number;
  minRamGb: number;
  fpsTarget: string;
  resolution: string;
  summary: string;
  highlights: string[];
  sha256: string;
  resumable: boolean;
}

export interface FileVaultItem {
  id: string;
  name: string;
  category: 'GTA V Ports' | 'Graphics Mods' | 'Drivers & Tools' | 'Emulator Configs';
  sizeGb: number;
  sizeLabel: string;
  priceBdt: number;
  version: string;
  node: string;
  sha256: string;
  description: string;
  compatibleWith: string;
}

export interface StoreProduct {
  id: string;
  name: string;
  kicker: string;
  category: 'GTA V Ports' | 'Graphics Mods';
  sizeGb: number;
  sizeLabel: string;
  priceBdt: number;
  priceBangla: string;
  bannerUrl: string;
  bannerAlt: string;
  bannerTag: string;
  bannerHeadline: string;
  bannerBonusText?: string;
  bonusOffer?: string;
  description: string;
  highlights: string[];
}

export interface HyperionPreset {
  id: 'standard' | 'balanced' | 'ultra';
  name: string;
  subtitle: string;
  minAnTuTu: number;
  fpsImpact: string;
  vramUsage: string;
  lightingProfile: string;
  reflectionQuality: string;
  imageUrl: string;
  imageFilter: string;
}

export const FACEBOOK_PAGE_URL = 'https://www.facebook.com/share/1ExrKnyzpv/';

export const GENERATED_IMAGES = {
  gtaShowcase: '/src/assets/images/gta_port_showcase_1796760266571.jpg',
  hyperionStandard: '/src/assets/images/hyperion_standard_1796760267440.jpg',
  hyperionUltra: '/src/assets/images/hyperion_ultra_1796760269090.jpg',
  gtaV35GbBanner: '/src/assets/images/gta_v_35gb_banner_1796761064297.jpg',
  gtaV64GbBanner: '/src/assets/images/gta_v_64gb_banner_1796761067846.jpg',
  hyperionVSpecialBanner: '/src/assets/images/hyperion_v_special_banner_1796761068449.jpg',
} as const;

export const FEATURED_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'gta-v-mid-35gb',
    name: 'GTA V 35 GB',
    kicker: 'জিটিএ ফাইভ ৩৫ জিবি · Most Popular Build',
    category: 'GTA V Ports',
    sizeGb: 35,
    sizeLabel: '35 GB',
    priceBdt: 200,
    priceBangla: '২০০ টাকা',
    bannerUrl: GENERATED_IMAGES.gtaV35GbBanner,
    bannerAlt: 'GTA V 35 GB official sculpted V logo banner for Niloy Hasan 3D Game Service',
    bannerTag: 'GTA V · 35 GB EDITION',
    bannerHeadline: 'GTA V 35 GB · জিটিএ ফাইভ',
    description:
      'Complete 35 GB GTA V mobile port with full story missions, sharp 900p textures, pre-tuned Adreno Turnip & Winlator profile, and fast resumable 1DM/ADM download.',
    highlights: [
      'Official 35 GB verified archive · ৳200 (২০০ টাকা)',
      'Full campaign + Free Roam · 50–65 FPS tuned',
      'Direct self-hosted SG-01 server + remote setup',
    ],
  },
  {
    id: 'gta-v-ultimate-66gb',
    name: 'GTA V 64 GB',
    kicker: 'জিটিএ ফাইভ ৬৪ জিবি · Full Uncompressed',
    category: 'GTA V Ports',
    sizeGb: 64,
    sizeLabel: '64 GB',
    priceBdt: 250,
    priceBangla: '২৫০ টাকা',
    bannerUrl: GENERATED_IMAGES.gtaV64GbBanner,
    bannerAlt: 'GTA V 64 GB full uncompressed edition metallic V logo banner',
    bannerTag: 'GTA V · 64 GB EDITION',
    bannerHeadline: 'GTA V 64 GB · Full HD Build',
    description:
      'Uncompressed 64 GB flagship edition packing complete audio banks, HD vehicles, all DLC expansions, and full HyperionV Ultra visual compatibility.',
    highlights: [
      'Complete 64 GB uncompressed build · ৳250 (২৫০ টাকা)',
      'Native 1080p textures + all audio & radio intact',
      '1-on-1 Winlator / Mobox performance tuning',
    ],
  },
  {
    id: 'hyperionv-special-pack',
    name: 'HyperionV — Graphics Mod Special',
    kicker: 'হাইপারিয়ন ভি · গ্রাফিক্স মোড স্পেশাল',
    category: 'Graphics Mods',
    sizeGb: 4.6,
    sizeLabel: '4.6 GB + RPF',
    priceBdt: 100,
    priceBangla: '১০০ টাকা',
    bannerUrl: GENERATED_IMAGES.hyperionVSpecialBanner,
    bannerAlt: 'HyperionV Graphics Mod Special banner with neon wet asphalt reflections and Buy One Get One Free Extra RPF offer',
    bannerTag: 'GRAPHICS MOD SPECIAL',
    bannerHeadline: 'HyperionV Special + Free RPF',
    bannerBonusText: 'BUY 1 GET 1 FREE · Extra RPF Free',
    bonusOffer:
      'বাই ওয়ান গেট ওয়ান ফ্রি — Get an Extra RPF graphics & vehicle enhancement pack completely free with every HyperionV Special order.',
    description:
      'Next-gen volumetric lighting, realistic wet-road specular reflections, and custom night skies crafted specifically for GTA V 35 GB & 64 GB mobile ports.',
    highlights: [
      'Graphics Mod Special · only ৳100 (১০০ টাকা)',
      'Buy One Get One Free — Extra RPF file included free',
      'Works seamlessly on both 35 GB & 64 GB GTA V builds',
    ],
  },
];

export const PHONE_MODELS: PhoneModel[] = [
  {
    id: 'redmagic-10-pro',
    name: 'RedMagic 10 Pro',
    brand: 'RedMagic',
    chipset: 'Snapdragon 8 Elite',
    gpu: 'Adreno 830',
    ramGb: 16,
    displayHz: 144,
    cooling: 'Active Fan',
    year: 2025,
    antutu: { total: 2924800, cpu: 648200, gpu: 1265400, mem: 541000, ux: 470200 },
    accentHex: '#2563EB',
  },
  {
    id: 'rog-phone-9-pro',
    name: 'ASUS ROG Phone 9 Pro',
    brand: 'ASUS',
    chipset: 'Snapdragon 8 Elite',
    gpu: 'Adreno 830',
    ramGb: 16,
    displayHz: 185,
    cooling: 'Active Fan',
    year: 2025,
    antutu: { total: 2896500, cpu: 642100, gpu: 1252900, mem: 536200, ux: 465300 },
    accentHex: '#7C3AED',
  },
  {
    id: 'iqoo-13',
    name: 'iQOO 13',
    brand: 'iQOO',
    chipset: 'Snapdragon 8 Elite',
    gpu: 'Adreno 830',
    ramGb: 16,
    displayHz: 144,
    cooling: 'Vapor Chamber',
    year: 2025,
    antutu: { total: 2812400, cpu: 629000, gpu: 1218600, mem: 515400, ux: 449400 },
    accentHex: '#3B82F6',
  },
  {
    id: 'oneplus-13',
    name: 'OnePlus 13',
    brand: 'OnePlus',
    chipset: 'Snapdragon 8 Elite',
    gpu: 'Adreno 830',
    ramGb: 16,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2025,
    antutu: { total: 2748900, cpu: 615800, gpu: 1189500, mem: 504200, ux: 439400 },
    accentHex: '#4F46E5',
  },
  {
    id: 'galaxy-s25-ultra',
    name: 'Samsung Galaxy S25 Ultra',
    brand: 'Samsung',
    chipset: 'Snapdragon 8 Elite for Galaxy',
    gpu: 'Adreno 830 OC',
    ramGb: 12,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2025,
    antutu: { total: 2685300, cpu: 618400, gpu: 1164200, mem: 472500, ux: 430200 },
    accentHex: '#2563EB',
  },
  {
    id: 'xiaomi-15-ultra',
    name: 'Xiaomi 15 Ultra',
    brand: 'Xiaomi',
    chipset: 'Snapdragon 8 Elite',
    gpu: 'Adreno 830',
    ramGb: 16,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2025,
    antutu: { total: 2642100, cpu: 604500, gpu: 1142800, mem: 468900, ux: 425900 },
    accentHex: '#6366F1',
  },
  {
    id: 'vivo-x200-pro',
    name: 'Vivo X200 Pro',
    brand: 'Vivo',
    chipset: 'Dimensity 9400',
    gpu: 'Immortalis-G925',
    ramGb: 16,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2025,
    antutu: { total: 2594600, cpu: 589200, gpu: 1138400, mem: 454100, ux: 412900 },
    accentHex: '#4338CA',
  },
  {
    id: 'redmagic-9s-pro',
    name: 'RedMagic 9S Pro',
    brand: 'RedMagic',
    chipset: 'Snapdragon 8 Gen 3 Leading',
    gpu: 'Adreno 750 OC',
    ramGb: 16,
    displayHz: 120,
    cooling: 'Active Fan',
    year: 2024,
    antutu: { total: 2184600, cpu: 478400, gpu: 924800, mem: 418200, ux: 363200 },
    accentHex: '#7C3AED',
  },
  {
    id: 'rog-phone-8-pro',
    name: 'ASUS ROG Phone 8 Pro',
    brand: 'ASUS',
    chipset: 'Snapdragon 8 Gen 3',
    gpu: 'Adreno 750',
    ramGb: 16,
    displayHz: 165,
    cooling: 'Active Fan',
    year: 2024,
    antutu: { total: 2142300, cpu: 471200, gpu: 904500, mem: 410400, ux: 356200 },
    accentHex: '#6D28D9',
  },
  {
    id: 'iqoo-12',
    name: 'iQOO 12',
    brand: 'iQOO',
    chipset: 'Snapdragon 8 Gen 3',
    gpu: 'Adreno 750',
    ramGb: 12,
    displayHz: 144,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 2088500, cpu: 459100, gpu: 886400, mem: 396800, ux: 346200 },
    accentHex: '#2563EB',
  },
  {
    id: 'oneplus-12',
    name: 'OnePlus 12',
    brand: 'OnePlus',
    chipset: 'Snapdragon 8 Gen 3',
    gpu: 'Adreno 750',
    ramGb: 16,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 2054200, cpu: 452300, gpu: 874100, mem: 388500, ux: 339300 },
    accentHex: '#3B82F6',
  },
  {
    id: 'xiaomi-14-ultra',
    name: 'Xiaomi 14 Ultra',
    brand: 'Xiaomi',
    chipset: 'Snapdragon 8 Gen 3',
    gpu: 'Adreno 750',
    ramGb: 16,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 2018900, cpu: 446200, gpu: 856900, mem: 381200, ux: 334600 },
    accentHex: '#4F46E5',
  },
  {
    id: 'galaxy-s24-ultra',
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    chipset: 'Snapdragon 8 Gen 3 for Galaxy',
    gpu: 'Adreno 750',
    ramGb: 12,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 1962400, cpu: 448100, gpu: 816500, mem: 369800, ux: 328000 },
    accentHex: '#2563EB',
  },
  {
    id: 'iphone-16-pro-max',
    name: 'iPhone 16 Pro Max',
    brand: 'Apple',
    chipset: 'Apple A18 Pro',
    gpu: 'Apple 6-Core GPU',
    ramGb: 8,
    displayHz: 120,
    cooling: 'Graphite Pad',
    year: 2024,
    antutu: { total: 1842600, cpu: 456400, gpu: 742800, mem: 312400, ux: 331000 },
    accentHex: '#6366F1',
  },
  {
    id: 'poco-f6-pro',
    name: 'POCO F6 Pro',
    brand: 'POCO',
    chipset: 'Snapdragon 8 Gen 2',
    gpu: 'Adreno 740',
    ramGb: 12,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 1642800, cpu: 382400, gpu: 618200, mem: 342100, ux: 300100 },
    accentHex: '#7C3AED',
  },
  {
    id: 'realme-gt-6',
    name: 'Realme GT 6',
    brand: 'Realme',
    chipset: 'Snapdragon 8s Gen 3',
    gpu: 'Adreno 735',
    ramGb: 12,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 1548200, cpu: 374600, gpu: 558400, mem: 326800, ux: 288400 },
    accentHex: '#2563EB',
  },
  {
    id: 'poco-f6',
    name: 'POCO F6',
    brand: 'POCO',
    chipset: 'Snapdragon 8s Gen 3',
    gpu: 'Adreno 735',
    ramGb: 12,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 1512900, cpu: 368200, gpu: 544900, mem: 318400, ux: 281400 },
    accentHex: '#6D28D9',
  },
  {
    id: 'poco-x6-pro',
    name: 'POCO X6 Pro',
    brand: 'POCO',
    chipset: 'Dimensity 8300 Ultra',
    gpu: 'Mali-G615 MC6',
    ramGb: 12,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 1418500, cpu: 329400, gpu: 534200, mem: 298600, ux: 256300 },
    accentHex: '#4F46E5',
  },
  {
    id: 'nothing-phone-2',
    name: 'Nothing Phone (2)',
    brand: 'Nothing',
    chipset: 'Snapdragon 8+ Gen 1',
    gpu: 'Adreno 730',
    ramGb: 12,
    displayHz: 120,
    cooling: 'Graphite Pad',
    year: 2023,
    antutu: { total: 1246800, cpu: 294500, gpu: 458900, mem: 262100, ux: 231300 },
    accentHex: '#3B82F6',
  },
  {
    id: 'google-pixel-9-pro',
    name: 'Google Pixel 9 Pro',
    brand: 'Google',
    chipset: 'Google Tensor G4',
    gpu: 'Mali-G715 MC7',
    ramGb: 16,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 1186400, cpu: 318200, gpu: 386400, mem: 248600, ux: 233200 },
    accentHex: '#2563EB',
  },
  {
    id: 'poco-f5',
    name: 'POCO F5',
    brand: 'POCO',
    chipset: 'Snapdragon 7+ Gen 2',
    gpu: 'Adreno 725',
    ramGb: 12,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2023,
    antutu: { total: 1134200, cpu: 288400, gpu: 404600, mem: 234800, ux: 206400 },
    accentHex: '#7C3AED',
  },
  {
    id: 'infinix-gt-20-pro',
    name: 'Infinix GT 20 Pro',
    brand: 'Infinix',
    chipset: 'Dimensity 8200 Ultimate',
    gpu: 'Mali-G610 MC6',
    ramGb: 12,
    displayHz: 144,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 942600, cpu: 248100, gpu: 312400, mem: 204200, ux: 177900 },
    accentHex: '#4338CA',
  },
  {
    id: 'redmi-note-13-pro-plus',
    name: 'Redmi Note 13 Pro+',
    brand: 'Redmi',
    chipset: 'Dimensity 7200 Ultra',
    gpu: 'Mali-G610 MC4',
    ramGb: 12,
    displayHz: 120,
    cooling: 'Graphite Pad',
    year: 2024,
    antutu: { total: 764500, cpu: 214200, gpu: 196800, mem: 184100, ux: 169400 },
    accentHex: '#6366F1',
  },
  {
    id: 'galaxy-a55',
    name: 'Samsung Galaxy A55 5G',
    brand: 'Samsung',
    chipset: 'Exynos 1480',
    gpu: 'Xclipse 530',
    ramGb: 8,
    displayHz: 120,
    cooling: 'Vapor Chamber',
    year: 2024,
    antutu: { total: 726400, cpu: 208500, gpu: 182900, mem: 176200, ux: 158800 },
    accentHex: '#2563EB',
  },
];

export const GTA_PORTS: GtaPortPackage[] = [
  {
    id: 'gta-v-lite-20gb',
    tier: 'lite',
    name: 'GTA V Legacy Lite (19.4 GB)',
    sizeLabel: '19.4 GB',
    sizeGb: 19.4,
    priceBdt: 150,
    minAnTuTu: 700000,
    minRamGb: 6,
    fpsTarget: '40–55 FPS',
    resolution: '720p Dynamic',
    summary:
      'Compressed textures and trimmed radio stations tuned for mid-range Snapdragon and Dimensity phones with fast storage extraction.',
    highlights: [
      'Optimized for 6–8 GB RAM devices',
      'Pre-tuned Winlator & Mobox DXVK config',
      'Resumable 4-part archive on 1DM / ADM',
    ],
    sha256: '8f4c12a9...e31b',
    resumable: true,
  },
  {
    id: 'gta-v-mid-35gb',
    tier: 'mid',
    name: 'GTA V 35 GB',
    sizeLabel: '35 GB',
    sizeGb: 35,
    priceBdt: 200,
    minAnTuTu: 1250000,
    minRamGb: 8,
    fpsTarget: '50–65 FPS',
    resolution: '900p Sharp',
    summary:
      'Most popular GTA V 35 GB full-story edition retaining high-resolution city geometry, full cutscenes, and ready for HyperionV Graphics Mod Special.',
    highlights: [
      'Full mission campaign + Free Roam (৳200)',
      'Turnip Adreno driver profile pre-loaded',
      'HyperionV Graphics Mod Special compatible',
    ],
    sha256: '4a91d7c0...91f2',
    resumable: true,
  },
  {
    id: 'gta-v-ultimate-66gb',
    tier: 'ultimate',
    name: 'GTA V 64 GB',
    sizeLabel: '64 GB',
    sizeGb: 64,
    priceBdt: 250,
    minAnTuTu: 1800000,
    minRamGb: 12,
    fpsTarget: '60–90 FPS',
    resolution: '1080p Native',
    summary:
      'Uncompressed 64 GB flagship archive with complete audio banks, HD vehicle models, and full HyperionV Ultra ray-traced reflection support.',
    highlights: [
      'Uncompressed 64 GB HD assets + all DLC cars (৳250)',
      'HyperionV Graphics Mod Special & Extra RPF ready',
      '1-on-1 remote setup tuning included',
    ],
    sha256: 'c72b89e4...50a7',
    resumable: true,
  },
];

export const FILE_VAULT_ITEMS: FileVaultItem[] = [
  {
    id: 'gta-v-mid-35gb',
    name: 'GTA_V_35GB_Official_SelfHost.7z',
    category: 'GTA V Ports',
    sizeGb: 35,
    sizeLabel: '35 GB',
    priceBdt: 200,
    version: 'v2026.2',
    node: 'SG-01 Direct',
    sha256: '4a91d7c0b812...91f2',
    description: 'Signature 35 GB build (৳200 / ২০০ টাকা) with crisp world textures and full campaign integrity.',
    compatibleWith: 'AnTuTu 1.25M+ · 8 GB RAM+',
  },
  {
    id: 'gta-v-ultimate-66gb',
    name: 'GTA_V_64GB_Full_Uncompressed_v2026.7z',
    category: 'GTA V Ports',
    sizeGb: 64,
    sizeLabel: '64 GB',
    priceBdt: 250,
    version: 'v2026.3',
    node: 'EU-02 Direct',
    sha256: 'c72b89e4f129...50a7',
    description: 'Complete uncompressed 64 GB archive (৳250 / ২৫০ টাকা) ready for Snapdragon 8 Gen 3 / 8 Elite.',
    compatibleWith: 'AnTuTu 1.8M+ · 12 GB RAM+',
  },
  {
    id: 'hyperionv-special-pack',
    name: 'HyperionV_Graphics_Mod_Special_Plus_Free_RPF.zip',
    category: 'Graphics Mods',
    sizeGb: 4.6,
    sizeLabel: '4.6 GB',
    priceBdt: 100,
    version: 'v4.5 Special',
    node: 'SG-01 Direct',
    sha256: '3e64bc21a904...11c8',
    description: 'Graphics Mod Special (৳100 / ১০০ টাকা) — Buy 1 Get 1 Free: includes Extra RPF pack free.',
    compatibleWith: 'GTA V 35 GB & 64 GB Builds',
  },
  {
    id: 'gta-v-lite-20gb',
    name: 'GTA_V_Legacy_Lite_19GB_SelfHost.7z',
    category: 'GTA V Ports',
    sizeGb: 19.4,
    sizeLabel: '19.4 GB',
    priceBdt: 150,
    version: 'v2026.2',
    node: 'SG-01 Direct',
    sha256: '8f4c12a9e041...e31b',
    description: 'Compact 19.4 GB playable build verified for zero missing DLL or audio stutters.',
    compatibleWith: 'AnTuTu 700K+ · 6 GB RAM+',
  },
  {
    id: 'turnip-adreno-v25',
    name: 'Mesa_Turnip_Adreno_7xx_8xx_Driver_Pack.zip',
    category: 'Drivers & Tools',
    sizeGb: 0.24,
    sizeLabel: '240 MB',
    priceBdt: 0,
    version: 'r25.1',
    node: 'SG-01 Direct',
    sha256: 'b102ef48c771...4a90',
    description: 'Curated Mesa Turnip Vulkan drivers eliminating texture flickering on Adreno GPUs.',
    compatibleWith: 'Adreno 725 / 735 / 740 / 750 / 830',
  },
  {
    id: 'winlator-pro-preset',
    name: 'Winlator_Frost_Niloy_60FPS_Container.wcp',
    category: 'Emulator Configs',
    sizeGb: 0.68,
    sizeLabel: '680 MB',
    priceBdt: 0,
    version: 'v8.1',
    node: 'SG-01 Direct',
    sha256: 'e559aa1209cd...8b33',
    description: 'Pre-configured Box64 + DXVK 2.4 container tuned for sustained thermal frame pacing.',
    compatibleWith: 'Android 12–15 · ARM64',
  },
  {
    id: 'savefile-100-modmenu',
    name: 'GTA_V_100Percent_Save_Plus_Menyoo.zip',
    category: 'Emulator Configs',
    sizeGb: 0.12,
    sizeLabel: '120 MB',
    priceBdt: 0,
    version: 'v2.9',
    node: 'SG-01 Direct',
    sha256: '7c310df844aa...2e11',
    description: 'Instant 100% map unlock, custom supercar spawner, and touch-controller mapping.',
    compatibleWith: 'All GTA V Legacy Ports',
  },
];

export const HYPERION_PRESETS: HyperionPreset[] = [
  {
    id: 'standard',
    name: 'Standard Vanilla',
    subtitle: 'Maximum FPS · Zero Shader Overhead',
    minAnTuTu: 700000,
    fpsImpact: '0% overhead (Baseline)',
    vramUsage: '2.4 GB VRAM',
    lightingProfile: 'Default daylight & matte road shading',
    reflectionQuality: 'Standard cubemaps',
    imageUrl: GENERATED_IMAGES.hyperionStandard,
    imageFilter: 'none',
  },
  {
    id: 'balanced',
    name: 'HyperionV Balanced',
    subtitle: 'Crisp Twilight Tone · 45–60 FPS Sweet Spot',
    minAnTuTu: 1250000,
    fpsImpact: '-6% to -9% FPS',
    vramUsage: '3.6 GB VRAM',
    lightingProfile: 'Enhanced atmospheric depth & color grading',
    reflectionQuality: 'Screen-space asphalt sheen',
    imageUrl: GENERATED_IMAGES.gtaShowcase,
    imageFilter: 'contrast(1.04) saturate(1.08)',
  },
  {
    id: 'ultra',
    name: 'HyperionV Ultra RT',
    subtitle: 'Mirror Wet Asphalt · Volumetric Night',
    minAnTuTu: 1850000,
    fpsImpact: '-14% to -18% FPS',
    vramUsage: '5.2 GB VRAM',
    lightingProfile: 'HDR volumetric twilight & neon reflections',
    reflectionQuality: 'High-precision wet specular + clearcoat',
    imageUrl: GENERATED_IMAGES.hyperionUltra,
    imageFilter: 'none',
  },
];
