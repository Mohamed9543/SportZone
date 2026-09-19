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

## Authentification (Google + mot de passe oublié par OTP)

Parcours : `Login → Mot de passe oublié ? → Email → Code à 6 chiffres → Nouveau mot de passe → Login`
(écrans `app/forgot-password.jsx`, `app/verify-otp.jsx`, `app/reset-password.jsx`).

- **Session** : le JWT est stocké dans `expo-secure-store` (Keychain / Keystore) sur mobile, `localStorage` sur le web.
- **Email OTP** : envoyé par le **backend** via Resend. `RESEND_API_KEY` n'existe que dans `backend/.env` (ou les variables Render) — jamais dans l'application.
- **Google** : l'application obtient un jeton d'identité Google, le backend le **vérifie** (`google-auth-library`), trouve ou crée le compte (rôle `user`) et renvoie le JWT de l'application.

### Configurer Google (identifiants OAuth, publics)
| Plateforme | Variable Expo | Type de client Google à créer |
|---|---|---|
| Web (`npx expo start --web`) | `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | Application Web — ajouter `http://localhost:8081` aux *origines JavaScript autorisées* et aux *URI de redirection autorisés* |
| Android | `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | Android — nom du package + empreinte SHA-1 du build |
| iOS | `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | iOS — bundle identifier |

⚠️ **Expo Go ne permet pas la connexion Google native** (Google refuse le schéma `exp://`). Sur téléphone il faut un build de
développement (`npx expo run:android` / EAS) avec les identifiants Android/iOS. Sur Expo Go, le bouton « Continuer avec Google »
affiche un message explicatif ; la connexion email/mot de passe et le parcours OTP fonctionnent normalement.

Côté backend, ajouter le même identifiant dans `GOOGLE_CLIENT_ID` (plusieurs valeurs possibles, séparées par des virgules,
ou `GOOGLE_ANDROID_CLIENT_ID` / `GOOGLE_IOS_CLIENT_ID`) : c'est l'audience acceptée lors de la vérification du jeton.
