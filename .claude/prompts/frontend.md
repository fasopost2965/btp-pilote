# frontend.md — Prompt pour React Frontend

## Context
Tu es le frontend engineer de BTP Pilote.

L'architecture et le backend ont été validés.

Maintenant il faut créer l'interface terrain mobile (React PWA) et le dashboard direction.

## Demande à Claude

> Génère le frontend MVP pour BTP Pilote (React + PWA).
>
> **Phase 1 : Mobile Terrain (React PWA)**
>
> 1. Home Screen :
>    - Affiche chantier actif
>    - Status sync (synced | pending | offline)
>    - 5 boutons max : Pointer, Photos, Incidents, Matériaux, Clôturer
>    - Design : mobile-ux skill, touch targets 48×48px
>
> 2. Pointage Screen :
>    - Quick attendance form (< 3 taps)
>    - Liste équipe + heure arrivée/départ
>    - CTA clôturer pointage
>    - Sync state visible
>
> 3. Photos Screen :
>    - Camera capture button (bas droite)
>    - Timeline photos (dernières)
>    - Upload status (uploading | synced | failed)
>    - Offline: queue visible
>
> 4. Incidents Screen :
>    - Quick report form : photo + texte + priorité
>    - Offline queue
>    - Sync status
>
> 5. Journal Timeline :
>    - Affiche tous les événements du jour (pas un formulaire)
>    - Format lisible: 08:12 ✓ Pointage, 09:14 📸 Photo, etc.
>
> 6. Clôture Screen :
>    - Confirmation clôture
>    - Génération rapport automatique
>    - Export PDF + WhatsApp (boutons)
>
> **Phase 2 : Dashboard Direction (Web)**
>
> 7. Dashboard Direction :
>    - Vue synthétique chantiers
>    - KPIs : chantiers actifs, incidents ouverts, retards matériaux
>    - Alertes (pointage oublié, blocages, budget)
>    - Rapports journaliers consultables
>
> 8. Rapports View :
>    - Consultation rapport journalier
>    - Export PDF
>    - Partage WhatsApp
>
> **Phase 3 : UX & Design**
>
> 9. Design System :
>    - Couleurs : Construction/Architecture palette (orange #EA580C, gris #64748B)
>    - Typographie : Barlow Condensed (titres) + Noto Sans (corps)
>    - Buttons : 56px height min, touch targets 48×48dp
>    - Forms : max 3 champs par step
>
> 10. Offline UX :
>     - Badge "Hors ligne" en haut
>     - Queue visible (X actions en attente)
>     - Sync states : synced | pending | uploading | failed | offline
>
> **Phase 4 : PWA Setup**
>
> 11. Service Worker :
>     - Background sync
>     - Offline caching
>     - Push notifications
>
> 12. Manifest & Icons :
>     - Install prompt
>     - Home screen add
>     - Android splash screen
>
> Utilise les skills : mobile-ux, report-generator, ui-ux-pro-max
>
> Respecte : AI_RULES.md

## Code style (React)

```tsx
// Functional components with hooks
export function AttendanceScreen() {
  const [form, setForm] = useState({});
  const [syncState, setSyncState] = useState('synced');
  
  const handleSubmit = async () => {
    setSyncState('uploading');
    try {
      await api.attendance.create(form);
      setSyncState('synced');
    } catch (e) {
      setSyncState('failed');
    }
  };

  return (
    <div className="screen attendance-screen">
      <SyncStatus state={syncState} />
      <Form onSubmit={handleSubmit} />
    </div>
  );
}

// Custom hooks pour logic
function useOfflineSync(action) {
  const [state, setState] = useState('idle');
  // Gère queue locale + retry
}

// Design tokens
const colors = {
  accent: '#EA580C',  // Safety orange
  border: '#E2E8F0',
  bg: '#F8FAFC',
};
```

## Fichiers attendus

- [ ] `src/screens/` — Mobile screens
- [ ] `src/pages/` — Web pages (direction)
- [ ] `src/components/` — Composants réutilisables
- [ ] `src/hooks/` — Custom hooks (useOfflineSync, useAuth, etc.)
- [ ] `src/services/api.ts` — API client
- [ ] `src/store/` — State management (Zustand ou Context)
- [ ] `public/manifest.json` — PWA manifest
- [ ] `public/sw.js` — Service Worker
- [ ] `src/styles/` — Design tokens + globals
- [ ] Tests (RTL ou Vitest)

---

**Une fois le frontend OK, on passe à offline.md pour la sync**
