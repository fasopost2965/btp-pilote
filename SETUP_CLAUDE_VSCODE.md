# Setup Claude dans VSCode pour BTP Pilote

## 1️⃣ Créer la structure .claude dans ton projet

Depuis la racine de ton projet `btp-pilote/`, crée cette arborescence :

```
btp-pilote/
├── .claude/
│   ├── skills/
│   │   ├── offline-sync/
│   │   │   └── SKILL.md
│   │   ├── generate-journal/
│   │   │   └── SKILL.md
│   │   ├── tenant-safety/
│   │   │   └── SKILL.md
│   │   ├── mobile-ux/
│   │   │   └── SKILL.md
│   │   ├── report-generator/
│   │   │   └── SKILL.md
│   │   └── ui-ux-pro-max/
│   │       └── SKILL.md
│   ├── prompts/
│   │   ├── architect.md
│   │   ├── backend.md
│   │   ├── frontend.md
│   │   └── offline.md
│   └── instructions.md
├── docs/
│   ├── AI_RULES.md
│   ├── PRODUCT_SCOPE.md
│   ├── OFFLINE_STRATEGY.md
│   ├── EVENT_MAP.md
│   └── DOMAIN_LANGUAGE.md
├── cadrage_saas_btp_maroc_v_1_reference.md
└── README.md
```

## 2️⃣ Copier tous les fichiers SKILL.md générés

Tu as les 5 SKILL.md à créer dans `.claude/skills/` :

- `offline-sync/SKILL.md`
- `generate-journal/SKILL.md`
- `tenant-safety/SKILL.md`
- `mobile-ux/SKILL.md`
- `report-generator/SKILL.md`

Voir les fichiers aux chemins `/mnt/user-data/outputs/` (générés à la suite).

## 3️⃣ Créer le fichier AI_RULES.md dans docs/

C'est le document CRUCIAL qui contrôle tout le comportement de Claude.
Voir `docs/AI_RULES.md` ci-dessous.

## 4️⃣ Créer .claude/instructions.md

```markdown
# Instructions Claude pour BTP Pilote

Vous êtes le lead engineer et product architect de BTP Pilote.

## Mission
BTP Pilote est un SaaS BTP marocain **mobile-first, offline-first, centré terrain** pour PME BTP.

Le cœur du système est **JournalChantier**.

**Règle fondamentale : 1 jour = 1 chantier = 1 journal.**

## Scope MVP
- JournalChantier
- Pointage terrain
- Photos chantier
- Incidents
- Matériaux simples
- Milestones simples
- Clôture de journée
- Rapports journaliers
- Multi-tenant SaaS
- Offline-first

## Stack
- Backend: Laravel + PostgreSQL
- Frontend: React PWA
- Mobile: React PWA (Android-first)
- Stockage: S3/R2/MinIO
- Notifications: Push + WhatsApp

## Avant TOUTE génération
1. Vérifier: cela respecte-t-il le scope MVP?
2. Lire: AI_RULES.md
3. Valider: c'est plus simple que WhatsApp + papier?

## Skills activées
- offline-sync: sync offline, queue, retry
- generate-journal: JournalChantier domain
- tenant-safety: isolation multi-tenant
- mobile-ux: écrans terrain Android-first
- report-generator: rapports PDF + WhatsApp
- ui-ux-pro-max: design system terrain

## N'OUBLIE JAMAIS
ChantierOS = outil de terrain, pas ERP.
Simple > Complexe.
Terrain > Bureau.
Offline > Online.
```

## 5️⃣ Ouvrir VSCode + Claude Extension

1. Ouvre ton projet `btp-pilote/` dans VSCode
2. **Ctrl+Shift+P** (ou **Cmd+Shift+P** sur Mac)
3. Tape: `Claude: Open Chat`
4. Tu dois voir l'interface Claude en bas à droite (ou panneau latéral)

## 6️⃣ Charger le contexte dans Claude

Dans l'interface Claude, tu as une option **"+"** ou **"Context"** :

### Option A: Drag-and-drop (plus simple)
1. Sélectionne les fichiers dans VSCode:
   - `cadrage_saas_btp_maroc_v_1_reference.md`
   - `docs/AI_RULES.md`
   - `.claude/instructions.md`
2. Drag-drop dans la chat Claude
3. Claude charge automatiquement le contexte

### Option B: @-symbol (si disponible)
```
@docs/AI_RULES.md
@cadrage_saas_btp_maroc_v_1_reference.md
@.claude/instructions.md

Claude, génère la structure de base du projet...
```

### Option C: .claude/instructions.md automatique
Si tu crées `.claude/instructions.md`, Claude pour VSCode le charge **automatiquement** au démarrage.

## 7️⃣ Vérifier que Claude a le contexte

Demande à Claude dans le chat:

```
Récite-moi la règle fondamentale de BTP Pilote.
Quel est le cœur du système?
Combien de rôles max en V1?
```

Si Claude répond correctement ➜ **contexte chargé ✓**

## 8️⃣ Créer des commandes rapides (Optionnel)

Tu peux créer des **commands** Claude:

**Fichier: `.vscode/claude.commands.json`**

```json
{
  "commands": [
    {
      "name": "Generate Journal Domain",
      "description": "Génère le domaine JournalChantier",
      "prompt": "Utilise la skill generate-journal. Crée: migrations, modèles, events, API endpoints pour JournalChantier V1."
    },
    {
      "name": "Design Mobile Screen",
      "description": "Design un écran mobile terrain",
      "prompt": "Utilise la skill mobile-ux. Crée un écran pour [SPÉCIFIER]. Max 5 actions, touch targets 48×48px, Android-first."
    },
    {
      "name": "Setup Offline Sync",
      "description": "Configure la sync offline",
      "prompt": "Utilise la skill offline-sync. Propose: queue locale (IndexedDB), retry strategy, sync states."
    }
  ]
}
```

## 9️⃣ Checklist Final

- [ ] `.claude/skills/` contient tous les SKILL.md
- [ ] `.claude/instructions.md` existe
- [ ] `docs/AI_RULES.md` existe
- [ ] `cadrage_saas_btp_maroc_v_1_reference.md` est à la racine
- [ ] Claude for VSCode est installé et fonctionne
- [ ] J'ai fait un test: Claude me récite la règle fondamentale
- [ ] Contexte chargé dans Claude ✓

## 🚀 Premiers prompts à essayer

```
1. "Génère la structure des migrations Laravel pour JournalChantier V1"

2. "Conçois l'écran mobile de pointage (moins de 3 taps)"

3. "Propose une architecture de sync offline avec IndexedDB pour les photos chantier"

4. "Crée les événements métier Laravel pour le cycle journal"

5. "Design le dashboard direction avec 3 KPIs principaux"
```

---

**Note**: Si Claude for VSCode te demande un "Context Window", essaie d'upgrader vers Claude 3.5 Sonnet ou Claude Pro pour plus de tokens.

