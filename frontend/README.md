# SportZone — application mobile (React Native + Expo)

## Lancer le projet

```bash
# 1. Backend (dans /backend)
npm install && npm start          # écoute sur le port 5001

# 2. Application mobile (dans /frontend)
npm install
npx expo start
```

Scannez le QR code avec **Expo Go** (Android / iOS). Le téléphone et le PC doivent être sur le **même Wi-Fi**.

L'adresse du backend est détectée automatiquement à partir de l'IP de votre PC (port 5001).
Pour utiliser un backend distant, copiez `.env.example` vers `.env` et renseignez `EXPO_PUBLIC_API_URL`.
Si le téléphone n'atteint pas le PC, autorisez le port 5001 dans le pare-feu Windows.

## Structure

- `app/` — écrans (Expo Router) : onglets Accueil / Boutique / Panier / Compte, fiche produit, checkout, suivi, commandes, connexion, inscription
- `components/` — composants UI réutilisables
- `context/ShopContext.jsx` — panier, "à garder pour plus tard", authentification (AsyncStorage)
- `lib/` — client API, services, i18n (fr / en / ar / tn), thème
- `locales/` — traductions
