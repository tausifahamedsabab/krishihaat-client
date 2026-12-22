# Design Assets — Stitch Export Provenance

Optimized WebP copies of the unique images from the original Stitch export.
The original export (`design/stitch_krishihaat_farm_marketplace_homepage/`) is untouched.

## Method

- Deduplicated by MD5 file-content hash (not filename): 78 PNG files contain 18 unique images; 60 are duplicate copies.
- Converted with Pillow (already installed locally) to WebP, quality 80, method 6. Dimensions preserved exactly; no upscaling.
- Pilot first: hero landscape (`farmer-mango-basket-hero`), crop/product (`lychee-basket`), portrait (`rice-paddy-sunrise`) — visually verified, each ~92% smaller, then bulk conversion.
- One additional unique image existed only as an inline base64 PNG inside `krishihaat_harvest_batches/code.html` (1024×1024 woven-basket illustration, 879,046 bytes decoded); converted as `woven-basket-illustration.webp`.

## Totals

- Export PNG files: 78 (127.30 MB total)
- Unique file-based images: 18 (29.91 MB); duplicate extra copies: 60
- Optimized WebP assets in `public/images/design/`: 19 (2.21 MB)
- Reduction vs unique originals: 92.6%; vs all exported PNG copies: 98.3%

## Assets

| Optimized file | Original source (representative) | MD5 | Copies in export | Original (PNG) | Optimized (WebP) | Stitch screens using it |
|---|---|---|---|---|---|---|
| `mango-crate.webp` | `krishihaat_add_batch/images/image_2.png` | `b08b54dd0463…` | 12 | 1200x896, 1,590 KB | 1200x896, 97 KB | add_batch, admin_all_batches, admin_crops, ai_harvest_assistant, batch_details, buyer_overview, harvest_batches, harvest_batches_mobile, home, my_batches, my_orders, my_orders_mobile |
| `lychee-basket.webp` | `krishihaat_admin_all_batches/images/image_3.png` | `b3bd35f0b2fe…` | 8 | 1200x896, 1,701 KB | 1200x896, 123 KB | admin_all_batches, admin_crops, batch_details, buyer_overview, harvest_batches, home, my_orders, my_orders_mobile |
| `customer-kitchen-portrait.webp` | `krishihaat_admin_users/images/image_4.png` | `b92921ed537d…` | 7 | 1024x1024, 1,615 KB | 1024x1024, 102 KB | admin_users, ai_harvest_assistant, buyer_overview, home, my_orders, my_orders_mobile, payment_history |
| `chinigura-rice-sack.webp` | `krishihaat_admin_all_batches/images/image_4.png` | `1ab39b102265…` | 6 | 1200x896, 1,740 KB | 1200x896, 135 KB | admin_all_batches, admin_crops, buyer_overview, harvest_batches, home, my_orders |
| `mango-farmer-portrait.webp` | `krishihaat_add_batch/images/image_1.png` | `ca4625a14dde…` | 6 | 1024x1024, 1,725 KB | 1024x1024, 133 KB | add_batch, admin_users, batch_details, batch_orders, my_batches, operator_overview |
| `customer-portrait-linen-shirt.webp` | `krishihaat_admin_all_batches/images/image_1.png` | `d98a11c01798…` | 6 | 1024x1024, 1,360 KB | 1024x1024, 53 KB | admin_all_batches, admin_crops, admin_overview, admin_transactions, admin_users, home |
| `sundarbans-honey-jars.webp` | `krishihaat_buyer_overview/images/image_5.png` | `ba0f12df59ac…` | 5 | 1200x896, 1,533 KB | 1200x896, 90 KB | buyer_overview, harvest_batches, harvest_batches_mobile, home, my_orders |
| `padma-hilsa-fish.webp` | `krishihaat_harvest_batches/images/image_4.png` | `71d2eb941f3f…` | 4 | 1200x896, 1,692 KB | 1200x896, 119 KB | harvest_batches, harvest_batches_mobile, home, my_orders |
| `dried-chilies-market.webp` | `krishihaat_admin_all_batches/images/image_5.png` | `a47348e85576…` | 4 | 1200x896, 1,759 KB | 1200x896, 129 KB | admin_all_batches, harvest_batches, my_orders, my_orders_mobile |
| `rice-paddy-sunrise.webp` | `krishihaat_login/images/image_1.png` | `1e07bf58e053…` | 3 | 896x1200, 1,908 KB | 896x1200, 186 KB | login, login_register_mobile, register |
| `mangoes-on-tree.webp` | `krishihaat_ai_harvest_assistant/images/image_3.png` | `dabc5f330d01…` | 3 | 1200x896, 1,696 KB | 1200x896, 117 KB | ai_harvest_assistant, batch_details, my_batches |
| `pineapple-crate.webp` | `krishihaat_harvest_batches/images/image_8.png` | `ee82cf073f51…` | 3 | 1200x896, 2,070 KB | 1200x896, 203 KB | harvest_batches, my_orders, my_orders_mobile |
| `munshiganj-potatoes.webp` | `krishihaat_admin_crops/images/image_5.png` | `582d23ad46c4…` | 3 | 1200x896, 1,677 KB | 1200x896, 118 KB | admin_crops, harvest_batches, home |
| `customer-balcony-tea-portrait.webp` | `krishihaat_admin_users/images/image_3.png` | `b57afe09f24f…` | 2 | 1024x1024, 1,742 KB | 1024x1024, 128 KB | admin_users, home |
| `himsagar-mangoes-straw-crate.webp` | `krishihaat_batch_details/images/image_3.png` | `94205591379c…` | 2 | 1200x896, 1,721 KB | 1200x896, 125 KB | batch_details, my_batches |
| `farmer-mango-basket-hero.webp` | `krishihaat_home/images/image_1.png` | `65ab1545d9c5…` | 2 | 1200x896, 1,850 KB | 1200x896, 144 KB | batch_details, home |
| `scarecrow-illustration.webp` | `krishihaat_404_page_not_found/images/image_1.png` | `3918776832fe…` | 1 | 1200x896, 1,669 KB | 1200x896, 134 KB | 404_page_not_found |
| `banana-basket.webp` | `krishihaat_harvest_batches/images/image_9.png` | `8241c4780c76…` | 1 | 1200x896, 1,583 KB | 1200x896, 99 KB | harvest_batches |
| `woven-basket-illustration.webp` | inline base64 PNG in `krishihaat_harvest_batches/code.html` | `bd9f6762da55…` | 1 (embedded only) | 1024x1024, 858 KB | 1024x1024, 25 KB | harvest_batches |

## Crop-specific vegetable illustrations (user-provided)

The Stitch export contains no photography for these four vegetables.
The user manually generated and provided these crop-specific illustrations
(placed in `public/images/design/` with the exact filenames below). They
replace the earlier temporary Pillow placeholders.

| File | Crop | Format (verified) | Dimensions | Size | Provenance |
|---|---|---|---|---|---|
| `radish-illustration.webp` | Radish | WebP (RGB) | 1157×864 | 1,610,410 B | User-provided generated illustration |
| `cabbage-illustration.webp` | Cabbage | WebP (RGB) | 1157×864 | 1,556,522 B | User-provided generated illustration |
| `cauliflower-illustration.webp` | Cauliflower | WebP (RGB) | 1157×864 | 405,508 B | User-provided generated illustration; supplied file was JPEG-encoded with a `.webp` name, converted to valid WebP (same filename/content) |
| `carrot-illustration.webp` | Carrot | WebP (RGB) | 1157×864 | 442,918 B | User-provided generated illustration; supplied file was JPEG-encoded with a `.webp` name, converted to valid WebP (same filename/content) |

The potato batches use the genuine potato photograph
(`munshiganj-potatoes.webp`); no non-potato crop references it.

## Excluded

- All 60 duplicate PNG copies (same MD5 content as a converted unique image) — excluded by deduplication, listed via the copy counts above.
- No unique image was intentionally excluded; the sole embedded base64 image was converted (see last row).
