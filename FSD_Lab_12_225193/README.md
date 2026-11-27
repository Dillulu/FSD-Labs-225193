# CS-301L: Full Stack Development — Lab 12
**React Hooks E-Commerce Single Page Application (`ShopLite`)**

- **Student:** Hamza Tahir
- **Registration ID:** 225193
- **Instructor:** M. Fahad Qasim
- **Course:** CS-301L — Full Stack Development
- **Semester:** BSCS VB
- **Campus:** Air University Kamra Campus

## Overview
`ShopLite` is a small, responsive React.js Single Page Application (SPA) with four connected views (**Shop Catalog**, **Product Details**, **Shopping Cart & Checkout**, and **Order History**) built to demonstrate the practical use of React Hooks.

## React Hooks Implemented
- **`useState`**: Search query, category filter, sort order, active page, local product quantity, checkout form state, theme mode, and toast notifications.
- **`useReducer`**: Predictable shopping cart transitions (`ADD_ITEM`, `INCREMENT_QTY`, `DECREMENT_QTY`, `REMOVE_ITEM`, `CLEAR_CART`) inside `StoreContext.jsx`.
- **`useEffect`**: Persisting cart, orders, and theme to `localStorage`; syncing `data-theme` and `document.title`; cleaning up toast timers and global keyboard shortcut listeners (`/`).
- **`useContext`**: Sharing cart state, actions, theme, navigation, and orders across all pages via `StoreContext` and `useStore()`.
- **`useRef`**: Direct DOM access for focusing the search input (`searchInputRef`), focusing invalid checkout fields (`nameInputRef`, `emailInputRef`, `addressInputRef`), and scrolling views cleanly on navigation.
- **`useMemo` & `useCallback` (+ `React.memo`)**: Memoizing filtered/sorted product lists, cart totals, order summary metrics, and action callbacks passed to memoized `ProductCard` components.

## How to Run
```bash
npm ci
npm run dev
```
Open the local URL shown in the terminal (usually `http://localhost:5173`).
