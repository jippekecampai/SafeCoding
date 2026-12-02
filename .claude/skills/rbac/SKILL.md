---
name: rbac
description: Rechten volgens least privilege, op twee niveaus - Azure RBAC (wie en welke managed identity mag wat op welke resource) en app-rollen in het dashboard zelf (wie mag wat zien of doen). Gebruik bij elke roltoewijzing, managed identity, "toegang geven", "mag niet", 403/AuthorizationFailed, app-rollen, beheerder, kijker, of een nieuwe gebruiker.
---

# RBAC: wie mag wat

RBAC betekent *role-based access control*: je geeft rechten aan een **rol**, en mensen
of apps krijgen die rol. Er zijn twee lagen, en je hebt ze allebei nodig.

| Laag | Waar | Voorbeeld |
|---|---|---|
| **Azure RBAC** | Azure-resources | De Container App mag het model aanroepen, maar niets anders |
| **App-rollen** | Je dashboard | Een kijker ziet de grafieken, alleen een beheerder mag instellingen wijzigen |

## De drie vragen bij elk recht

1. **Wie** (persoon, groep of managed identity)?
2. **Welke rol** (de kleinste die werkt)?
3. **Op welke scope** (de kleinste: één resource, niet de hele resourcegroep)?

Schrijf het antwoord in `besluiten.md` voordat je het recht geeft.

## Azure RBAC

### Regels
- **Managed identity voor apps**, nooit een persoonlijk account of een sleutel.
- **Kleinste rol op de kleinste scope.** Op één resource, niet op de resourcegroep.
- **Geen** `Owner`, `Contributor` of `User Access Administrator` aan een app of
  managed identity. Dat zijn rollen voor mensen die beheren.
- Rollen voor mensen liefst via een **groep**, dan hoef je bij een nieuwe collega
  alleen de groep aan te passen.
- Elke nieuwe roltoewijzing komt in `besluiten.md`: wie, rol, scope, waarom.
- Rechten geven op het abonnement of hoger, of jezelf meer rechten geven: dat is een
  **guardrail-wijziging**. Geef de waarschuwing uit skill `azure-playground`.

### De rollen die je nodig hebt

| Wie | Rol | Scope | Waarvoor |
|---|---|---|---|
| Container App (managed identity) | `Cognitive Services OpenAI User` | `aif-playground-sam` | Het model aanroepen |
| Container App | `AcrPull` | de container registry | Het image ophalen |
| Container App | `Monitoring Metrics Publisher` | Application Insights | Telemetrie sturen zonder sleutel (skill `observability`) |
| Container App | `Storage Blob Data Reader` | één storage account (alleen als je dat gebruikt) | Data lezen |
| Container App | `db_datareader` in de database zelf (alleen als je Azure SQL gebruikt) | één database | Data lezen |
| De leerling | `Owner` | `rg-playground-sam` | Al ingericht; niet uitbreiden |

Schrijfrechten (`Data Contributor`, `db_datawriter`) alleen als `besluiten.md` zegt dat
het dashboard moet schrijven.

### Commando's

```bash
# Rol geven op één resource (niet op de resourcegroep)
az role assignment create --assignee <principal-id-van-de-app> \
  --role "Cognitive Services OpenAI User" \
  --scope $(az cognitiveservices account show -g rg-playground-sam -n aif-playground-sam --query id -o tsv)

# Controleren wie wat mag in je resourcegroep
az role assignment list -g rg-playground-sam --include-inherited \
  --query "[].{wie:principalName,type:principalType,rol:roleDefinitionName,scope:scope}" -o table
```

Doe de controle (`list`) bij elke oplevering en na elke deploy. Een rol die niet meer
nodig is, haal je weg.

## App-rollen in het dashboard

### Inrichten
1. Op de app-registratie van je dashboard (Entra ID → App-registraties → je app →
   **App-rollen**): maak rollen aan, bijvoorbeeld `Dashboard.Lezer` en
   `Dashboard.Beheerder`.
2. Entra ID → Enterprise-apps → je app → **Gebruikers en groepen**: wijs mensen of
   groepen een rol toe. Zet **Toewijzing vereist** op Ja: wie geen rol heeft, komt er
   niet in.
3. Easy Auth stuurt de rollen mee in `X-MS-CLIENT-PRINCIPAL` (claim `roles`).

### In de code
- De **server** controleert de rol bij elk verzoek. Een verborgen knop in de browser is
  geen beveiliging.
- **Standaard nee**: geen rol gevonden, onbekende rol of fout bij het lezen → 403.
- Eén plek in de code die de rol leest (middleware), niet in elke route opnieuw.

```ts
// middleware: alleen doorlaten met de juiste rol
export function vereisRol(rol: "Dashboard.Lezer" | "Dashboard.Beheerder") {
  return (req, res, next) => {
    const rollen = leesRollen(req);           // uit X-MS-CLIENT-PRINCIPAL
    if (rol === "Dashboard.Lezer" && (rollen.includes("Dashboard.Lezer") || rollen.includes("Dashboard.Beheerder"))) return next();
    if (rol === "Dashboard.Beheerder" && rollen.includes("Dashboard.Beheerder")) return next();
    return res.status(403).json({ fout: "Geen toegang" });
  };
}
```

### Tests (skill `test-eerst`)
- Zonder login: 401.
- Ingelogd zonder rol: 403.
- `Dashboard.Lezer` op een beheer-endpoint: 403.
- `Dashboard.Beheerder`: 200.
- Een lezer vraagt `/api/rapport/<id>` van een ander team: 403 of 404 (zie IDOR in
  skill `veilig-bouwen` §2).

## Niet doen
- Geen rol toewijzen "om te testen of het dan wel werkt". Lees de foutmelding: hij zegt
  welke actie en welke scope ontbreekt.
- Geen rechten via een gedeeld account of een gedeeld wachtwoord.
- Geen `*`-acties in een eigen roldefinitie.
