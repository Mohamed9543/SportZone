# SportZone — Console Admin (React Native + Expo)

Migration technique de l'Admin web (`../admin`, React + Vite + Tailwind) vers **React Native + Expo**, à l'identique
(mêmes pages, mêmes textes, mêmes couleurs, mêmes appels API). Le backend n'est pas modifié.

## Lancer

```bash
# 1. Backend existant (dossier ../backend)
npm install && npm start            # port 5001

# 2. Console Admin
cd admin-expo
npm install
npx expo start                      # puis : a (Android), w (web), ou scanner le QR avec Expo Go
```

Variantes : `npx expo start --android`, `npx expo start --web`.

Téléphone et PC sur le **même Wi-Fi** (port 5001 autorisé dans le pare-feu). L'adresse du backend est déduite de l'IP du PC ;
backend distant : `EXPO_PUBLIC_API_URL=https://... npx expo start`.

Connexion : compte dont `role === 'admin'` (vérifié côté client **et** par le backend sur chaque route `/api/admin/*`).

## Correspondance Web → Expo

| Admin web (`admin/src`) | Expo (`admin-expo`) |
|---|---|
| `pages/Login.jsx` | `app/login.jsx` |
| `pages/Dashboard.jsx` | `app/(admin)/index.jsx` |
| `pages/AddProduct.jsx` | `app/(admin)/add.jsx` |
| `pages/ListItems.jsx` | `app/(admin)/list.jsx` |
| `pages/Orders.jsx` | `app/(admin)/orders.jsx` |
| `pages/Users.jsx` / `Coupons` / `Reviews` / `Stores` / `Bundles` / `Returns` | `app/(admin)/users.jsx` … `returns.jsx` |
| `components/Sidebar.jsx` + `AdminLayout.jsx` | `src/components/admin/` (sidebar fixe ≥ 768 px, tiroir en dessous) |
| `context/AdminAuthContext.jsx` | `src/context/AdminAuthContext.jsx` (localStorage → AsyncStorage, mêmes clés) |
| `services/api.js` | `src/services/api.js` |
| `react-toastify` | `src/context/ToastContext.jsx` |
