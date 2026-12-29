import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";

const prisma = new PrismaClient();

type VariantSeed = {
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  price?: number;
  stock: number;
};

type ProductSeed = {
  categorySlug: string;
  slug: string;
  name: string;
  basePrice: number;
  isFeatured: boolean;
  description: string;
  materialCare: string;
  variants: VariantSeed[];
};

const CATEGORIES = [
  {
    slug: "cardigan-rajut",
    name: "Cardigan Rajut",
    description: "Cardigan rajut lembut bergaya Korean feminine untuk layering kampus dan hangout.",
    imageUrl: "/images/categories/cardigan-rajut.jpg",
    sortOrder: 1,
  },
  {
    slug: "sweater-pullover",
    name: "Sweater & Pullover",
    description: "Sweater rajut hangat dengan potongan relaxed yang nyaman dipakai seharian.",
    imageUrl: "/images/categories/sweater-pullover.jpg",
    sortOrder: 2,
  },
  {
    slug: "knit-vest",
    name: "Knit Vest",
    description: "Rompi rajut manis untuk dipadukan dengan kemeja putih atau blus feminin.",
    imageUrl: "/images/categories/knit-vest.jpg",
    sortOrder: 3,
  },
  {
    slug: "knit-top-camisole",
    name: "Knit Top & Camisole",
    description: "Atasan rajut ringan dan camisole ribbed yang cocok untuk cuaca tropis.",
    imageUrl: "/images/categories/knit-top-camisole.jpg",
    sortOrder: 4,
  },
  {
    slug: "knit-skirt-dress",
    name: "Knit Skirt & Dress",
    description: "Rok dan dress rajut berstruktur jatuh rapi untuk tampilan anggun.",
    imageUrl: "/images/categories/knit-skirt-dress.jpg",
    sortOrder: 5,
  },
  {
    slug: "knit-set-accessories",
    name: "Knit Set & Accessories",
    description: "Setelan twin-set serasi serta syal dan beret rajut bernuansa coquette.",
    imageUrl: "/images/categories/knit-set-accessories.jpg",
    sortOrder: 6,
  },
];

// 28 Produk Dummy & 76 SKU Varian (termasuk 4 stok tipis <=5 dan 2 stok 0)
const PRODUCTS: ProductSeed[] = [
  // A. Cardigan Rajut (6 produk = 16 SKU)
  {
    categorySlug: "cardigan-rajut",
    slug: "claire-ribbon-knit-cardigan",
    name: "Claire Ribbon Knit Cardigan",
    basePrice: 199000,
    isFeatured: true,
    description: "Cardigan rajut halus dengan detail pita coquette di bagian depan, cocok untuk tampilan kampus yang manis.",
    materialCare: "100% Cotton-Acrylic Blend. Cuci tangan dengan air dingin, jemur mendatar.",
    variants: [
      { sku: "HLN-CRD-01-DRS-S", colorName: "Dusty Rose", colorHex: "#C97B8D", size: "S", stock: 18 },
      { sku: "HLN-CRD-01-CRM-M", colorName: "Cream", colorHex: "#F5EDE4", size: "M", stock: 14 },
      { sku: "HLN-CRD-01-ESP-L", colorName: "Espresso", colorHex: "#4A3538", size: "L", stock: 4 },
    ],
  },
  {
    categorySlug: "cardigan-rajut",
    slug: "soyeon-cropped-cable-cardigan",
    name: "Soyeon Cropped Cable Cardigan",
    basePrice: 215000,
    isFeatured: true,
    description: "Cardigan cropped bertekstur cable knit klasik ala eonni Korea dengan kancing senada.",
    materialCare: "Premium Soft Acrylic Knit. Hindari pemutih dan mesin pengering.",
    variants: [
      { sku: "HLN-CRD-02-BLT-S", colorName: "Ballet Pink", colorHex: "#F3D8DF", size: "S", stock: 12 },
      { sku: "HLN-CRD-02-BLT-M", colorName: "Ballet Pink", colorHex: "#F3D8DF", size: "M", stock: 16 },
      { sku: "HLN-CRD-02-OAT-L", colorName: "Oatmeal", colorHex: "#DDD0C4", size: "L", stock: 0 },
    ],
  },
  {
    categorySlug: "cardigan-rajut",
    slug: "hana-pearl-button-cardigan",
    name: "Hana Pearl Button Cardigan",
    basePrice: 229000,
    isFeatured: false,
    description: "Cardigan elegan dengan kancing mutiara sintetis dan rajutan rapat yang tidak menerawang.",
    materialCare: "Viscose Nylon Knit. Cuci lembut dengan kantong laundry.",
    variants: [
      { sku: "HLN-CRD-03-IVR-M", colorName: "Ivory", colorHex: "#FFFBF8", size: "M", stock: 15 },
      { sku: "HLN-CRD-03-SGE-L", colorName: "Sage Mist", colorHex: "#C5D1C8", size: "L", stock: 11 },
      { sku: "HLN-CRD-03-LLC-XL", colorName: "Lilac", colorHex: "#D8CFE6", size: "XL", stock: 9 },
    ],
  },
  {
    categorySlug: "cardigan-rajut",
    slug: "minji-argyle-oversized-cardigan",
    name: "Minji Argyle Oversized Cardigan",
    basePrice: 249000,
    isFeatured: true,
    description: "Cardigan oversized bermotif argyle lembut untuk gaya layering santai di ruangan ber-AC.",
    materialCare: "Chunky Cotton Knit. Jangan digantung saat basah.",
    variants: [
      { sku: "HLN-CRD-04-MCH-ALL", colorName: "Mocha", colorHex: "#9C7E70", size: "All Size", stock: 20 },
      { sku: "HLN-CRD-04-CRM-ALL", colorName: "Cream", colorHex: "#F5EDE4", size: "All Size", stock: 13 },
    ],
  },
  {
    categorySlug: "cardigan-rajut",
    slug: "yuna-waffle-pocket-cardigan",
    name: "Yuna Waffle Pocket Cardigan",
    basePrice: 185000,
    isFeatured: false,
    description: "Cardigan rajut motif waffle dengan saku tempel fungsional di kedua sisi.",
    materialCare: "Combed Cotton Knit. Setrika suhu rendah dengan kain pelapis.",
    variants: [
      { sku: "HLN-CRD-05-BLS-S", colorName: "Blush", colorHex: "#F4C8D0", size: "S", stock: 19 },
      { sku: "HLN-CRD-05-BTR-M", colorName: "Butter", colorHex: "#F6E8C6", size: "M", stock: 12 },
      { sku: "HLN-CRD-05-CHR-L", colorName: "Charcoal", colorHex: "#4B4648", size: "L", stock: 10 },
    ],
  },
  {
    categorySlug: "cardigan-rajut",
    slug: "elodie-lace-trim-cardigan",
    name: "Elodie Lace Trim Cardigan",
    basePrice: 235000,
    isFeatured: false,
    description: "Cardigan bergaya coquette dengan aksen renda tipis di kerah dan manset.",
    materialCare: "Fine Modal Knit. Cuci tangan terpisah.",
    variants: [
      { sku: "HLN-CRD-06-RSW-S", colorName: "Rosewater", colorHex: "#E6B8C3", size: "S", stock: 14 },
      { sku: "HLN-CRD-06-SNW-M", colorName: "Snow", colorHex: "#FAF7F5", size: "M", stock: 3 },
    ],
  },

  // B. Sweater & Pullover (5 produk = 13 SKU)
  {
    categorySlug: "sweater-pullover",
    slug: "seoul-soft-mohair-sweater",
    name: "Seoul Soft Mohair Sweater",
    basePrice: 225000,
    isFeatured: true,
    description: "Sweater berbulu halus ala mohair yang ringan, hangat, dan tidak gatal di kulit.",
    materialCare: "Faux Mohair Acrylic Blend. Cuci tangan dingin.",
    variants: [
      { sku: "HLN-SWT-07-DRS-S", colorName: "Dusty Rose", colorHex: "#C97B8D", size: "S", stock: 17 },
      { sku: "HLN-SWT-07-DRS-M", colorName: "Dusty Rose", colorHex: "#C97B8D", size: "M", stock: 12 },
      { sku: "HLN-SWT-07-IVR-L", colorName: "Ivory", colorHex: "#FFFBF8", size: "L", stock: 15 },
    ],
  },
  {
    categorySlug: "sweater-pullover",
    slug: "momo-striped-sailor-pullover",
    name: "Momo Striped Sailor Pullover",
    basePrice: 195000,
    isFeatured: false,
    description: "Pullover rajut bergaris horizontal dengan kerah sailor yang memberi kesan youthful.",
    materialCare: "100% Cotton Knit. Jemur di tempat teduh.",
    variants: [
      { sku: "HLN-SWT-08-NVC-M", colorName: "Navy Cream", colorHex: "#3B465E", size: "M", stock: 22 },
      { sku: "HLN-SWT-08-CCC-L", colorName: "Cocoa Cream", colorHex: "#7D6258", size: "L", stock: 14 },
    ],
  },
  {
    categorySlug: "sweater-pullover",
    slug: "chloe-off-shoulder-knit-sweater",
    name: "Chloe Off-Shoulder Knit Sweater",
    basePrice: 209000,
    isFeatured: true,
    description: "Sweater model sabrina/off-shoulder yang manis untuk acara kafe atau kencan akhir pekan.",
    materialCare: "Ribbed Viscose Knit. Lipat rapi saat disimpan.",
    variants: [
      { sku: "HLN-SWT-09-BLT-S", colorName: "Ballet Pink", colorHex: "#F3D8DF", size: "S", stock: 16 },
      { sku: "HLN-SWT-09-ASH-M", colorName: "Ash Grey", colorHex: "#B8B3B5", size: "M", stock: 11 },
      { sku: "HLN-SWT-09-ESP-L", colorName: "Espresso", colorHex: "#4A3538", size: "L", stock: 9 },
    ],
  },
  {
    categorySlug: "sweater-pullover",
    slug: "ara-cable-turtleneck-pullover",
    name: "Ara Cable Turtleneck Pullover",
    basePrice: 245000,
    isFeatured: false,
    description: "Sweater turtleneck dengan pola kepang tebal yang rapi dan siluet santai.",
    materialCare: "Heavy Acrylic Wool-Touch. Cuci lembut suhu dingin.",
    variants: [
      { sku: "HLN-SWT-10-OAT-M", colorName: "Oatmeal", colorHex: "#DDD0C4", size: "M", stock: 13 },
      { sku: "HLN-SWT-10-CRM-L", colorName: "Caramel", colorHex: "#B88B6E", size: "L", stock: 10 },
      { sku: "HLN-SWT-10-CRM-XL", colorName: "Caramel", colorHex: "#B88B6E", size: "XL", stock: 8 },
    ],
  },
  {
    categorySlug: "sweater-pullover",
    slug: "sora-puff-sleeve-knit-jumper",
    name: "Sora Puff Sleeve Knit Jumper",
    basePrice: 189000,
    isFeatured: false,
    description: "Jumper rajut lengan balon lembut yang memberi siluet bahu feminin.",
    materialCare: "Soft Cotton Blend. Jangan diperas terlalu kuat.",
    variants: [
      { sku: "HLN-SWT-11-PCH-S", colorName: "Peach Milk", colorHex: "#F7D8CE", size: "S", stock: 18 },
      { sku: "HLN-SWT-11-CRM-M", colorName: "Cream", colorHex: "#F5EDE4", size: "M", stock: 15 },
    ],
  },

  // C. Knit Vest (5 produk = 14 SKU)
  {
    categorySlug: "knit-vest",
    slug: "haeun-bow-tie-knit-vest",
    name: "Haeun Bow-Tie Knit Vest",
    basePrice: 149000,
    isFeatured: true,
    description: "Rompi rajut dengan tali pita samping yang bisa disesuaikan, sangat populer untuk outfit kuliah.",
    materialCare: "Breathable Cotton Knit. Cuci tangan dengan deterjen lembut.",
    variants: [
      { sku: "HLN-VST-12-CRM-S", colorName: "Cream", colorHex: "#F5EDE4", size: "S", stock: 21 },
      { sku: "HLN-VST-12-DRS-M", colorName: "Dusty Rose", colorHex: "#C97B8D", size: "M", stock: 17 },
      { sku: "HLN-VST-12-ESP-L", colorName: "Espresso", colorHex: "#4A3538", size: "L", stock: 12 },
    ],
  },
  {
    categorySlug: "knit-vest",
    slug: "jinny-vneck-campus-vest",
    name: "Jinny V-Neck Campus Vest",
    basePrice: 139000,
    isFeatured: false,
    description: "Rompi rajut kerah V klasik dengan list kontras di bagian leher dan pinggang.",
    materialCare: "Acrylic Cotton Blend. Setrika uap ringan.",
    variants: [
      { sku: "HLN-VST-13-OAT-M", colorName: "Oatmeal", colorHex: "#DDD0C4", size: "M", stock: 24 },
      { sku: "HLN-VST-13-NVY-L", colorName: "Navy", colorHex: "#3B465E", size: "L", stock: 15 },
      { sku: "HLN-VST-13-NVY-XL", colorName: "Navy", colorHex: "#3B465E", size: "XL", stock: 5 },
    ],
  },
  {
    categorySlug: "knit-vest",
    slug: "bella-jacquard-flower-vest",
    name: "Bella Jacquard Flower Vest",
    basePrice: 159000,
    isFeatured: false,
    description: "Rompi rajut jacquard motif bunga daisy pastel yang ceria dan manis.",
    materialCare: "Jacquard Knit Cotton. Cuci terbalik.",
    variants: [
      { sku: "HLN-VST-14-BPK-ALL", colorName: "Baby Pink", colorHex: "#F3D8DF", size: "All Size", stock: 19 },
      { sku: "HLN-VST-14-SKY-ALL", colorName: "Sky Blue", colorHex: "#C8DAE8", size: "All Size", stock: 14 },
    ],
  },
  {
    categorySlug: "knit-vest",
    slug: "nari-ribbed-cropped-vest",
    name: "Nari Ribbed Cropped Vest",
    basePrice: 129000,
    isFeatured: false,
    description: "Rompi rajut bertekstur rib potongan cropped yang mudah dipadukan dengan rok high-waist.",
    materialCare: "Stretch Ribbed Knit. Jemur mendatar.",
    variants: [
      { sku: "HLN-VST-15-IVR-S", colorName: "Ivory", colorHex: "#FFFBF8", size: "S", stock: 20 },
      { sku: "HLN-VST-15-MCH-M", colorName: "Mocha", colorHex: "#9C7E70", size: "M", stock: 16 },
      { sku: "HLN-VST-15-BLK-L", colorName: "Black", colorHex: "#2F2628", size: "L", stock: 13 },
    ],
  },
  {
    categorySlug: "knit-vest",
    slug: "irene-tweed-look-knit-vest",
    name: "Irene Tweed-Look Knit Vest",
    basePrice: 175000,
    isFeatured: false,
    description: "Rompi rajut tekstur tweed-look dengan kancing emas kecil untuk kesan rapi dan semi-formal.",
    materialCare: "Textured Tweed Knit. Cuci kering atau tangan dingin.",
    variants: [
      { sku: "HLN-VST-16-RCR-S", colorName: "Rose Cream", colorHex: "#EED4DA", size: "S", stock: 12 },
      { sku: "HLN-VST-16-CHR-M", colorName: "Charcoal", colorHex: "#4B4648", size: "M", stock: 11 },
      { sku: "HLN-VST-16-CHR-L", colorName: "Charcoal", colorHex: "#4B4648", size: "L", stock: 0 },
    ],
  },

  // D. Knit Top & Camisole (5 produk = 15 SKU)
  {
    categorySlug: "knit-top-camisole",
    slug: "lilly-sweetheart-knit-top",
    name: "Lilly Sweetheart Knit Top",
    basePrice: 135000,
    isFeatured: true,
    description: "Atasan rajut kerah sweetheart yang menonjolkan garis leher secara anggun dan sopan.",
    materialCare: "Fine Ribbed Viscose. Cuci tangan dingin.",
    variants: [
      { sku: "HLN-TOP-17-DRS-S", colorName: "Dusty Rose", colorHex: "#C97B8D", size: "S", stock: 25 },
      { sku: "HLN-TOP-17-IVR-M", colorName: "Ivory", colorHex: "#FFFBF8", size: "M", stock: 18 },
      { sku: "HLN-TOP-17-ESP-L", colorName: "Espresso", colorHex: "#4A3538", size: "L", stock: 14 },
    ],
  },
  {
    categorySlug: "knit-top-camisole",
    slug: "jisoo-square-neck-ribbed-top",
    name: "Jisoo Square-Neck Ribbed Top",
    basePrice: 145000,
    isFeatured: false,
    description: "Atasan lengan pendek berkerah kotak dengan rajutan elastis yang mengikuti bentuk tubuh secara nyaman.",
    materialCare: "Cotton Spandex Knit. Jangan disetrika terlalu panas.",
    variants: [
      { sku: "HLN-TOP-18-BLT-S", colorName: "Ballet Pink", colorHex: "#F3D8DF", size: "S", stock: 19 },
      { sku: "HLN-TOP-18-BLT-M", colorName: "Ballet Pink", colorHex: "#F3D8DF", size: "M", stock: 15 },
      { sku: "HLN-TOP-18-BLK-L", colorName: "Black", colorHex: "#2F2628", size: "L", stock: 17 },
    ],
  },
  {
    categorySlug: "knit-top-camisole",
    slug: "daisy-ruffle-knit-camisole",
    name: "Daisy Ruffle Knit Camisole",
    basePrice: 115000,
    isFeatured: false,
    description: "Camisole rajut dengan tepi ruffle halus, sempurna dijadikan inner di balik cardigan.",
    materialCare: "Lightweight Cotton Knit. Cuci lembut.",
    variants: [
      { sku: "HLN-TOP-19-CRM-S", colorName: "Cream", colorHex: "#F5EDE4", size: "S", stock: 22 },
      { sku: "HLN-TOP-19-BLS-M", colorName: "Blush", colorHex: "#F4C8D0", size: "M", stock: 20 },
      { sku: "HLN-TOP-19-SGE-S", colorName: "Sage", colorHex: "#C5D1C8", size: "S", stock: 13 },
    ],
  },
  {
    categorySlug: "knit-top-camisole",
    slug: "karin-polo-collar-knit-top",
    name: "Karin Polo Collar Knit Top",
    basePrice: 155000,
    isFeatured: false,
    description: "Atasan rajut berkerah polo dengan tiga kancing depan untuk gaya smart-casual di kampus.",
    materialCare: "Pique Cotton Knit. Jemur mendatar.",
    variants: [
      { sku: "HLN-TOP-20-OAT-M", colorName: "Oatmeal", colorHex: "#DDD0C4", size: "M", stock: 16 },
      { sku: "HLN-TOP-20-CCC-L", colorName: "Cocoa", colorHex: "#7D6258", size: "L", stock: 12 },
      { sku: "HLN-TOP-20-CCC-XL", colorName: "Cocoa", colorHex: "#7D6258", size: "XL", stock: 2 },
    ],
  },
  {
    categorySlug: "knit-top-camisole",
    slug: "romi-tie-front-knit-cami",
    name: "Romi Tie-Front Knit Cami",
    basePrice: 119000,
    isFeatured: false,
    description: "Camisole rajut beraksen ikat depan yang manis untuk layering musim panas.",
    materialCare: "Soft Modal Knit. Cuci tangan dingin.",
    variants: [
      { sku: "HLN-TOP-21-RSW-S", colorName: "Rosewater", colorHex: "#E6B8C3", size: "S", stock: 18 },
      { sku: "HLN-TOP-21-SNW-M", colorName: "Snow", colorHex: "#FAF7F5", size: "M", stock: 14 },
      { sku: "HLN-TOP-21-SNW-L", colorName: "Snow", colorHex: "#FAF7F5", size: "L", stock: 11 },
    ],
  },

  // E. Knit Skirt & Dress (4 produk = 10 SKU)
  {
    categorySlug: "knit-skirt-dress",
    slug: "chaewon-pleated-knit-midi-skirt",
    name: "Chaewon Pleated Knit Midi Skirt",
    basePrice: 219000,
    isFeatured: true,
    description: "Rok midi rajut berlipit rapi dengan pinggang karet elastis yang nyaman dan jatuh anggun.",
    materialCare: "Heavy Viscose Knit. Lipat saat disimpan, jangan digantung.",
    variants: [
      { sku: "HLN-SKD-22-CRM-S", colorName: "Cream", colorHex: "#F5EDE4", size: "S", stock: 14 },
      { sku: "HLN-SKD-22-ESP-M", colorName: "Espresso", colorHex: "#4A3538", size: "M", stock: 16 },
      { sku: "HLN-SKD-22-DRS-L", colorName: "Dusty Rose", colorHex: "#C97B8D", size: "L", stock: 12 },
    ],
  },
  {
    categorySlug: "knit-skirt-dress",
    slug: "yeji-a-line-ribbed-mini-skirt",
    name: "Yeji A-Line Ribbed Mini Skirt",
    basePrice: 169000,
    isFeatured: false,
    description: "Rok mini potongan A-line dengan tekstur rib vertikal yang memberi ilusi kaki lebih jenjang.",
    materialCare: "Cotton Acrylic Ribbed. Cuci lembut terpisah.",
    variants: [
      { sku: "HLN-SKD-23-OAT-S", colorName: "Oatmeal", colorHex: "#DDD0C4", size: "S", stock: 17 },
      { sku: "HLN-SKD-23-CHR-M", colorName: "Charcoal", colorHex: "#4B4648", size: "M", stock: 13 },
    ],
  },
  {
    categorySlug: "knit-skirt-dress",
    slug: "celine-wrap-knit-midi-dress",
    name: "Celine Wrap Knit Midi Dress",
    basePrice: 289000,
    isFeatured: true,
    description: "Dress midi rajut model wrap dengan tali pinggang yang membentuk siluet feminin dan elegan.",
    materialCare: "Premium Modal Viscose. Cuci tangan dengan air dingin.",
    variants: [
      { sku: "HLN-SKD-24-DRS-S", colorName: "Dusty Rose", colorHex: "#C97B8D", size: "S", stock: 10 },
      { sku: "HLN-SKD-24-MCH-M", colorName: "Mocha", colorHex: "#9C7E70", size: "M", stock: 12 },
      { sku: "HLN-SKD-24-MCH-L", colorName: "Mocha", colorHex: "#9C7E70", size: "L", stock: 9 },
    ],
  },
  {
    categorySlug: "knit-skirt-dress",
    slug: "audrey-collar-knit-dress",
    name: "Audrey Collar Knit Dress",
    basePrice: 299000,
    isFeatured: false,
    description: "Dress rajut berkerah Peter Pan klasik yang langsung siap pakai untuk acara spesial.",
    materialCare: "Fine Gauge Cotton Knit. Jemur mendatar.",
    variants: [
      { sku: "HLN-SKD-25-IVR-M", colorName: "Ivory", colorHex: "#FFFBF8", size: "M", stock: 11 },
      { sku: "HLN-SKD-25-ESP-L", colorName: "Espresso", colorHex: "#4A3538", size: "L", stock: 8 },
    ],
  },

  // F. Knit Set & Accessories (3 produk = 8 SKU)
  {
    categorySlug: "knit-set-accessories",
    slug: "suzy-cardigan-cami-twin-set",
    name: "Suzy Cardigan & Cami Twin Set",
    basePrice: 279000,
    isFeatured: true,
    description: "Setelan serasi terdiri dari cropped cardigan dan camisole rajut dengan warna pastel senada.",
    materialCare: "Soft Cotton Blend. Cuci tangan bersama dalam kantong laundry.",
    variants: [
      { sku: "HLN-SET-26-BLT-S", colorName: "Ballet Pink", colorHex: "#F3D8DF", size: "S", stock: 15 },
      { sku: "HLN-SET-26-CRM-M", colorName: "Cream", colorHex: "#F5EDE4", size: "M", stock: 13 },
      { sku: "HLN-SET-26-CRM-L", colorName: "Cream", colorHex: "#F5EDE4", size: "L", stock: 10 },
    ],
  },
  {
    categorySlug: "knit-set-accessories",
    slug: "mira-knit-vest-skirt-set",
    name: "Mira Knit Vest & Skirt Set",
    basePrice: 285000,
    isFeatured: false,
    description: "Setelan two-piece vest rajut dan rok midi senada yang praktis untuk tampilan effortless chic.",
    materialCare: "Acrylic Viscose Knit. Setrika uap ringan.",
    variants: [
      { sku: "HLN-SET-27-OAT-M", colorName: "Oatmeal", colorHex: "#DDD0C4", size: "M", stock: 12 },
      { sku: "HLN-SET-27-DRS-L", colorName: "Dusty Rose", colorHex: "#C97B8D", size: "L", stock: 9 },
    ],
  },
  {
    categorySlug: "knit-set-accessories",
    slug: "luna-coquette-knit-muffler-beret",
    name: "Luna Coquette Knit Muffler & Beret",
    basePrice: 100000,
    isFeatured: false,
    description: "Paket aksesori rajut hangat berisi syal muffler tipis dan topi beret bergaya Paris-Seoul.",
    materialCare: "Soft Acrylic Wool-Touch. Cuci tangan dingin.",
    variants: [
      { sku: "HLN-ACC-28-CRM-ALL", colorName: "Cream", colorHex: "#F5EDE4", size: "All Size", stock: 25 },
      { sku: "HLN-ACC-28-DRS-ALL", colorName: "Dusty Rose", colorHex: "#C97B8D", size: "All Size", stock: 22 },
      { sku: "HLN-ACC-28-ESP-ALL", colorName: "Espresso", colorHex: "#4A3538", size: "All Size", stock: 18 },
    ],
  },
];

async function upsertDemoUser(params: {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "customer" | "admin";
  phone: string;
}) {
  const hashedPassword = await hashPassword(params.password);

  const user = await prisma.user.upsert({
    where: { email: params.email },
    update: {
      name: params.name,
      role: params.role,
      phone: params.phone,
      emailVerified: true,
    },
    create: {
      id: params.id,
      name: params.name,
      email: params.email,
      role: params.role,
      phone: params.phone,
      emailVerified: true,
    },
  });

  const existingCredentialAccount = await prisma.account.findFirst({
    where: { userId: user.id, providerId: "credential" },
  });

  if (existingCredentialAccount) {
    await prisma.account.update({
      where: { id: existingCredentialAccount.id },
      data: { password: hashedPassword, accountId: user.id },
    });
  } else {
    await prisma.account.create({
      data: {
        id: `acc_${user.id}`,
        accountId: user.id,
        providerId: "credential",
        userId: user.id,
        password: hashedPassword,
      },
    });
  }

  return user;
}

async function main() {
  console.log("Memulai seed database Harlen Fashion...");

  // 1. Seed 6 Kategori
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const savedCat = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categoryMap.set(cat.slug, savedCat.id);
  }

  // 2. Seed 28 Produk & 76 Varian SKU
  let totalSkuCount = 0;
  for (const prod of PRODUCTS) {
    const categoryId = categoryMap.get(prod.categorySlug);
    if (!categoryId) {
      throw new Error(`Kategori tidak ditemukan untuk slug: ${prod.categorySlug}`);
    }

    const savedProd = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        categoryId,
        name: prod.name,
        description: prod.description,
        materialCare: prod.materialCare,
        basePrice: prod.basePrice,
        isFeatured: prod.isFeatured,
        isActive: true,
      },
      create: {
        categoryId,
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        materialCare: prod.materialCare,
        basePrice: prod.basePrice,
        isFeatured: prod.isFeatured,
        isActive: true,
      },
    });

    // Pastikan minimal 1 primary image (idempotent)
    const primaryImgId = `img_${prod.slug}_primary`;
    await prisma.productImage.upsert({
      where: { id: primaryImgId },
      update: {
        productId: savedProd.id,
        url: `/images/products/${prod.slug}.jpg`,
        altText: prod.name,
        sortOrder: 0,
        isPrimary: true,
      },
      create: {
        id: primaryImgId,
        productId: savedProd.id,
        url: `/images/products/${prod.slug}.jpg`,
        altText: prod.name,
        sortOrder: 0,
        isPrimary: true,
      },
    });

    for (const v of prod.variants) {
      await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {
          productId: savedProd.id,
          colorName: v.colorName,
          colorHex: v.colorHex,
          size: v.size,
          price: v.price ?? prod.basePrice,
          stock: v.stock,
          isActive: true,
        },
        create: {
          productId: savedProd.id,
          sku: v.sku,
          colorName: v.colorName,
          colorHex: v.colorHex,
          size: v.size,
          price: v.price ?? prod.basePrice,
          stock: v.stock,
          isActive: true,
        },
      });
      totalSkuCount++;
    }
  }

  // 3. Seed 3 Voucher
  const now = new Date();
  const nextYear = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 365);
  const vouchers = [
    {
      code: "HARLENMHS",
      discountType: "percentage",
      discountValue: 15,
      minPurchase: 150000,
      maxDiscount: 35000,
      quota: 100,
      validFrom: new Date("2026-01-01T00:00:00Z"),
      validUntil: nextYear,
      isActive: true,
    },
    {
      code: "WELCOME10",
      discountType: "fixed",
      discountValue: 10000,
      minPurchase: 100000,
      maxDiscount: 10000,
      quota: 200,
      validFrom: new Date("2026-01-01T00:00:00Z"),
      validUntil: nextYear,
      isActive: true,
    },
    {
      code: "FREESHIP",
      discountType: "shipping",
      discountValue: 15000,
      minPurchase: 180000,
      maxDiscount: 15000,
      quota: 100,
      validFrom: new Date("2026-01-01T00:00:00Z"),
      validUntil: nextYear,
      isActive: true,
    },
  ];

  for (const v of vouchers) {
    await prisma.voucher.upsert({
      where: { code: v.code },
      update: v,
      create: v,
    });
  }

  // 4. Seed 2 Akun Demo (Better Auth Credential)
  const naya = await upsertDemoUser({
    id: "usr_naya_customer",
    name: "Naya Putri",
    email: "naya@harlen.id",
    password: "Password123!",
    role: "customer",
    phone: "081234567890",
  });

  await upsertDemoUser({
    id: "usr_admin_harlen",
    name: "Admin Harlen",
    email: "admin@harlen.id",
    password: "Admin123!",
    role: "admin",
    phone: "081111222333",
  });

  // 5. Seed 2 Alamat Naya
  await prisma.address.upsert({
    where: { id: "addr_naya_bandung" },
    update: {
      userId: naya.id,
      recipientName: "Naya Putri",
      phone: "081234567890",
      province: "Jawa Barat",
      city: "Kota Bandung",
      district: "Coblong",
      postalCode: "40132",
      fullAddress: "Jl. Ganesha No. 18, Kos Putri Melati Kamar 4",
      isDefault: true,
    },
    create: {
      id: "addr_naya_bandung",
      userId: naya.id,
      recipientName: "Naya Putri",
      phone: "081234567890",
      province: "Jawa Barat",
      city: "Kota Bandung",
      district: "Coblong",
      postalCode: "40132",
      fullAddress: "Jl. Ganesha No. 18, Kos Putri Melati Kamar 4",
      isDefault: true,
    },
  });

  await prisma.address.upsert({
    where: { id: "addr_naya_jakarta" },
    update: {
      userId: naya.id,
      recipientName: "Naya Putri",
      phone: "081234567890",
      province: "DKI Jakarta",
      city: "Jakarta Selatan",
      district: "Kebayoran Baru",
      postalCode: "12110",
      fullAddress: "Jl. Senopati Raya No. 45",
      isDefault: false,
    },
    create: {
      id: "addr_naya_jakarta",
      userId: naya.id,
      recipientName: "Naya Putri",
      phone: "081234567890",
      province: "DKI Jakarta",
      city: "Jakarta Selatan",
      district: "Kebayoran Baru",
      postalCode: "12110",
      fullAddress: "Jl. Senopati Raya No. 45",
      isDefault: false,
    },
  });

  // 6. Seed 3 Contoh Pesanan + Payment + 1 Ulasan Terverifikasi
  const claireVariant = await prisma.productVariant.findUniqueOrThrow({
    where: { sku: "HLN-CRD-01-DRS-S" },
    include: { product: true },
  });
  const haeunVariant = await prisma.productVariant.findUniqueOrThrow({
    where: { sku: "HLN-VST-12-CRM-S" },
    include: { product: true },
  });
  const lillyVariant = await prisma.productVariant.findUniqueOrThrow({
    where: { sku: "HLN-TOP-17-DRS-S" },
    include: { product: true },
  });
  const harlenMhsVoucher = await prisma.voucher.findUniqueOrThrow({
    where: { code: "HARLENMHS" },
  });

  const addressSnapshot = JSON.stringify({
    recipientName: "Naya Putri",
    phone: "081234567890",
    province: "Jawa Barat",
    city: "Kota Bandung",
    district: "Coblong",
    postalCode: "40132",
    fullAddress: "Jl. Ganesha No. 18, Kos Putri Melati Kamar 4",
  });

  // Order 1: completed (subtotal 348000, diskon 35000, ongkir 15000, total 328000)
  const order1 = await prisma.order.upsert({
    where: { orderNumber: "HLN-20261201-0001" },
    update: {},
    create: {
      orderNumber: "HLN-20261201-0001",
      userId: naya.id,
      voucherId: harlenMhsVoucher.id,
      status: "completed",
      subtotal: 348000,
      discountAmount: 35000,
      shippingCost: 15000,
      totalAmount: 328000,
      courierCode: "jne",
      courierService: "REG",
      trackingNumber: "JNE-HLN-20260001",
      shippingAddressSnapshot: addressSnapshot,
      createdAt: new Date("2026-12-01T10:00:00Z"),
    },
  });

  await prisma.orderItem.upsert({
    where: { id: "oi_seed_1a" },
    update: {},
    create: {
      id: "oi_seed_1a",
      orderId: order1.id,
      variantId: claireVariant.id,
      productNameSnapshot: claireVariant.product.name,
      variantLabelSnapshot: `${claireVariant.colorName} / ${claireVariant.size}`,
      unitPriceSnapshot: claireVariant.price,
      quantity: 1,
      lineTotal: claireVariant.price,
    },
  });

  await prisma.orderItem.upsert({
    where: { id: "oi_seed_1b" },
    update: {},
    create: {
      id: "oi_seed_1b",
      orderId: order1.id,
      variantId: haeunVariant.id,
      productNameSnapshot: haeunVariant.product.name,
      variantLabelSnapshot: `${haeunVariant.colorName} / ${haeunVariant.size}`,
      unitPriceSnapshot: haeunVariant.price,
      quantity: 1,
      lineTotal: haeunVariant.price,
    },
  });

  await prisma.payment.upsert({
    where: { orderId: order1.id },
    update: {},
    create: {
      orderId: order1.id,
      method: "qris",
      status: "paid",
      amount: 328000,
      referenceCode: "QRIS-HLN-SEED0001",
      paidAt: new Date("2026-12-01T10:05:00Z"),
    },
  });

  await prisma.review.upsert({
    where: {
      userId_productId_orderId: {
        userId: naya.id,
        productId: claireVariant.productId,
        orderId: order1.id,
      },
    },
    update: {},
    create: {
      userId: naya.id,
      productId: claireVariant.productId,
      orderId: order1.id,
      rating: 5,
      comment: "Bahannya adem dan lembut banget! Warna Dusty Rose-nya persis seperti foto, pita depannya bikin look makin manis.",
    },
  });

  // Order 2: shipped + trackingNumber
  const order2 = await prisma.order.upsert({
    where: { orderNumber: "HLN-20261210-0002" },
    update: {},
    create: {
      orderNumber: "HLN-20261210-0002",
      userId: naya.id,
      status: "shipped",
      subtotal: 135000,
      discountAmount: 0,
      shippingCost: 13000,
      totalAmount: 148000,
      courierCode: "sicepat",
      courierService: "REG",
      trackingNumber: "JNE-HLN-20260002",
      shippingAddressSnapshot: addressSnapshot,
      createdAt: new Date("2026-12-10T14:20:00Z"),
    },
  });

  await prisma.orderItem.upsert({
    where: { id: "oi_seed_2a" },
    update: {},
    create: {
      id: "oi_seed_2a",
      orderId: order2.id,
      variantId: lillyVariant.id,
      productNameSnapshot: lillyVariant.product.name,
      variantLabelSnapshot: `${lillyVariant.colorName} / ${lillyVariant.size}`,
      unitPriceSnapshot: lillyVariant.price,
      quantity: 1,
      lineTotal: lillyVariant.price,
    },
  });

  await prisma.payment.upsert({
    where: { orderId: order2.id },
    update: {},
    create: {
      orderId: order2.id,
      method: "va_bca",
      status: "paid",
      amount: 148000,
      referenceCode: "88010-SEED0002",
      paidAt: new Date("2026-12-10T14:25:00Z"),
    },
  });

  // Order 3: paid (siap diproses admin)
  const order3 = await prisma.order.upsert({
    where: { orderNumber: "HLN-20261215-0003" },
    update: {},
    create: {
      orderNumber: "HLN-20261215-0003",
      userId: naya.id,
      status: "paid",
      subtotal: 199000,
      discountAmount: 0,
      shippingCost: 14000,
      totalAmount: 213000,
      courierCode: "jnt",
      courierService: "EZ",
      shippingAddressSnapshot: addressSnapshot,
      createdAt: new Date("2026-12-15T09:15:00Z"),
    },
  });

  await prisma.orderItem.upsert({
    where: { id: "oi_seed_3a" },
    update: {},
    create: {
      id: "oi_seed_3a",
      orderId: order3.id,
      variantId: claireVariant.id,
      productNameSnapshot: claireVariant.product.name,
      variantLabelSnapshot: `${claireVariant.colorName} / ${claireVariant.size}`,
      unitPriceSnapshot: claireVariant.price,
      quantity: 1,
      lineTotal: claireVariant.price,
    },
  });

  await prisma.payment.upsert({
    where: { orderId: order3.id },
    update: {},
    create: {
      orderId: order3.id,
      method: "ewallet_gopay",
      status: "paid",
      amount: 213000,
      referenceCode: "GOPAY-HLN-SEED0003",
      paidAt: new Date("2026-12-15T09:18:00Z"),
    },
  });

  console.log(
    `Seed selesai: ${CATEGORIES.length} kategori, ${PRODUCTS.length} produk, ${totalSkuCount} SKU varian, ${vouchers.length} voucher, 2 akun demo, 3 pesanan contoh.`
  );
}

main()
  .catch((err) => {
    console.error("Seed gagal:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
