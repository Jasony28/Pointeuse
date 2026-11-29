# Planning automatique des Petites Fées dans la Pointeuse

Les passages confirmés de l'appli **Les Petites Fées** (dépôt `JPdev-create/les-petites-fees`) partent chaque
soir vers 19 h dans le planning de la **Pointeuse LPF**. Avec la PR
https://github.com/JPdev-create/les-petites-fees/pull/18, ils partent aussi vers **cette Pointeuse**
(projet Firebase `pointeuse-ldpr`), dès que le secret `POINTEUSE_LDPR_SERVICE_ACCOUNT` est ajouté.

- Chaque lieu garde son chantier dans chaque pointeuse : `pointeuseChantierId` pour LPF,
  `pointeuseLdprChantierId` pour la Pointeuse. Un chantier qui manque est créé.
- Quand un passage change, l'équipe est prévenue, même si elle est planifiée sous un nom de profil.
- Un passage est marqué « effectué » dès qu'il est pointé dans l'une ou l'autre pointeuse. La fiche de contrôle
  validée part avec le mail du soir, quelle que soit la pointeuse où elle a été remplie.
- Si les deux pointeuses restent branchées, chaque passage apparaît dans les deux plannings.

La mise en place pas à pas est dans `MISE-EN-ROUTE.md`, étapes 5 et 6.
