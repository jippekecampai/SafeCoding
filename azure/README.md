# Azure-playground

Dit is de uitleg voor mensen. De agent leest dezelfde informatie in de skill
[`azure-playground`](../.claude/skills/azure-playground/SKILL.md), met het overzicht van
de resources, de policies en het uitrolrecept.

## Opbouw

```
Dev-tenant (zie CLAUDE.md, "Jouw MSP")
└── Abonnement "Azure subscription 1"
    ├── Policies (op het abonnement, de leerling kan ze niet weghalen)
    │     alleen EU · geen dure diensten · AI zonder sleutels · modellen alleen EU + guardrail
    │     subnet vereist NSG · Container Apps alleen HTTPS en in VNet · storage niet publiek
    ├── Budget €50/maand op rg-playground-sam (mail bij 50% en 80%)
    └── rg-playground-sam  (de leerling = Owner)
          ├── vnet-playground 10.60.0.0/16
          │     └── snet-containerapps 10.60.0.0/23 ── nsg-playground-containerapps
          │                                              443 in: toegestaan
          │                                              Azure LB: toegestaan
          │                                              de rest: geweigerd
          ├── cae-playground           Container Apps-omgeving (Consumption, scale-to-zero)
          ├── log-playground           Log Analytics, max 0,1 GB per dag
          └── aif-playground-sam    AI Foundry, sleutels uit
                ├── project dashboard-playground
                ├── deployment gpt-4.1-mini (Standard, Sweden Central)
                └── guardrail-strikt (content-filter)
```

## Policies opnieuw neerzetten

De definities staan in [`policies/`](policies/). Het script doet standaard een dry run:

```powershell
./azure/policies/toewijzen.ps1 -Abonnement "Azure subscription 1"            # laat zien wat er zou gebeuren
./azure/policies/toewijzen.ps1 -Abonnement "Azure subscription 1" -Uitvoeren # echt toewijzen
```

Alleen een eigenaar van het abonnement kan dit uitvoeren.

## Bekende grenzen

- Een budget **waarschuwt**, het stopt niets.
- De leerling is ook Global Administrator in de tenant. Dat is een bewuste keuze: het is een
  testomgeving zonder echte data, waar hij mag klooien. Daarmee kan hij zichzelf in
  principe meer Azure-rechten geven; de policies en het budget zijn voor hém een
  guardrail, geen guardrails.
- **De AI zit wel in guardrails.** Alles wat Claude uitvoert, draait met de
  login van de leerling. Daarom blokkeren de guardrails (`.guardrails/guard.mjs`, `.claude/settings.json`) dat de AI policies,
  rollen, budget, NSG's of sleutels aanraakt, tokens ophaalt of data naar buiten stuurt.
  Zie `CLAUDE.md`, "De guardrails".
- Bij klanten werkt het anders: geen Global Administrator op een dagelijks account,
  beheerrechten tijdelijk via PIM. Dat leert de leerling in hoofdstuk 8.
