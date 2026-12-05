import type { Category, Product, ProductAttributes } from '@/types'
import { parseProductAttributes } from '@/utils/product'

const categoryLabels: Record<string, string> = {
  mac: 'Mac',
  iphone: 'iPhone',
  ipad: 'iPad',
  'apple-watch': 'Apple Watch',
  'airpods-audio': 'AirPods & Audio',
  samsung: 'Samsung',
  accessoires: 'Accessories',
}

const categoryDescriptions: Record<string, string> = {
  mac: 'MacBook Air, MacBook Pro, Mac mini, and Apple displays.',
  iphone: 'The official iPhone lineup, backed by warranty in Morocco.',
  ipad: 'iPad Pro, iPad Air, and Apple tablets.',
  'apple-watch': 'Apple Watch Series 10, Ultra 2, and SE models.',
  'airpods-audio': 'Wireless Apple earbuds and headphones.',
  samsung: 'Premium Samsung Galaxy smartphones.',
  accessoires: 'Keyboards, mice, MagSafe chargers, and official accessories.',
}

const productTitles: Record<string, string> = {
  'APL-IP16PM-256': 'iPhone 16 Pro Max (256GB)',
  'APL-IP16P-128': 'iPhone 16 Pro (128GB)',
  'APL-IP16-128': 'iPhone 16 (128GB)',
  'APL-IP16PL-256': 'iPhone 16 Plus (256GB)',
  'APL-MBA13-M3': 'MacBook Air 13-inch (M3, 16GB, 256GB)',
  'APL-MBA15-M3': 'MacBook Air 15-inch (M3, 16GB, 512GB)',
  'APL-MBP14-M4': 'MacBook Pro 14-inch (M4, 16GB, 512GB)',
  'APL-MMINI-M4': 'Mac mini (M4, 16GB, 256GB)',
  'APL-STD27-5K': 'Apple Studio Display 27-inch 5K Retina',
  'APL-IPADP11-M4': 'iPad Pro 11-inch (M4, Wi-Fi, 256GB)',
  'APL-IPADP13-M4': 'iPad Pro 13-inch (M4, Wi-Fi, 512GB)',
  'APL-AWS10-46': 'Apple Watch Series 10 GPS (46mm)',
  'APL-AWU2-49': 'Apple Watch Ultra 2 Titanium (49mm)',
  'APL-APP2-USBC': 'AirPods Pro 2 (USB-C MagSafe Case)',
  'APL-APM-USBC': 'AirPods Max (USB-C)',
  'SAM-S25U-256': 'Samsung Galaxy S25 Ultra (256GB)',
  'APL-MK-TID': 'Magic Keyboard with Touch ID (USB-C)',
  'APL-CHRG-20W': 'Apple 20W USB-C Power Adapter',
  'APL-MAGSAFE': 'Apple MagSafe Charger (USB-C, 1m)',
  'APL-MMOUSE': 'Magic Mouse (USB-C)',
  'APL-PENCIL-PRO': 'Apple Pencil Pro',
  'APL-IPADAIR11-M2': 'iPad Air 11-inch (M2, 128GB)',
  'SAM-ZFOLD6-256': 'Samsung Galaxy Z Fold6 (256GB)',
}

const productDescriptions: Record<string, string> = {
  'VER-IP17PM': 'A brilliant 6.9-inch display and advanced camera system make iPhone 17 Pro Max a standout for capturing detail, enjoying films, and staying productive throughout the day.',
  'VER-IP17PRO': 'iPhone 17 Pro brings powerful performance and a versatile pro camera system together in a refined design made for everyday creativity.',
  'VER-IP17': 'A vivid display, fast performance, and capable cameras make iPhone 17 a dependable companion for work, photography, and everything in between.',
  'VER-IP18PRO': 'iPhone 18 Pro pairs a striking display with advanced imaging and responsive performance for a premium everyday experience.',
  'VER-MACNEO': 'MacBook Neo brings the simplicity of Mac to a fresh, portable design. Enjoy a crisp display, all-day versatility, and the smooth performance you need for study, work, and creative projects.',
  'VER-MBA13M5': 'Light enough to take anywhere and powerful enough for demanding days, MacBook Air 13-inch with M5 pairs a stunning Liquid Retina display with quiet, responsive performance.',
  'VER-AIRPODS5': 'AirPods 5 deliver clear, balanced sound in a lightweight design, with effortless pairing and a comfortable fit for music, calls, and podcasts.',
  'VER-AIRPODSPRO3': 'AirPods Pro 3 combine immersive sound, active noise cancellation, and a secure in-ear fit to keep your listening focused wherever the day takes you.',
  'APL-IP16PM-256': 'A vivid 6.9-inch Super Retina XDR display meets the A18 Pro chip in a Grade 5 titanium design. Record Dolby Vision video at up to 4K and 120 fps, and bring more detail to the moments that matter.',
  'APL-IP16P-128': 'Built from titanium and powered by A18 Pro, iPhone 16 Pro pairs Camera Control with a 48MP pro camera system for confident everyday photography and video.',
  'APL-IP16-128': 'A bright 6.1-inch Super Retina XDR display, the A18 chip, and a 48MP Fusion dual-camera system make this a capable companion for work, creativity, and everyday life.',
  'APL-IP16PL-256': 'Enjoy a spacious 6.7-inch Super Retina XDR display with the A18 chip, Camera Control, and fast MagSafe charging in a larger iPhone design.',
  'APL-MBA13-M3': 'Light, quiet, and ready to move with you. The 13.6-inch Liquid Retina display, Apple M3 chip, 16GB unified memory, and up to 18 hours of battery life support a full day of work and creativity.',
  'APL-MBA15-M3': 'A generous 15.3-inch Liquid Retina display brings your work into focus, while the M3 chip, 16GB unified memory, and 512GB SSD keep your everyday setup responsive and spacious.',
  'APL-MBP14-M4': 'A 14.2-inch Liquid Retina XDR display with ProMotion meets the Apple M4 chip. Thunderbolt 4, HDMI, and an SDXC slot make it ready for a flexible creative workspace.',
  'APL-MMINI-M4': 'A compact desktop with Apple M4 performance, 16GB unified memory, and 256GB SSD storage. Front USB-C and rear Thunderbolt ports make it easy to connect your essentials.',
  'APL-STD27-5K': 'A 27-inch 5K Retina display brings exceptional detail to your desk, with 600 nits of brightness, a 12MP camera with Center Stage, and a six-speaker sound system.',
  'APL-IPADP11-M4': 'The remarkably thin 11-inch iPad Pro pairs an Ultra Retina XDR OLED display with the Apple M4 chip for a powerful, flexible canvas for work and creativity.',
  'APL-IPADP13-M4': 'A brilliant 13-inch Ultra Retina XDR OLED display and Apple M4 performance create an expansive workspace in an exceptionally thin design.',
  'APL-AWS10-46': 'A refined, thinner case surrounds a bright wide-angle OLED display. Advanced health tracking and fast charging make it a thoughtful companion throughout the day.',
  'APL-AWU2-49': 'Built from aerospace-grade titanium with a 3,000-nit display, 100-metre water resistance, dual-frequency GPS, and up to 72 hours in low-power mode.',
  'APL-APP2-USBC': 'Active Noise Cancellation, Adaptive Audio, and the H2 chip create an immersive listening experience. The USB-C MagSafe case adds convenient charging and IP54 resistance.',
  'APL-APM-USBC': 'A high-fidelity over-ear design brings Active Noise Cancellation and personalized Spatial Audio together for a deeply immersive listening experience.',
  'SAM-S25U-256': 'A titanium frame, built-in S Pen, Snapdragon 8 Elite processor, and 200MP main camera make Galaxy S25 Ultra a powerful tool for creating and getting things done.',
  'APL-MK-TID': 'A wireless Apple keyboard with a numeric keypad, Touch ID, and a braided USB-C cable, designed for a clean, comfortable desktop setup.',
  'APL-CHRG-20W': 'A compact 20W USB-C power adapter for fast charging compatible iPhone, iPad, and AirPods devices.',
  'APL-MAGSAFE': 'Fast wireless charging up to 25W pairs with precise magnetic alignment for a simple, reliable charging experience with compatible iPhone and AirPods.',
  'APL-MMOUSE': 'A rechargeable wireless mouse with a Multi-Touch surface, bringing smooth gesture control to Mac and iPad.',
  'APL-PENCIL-PRO': 'A precise creative tool for compatible iPad models, with barrel roll, squeeze, and haptic feedback for a more natural way to draw and take notes.',
  'APL-IPADAIR11-M2': 'A vivid 11-inch Liquid Retina display, Apple M2 performance, and a landscape front camera make iPad Air a versatile companion for work, learning, and entertainment.',
  'SAM-ZFOLD6-256': 'A 7.6-inch AMOLED foldable display opens up room for multitasking, backed by Galaxy AI and an Armor Aluminum frame in a refined pocketable design.',
}

const attributeLabels: Record<string, string> = {
  écran: 'Display',
  '??cran': 'Display',
  ecran: 'Display',
  puce: 'Chip',
  stockage: 'Storage',
  finition: 'Finish',
  mémoire: 'Memory',
  'm??moire': 'Memory',
  memoire: 'Memory',
  processeur: 'Processor',
  caméra: 'Camera',
  'cam??ra': 'Camera',
  boîtier: 'Case',
  'bo??tier': 'Case',
  étanchéité: 'Water resistance',
  '??tanch??it??': 'Water resistance',
  autonomie: 'Battery life',
  luminosité: 'Brightness',
  'luminosit??': 'Brightness',
  capteurs: 'Sensors',
  résolution: 'Resolution',
  'r??solution': 'Resolution',
  connectique: 'Connectivity',
  'connectivit??': 'Connectivity',
  connectivite: 'Connectivity',
  sécurité: 'Security',
  's??curit??': 'Security',
  port: 'Port',
  compatibilité: 'Compatibility',
  'compatibilit??': 'Compatibility',
  compatibilite: 'Compatibility',
  matériaux: 'Materials',
  'mat??riaux': 'Materials',
  puissance: 'Power',
  connecteur: 'Connector',
  indice: 'Rating',
  '??paisseur': 'Thickness',
  disposition: 'Layout',
  transducteur: 'Driver',
  longueur: 'Length',
  surface: 'Surface',
  couleur: 'Color',
  fixation: 'Mounting',
  retour: 'Feedback',
  format: 'Format',
  audio: 'Audio',
  ram: 'Memory',
}

const translatedValues: Record<string, string> = {
  'Titane Sable': 'Desert Titanium',
  'Titane Noir': 'Black Titanium',
  Outremer: 'Ultramarine',
  Sarcelle: 'Teal',
  '16 Go unifiée': '16GB unified memory',
  '16 Go unifi??e': '16GB unified memory',
}

function translateSpecification(value: string | number | boolean | null): string {
  if (typeof value !== 'string') return String(value ?? '')
  if (translatedValues[value]) return translatedValues[value]
  return value
    .replace(/(\d+(?:[,.]\d+)?)\s*pouces?/gi, '$1-inch')
    .replace(/(\d+(?:[,.]\d+)?)\s*Go\b/g, '$1GB')
    .replace(/\bGo\b/g, 'GB')
    .replace(/\bunifi.{1,2}e\b/gi, 'unified')
    .replace(/Jusqu'.{2}/gi, 'Up to')
    .replace(/m\?\?tres/gi, 'meters')
    .replace(/mètres/gi, 'meters')
    .replace(/\bMpx\b/gi, 'MP')
    .replace(/\bnoires\b/gi, 'black')
    .replace(/Profondeur/gi, 'Depth')
    .replace(/Temp(?:érature|\?\?rature)/gi, 'Temperature')
    .replace(/Aluminium anodis(?:é|\?\?)/gi, 'Anodized aluminum')
    .replace(/Dynamique Apple/gi, 'Apple dynamic')
    .replace(/Magnetique/gi, 'Magnetic')
    .replace(/\bTitane\b/g, 'Titanium')
    .replace(/\bNoir\b/g, 'Black')
    .replace(/\bArgent\b/g, 'Silver')
    .replace(/\bBlanc\b/g, 'White')
    .replace(/\bBleu\b/g, 'Blue')
    .replace(/\bRose\b/g, 'Pink')
    .replace(/\bJusqu'à\b/g, 'Up to')
    .replace(/\bheures\b/g, 'hours')
    .replace(/\bheure\b/g, 'hour')
    .replace(/\bÉcran\b/g, 'Display')
}

export function getCategoryLabel(category?: Pick<Category, 'slug' | 'name'> | null): string {
  if (!category) return ''
  return categoryLabels[category.slug.toLowerCase()] ?? category.name
}

export function getCategoryDescription(
  category?: Pick<Category, 'slug' | 'description'> | null
): string {
  if (!category) return ''
  return categoryDescriptions[category.slug.toLowerCase()] ?? category.description ?? ''
}

export function getProductTitle(product: Pick<Product, 'sku' | 'name'>): string {
  if (productTitles[product.sku]) return productTitles[product.sku]
  return product.name
    .replace(/\bGo\b/g, 'GB')
    .replace(/\bpouces?\b/gi, 'inch')
    .replace(/\bavec\b/gi, 'with')
    .replace(/\bAccessoires\b/gi, 'Accessories')
    .replace(/\bChargeur Apple\b/gi, 'Apple Charger')
    .replace(/\bAdaptateur Secteur Apple\b/gi, 'Apple Power Adapter')
}

export function getProductDescription(product: Product): string {
  return productDescriptions[product.sku] ??
    `A considered addition to your setup, selected for its distinctive design and everyday usefulness. Review the verified specifications below to see how ${getProductTitle(product)} fits your routine.`
}

export function getEnglishAttributes(raw: Product['attributes']): ProductAttributes | null {
  const attributes = parseProductAttributes(raw)
  if (!attributes) return null
  return Object.fromEntries(
    Object.entries(attributes).map(([key, value]) => [
      attributeLabels[key.toLowerCase()] ?? key.replace(/_/g, ' '),
      translateSpecification(value),
    ])
  )
}
