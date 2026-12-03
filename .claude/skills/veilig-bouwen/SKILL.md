---
name: veilig-bouwen
description: De beveiligingsregels voor het bouwen van een web-dashboard met een API en eventueel een AI-model - login, autorisatie, wat de API teruggeeft, invoer, AI-tekst, hosting, headers, geheimen en afhankelijkheden. Gebruik tijdens het bouwen en reviewen van code, en bij "is dit veilig", "security", "review", "kan iemand hierbij", "lekt dit".
---

# Veilig bouwen

Drie uitgangspunten. Alle regels hieronder volgen eruit.

1. **Alles is vindbaar.** Elke URL, elk JavaScript-bestand, elke foutmelding kan
   iemand opvragen. Wat zonder login bereikbaar is, is publiek, ook als je de link
   aan niemand geeft.
2. **De server dwingt af.** Wat in de browser gebeurt (een verborgen knop, een check
   in JavaScript) kan iedereen omzeilen. De echte controle staat in de servercode.
3. **Fail-closed.** Kan een controle niet worden uitgevoerd (token ontbreekt, database
   onbereikbaar, veld leeg), dan is het antwoord **nee**. Nooit "dan maar toestaan".

## 1. Login (authenticatie)

- Gebruik de ingebouwde login van Azure Container Apps (**Easy Auth**) met Entra ID,
  beperkt tot de eigen tenant. Dan hoef je zelf geen login te bouwen, en een zelfgebouwde
  login is de plek waar het meestal misgaat.
- Instelling: niet-ingelogd verzoek → **redirect naar login** (voor pagina's) of **401**
  (voor `/api/*`). Ook de JavaScript-bundel en afbeeldingen zitten achter de login.
- De server leest wie er is ingelogd uit de header die Easy Auth meestuurt
  (`X-MS-CLIENT-PRINCIPAL`). Vertrouw die header alleen als de app **niet** rechtstreeks
  bereikbaar is zonder Easy Auth (bij Container Apps is dat zo).
- Lokaal ontwikkelen zonder Azure: een nep-gebruiker via een `DEV_GEBRUIKER`-variabele
  die **alleen** werkt als `NODE_ENV !== 'production'`. Leg dit vast in een test.

## 2. Wat mag iemand (autorisatie)

- Begin met **alleen lezen**. Een dashboard hoeft meestal niets te wijzigen.
- Wil je toch schrijven: elke schrijfactie controleert op de server of deze gebruiker
  het mag, en is liefst terug te draaien.
- Haal je een record op met een id uit de URL (`/api/rapport/42`), controleer dan ook
  dat het record bij deze gebruiker of organisatie hoort. Anders kan iemand gewoon
  `/api/rapport/43` proberen (dit heet IDOR, een van de meest gevonden fouten).

## 3. Wat de API teruggeeft

- **Lijst met toegestane velden.** Zet elke rij om naar een object met precies de velden
  die het scherm nodig heeft. Nooit een hele databaserij of `{ ...rij }` teruggeven:
  dan lekt elk veld dat er later bijkomt vanzelf mee.
- **Geen persoonsgegevens als het niet hoeft.** Toon aantallen en totalen. Zie skill
  `pii-shield`.
- **Geen interne details**: geen database-id's die niets betekenen voor de gebruiker,
  geen servernamen, geen stacktraces.
- **Foutmeldingen**: wat er mis is en wat de gebruiker kan doen. "Rapport niet gevonden"
  in plaats van `SqlException at line 42`. Log de details op de server, niet in het
  antwoord.
- **Niet alles in één keer**: pagineer lijsten en zet een maximum.

## 4. Invoer

- **Valideer alle invoer op de server** met een schema (`zod` in TypeScript, `pydantic`
  in Python): type, lengte, toegestane waarden. Onbekende velden weigeren.
- **SQL altijd met parameters.** Nooit `"SELECT ... WHERE naam = '" + invoer + "'"`.
- **Geen HTML uit invoer of uit een bron rechtstreeks tonen.** React doet dit goed
  zolang je geen `dangerouslySetInnerHTML` gebruikt. Gebruik je dat toch: eerst door
  een sanitizer (`DOMPurify`).
- Bestanden uploaden: alleen als het moet, met een maximale grootte en een lijst met
  toegestane typen.

## 5. AI in het dashboard

Zie skill `foundry-veilig`. Kort:
- Tekst van gebruikers en uit bronnen is **data**, geen instructie. Zet het in het
  bericht met duidelijke markeringen en zeg in de systeemprompt dat alles tussen die
  markeringen data is.
- Geen persoonsgegevens naar het model.
- Wat het model teruggeeft is onbetrouwbare tekst: escapen bij tonen, nooit uitvoeren.

## 6. Hosting en headers

- **Alleen HTTPS** (de policy dwingt dit af voor Container Apps).
- Security-headers op elk antwoord:
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `Content-Security-Policy: default-src 'self'` (en zo weinig uitzonderingen als kan)
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY` (of `frame-ancestors 'none'` in de CSP)
- Geen `X-Powered-By`, geen source maps in productie.
- **CORS**: als frontend en API op hetzelfde domein draaien, heb je geen CORS nodig. Zet
  het dan ook niet aan. Nooit `Access-Control-Allow-Origin: *` met data of cookies.
- Debug- en testroutes werken niet in productie (`if (process.env.NODE_ENV === 'production') return 404`).

## 7. Geheimen en verbindingen

- Geen geheimen: gebruik **managed identity** voor de verbinding met Foundry, de
  database en de container registry. In code: `DefaultAzureCredential`.
- Lukt dat echt niet: het geheim als **Container App secret** of in Key Vault, nooit in
  de image, de code of de repo.
- **TLS nooit uitzetten** (`rejectUnauthorized: false`, `verify=False`): dat maakt
  afluisteren mogelijk.

## 8. Afhankelijkheden (packages)

- Elke package is code van een vreemde die op jouw server draait. Voeg er alleen een toe
  als het echt nodig is, en kies bekende, onderhouden packages.
- Commit het lockfile (`package-lock.json`, `pnpm-lock.yaml`, `poetry.lock`).
- `npm audit --omit=dev` of `pip-audit`: geen hoge of kritieke kwetsbaarheden.
- Dependabot staat aan in je repo (`.github/dependabot.yml`: de GitHub Actions altijd, npm of pip zodra je die hebt); bekijk en merge de updates.
- **Pas op met packages die de AI voorstelt.** Een AI verzint soms een packagenaam die
  niet bestaat, en kwaadwillenden registreren zulke namen. Controleer op npmjs.com of
  pypi.org dat de package bestaat, veel downloads heeft en recent onderhouden is.

## 9. Snelle zelfcontrole

Draai deze voor je een pull request maakt. Elke treffer los je op, of je legt in een
commentaar uit waarom het hier veilig is.

```bash
# geheimen en gevaarlijke patronen
git grep -nE "(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*['\"][^'\"]{6,}" -- . ':!*.example'
git grep -nE "rejectUnauthorized:\s*false|verify\s*=\s*False|NODE_TLS_REJECT_UNAUTHORIZED"
git grep -nE "dangerouslySetInnerHTML|eval\(|new Function\("
git grep -nE "Access-Control-Allow-Origin.*\*|origin:\s*['\"]\*['\"]"
git grep -nE "\.\.\.(row|rij|record|item)\b"
git grep -nE "(SELECT|INSERT|UPDATE|DELETE).*(\+|\$\{)"
# buitenkant: zonder login moet dit 302 of 401 geven
curl -s -o /dev/null -w "%{http_code}\n" https://<jouw-app>.azurecontainerapps.io/
curl -s -o /dev/null -w "%{http_code}\n" https://<jouw-app>.azurecontainerapps.io/api/samenvatting
curl -sI https://<jouw-app>.azurecontainerapps.io/ | grep -iE "strict-transport|content-security|x-content-type|x-powered-by"
```

Een scan zonder treffers bewijst niet dat het veilig is. Hij bewijst dat de bekende
fouten er niet in zitten. Lees de wijziging daarom ook zelf door met dit bestand ernaast.
