# PII-patronen

Kijk naar hoe tekst **eruitziet**, niet waar hij over gaat. Een uitleg over wat een BSN
is, bevat geen BSN. Een kolom met negen cijfers naast namen wel.

**Combinatieregel:** twee zwakke signalen in hetzelfde record wegen zwaarder dan één
sterk signaal alleen. Naam + geboortedatum + adres is een dossier, ook al is elk veld
los niet niveau A.

## Niveau A: gaat nooit naar buiten

### BSN (burgerservicenummer)
- Vorm: 8 of 9 cijfers, soms als `1234.56.782` of `123 45 6782`.
- **Controleer met de 11-proef** voordat je het als BSN behandelt; dat haalt de meeste
  ordernummers eruit. Vermenigvuldig de 9 cijfers van links naar rechts met
  `9, 8, 7, 6, 5, 4, 3, 2, -1` en tel op. Deelbaar door 11 (en niet allemaal nullen) = BSN.
- Kolomnamen: `bsn`, `burgerservicenummer`, `sofinummer`, `persoonsnummer`.

### Financieel
- **IBAN**: `NL\d{2}[A-Z]{4}\d{10}` (Nederland), algemeen `[A-Z]{2}\d{2}[A-Z0-9]{11,30}`.
  Niveau A als het bij een persoon hoort.
- Creditcard: 13 tot 19 cijfers die de Luhn-check halen.
- Salaris: `salaris`, `brutoloon`, `netto`, `loonstrook` met een bedrag.

### Identiteitsbewijzen
- Paspoort/ID-kaart: `[A-Z]{2}[A-Z0-9]{6}\d`, of regels met `<<<<` (MRZ).
- Woorden: `paspoortnummer`, `documentnummer`, `rijbewijs`.

### Adres en leven
- Postcode + huisnummer samen: `\d{4}\s?[A-Z]{2}` plus een straat. Alleen een postcode
  is niveau C.
- Geboortedatum: `geboortedatum`, `geb.`, `DOB`, of een datum in een record met een naam.
- Privé-mobiel: `06[-\s]?\d{8}`, `\+316\d{8}`. Algemene nummers van een bedrijf zijn C.

### Bijzondere gegevens (AVG artikel 9)
Gezondheid (`ziekmelding`, `verzuim`, `diagnose`, `medisch`), vakbond, religie,
afkomst, politieke voorkeur, seksuele geaardheid, biometrie. Gekoppeld aan een persoon:
altijd niveau A.

## Niveau B: eerst vragen

- **E-mailadres**: `[\w.+-]+@[\w-]+\.[\w.-]+`. Het lek dat het vaakst voorkomt, en vaak in
  bulk.
- **Namen**: herken namen aan de kolom (`naam`, `displayName`, `medewerker`, `eigenaar`),
  niet aan de vorm in vrije tekst.
- **Werk en HR**: `functie`, `afdeling`, `manager`, `personeelsnummer`, `beoordeling`.
- **Beveiliging per persoon**: MFA-status, laatste inlog, risico, beheerdersrol. Dit is
  gevaarlijk omdat het samen een doelwittenlijst vormt.
- **Apparaten**: apparaatnaam met initialen, serienummers, MAC-adressen bij een eigenaar.

## Niveau C: alleen een herinnering

- Organisatienamen, domeinnamen, tenant-id's.
- Totalen en percentages, zolang er geen kleine groepjes in zitten.
- Instellingen, productnamen, aantallen licenties.

**Kleine groepen:** "1 van de 1 beheerders bij een klein bedrijf heeft geen MFA"
maakt een persoon herkenbaar. Behandel aantallen onder de 5 binnen een benoemde groep
als niveau B.

## Geen treffer

- Placeholders en nepdata: `jan.jansen@example.com`, `test@test.nl`, `user@contoso.com`,
  `123456789` (haalt de 11-proef niet), `NL00BANK0000000000`.
- Alleen kolomnamen zonder rijen eronder.
- Serviceaccounts en managed identities zonder persoon erachter.
- Code die naar een veld verwijst (`rij.email`) zonder een waarde te bevatten.
