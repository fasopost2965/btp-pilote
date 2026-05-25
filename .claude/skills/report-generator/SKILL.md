---
name: Report Generator
description: Generate daily chantier reports, PDFs, WhatsApp-ready summaries, and concise operational exports from JournalChantier data.
triggers:
  - rapport
  - report
  - PDF
  - WhatsApp
  - export
  - journalier
  - résumé
  - RapportJournalier
---

# Report Generator

## Purpose
Use this skill whenever generating journal reports, PDF exports, daily summaries,
WhatsApp messages, operational dashboards, or shareable chantier outputs.

## Contexte Produit
Les rapports journaliers sont un **output critique** de BTP Pilote.
Ils doivent être :
- **rapides à générer** (déclenchement auto après clôture journal)
- **faciles à lire** (max 1 page A4)
- **utiles terrain** (chef de chantier lit en 2 min)
- **shareable** (PDF + WhatsApp)

## Core Rules
- Reports doivent être centrés sur la journée journal.
- Préférer les résumés compacts aux rapports détaillés.
- Une action clé = un bloc, hiérarchisé par importance.
- Export facile en PDF (A4 portrait, fond blanc).
- WhatsApp format: plain text, max 1000 chars, aucune image lourde.

## Structure Rapport Standard

### Header (obligatoire)
```
RAPPORT JOURNALIER — CHANTIER FONDATIONS CASABLANCA
Date: 18 Janvier 2025 | Chef de chantier: Ahmed Ben Youssef
Tenant: Bâtiment Maroc SARL | Statut: ✓ Clôturé
```

### Sections
| Section           | Contenu                              | Ligne |
|-------------------|--------------------------------------|-------|
| **Attendance**    | 12 ouvriers présents, 0 absences     | 1     |
| **Incidents**     | ⚠️ 1 incident (béton insuffisant)   | 2     |
| **Photos**        | 5 photos chantier ajoutées           | 3     |
| **Materials**     | 📦 Ciment: -2T, Ferraillage: +5U    | 4     |
| **Milestones**    | 🎯 Coulage fondations 40% → 60%     | 5     |
| **Blockers**      | ❌ Aucun blocker majeur              | 6     |
| **Next Actions**  | - Livraison béton confirmée demain   | 7     |

### Footer
```
Rapport généré le 18/01/2025 à 17:45 par BTP Pilote
Export: PDF | Version: 1.0
```

## Never Do
- Do not créer un rapport lourd style BI.
- Do not inclure de graphiques complexes V1.
- Do not mélanger comptabilité et opérationnel.
- Do not nécessiter une édition manuelle du rapport.

## Events + Triggers
```php
JournalClosed event → ReportGeneratedJob → stockage PDF + envoi WhatsApp
```

## Formats Supportés V1
- **PDF**: A4 portrait, marge 12mm, footer avec date/entreprise
- **WhatsApp**: Plain text, emojis simples, 1 lien téléchargement PDF
- **Web View**: HTML responsive, lecture seule

## Expected Output
When asked, propose:
- structure rapport (sections + ordre),
- template Blade Laravel (PDF generation),
- job asynchrone ReportGeneratedJob,
- WhatsApp text formatter,
- tests: rapport génération après clôture journal,
- migration: table `reports` (id, journal_id, tenant_id, pdf_url, sent_at).
