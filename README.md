# ChaitiCart — Mini E-Commerce App (Project 05)

A responsive Mini E-Commerce web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript** as the capstone project for InternCircle.

## Option Chosen
**Mini E-Commerce App** (product catalogue + interactive shopping cart + demonstration checkout modal).

## How Totals Are Calculated
- All product prices are stored as **plain numbers** inside the `products` array.
- The cart is stored as an object keyed by `product.id` (`{ "p-01": 2 }`), persisted in `localStorage`.
- `calculateTotals()` uses `reduce()` to compute:
  - **Item Count:** sum of all item quantities
  - **Subtotal:** sum of `product.price * quantity` for each item
  - **Delivery Fee:** `₹99` below `₹2,000`, and **FREE** at or above `₹2,000`
  - **Grand Total:** `subtotal + delivery`
- Money is formatted only at display time using `toLocaleString('en-IN', { style: 'currency', currency: 'INR' })`.

## Features
- Dynamic catalogue of 8 workspace products with category filtering
- `addToCart(id)`, `changeQuantity(id, delta)`, and `removeItem(id)` using product IDs (`data-product-id`)
- Shopping cart rendered as an accessible table with friendly empty-cart state
- Native HTML `<dialog>` checkout preview clearly labeled as **Demonstration Only — No Payment Taken**
