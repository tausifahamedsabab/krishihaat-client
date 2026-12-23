# Public Marketplace API Contract (frontend expectation)

The crops/batches backend modules are implemented in a later phase. Until
then the public pages call these endpoints and render explicit
loading/error/empty states when they are unavailable — no fake production
data is substituted.

## Endpoints expected by the client

| Endpoint | Used by | Response shape |
|---|---|---|
| `GET /api/batches?search&category&district&sort&page&limit` | `/` featured, `/batches` | `{ batches: BatchSummary[], total, page, totalPages }` |
| `GET /api/batches/:id` | `/batches/[id]` | `BatchSummary` (404 → not-found page) |
| `GET /api/crops?page&limit` | `/` crops-in-season | `{ data: CropSummary[], pagination: … }` |

Sort values: `harvest-asc`, `price-asc`, `price-desc` (legacy
`harvestDate:asc`, `pricePerKg:asc|desc`, `createdAt:desc` are still accepted).
Pagination: server-side, 9 items per page on the listing.

## BatchSummary fields

`id, title, crop {id,name}, category, district, harvestDate (ISO), pricePerKg, deliveryCharge, minOrderKg, totalKg, availableKg, status, listingType ("ready" | "upcoming"), farmName, farmVerified, imageUrl?, description?`

`listingType` is a legacy classification retained for compatibility; it no
longer decides whether a buyer can order. Availability now comes from
`availableKg` and `status`: Open/Dispatched batches with stock sell a Normal
Order, zero stock shows Stock Out with a Preorder option, and
Delivered/Cancelled batches accept no new orders.

Money amounts are BDT numbers calculated server-side by the backend.
