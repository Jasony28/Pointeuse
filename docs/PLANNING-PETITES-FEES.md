# Planning automatique des Petites Fées dans la Pointeuse

Les passages confirmés de l'appli **Les Petites Fées** (dépôt `JPdev-create/les-petites-fees`) arrivent
déjà chaque soir, vers 19 h, dans le planning de la **Pointeuse LPF**. Le fichier
`petites-fees-planning-pointeuse.patch` permet à ce même envoi d'alimenter aussi **cette Pointeuse**
(projet Firebase `pointeuse-ldpr`).

## Ce que fait le correctif (dans le dépôt les-petites-fees)

- Chaque pointeuse **dont la clé est configurée** reçoit les passages des 6 prochaines semaines :
  - `POINTEUSE_SERVICE_ACCOUNT` → Pointeuse LPF (inchangé) ;
  - `POINTEUSE_LDPR_SERVICE_ACCOUNT` → Pointeuse (nouveau).
  Sans la nouvelle clé, tout continue comme avant.
- Chaque lieu garde son chantier dans chaque pointeuse (`pointeuseChantierId` pour LPF,
  `pointeuseLdprChantierId` pour la Pointeuse). Un chantier qui manque est créé, comme dans LPF.
- Quand un passage change, l'équipe est prévenue même si elle est planifiée sous un **nom de profil**.
- Un passage est marqué « effectué » dès qu'il a été pointé dans l'une ou l'autre pointeuse.
- Le mail « Nettoyage effectué » joint la fiche de contrôle validée, qu'elle ait été remplie dans l'une
  ou l'autre pointeuse.
- Une clé abîmée sur une pointeuse ne bloque ni l'autre pointeuse, ni les e-mails.

## Mise en place

1. **Appliquer le correctif** dans le dépôt `les-petites-fees` (sur un ordinateur, dans le dossier du dépôt) :
   ```
   git am chemin/vers/petites-fees-planning-pointeuse.patch
   git push
   ```
2. **Clé du projet pointeuse-ldpr** : console Firebase → projet `pointeuse-ldpr` → Paramètres du projet →
   Comptes de service → « Générer une nouvelle clé privée » (fichier .json).
3. **Secret GitHub** : dépôt `les-petites-fees` → Settings → Secrets and variables → Actions →
   New repository secret, nom `POINTEUSE_LDPR_SERVICE_ACCOUNT`. Valeur : tout le contenu du fichier .json.
4. **Premier essai** : onglet Actions → « Envoyer le planning aux pointeuses » → Run workflow en cochant
   « Simulation » : la liste de ce qui serait envoyé s'affiche, sans rien écrire. Relancer sans cocher pour envoyer.

À savoir : si la Pointeuse LPF et la Pointeuse restent toutes les deux branchées, chaque passage apparaît
dans les deux plannings. L'équipe est ensuite placée séparément dans chaque pointeuse.
