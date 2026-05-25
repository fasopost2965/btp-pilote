---
name: Mobile UX
description: UX terrain Android-first pour BTP Pilote — max 5 actions par écran, touch targets 48x48dp, boutons 56px, formulaires 3 champs max, lisibilité soleil, navigation < 3 niveaux, états vides utiles.
triggers:
  - mobile
  - écran
  - screen
  - UX
  - UI
  - terrain
  - Android
  - touch
  - bouton
  - formulaire
  - navigation
  - design
  - accessibilité
  - lisibilité
  - interface
---

# Mobile UX

## Purpose
Utilise ce skill pour concevoir les écrans terrain de BTP Pilote.
Tout doit fonctionner pour quelqu'un debout sur un chantier, en plein soleil, fatigué, avec un Android bas de gamme.

## Conditions réelles du terrain

| Condition | Impact | Solution |
|-----------|--------|----------|
| Soleil direct | Lisibilité faible | Contraste élevé, fond clair, texte foncé |
| Poussière | Doigt imprécis | Touch targets 48×48dp minimum |
| Fatigue fin de journée | Cognition réduite | Max 5 actions par écran |
| 3G instable | Lenteur | Feedback immédiat < 500ms, optimistic UI |
| Android bas de gamme | RAM faible | Pas d'animations lourdes, bundle < 500KB |
| Une seule main | Pouce limité | Actions importantes en bas de l'écran |

## Règles absolues

```
✅ Max 5 actions principales par écran
✅ Boutons : 56px hauteur min
✅ Touch targets : 48×48dp minimum
✅ Formulaires : max 3 champs par étape
✅ Retour visuel immédiat : < 500ms
✅ Navigation : jamais > 3 niveaux de profondeur
✅ Pas de scroll obligatoire pour l'action principale
✅ États vides utiles (pas de page blanche)
✅ Libellés simples (français clair, pas de jargon ERP)
```

## Design Tokens

```typescript
colors = {
  accent:      '#EA580C',  // Safety orange — CTA principal
  accentLight: '#FED7AA',
  accentDark:  '#C2410C',
  gray:        '#64748B',
  grayLight:   '#F1F5F9',
  bg:          '#F8FAFC',  // fond clair, lisible au soleil
  surface:     '#FFFFFF',
  border:      '#E2E8F0',
  text:        '#0F172A',  // très foncé = contraste max
  success:     '#16A34A',
  warning:     '#D97706',
  danger:      '#DC2626',
}

typography = {
  fontTitle:  "Barlow Condensed",  // titres — compact, lisible
  fontBody:   "Noto Sans",         // corps — multilingue, clair
  sizeMD:     16,   // corps minimum
  sizeLG:     20,   // titres secondaires
  sizeXL:     24,   // titres principaux
}

touch = {
  minHeight: 56,   // boutons
  minTarget: 48,   // zones tactiles
}
```

## Structure type d'un écran terrain

```
┌─────────────────────────────┐
│ ← Retour     [Sync Status]  │  ← header simple
├─────────────────────────────┤
│ Titre de l'écran            │  ← 1 ligne, gros, clair
├─────────────────────────────┤
│                             │
│  [Contenu principal]        │  ← max 5 éléments visibles
│  Pas de scroll obligatoire  │
│                             │
├─────────────────────────────┤
│  [CTA Principal  56px]      │  ← en bas, toujours visible
└─────────────────────────────┘
```

## Patterns par type d'écran

### Écran principal (HomeScreen)
- 5 boutons max en colonne (pleine largeur)
- Badge sync visible en haut
- Status journal (ouvert / clôturé)
- Banner offline si hors ligne

### Écran formulaire terrain
- Max 3 champs par étape (séquencer si plus)
- Labels clairs au-dessus du champ (pas de placeholder seul)
- CTA en bas : toujours visible sans scroll
- Pré-remplir l'heure avec `now()` automatiquement

### Écran liste / timeline
- Items 56px de hauteur min
- Information principale en gras
- Info secondaire en gris à droite
- Pas de tableau (illisible sur mobile)

### Écran confirmation (Clôture)
- Résumé court de ce qui va être fait
- 1 seul CTA destructif (en rouge/danger)
- Pas de modal — écran dédié

## Composants clés

```tsx
// ActionButton — 56px, full-width, touch-safe
<ActionButton
  icon="👷"
  label="Pointage"
  onClick={...}
  variant="primary" | "secondary" | "danger"
  fullWidth
/>

// SyncStatus — badge état sync toujours visible
<SyncStatus
  state="synced" | "pending" | "uploading" | "failed" | "offline"
  pendingCount={3}
  onRetry={syncQueue}
/>

// Input terrain — 48px min, label visible
<input style={{ minHeight: 48, fontSize: 16 }} />
```

## Navigation

```
Home (/)
  ├── Pointage    /journal/:id/attendance
  ├── Photos      /journal/:id/photos
  ├── Incidents   /journal/:id/incidents
  ├── Timeline    /journal/:id/timeline
  └── Clôture     /journal/:id/close
```

Maximum 2 niveaux de navigation depuis l'accueil.
Bouton "← Retour" toujours visible en haut gauche.

## Feedback utilisateur

```
Action déclenchée → feedback immédiat (< 200ms)
  - Bouton : état "loading" (disabled + texte "...")
  - Liste : ajout optimiste immédiat
  - Erreur réseau : message clair + option retry
  - Succès : badge vert / texte confirmation
```

## États vides

```tsx
// Ne jamais laisser une liste vide sans message
{items.length === 0 && (
  <div style={{ textAlign: 'center', color: colors.textMuted }}>
    <p>Aucun pointage enregistré.</p>
    <p style={{ fontSize: 14 }}>Tapez sur "Pointer" pour commencer.</p>
  </div>
)}
```

## Never Do
- Ne jamais utiliser de tableau (`<table>`) sur mobile
- Ne jamais exiger scroll pour accéder à l'action principale
- Ne jamais mettre plus de 5 actions sur un écran
- Ne jamais utiliser de modal complexe sur terrain
- Ne jamais créer un formulaire de plus de 3 champs d'un coup
- Ne jamais utiliser des animations lourdes (parallax, transitions 3D)
- Ne jamais écrire un libellé en anglais ou jargon ERP

## Expected Output
Quand invoqué, proposer :
- Maquette ASCII de l'écran (structure visuelle)
- Composants React avec styles inline (design tokens)
- Touch targets et hauteurs respectés (48/56px)
- Gestion état vide + loading + error
- SyncStatus intégré
- Navigation simple (← Retour)
