function alustaEsimerkkirempat(db) {
  db.serialize(() => {
    const luoTauluSql = `CREATE TABLE IF NOT EXISTS rempat (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nimi TEXT NOT NULL,
      kategoria TEXT NOT NULL,
      urakoitsija TEXT NOT NULL,
      aloitusPvm TEXT,
      lopetusPvm TEXT,
      tyonKustannukset REAL DEFAULT 0,
      materiaaliKustannukset REAL DEFAULT 0,
      onkoKotitalousvahennys INTEGER DEFAULT 0,
      kotitalousvahennys REAL DEFAULT 0,
      onkoTakuuta INTEGER DEFAULT 0,
      takuuPaattyy TEXT,
      takuutodistus TEXT,
      kuvat TEXT
    )`;

    db.run(luoTauluSql, (err) => {
      if (err) {
        console.error('Taulun luonti epäonnistui:', err.message);
        return;
      }

      db.get('SELECT COUNT(*) AS maara FROM rempat', (countErr, row) => {
        if (countErr) {
          console.error('Rivimäärän tarkistus epäonnistui:', countErr.message);
          return;
        }

        if (row.maara > 0) {
          return;
        }

        const lisaysSql = `INSERT INTO rempat (
          nimi, kategoria, urakoitsija, aloitusPvm, lopetusPvm,
          tyonKustannukset, materiaaliKustannukset, onkoKotitalousvahennys,
          kotitalousvahennys, onkoTakuuta, takuuPaattyy, takuutodistus, kuvat
        ) VALUES
          ('Kattoremontti', 'Julkisivu', 'Kattoremppa Oy', '2025-05-15', '2025-05-17', 15000, 10000, 1, 3000, 1, '2045-05-17', 'takuutodistus.pdf', 'pexels-jan-van-der-wolf-11680885-38439444.jpg'),
          ('Sähkösaneeraus', 'Sähkötyöt', 'Sähköremppa Oy', '2026-03-15', '2026-03-20', 13000, 4000, 1, 2000, 1, '2036-03-20', '', ''),
          ('Makuuhuoneen seinien maalaus', 'Pintaremontti', 'Itse', '2026-06-06', '2026-06-15', 0, 100, 0, 0, 0, '', '', 'pexels-ivan-s-5799049.jpg,pexels-blue-bird-7217930.jpg'),
          ('Makuuhuoneen lattian uusinta', 'Pintaremontti', 'Itse', '2026-06-15', '2026-06-17', 0, 1000, 0, 0, 0, '', '', 'pexels-pixabay-276671.jpg'),
          ('Parketin hionta ja lakkaus', 'Pintaremontti', 'Parkettifirma Oy', '2026-08-06', '2026-08-09', 2000, 800, 1, 700, '', '', '', 'pexels-thirdman-7258193.jpg')`;

        db.run(lisaysSql, (insertErr) => {
          if (insertErr) {
            console.error('Esimerkkiremonttien lisäys epäonnistui:', insertErr.message);
            return;
          }
          console.log('Esimerkkirempat lisätty onnistuneesti');
        });
      });
    });
  });
}

module.exports = alustaEsimerkkirempat;