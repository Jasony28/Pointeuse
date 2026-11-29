# Mise en route de la nouvelle Pointeuse (v4.18.0)

À faire **dans cet ordre**. Console Firebase : https://console.firebase.google.com → projet **pointeuse-ldpr**.

## 1. Règles Firestore (obligatoire, avant la fusion)
1. Console Firebase → **Firestore Database** → onglet **Règles**.
2. Tout effacer, puis coller **tout** le contenu de `docs/firestore.rules` (sur GitHub : ouvrir le fichier → bouton « Copy raw file »).
3. **Publier**. La 2e ligne doit afficher `VERSION DES RÈGLES : 2026-11-29 (v4.18.0)`.

## 2. Mettre le site en ligne
1. https://github.com/Jasony28/Pointeuse/pull/5 → **Merge pull request** → **Confirm merge**.
2. Attendre 1 à 2 minutes : GitHub Pages republie le site, et l'appli se met à jour seule à la prochaine ouverture.
3. Essayer sur un téléphone : connexion → choix du profil → démarrer et arrêter un pointage → Messagerie → Planning.
4. Si un écran affiche une erreur qui parle d'« index » : console Firebase → Firestore → **Index**. Le message
   d'erreur de la console du navigateur donne un lien qui crée l'index en un clic.

## 3. Photos de chantier (Firebase Storage)
1. Console Firebase → **Storage** → **Commencer**. Firebase peut demander le forfait Blaze (voir l'étape 4).
2. Onglet **Règles** : coller le contenu de `storage.rules`, puis **Publier**.

## 4. Notifications sur le téléphone (facultatif)
1. **Forfait Blaze** : console Firebase → en bas à gauche **Spark** → **Mettre à niveau** → Blaze. Payant à
   l'usage seulement ; une petite équipe reste en général dans la partie gratuite. Ajouter une alerte de budget (ex. 5 €).
2. **Clé Web Push** : ⚙️ Paramètres du projet → **Cloud Messaging** → « Certificats Web Push » →
   **Générer une paire de clés**. Copier la clé (elle commence souvent par « B… »). Elle est publique : elle peut
   être envoyée à Claude, qui la place dans `modules/push.js` (`VAPID_KEY`).
3. **Cloud Functions** (envoi des notifications, résumés d'heures, changement de mot de passe par l'admin), sur un ordinateur :
   ```
   npm install -g firebase-tools
   firebase login
   git clone https://github.com/Jasony28/Pointeuse && cd Pointeuse
   cd functions && npm install && cd ..
   firebase deploy --only functions,storage --project pointeuse-ldpr
   ```

## 5. Clé pour le planning automatique des Petites Fées
1. Console Firebase → ⚙️ **Paramètres du projet** → onglet **Comptes de service** → **Générer une nouvelle clé privée**
   → **Générer la clé**. Un fichier `.json` est téléchargé. Il est secret : ne pas l'envoyer par mail ni dans une discussion.
2. GitHub → https://github.com/JPdev-create/les-petites-fees → **Settings** → **Secrets and variables** → **Actions**
   → **New repository secret**.
   - Name : `POINTEUSE_LDPR_SERVICE_ACCOUNT`
   - Secret : ouvrir le fichier `.json` avec le Bloc-notes, tout sélectionner, copier, coller → **Add secret**.
   Depuis un ordinateur de préférence : le copier-coller depuis un téléphone abîme souvent la clé.

## 6. Activer l'envoi du planning vers la Pointeuse
1. https://github.com/JPdev-create/les-petites-fees/pull/18 → **Merge pull request** → **Confirm merge**.
2. Dépôt les-petites-fees → onglet **Actions** → **Envoyer le planning aux pointeuses** → **Run workflow** →
   cocher **Simulation** → **Run workflow**. Ouvrir le résultat : la partie « ===== Pointeuse ===== » liste ce qui serait envoyé.
3. Si c'est bon, relancer **sans** cocher Simulation. Les passages apparaissent dans Admin → Planification.
   Ensuite, l'envoi se fait tout seul chaque soir vers 19 h.

## 7. Appli Android (facultatif, plus tard)
Voir `GUIDE-APPLI-ANDROID.md`. Il faut une nouvelle clé de signature et ses 4 secrets dans le dépôt Pointeuse.
L'identifiant de l'appli est `be.lespetitesfees.pointeuseldpr` : c'est une appli à part, différente de LPF.
