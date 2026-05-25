# 🚀 START HERE — BTP Pilote Setup Guide

## 📌 Tu es ici si :
- ✅ Tu as un dossier `btp-pilote/` en local
- ✅ Tu as VS Code + Claude for VSCode installé
- ✅ Tu as les documents du projet (AI_RULES.md, cadrage, etc.)

---

## ⏱️ Quick Start (5 min)

### 1. Copie les fichiers dans ton projet

**Télécharge TOUS les fichiers depuis `/mnt/user-data/outputs/`**

Puis mets-les dans cette arborescence :

```
btp-pilote/
├── .claude/
│   ├── skills/
│   │   ├── offline-sync/SKILL.md
│   │   ├── generate-journal/SKILL.md
│   │   ├── tenant-safety/SKILL.md
│   │   ├── mobile-ux/SKILL.md
│   │   ├── report-generator/SKILL.md
│   │   └── ui-ux-pro-max/SKILL.md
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
│   └── DOMAIN_LANGUAGE.md
├── .devcontainer/
│   └── devcontainer.json
├── cadrage_saas_btp_maroc_v_1_reference.md
├── docker-compose.yml
├── README.md
└── apps/{api-laravel,web-react}/
```

### 2. Ouvre Claude for VSCode

Dans VS Code :
- **Ctrl+Shift+P** → `Claude: Open Chat`
- Interface Claude en bas à droite

### 3. Charge le contexte

**Drag-drop dans le chat:**
1. Sélectionne ces fichiers :
   - `docs/AI_RULES.md`
   - `cadrage_saas_btp_maroc_v_1_reference.md`
   - `.claude/instructions.md`
2. Drag-drop → Chat Claude

**Ou utilise @-symbols:**
```
@docs/AI_RULES.md
@cadrage_saas_btp_maroc_v_1_reference.md
@.claude/instructions.md

Claude, récite-moi la règle fondamentale.
```

### 4. Vérifier le contexte

Demande à Claude :
```
"Quelle est la règle fondamentale de BTP Pilote?"

Réponse attendue:
"1 jour = 1 chantier = 1 journal"
```

Si Claude répond correctement → **Contexte chargé ✓**

---

## 🎯 Premiers prompts à lancer

### 1️⃣ Architecture

```
@.claude/prompts/architect.md

Crée l'architecture MVP de BTP Pilote.
Utilise les skills: generate-journal, tenant-safety, offline-sync.
```

### 2️⃣ Backend

```
@.claude/prompts/backend.md

Génère le backend Laravel MVP.
Inclus: migrations, modèles, actions, events, routes, policies, tests.
```

### 3️⃣ Frontend

```
@.claude/prompts/frontend.md

Génère le frontend React MVP.
Inclus: écrans mobile, design system, PWA setup.
Utilise la skill: mobile-ux.
```

### 4️⃣ Offline Sync

```
@.claude/prompts/offline.md

Crée la stratégie offline-first complète.
Inclus: IndexedDB, retries, conflict resolution, tests.
```

---

## ✅ Checklist

- [ ] Fichiers téléchargés et copiés
- [ ] Claude for VSCode fonctionne
- [ ] Contexte chargé (AI_RULES.md + instructions.md)
- [ ] Test: Claude récite la règle fondamentale
- [ ] Architecture générée
- [ ] Backend généré
- [ ] Frontend généré
- [ ] Offline sync implémentée

---

## 📚 Fichiers essentiels

| Fichier | Importance | Pourquoi |
|---------|-----------|---------|
| `docs/AI_RULES.md` | 🔴 CRITIQUE | Les 22 règles du projet |
| `.claude/instructions.md` | 🔴 CRITIQUE | Instructions Claude |
| `cadrage_saas_btp_maroc_v_1_reference.md` | 🟠 Haute | Scope produit |
| `.claude/prompts/*.md` | 🟠 Haute | Utilise pour générer |

---

## 💡 Tips

**Tip 1**: Claude peut perdre les chats → copie les réponses importantes

**Tip 2**: Pose des questions précises avec les skills et AI_RULES.md

**Tip 3**: Segmente les générations (architecture → backend → frontend → offline)

**Tip 4**: Si Claude ne répond pas correctement, recharge les fichiers via drag-drop

---

## 🚀 C'est parti !

Ouvre Claude et lance :

```
@.claude/prompts/architect.md

Claude, commençons par l'architecture...
```

**Bonne chance ! 🏗️**

---

**Document de démarrage rapide pour BTP Pilote**  
**Crée le**: 18 janvier 2025  
**Next**: Voir SETUP_CLAUDE_VSCODE.md pour plus de détails
