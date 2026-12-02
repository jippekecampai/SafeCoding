# Problemen oplossen tijdens de reis

Lees dit zodra iets niet lukt. Herken het probleem aan de melding, los het op met de
leerling, en houd het rustig: het ligt bijna nooit aan hem.

## Zo help je

1. **Kijk zelf.** Draai een leescommando om te zien wat er aan de hand is (`az account show`,
   `git status`, `node --version`, `az --version`). Vraag hem niet om lange uitvoer te
   plakken. Zie je een lange foutmelding: lees hem zelf, en toon hem niet.
2. **Zeg het in één zin**, zonder jargon en zonder schuld: "Windows kent `git` nog niet,
   omdat de terminal van vóór de installatie is. Dat is normaal."
3. **Eén oplossing tegelijk**, als kant-en-klaar commando. Mag je het zelf uitvoeren
   (inloggen, configuratie voor de CLI, leescommando's): bied dat aan, en doe het na zijn "ja".
4. **Controleer** of het werkte, weer zelf.
5. **Twee keer mislukt?** Stop met hetzelfde proberen. Kies een andere weg uit de tabel, of
   zeg eerlijk dat dit iets voor de beheerder van de dev-tenant is, en zet het met datum
   onder "Notities" in `voortgang.md`. Ga dan verder met iets wat wél kan, zodat de sessie
   niet vastloopt.
6. Schrijf onder "Wat de AI over mij leert" wat er misging en hoe het opgelost is.

Toon en tempo: kort, rustig, af en toe geruststellen ("Dit overkomt iedereen de eerste
keer"). Geen muur tekst, geen tracebacks, geen drie oplossingen tegelijk.

## Bekende problemen

| Je ziet | Wat er aan de hand is | Oplossing |
|---|---|---|
| `git`, `node`, `az` of `winget` "is not recognized" | De terminal is van vóór de installatie | Terminal sluiten en een nieuwe openen. Nog steeds: `winget install` van dat pakket opnieuw |
| `The '<' operator is reserved for future use` | Er stond een invulplek zoals `<naam>` in het commando | Geef het volledige commando met de echte waarde |
| `running scripts is disabled on this system` | PowerShell staat geen scripts toe (standaard op Windows) | Gebruik de Node-variant: `node .guardrails/installeer.mjs --uitvoeren`. Moet een `.ps1` echt: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (vraag eerst "ja") |
| `az login` blijft hangen op "Select the account" | Het Windows-inlogvenster (WAM) staat achter Claude Desktop of verschijnt niet | Eerst kijken of er een venster achter staat. Anders: `az config set core.enable_broker_on_windows=false` en opnieuw `az login --tenant devtenant.onmicrosoft.com` (opent de browser). Dat mag jij uitvoeren |
| Lange rode traceback na <kbd>Ctrl</kbd>+<kbd>C</kbd> bij `az login` | Het afbreken zelf; de eigenlijke oorzaak is het inlogvenster | Negeer de traceback; zie de regel hierboven |
| Browser opent niet bij `az login` | Geen standaardbrowser, of geblokkeerd | `az login --tenant devtenant.onmicrosoft.com --use-device-code`: open de link en vul de code in. Weigert de tenant dat (beleid), dan via de beheerder |
| `AADSTS` met "Conditional Access", "MFA" of "device not compliant" | De tenant eist iets wat dit apparaat of account niet heeft | Niet omzeilen. Laat hem in de browser de MFA-stap afmaken; lukt dat niet: beheerder van de dev-tenant |
| `AADSTS50020`, "user account … does not exist in tenant" of "needs to be added as an external user" | Het werkaccount is (nog) geen gast in de dev-tenant, of de uitnodiging is niet geaccepteerd | Laat hem de uitnodigingsmail voor de dev-tenant zoeken en accepteren, en opnieuw inloggen. Geen uitnodiging gehad: beheerder van de dev-tenant |
| Browser logt automatisch in met een ander account | Er is al een ander Microsoft-account aangemeld | In de browser "Ander account gebruiken" kiezen en het eigen werkaccount nemen, of een InPrivate-venster |
| `No subscriptions found` | Het account heeft (nog) geen abonnement in de dev-tenant | `az login --tenant devtenant.onmicrosoft.com --allow-no-subscriptions` om in te loggen; een abonnement of rol regelt de beheerder |
| `az account show` toont een andere tenant | Ingelogd in de productietenant of bij een klant | Niet verder. `az login --tenant devtenant.onmicrosoft.com` en opnieuw controleren |
| `AuthorizationFailed` | Geen rechten op deze resourcegroep of dit abonnement | Laat zien welke rol hij heeft: `az role assignment list --assignee` met zijn account en `--all -o table`. Rechten erbij gaat via de beheerder |
| `RequestDisallowedByPolicy` | Een policy houdt het tegen, en dat is de bedoeling | Lees samen welke policy het is en kies de toegestane variant (EU-regio, tag erbij). Niet omzeilen |
| `GEBLOKKEERD DOOR DE GUARDRAILS` | De guardrails houden iets tegen | Leg uit wat de regel beschermt en kies de veilige weg (zie `CLAUDE.md`, "De guardrails") |
| Claude meldt een fout in een settings-bestand | Kapotte JSON: dan staan alle regels erin uit | Niet zonder verder. `node .guardrails/controleer.mjs` laat zien welk bestand |
| De PSA-MCP uit "Jouw MSP" ontbreekt of geeft een fout | De connector of MCP-server staat niet aan, of de leerling heeft geen toegang | Gewoon de vragen stellen (start.md, stap 3); zeg dat hij de koppeling later kan aanzetten |
| De PSA-MCP geeft geen tickets of projecttaken | Geen koppeling met de PSA, of (nog) weinig werk | Zeg het in één zin en vraag de focus gewoon (start.md, stap 3) |
| `git clone` vraagt om inloggen of geeft 404 | Geen toegang tot de repo, of niet ingelogd bij GitHub | In de browser bij GitHub inloggen en het opnieuw proberen; geen toegang: de beheerder van de repo |
| Claude ziet de skills niet | Het Code-tabblad laadt ze soms niet vanzelf | Lees zelf `.claude/skills/<naam>/SKILL.md` (zie `CLAUDE.md`) |

Staat het probleem er niet in: zoek het op in de officiële documentatie (Microsoft Learn,
GitHub-docs), zeg dat je het opzoekt, en zet de oplossing daarna in je notities.
