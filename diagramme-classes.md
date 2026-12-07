# Diagramme de classes UML — GeoAssist

Ce diagramme reprend les quatre collections principales du cahier des charges : `Users`, `Secteurs`, `Sites` et `Interventions`. Les notes et les changements de statut sont représentés comme des sous-documents intégrés à une intervention, pas comme des collections séparées.

```mermaid
classDiagram
direction LR

class User {
  +ObjectId id
  +String nom
  +String email
  +String motDePasseHache
  +Role role
  +Boolean disponibilite
  +GeoPoint localisation
  +Date positionMiseAJourLe
}

class Secteur {
  +ObjectId id
  +String code
  +String libelle
  +Boolean actif
}

class Site {
  +ObjectId id
  +String nom
  +String adresse
  +GeoPoint localisation
}

class Intervention {
  +ObjectId id
  +String titre
  +String description
  +GeoPoint localisation
  +StatutIntervention statut
  +Date creeeLe
  +Date termineeLe
}

class Note {
  +String texte
  +Date creeeLe
}

class ChangementStatut {
  +StatutIntervention statut
  +Date date
}

class GeoPoint {
  +String type = Point
  +Number longitude
  +Number latitude
}

class Role {
  <<enumeration>>
  CLIENT
  TECHNICIEN
}

class StatutIntervention {
  <<enumeration>>
  A_PRENDRE_EN_CHARGE
  AFFECTEE
  EN_COURS
  TERMINEE
}

User "1 client" --> "0..*" Site : possède
Secteur "1" --> "0..*" Site : classe
User "1 client auteur" --> "0..*" Intervention : signale
Site "1" --> "0..*" Intervention : concerne
Secteur "1" --> "0..*" Intervention : secteur figé
User "0..1 technicien affecté" --> "0..*" Intervention : prend en charge
Intervention "1" *-- "0..*" Note : journal
Intervention "1" *-- "1..*" ChangementStatut : historique
User "1 auteur" <-- "0..*" Note : écrit par
User "1 acteur" <-- "1..*" ChangementStatut : réalisé par
User "1 technicien" --> "0..1" GeoPoint : dernière position
Site "1" --> "1" GeoPoint : position
Intervention "1" --> "1" GeoPoint : position copiée du site
```

## Règles métier à garder avec le diagramme

- Un utilisateur a un seul rôle : client ou technicien. Les champs de disponibilité et de dernière position concernent les techniciens.
- Un client possède ses sites et crée ses interventions. Un site et son secteur doivent appartenir au périmètre autorisé du client.
- À la première intervention d’un site, son point géographique et son secteur sont figés pour l’intervention.
- Une intervention peut n’avoir aucun technicien avant sa prise en charge. Après affectation, seul ce technicien peut la démarrer puis la terminer.
- Chaque création ou transition réussie ajoute une entrée d’historique avec l’acteur et la date. Les notes sont limitées à 1 000 caractères et ne peuvent être ajoutées qu’avant la clôture.
- Les positions sont des points GeoJSON avec les coordonnées dans l’ordre `[longitude, latitude]`. MongoDB utilise un index `2dsphere` pour la recherche par proximité.

> Note de modélisation : le cahier des charges exige quatre collections principales et demande un journal des notes et transitions. Le diagramme montre donc `Note` et `ChangementStatut` comme sous-documents de `Intervention`; leur forme exacte dans Mongoose reste un choix d’implémentation.
