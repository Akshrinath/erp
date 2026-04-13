# ERP StockMaster Creation Plan

**Step 1: Backend - PATCH /v1/items/:id/stock** [PENDING]
- Edit backend/src/routes/items.ts: Add router.patch('/:id/stock', add stock qty)

**Step 2: Frontend StockMaster component** [PENDING]
- Create frontend/src/pages/StockMaster.tsx: Items table + Add Stock modal

**Step 3: Update App.tsx** [PENDING]
- Add /stock-master route

**Step 4: Update Sidebar.tsx** [PENDING]
- Add Stock Master link

**Step 5: Test** [PENDING]
- Add stock → item.stock updated

