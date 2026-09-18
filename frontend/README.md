# SportZone — application mobile (React Native + Expo Go)

Application native React Native reprenant le design du site web d'origine (fond noir/dégradé, cartes bleu nuit,
dégradés bleu→violet→rose, prix violets en DT, « Nos coups de cœur », « Vus récemment », bouton ⚡ flottant…).

## Lancer

```bash
# 1. Backend (dans /backend)
npm install && npm start            # port 5001

# 2. Application (dans /frontend)
npm install
npx expo start
```

Scannez le QR code avec **Expo Go** (téléphone et PC sur le même Wi-Fi ; le pare-feu Windows doit autoriser le port 5001).
L'adresse du backend est déduite de l'IP du PC. Backend distant : `EXPO_PUBLIC_API_URL=https://... npx expo start`.

## Structure

- `app/` — écrans (Expo Router) : onglets Accueil / Boutique / Panier / Compte, fiche produit, checkout, suivi, commandes, connexion, inscription
- `components/` — Navbar, cartes produit, sections (recommandés, vus récemment, bouton flottant), UI
- `context/ShopContext.jsx` — panier, « pour plus tard », authentification (AsyncStorage)
- `lib/` — client API, services, i18n (fr / en / ar / tn), thème
- `web/` — le site web d'origine (Vite), conservé **uniquement comme référence de design** ; non utilisé par l'app
  (`cd web && npm install && npm run dev` pour le consulter dans un navigateur)
