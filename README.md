# myAppStart

Application de gestion communautaire pour gérer les personnes, leurs rangs, clubs, tâches, filiations, et cotisations.

## Technologies
- React + Vite
- TypeScript
- Firebase Authentication (email/mot de passe)
- Firebase Firestore pour les personnes, profils, relations et contributions

## Fonctionnalités
- Inscription / connexion par email et mot de passe
- Création de profil utilisateur avec numéro de téléphone unique
- Gestion des membres d'une communauté
- Liens de filiation parent/enfant
- Rangs, clubs, tâches et cotisations
- Tableau de bord simple pour visualiser et éditer les personnes

## Installation
1. Copier le fichier `env.example` en `.env`
2. Remplir les variables Firebase
3. Installer les dépendances :

```bash
npm install
```

4. Lancer l'application :

```bash
npm run devnpm install -g firebase-tools
# ou sans installation globale
npx firebase --version
```

## Configuration Firebase
- Créez un projet Firebase
- Activez Authentication > Email/Password
- Activez Authentication > Anonyme pour l’option "continuer sans compte"
- Créez une base Firestore en mode test
- Copiez les clés dans `.env`

## Fichiers importants
- `src/App.tsx` : point d'entrée de l'application
- `src/components/Auth.tsx` : formulaire de connexion / inscription
- `src/components/Dashboard.tsx` : gestion des personnes
- `src/firebase.ts` : configuration Firebase

## Notes
- Le plan Firebase Spark permet d'utiliser Authentication et Firestore gratuitement.
- Si vous souhaitez ajouter la vérification SMS, il faudra configurer Firebase Phone Auth ainsi que reCAPTCHA côté web.
