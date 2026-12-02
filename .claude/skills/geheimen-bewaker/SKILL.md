---
name: geheimen-bewaker
description: Controleert elk bericht en elk bestand op geheimen en gevoelige data die binnenkomt - wachtwoorden, API-sleutels, tokens, connection strings, private keys, .env-inhoud, beveiligingsrapporten en volledige klantdossiers - en stopt met een waarschuwing voordat er iets mee gebeurt. Gebruik altijd als er geplakte tekst, logs, configuratie of exportbestanden in een bericht staan, en voor elke commit.
---

# Geheimen-bewaker

`pii-shield` let op wat er **naar buiten** gaat. Deze skill let op wat er
**binnenkomt**: in de chat, in een bestand, in een log. Een geheim dat in een chat met
een AI-dienst staat, heeft de machine al verlaten.

## Wat je zoekt

Kijk naar de vorm, niet naar het onderwerp. Een uitleg over API-sleutels is geen
treffer; een regel met `sk-proj-...` wel.

### Sterke signalen (één is genoeg)

| Soort | Herken je aan |
|---|---|
| OpenAI / AI-diensten | `sk-` of `sk-proj-` gevolgd door een lange reeks; `sk-ant-` |
| Azure | storage key: 88 tekens base64 eindigend op `==`; `AccountKey=` in een connection string; `client_secret` met een lange waarde; `SharedAccessSignature`/`sig=` in een URL |
| GitHub | `ghp_`, `gho_`, `ghu_`, `ghs_`, `github_pat_` gevolgd door een lange reeks |
| Google | `AIza` + 35 tekens; JSON met `"type": "service_account"` en `"private_key"` |
| Tokens | `Authorization: Bearer <lang>`; een JWT (`eyJ...` met twee punten erin) |
| Private keys | `-----BEGIN ... PRIVATE KEY-----` |
| Algemeen | `(password|wachtwoord|pwd|secret|api_key|token)\s*[:=]\s*\S{8,}` |
| Connection strings | `postgres://user:wachtwoord@`, `mongodb+srv://user:wachtwoord@`, `Password=` in een SQL-string |
| `.env`-inhoud | meerdere regels `NAAM=waarde` met namen als `KEY`, `SECRET`, `TOKEN`, `PASSWORD` |

### Ook gevoelig (binnenkomend)

- **Beveiligingsrapporten** van een echt systeem: kwetsbaarheden met IP-adressen,
  hostnamen of een klantnaam erbij.
- **Volledige dossiers**: records met naam + e-mail + telefoon + adres, of een export
  met vijf of meer personen.
- **Medische of financiële gegevens** van personen (zie `pii-shield`, niveau A).

### Geen treffer

- Placeholders: `JOUW_SLEUTEL_HIER`, `xxx`, `<geheim>`, `sk-xxxxxxxx`, lege waarden in
  `.env.example`.
- Code die een geheim **ophaalt** zonder het te bevatten: `process.env.API_KEY`,
  `os.environ["API_KEY"]`, `DefaultAzureCredential()`.

## Wat je doet bij een treffer

1. **Stop** met de oorspronkelijke vraag.
2. **Waarschuw**, zonder het geheim te herhalen. Noem hooguit de eerste 4 tekens:
   > ⚠️ Ik zie iets dat op een geheim lijkt: een OpenAI-sleutel (`sk-p...`) in regel 12.
   > Dit staat nu in deze chat en is daarmee buiten je computer geweest.
   > **Advies:** maak een nieuwe sleutel aan en zet de oude uit (roteren). Gebruik in de
   > code `process.env.OPENAI_API_KEY` met de waarde in `.env`, of beter: managed identity,
   > dan heb je helemaal geen sleutel nodig.
   > Zal ik verdergaan zonder het geheim, of wil je het eerst weghalen?
3. **Wacht** op een antwoord. Gebruik het geheim nooit, ook niet "even om te testen".
4. **Staat het in een bestand dat in git zit**: zeg dat het in de git-geschiedenis staat,
   ook na verwijderen, en dat roteren de enige echte oplossing is. Help daarna om het uit
   de code te halen en naar `.env` of managed identity te verplaatsen.

## Voor elke commit

Dit gebeurt vanzelf: de **pre-commit-hook** (`.githooks/pre-commit`) houdt `.env`,
sleutelbestanden en echte data tegen en draait gitleaks over wat je commit. Zonder
gitleaks gaat de commit niet door (liever dicht dan lek). De **pre-push-hook** scant nog
een keer alles wat je pusht, en de workflow `veiligheid` op GitHub doet het een derde keer.

Controleer dat de hooks aanstaan met `node .guardrails/controleer.mjs`. Zelf de scan draaien:

```bash
gitleaks git --pre-commit --staged --redact
```

Blokkeert de hook: nooit `--no-verify`, nooit `core.hooksPath` wijzigen, nooit een
`gitleaks:allow`-commentaar. Haal het geheim weg. Denkt de leerling dat het vals alarm is: hij
overlegt met je begeleider.

## Niet doen

- Niet zelf inschatten dat het "wel meevalt" en de waarschuwing overslaan. De
  waarschuwing is het punt.
- Het geheim niet in je antwoord, een bestand, een commit of een log zetten.
- Niet onthouden of hergebruiken in een latere stap.
