const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const alustaEsimerkkirempat = require('./luoRempat');

const app = express();
const PORT = process.env.PORT || 8080;
const tiedostoKansio = path.join(__dirname, 'ladatutTiedostot');

if (!fs.existsSync(tiedostoKansio)) {
  fs.mkdirSync(tiedostoKansio, { recursive: true });
}

app.use(cors());
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));
app.use(express.json());

const dbPath = path.join(__dirname, 'rempat.db');
const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.error('Kantaa ei voida avata:', error.message);
    return;
  }
  alustaEsimerkkirempat(db);
});

app.get('/', (req, res) => {
  return res.status(200).json({ message: 'Palvelin toimii' });
});

app.get('/rempat/all', (req, res) => {
  db.all('SELECT * FROM rempat', (error, result) => {
    if (error) {
      console.error(error.message);
      return res.status(400).json({ message: error.message });
    }

    const muokatut = result.map((r) => ({
      ...r,
      onkoKotitalousvahennys: Boolean(r.onkoKotitalousvahennys),
      onkoTakuuta: Boolean(r.onkoTakuuta),
      kuvat: r.kuvat ? r.kuvat.split(',').filter(Boolean) : []
    }));

    return res.status(200).json(muokatut);
  });
});

app.get('/rempat/one/:id', (req, res) => {
  const id = req.params.id;

  db.get('SELECT * FROM rempat WHERE id = ?', [id], (error, result) => {
    if (error) {
      console.error(error.message);
      return res.status(400).json({ message: error.message });
    }
    if (!result) {
      return res.status(404).json({ message: 'Haettua remonttia ei ole' });
    }
    return res.status(200).json(result);
  });
});

app.delete('/rempat/delete/:id', (req, res) => {
  const id = req.params.id;

  db.run('DELETE FROM rempat WHERE id = ?', [id], function (error) {
    if (error) {
      console.error(error.message);
      return res.status(400).json({ message: error.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Ei poistettavaa remonttia' });
    }
    return res.status(200).json({ count: this.changes });
  });
});

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, tiedostoKansio);
  },
  filename: (req, file, callback) => {
    callback(null, file.originalname);
  }
});

const upload = multer({ storage });
app.use('/ladatutTiedostot', express.static(tiedostoKansio));

const remppaTiedostot = upload.fields([
  { name: 'kuvat' },
  { name: 'takuutodistus', maxCount: 1 }
]);

app.post('/rempat/add', remppaTiedostot, (req, res) => {
  const remppa = req.body;
  const ladatutKuvat = req.files?.kuvat || [];
  const kuvaNimi = ladatutKuvat.length > 0
    ? ladatutKuvat.map((f) => f.originalname).join(',')
    : '';
  const takuutodistusNimi = req.files?.takuutodistus?.[0]?.originalname || remppa.takuutodistus || '';

  db.run(
    `INSERT INTO rempat (
      nimi, kategoria, urakoitsija, aloitusPvm, lopetusPvm,
      tyonKustannukset, materiaaliKustannukset, onkoKotitalousvahennys,
      kotitalousvahennys, onkoTakuuta, takuuPaattyy, takuutodistus, kuvat
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      remppa.nimi,
      remppa.kategoria,
      remppa.urakoitsija,
      remppa.aloitusPvm,
      remppa.lopetusPvm,
      Number(remppa.tyonKustannukset) || 0,
      Number(remppa.materiaaliKustannukset) || 0,
      Number(remppa.onkoKotitalousvahennys) ? 1 : 0,
      Number(remppa.kotitalousvahennys) || 0,
      Number(remppa.onkoTakuuta) ? 1 : 0,
      remppa.takuuPaattyy || '',
      takuutodistusNimi,
      kuvaNimi
    ],
    (error) => {
      if (error) {
        console.error(error.message);
        return res.status(400).json({ message: error.message });
      }
      return res.status(200).json({ count: 1 });
    }
  );
});

app.post('/rempat/edit/', remppaTiedostot, (req, res) => {
  const remppa = req.body;
  const sailyttavatKuvat = remppa.nykyisetKuvat
    ? JSON.parse(remppa.nykyisetKuvat)
    : [];
  const uudetKuvat = req.files?.kuvat
    ? req.files.kuvat.map((f) => f.originalname)
    : [];
  const kaikkiKuvat = [...sailyttavatKuvat, ...uudetKuvat].filter(Boolean).join(',');
  const takuutodistusNimi = req.files?.takuutodistus?.[0]?.originalname || remppa.takuutodistus || '';

  db.run(
    `UPDATE rempat SET
      nimi = ?, kategoria = ?, urakoitsija = ?, aloitusPvm = ?, lopetusPvm = ?,
      tyonKustannukset = ?, materiaaliKustannukset = ?, onkoKotitalousvahennys = ?,
      kotitalousvahennys = ?, onkoTakuuta = ?, takuuPaattyy = ?, takuutodistus = ?, kuvat = ?
    WHERE id = ?`,
    [
      remppa.nimi,
      remppa.kategoria,
      remppa.urakoitsija,
      remppa.aloitusPvm,
      remppa.lopetusPvm,
      Number(remppa.tyonKustannukset) || 0,
      Number(remppa.materiaaliKustannukset) || 0,
      Number(remppa.onkoKotitalousvahennys) ? 1 : 0,
      Number(remppa.kotitalousvahennys) || 0,
      Number(remppa.onkoTakuuta) ? 1 : 0,
      remppa.takuuPaattyy || '',
      takuutodistusNimi,
      kaikkiKuvat,
      remppa.id
    ],
    (error) => {
      if (error) {
        console.error(error.message);
        return res.status(400).json({ message: error.message });
      }
      return res.status(200).json({ count: 1 });
    }
  );
});

app.get('*splat', (req, res) => {
  return res.status(404).json({ message: 'Ei pyydettyä palvelua' });
});

app.listen(PORT, () => {
  console.log(`Palvelin käynnissä: http://localhost:${PORT}`);
});