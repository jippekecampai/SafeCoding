## Wat en waarom

<!-- In twee of drie zinnen: wat doet deze wijziging en waarom is hij nodig? -->

## Besluiten

<!-- Welke regels uit besluiten.md horen hierbij? Nieuwe besluiten genomen? -->

## Controle (skill: opleveren)

- [ ] Tests draaien en zijn groen; er zijn tests voor wat nieuw is
- [ ] `node .guardrails/controleer.mjs` geeft geen ✗; ik heb niets met `--no-verify` gecommit of gepusht
- [ ] Geheimen-scan schoon; geen `.env` of exportbestanden in de wijziging
- [ ] Geen wijziging aan de guardrails (`CLAUDE.md`, `.claude/skills/`, `.guardrails/`, `.githooks/`, `.claude/`, workflows), of: besproken met je begeleider
- [ ] Nieuwe packages: bestaan echt, staan in het plan, en hebben geen install-script nodig
- [ ] Alleen nepdata; geen echte persoonsgegevens
- [ ] `npm audit` / `pip-audit`: geen hoge of kritieke kwetsbaarheden
- [ ] Zonder login: redirect of 401, ook voor `/api/*`
- [ ] De API geeft alleen de afgesproken velden terug
- [ ] AI (als van toepassing): tekst van buiten gemarkeerd, uitvoer gevalideerd, `max_tokens` gezet, injectie-test groen
- [ ] Heeft de AI tijdens dit werk tekst van buiten gelezen (webpagina, issue, package-README)? Dan heb ik de wijzigingen extra goed gelezen
- [ ] Azure (als van toepassing): EU-regio, mijn eigen resourcegroep, kosten genoemd
- [ ] Ik kan in eigen woorden uitleggen wat deze code doet

## Kosten

<!-- Komt er iets bij in Azure? Wat kost het per maand? "Geen" mag ook. -->
