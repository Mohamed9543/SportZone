# SportZone — frontend (Expo Go)

L'application Expo affiche le site SportZone d'origine (dossier `web/`, React + Vite + Tailwind) dans une WebView :
le design est strictement celui du site web.

## Lancer

```bash
# 1. Backend (dans /backend)
npm install && npm start            # port 5001

# 2. Frontend (dans /frontend)
npm install
(cd web && npm install)             # une seule fois
npx expo start
```

`npx expo start` démarre aussi automatiquement le site Vite (port 5173). Scannez le QR code avec **Expo Go** :
le téléphone et le PC doivent être sur le **même Wi-Fi**, et le pare-feu Windows doit autoriser les ports 5173 et 5001.

- Le site est aussi accessible dans le navigateur du PC : http://localhost:5173
- Vous préférez lancer Vite vous-même (`cd web && npm run dev`) : démarrez Expo avec `SKIP_WEB=1 npx expo start`.
- L'adresse du backend est déduite de l'hôte qui sert le site (port 5001). Pour un backend distant : `web/.env` → `VITE_API_URL=https://...`
- Site hébergé ailleurs : `EXPO_PUBLIC_WEB_URL=https://mon-site.com npx expo start`

## Structure

- `app/` — coquille Expo (WebView plein écran, bouton retour Android géré)
- `web/` — le site (pages, composants, i18n fr/en/ar/tn, panier, checkout…)
- `metro.config.js` — lance Vite en même temps que Metro
