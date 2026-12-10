# Remppapäiväkirja

Full-stack-verkkosovellus remonttien ja niihin liittyvien tietojen, kuvien sekä takuutodistusten hallintaan.

## Live-demo

Sovellus on testattavissa osoitteessa: https://remppapaivakirja.vercel.app/

*(Huom: Käyttöliittymää ei ole vielä täysin optimoitu mobiililaitteille, joten sovellus toimii parhaiten tietokoneen selaimella. 
Ilmaisen palvelintason vuoksi backend-palvelin myös nukahtaa käyttämättömänä, jolloin ensimmäinen tietojen haku voi kestää noin 30–50 sekuntia, ja palvelimen uudelleenkäynnistyessä tietokanta palautuu oletusdemoremontteihin.)*

## Ominaisuudet

Sovelluksessa voi selata tehtyjä remontteja, tarkastella niistä koostettuja tilastoja, lisätä uusia remontteja, muokata olemassa olevia tietoja sekä poistaa merkintöjä. Remontteihin on mahdollista liittää kuvia ja takuutodistus. Sovellus sisältää valmiin demokannan, joka alustuu automaattisesti tyhjään tietokantaan.

## Käytetyt teknologiat

Frontend on toteutettu Reactilla ja Vitellä ja julkaistu Verceliin. Backend on rakennettu Node.js:llä ja Expressillä, tietokantana toimii SQLite, ja palvelin on julkaistu Renderiin.
