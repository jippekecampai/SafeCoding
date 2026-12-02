---
name: observability
description: Zien wat je dashboard en je AI-functies in productie doen - Application Insights met OpenTelemetry, gestructureerde logs zonder persoonsgegevens of prompt-inhoud, correlatie-id's, metrics voor fouten, duur, tokens en kosten, en een paar goedkope alerts. Gebruik bij logging, monitoring, "waarom is het traag", "wat ging er mis", telemetrie, tracing, Application Insights, Log Analytics, alerts, of vóór de eerste deploy.
---

# Observability: zien wat er gebeurt

*Observability* betekent dat je kunt zien wat je app doet zonder dat je erbij zit:
welke verzoeken binnenkomen, wat er misgaat, hoe lang het duurt en wat de AI kost.
Zonder dit merk je een probleem pas als iemand klaagt, of als het budget-mailtje komt.

## Wat er al staat
- `log-playground` (Log Analytics) met een dagplafond van **0,1 GB** en 30 dagen
  bewaren. De Container Apps-omgeving stuurt de console-uitvoer van je containers
  hierheen.
- De eerste paar GB per maand zijn gratis per factuuraccount; met het dagplafond blijf
  je daar ruim onder. Controleer de actuele prijs op de Azure-prijspagina.

## 1. Application Insights erbij (bij de eerste deploy)

Een *workspace-based* Application Insights die in `log-playground` schrijft:

```bash
az monitor app-insights component create -g rg-playground-sam -a appi-dashboard-dev \
  -l swedencentral --workspace log-playground --kind web
# Sleutels uit: alleen Entra ID-authenticatie
az monitor app-insights component update -g rg-playground-sam -a appi-dashboard-dev \
  --set properties.DisableLocalAuth=true
```

Geef de managed identity van de Container App de rol **Monitoring Metrics Publisher**
op alleen deze Application Insights (skill `rbac`). Controleer de exacte CLI-opties
op Microsoft Learn.

## 2. In de code (OpenTelemetry)

**Node:** `npm i @azure/monitor-opentelemetry @azure/identity`

```ts
import { useAzureMonitor } from "@azure/monitor-opentelemetry";
import { DefaultAzureCredential } from "@azure/identity";

useAzureMonitor({
  azureMonitorExporterOptions: {
    connectionString: process.env.APPLICATIONINSIGHTS_CONNECTION_STRING,
    credential: new DefaultAzureCredential(),   // geen sleutel, managed identity
  },
  samplingRatio: 0.5,                            // helft van de traces is genoeg
});
```

**Python:** `pip install azure-monitor-opentelemetry azure-identity`, dan
`configure_azure_monitor(credential=DefaultAzureCredential())`.

De connection string zet je als omgevingsvariabele van de Container App, niet in de code.

## 3. Wat je logt, en wat nooit

| Wel loggen | Nooit loggen |
|---|---|
| Correlatie-id per verzoek | Namen, e-mailadressen, telefoonnummers, IP-adressen als dat niet nodig is |
| Route, statuscode, duur | Wachtwoorden, tokens, headers met `Authorization` of `Cookie` |
| Gebruikers-**id** gehasht of alleen de rol | De **inhoud** van prompts en antwoorden van het model |
| AI: model, deployment, aantal tokens in/uit, duur, of de guardrail blokkeerde | Hele records of API-responses |
| Foutmelding en stacktrace (alleen in de logs, nooit naar de gebruiker) | Data uit `.env` |

- **Gestructureerd** loggen (JSON met vaste velden), niet losse zinnen. Dan kun je erop
  zoeken.
- **Prompt-inhoud uit** in tracing. Veel AI-instrumentatie kan berichten meeloggen; zet
  dat uit (bijvoorbeeld `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=false` of
  `AZURE_TRACING_GEN_AI_CONTENT_RECORDING_ENABLED=false`, afhankelijk van de bibliotheek;
  controleer de documentatie).
- Logniveau in productie: `info`. `debug` alleen lokaal.
- Logs zijn ook data: zie skill `data-governance` voor bewaartermijn (30 dagen staat al).

## 4. De vier dingen die je wilt zien

| Signaal | Vraag | Waar |
|---|---|---|
| **Fouten** | Hoeveel verzoeken geven 5xx? | Application Insights → Failures |
| **Duur** | Hoe lang duurt `/api/*`, en de AI-aanroep apart? | Performance |
| **AI-gebruik** | Tokens per dag, aantal geblokkeerd door de guardrail | Eigen metric of KQL |
| **Kosten** | Loopt het budget op? | Cost Management |

Voorbeeld-KQL in Log Analytics:

```kusto
AppRequests
| where TimeGenerated > ago(1d)
| summarize aantal=count(), fouten=countif(toint(ResultCode) >= 500), p95_ms=percentile(DurationMs, 95) by Name
| order by aantal desc
```

## 5. Alerts (klein houden)
- **Eén** alert op fouten: meer dan 10 keer 5xx in 15 minuten → mail naar de leerling.
- Het budget-alert bestaat al (50% en 80%).
- Elke alertregel kost een klein bedrag per maand; begin met één. Noem de kosten
  voordat je hem aanmaakt.

## 6. Controle bij opleveren
- [ ] Een verzoek is terug te vinden in Application Insights met zijn correlatie-id.
- [ ] Zoek in de logs van vandaag op `@`, `Bearer`, `password`, en op een nepnaam uit je
      testdata: niets gevonden.
- [ ] Een AI-aanroep laat tokens en duur zien, niet de tekst.
