# Bean & Brew Cafe — POS & Management System

Standalone frontend-only Cafe Management System built with **React + Vite + TypeScript + Tailwind CSS**. All data persists locally in browser `localStorage` via `useCafeStore.ts`.

## Quick Start

```bash
npm install
npm run dev
```

Open **http://localhost:5173**.

## Features Included (100% Local State + `localStorage`)

- **Strict RBAC (`WAITER`, `CASHIER`, `MANAGER`)** with quick profile switcher and optional toggleable 4-digit PIN prompt
- **POS Billing** with CGST (2.5%) + SGST (2.5%), item modifiers, notes, promo codes, and printable thermal GST receipts
- **Table & Floor Plan** synced across `AVAILABLE`, `RESERVED`, `OCCUPIED`, `BILL_REQUESTED`, and `PAID`
- **Kitchen / KDS** with live status progression (`CASHIER`/`MANAGER`) and read-only view (`WAITER`)
- **Website Reservations** with unread badge counter, table assignment, confirm/cancel, `Seat Guest`, and **Simulate Web Booking**
- **Customers & Loyalty Points**, **Discounts & Coupons** (with cross-tab `storage` sync), **Inventory**, **Staff Management**, and **Reports & Audit Log**

## Demo Accounts

| Name | Role | Designation | 4-Digit PIN |
| --- | --- | --- | --- |
| Chef Rohan | `MANAGER` | Owner / Manager | `1234` |
| Rahul Das | `CASHIER` | Cashier | `1111` |
| Priya Sen | `CASHIER` | Barista | `2222` |
| Amit Roy | `WAITER` | Floor Waiter | `3333` |
