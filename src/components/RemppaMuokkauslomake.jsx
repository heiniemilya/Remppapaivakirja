import { useState } from 'react'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Typography from '@mui/material/Typography'
import Container from '@mui/material/Container'
import InputAdornment from '@mui/material/InputAdornment'
import Link from '@mui/material/Link'
import { useLocation, useNavigate, useParams } from 'react-router'
import { editRemppa } from '../services/rempat'

// Muutetaan päivämäärä kenttään sopivaan YYYY-MM-DD-muotoon 
const muotoilePvm = (pvm) => {
    if (!pvm) return ''
    return new Date(pvm).toISOString().split('T')[0]
}

function RemppaMuokkauslomake({ rempat, haeRempat }) {
    const navigate = useNavigate()
    const { id } = useParams()
    const location = useLocation()
    const palvelin = import.meta.env.VITE_API_URL || 'http://localhost:8080'

    // Haetaan muokattava remontti 
    const alkup =
        location.state?.remppa ||
        rempat?.find((r) => String(r.id) === String(id)) ||
        {}

    const [remppa, setRemppa] = useState({
        id: alkup.id || id,
        nimi: alkup.nimi || '',
        kategoria: alkup.kategoria || '',
        urakoitsija: alkup.urakoitsija || '',
        aloitusPvm: muotoilePvm(alkup.aloitusPvm),
        lopetusPvm: muotoilePvm(alkup.lopetusPvm),
        tyonKustannukset: alkup.tyonKustannukset ?? '',
        materiaaliKustannukset: alkup.materiaaliKustannukset ?? '',
        onkoKotitalousvahennys: Boolean(alkup.onkoKotitalousvahennys),
        kotitalousvahennys: alkup.kotitalousvahennys ?? '',
        onkoTakuuta: Boolean(alkup.onkoTakuuta),
        takuuPaattyy: muotoilePvm(alkup.takuuPaattyy),
        takuutodistus: '',
        kuvat: [],
    })

    // Nykyinen takuutodistus erillään, jotta sen voi poistaa ennen tallennusta
    const [nykyinenTakuutodistus, setNykyinenTakuutodistus] = useState(
        alkup.takuutodistus || ''
    )

    // Nykyiset kuvat erillään, jotta yksittäisiä kuvia voi poistaa ennen tallennusta
    const [nykyisetKuvat, setNykyisetKuvat] = useState(
        Array.isArray(alkup.kuvat)
            ? alkup.kuvat
            : alkup.kuvat
              ? [alkup.kuvat]
              : []
    )

    const [viesti, setViesti] = useState('')

    // Muutetaan lomakkeen kenttien arvoja
    const kasitteleMuutos = (e) => {
        const target = e.target
        const value =
            target.type === 'checkbox'
                ? target.checked
                : target.type === 'file'
                  ? Array.from(target.files)
                  : target.value
        const name = target.name
        setRemppa((prev) => ({ ...prev, [name]: value }))
        setViesti('')
    }

    // Poistetaan olemassa oleva takuutodistus
    const poistaNykyinenTakuutodistus = () => {
        setNykyinenTakuutodistus('')
        setViesti('')
    }

    // Poistetaan olemassa oleva kuva listasta
    const poistaNykyinenKuva = (kuvaNimi) => {
        setNykyisetKuvat((prev) => prev.filter((k) => k !== kuvaNimi))
        setViesti('')
    }

    // Tallennetaan muutokset, jos kaikki pakolliset kentät on täytetty
    const tallennaRemppa = async () => {
        if (!remppa.nimi.trim()) {
            setViesti('Virhe: Nimi on pakollinen!')
            return
        }
        if (!remppa.kategoria.trim()) {
            setViesti('Virhe: Kategoria on pakollinen!')
            return
        }
        if (!remppa.urakoitsija.trim()) {
            setViesti('Virhe: Urakoitsija on pakollinen!')
            return
        }
        if (!remppa.aloitusPvm) {
            setViesti('Virhe: Aloituspäivämäärä on pakollinen!')
            return
        }

        const uusiTakuutodistus =
        Array.isArray(remppa.takuutodistus) && remppa.takuutodistus[0]
            ? remppa.takuutodistus[0]
            : null

        const formData = new FormData()
        formData.append('id', remppa.id)
        formData.append('nimi', remppa.nimi)
        formData.append('kategoria', remppa.kategoria)
        formData.append('urakoitsija', remppa.urakoitsija)
        formData.append('aloitusPvm', remppa.aloitusPvm)
        formData.append('lopetusPvm', remppa.lopetusPvm)
        formData.append('tyonKustannukset', remppa.tyonKustannukset)
        formData.append('materiaaliKustannukset', remppa.materiaaliKustannukset)
        formData.append('onkoKotitalousvahennys', remppa.onkoKotitalousvahennys)
        formData.append('kotitalousvahennys', remppa.kotitalousvahennys)
        formData.append('onkoTakuuta', remppa.onkoTakuuta)
        formData.append('takuuPaattyy', remppa.takuuPaattyy)
        formData.append('takuutodistus', uusiTakuutodistus || nykyinenTakuutodistus || '')
        formData.append('nykyisetKuvat', JSON.stringify(nykyisetKuvat))

        if (Array.isArray(remppa.kuvat)) {
            remppa.kuvat.forEach((tiedosto) => {
                formData.append('kuvat', tiedosto)
            })
        }

        const response = await editRemppa(formData)

        if (response.status !== 200) {
            setViesti('Tallennus epäonnistui!')
            return
        }

        if (haeRempat) {
            await haeRempat()
        }
        navigate('/listaus')
    }

    return (
        <Container maxWidth="sm" sx={{ my: 5 }}>
            <Typography variant="h5" gutterBottom>
                Muokkaa remonttia
            </Typography>

            <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {/* Nimi */}
                    <TextField
                        id="standard-basic"
                        variant="standard"
                        label="Nimi"
                        name="nimi"
                        required
                        value={remppa.nimi}
                        onChange={kasitteleMuutos}
                        size="small"
                    />
                    {/* Kategoria */}
                    <TextField
                        id="standard-basic"
                        variant="standard"
                        label="Kategoria"
                        name="kategoria"
                        required
                        value={remppa.kategoria}
                        onChange={kasitteleMuutos}
                        size="small"
                    />
                    {/* Urakoitsija */}
                    <TextField
                        id="standard-basic"
                        variant="standard"
                        label="Urakoitsija"
                        name="urakoitsija"
                        required
                        value={remppa.urakoitsija}
                        onChange={kasitteleMuutos}
                        size="small"
                    />
                </Box>

                {/* Aloitus ja lopetus */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, height: 45, alignItems: 'flex-end' }}>
                        <Typography name="valiotsikko" sx={{ alignSelf: 'flex-end' }}>
                            Ajankohta:
                        </Typography>
                        <TextField
                            id="standard-basic"
                            variant="standard"
                            type="date"
                            name="aloitusPvm"
                            required
                            value={remppa.aloitusPvm}
                            onChange={kasitteleMuutos}
                            sx={{ width: '120px' }}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                        <Typography style={{ paddingTop: 5 }}>–</Typography>
                        <TextField
                            id="standard-basic"
                            variant="standard"
                            type="date"
                            name="lopetusPvm"
                            value={remppa.lopetusPvm}
                            onChange={kasitteleMuutos}
                            sx={{ width: '120px' }}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </Box>
                </Box>

                {/* Kustannukset */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, height: 45, alignItems: 'flex-end' }}>
                        <Typography name="valiotsikko" sx={{ alignSelf: 'flex-end' }}>
                            Kustannukset:
                        </Typography>
                        <TextField
                            id="standard-basic"
                            variant="standard"
                            label="Työ"
                            type="number"
                            name="tyonKustannukset"
                            value={remppa.tyonKustannukset}
                            onChange={kasitteleMuutos}
                            size="small"
                            sx={{ width: '120px' }}
                            slotProps={{ input: { endAdornment: <InputAdornment position="end">€</InputAdornment> } }}
                        />
                        <TextField
                            id="standard-basic"
                            variant="standard"
                            label="Materiaalit"
                            type="number"
                            name="materiaaliKustannukset"
                            value={remppa.materiaaliKustannukset}
                            onChange={kasitteleMuutos}
                            size="small"
                            sx={{ width: '120px' }}
                            slotProps={{ input: { endAdornment: <InputAdornment position="end">€</InputAdornment> } }}
                        />
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {/* Kotitalousvähennys */}
                    <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, height: 57 }}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    name="onkoKotitalousvahennys"
                                    checked={remppa.onkoKotitalousvahennys}
                                    onChange={kasitteleMuutos}
                                />
                            }
                            label="Kotitalousvähennys"
                        />
                        {remppa.onkoKotitalousvahennys && (
                            <TextField
                                id="standard-basic"
                                variant="standard"
                                label="Vähennyksen määrä"
                                type="number"
                                name="kotitalousvahennys"
                                value={remppa.kotitalousvahennys}
                                onChange={kasitteleMuutos}
                                size="small"
                                sx={{ width: '180px', mb: '12px' }}
                                slotProps={{ input: { endAdornment: <InputAdornment position="end">€</InputAdornment> } }}
                            />
                        )}
                    </Box>

                    {/* Takuu */}
                    <FormControlLabel
                        control={
                            <Checkbox
                                name="onkoTakuuta"
                                checked={remppa.onkoTakuuta}
                                onChange={kasitteleMuutos}
                            />
                        }
                        label="Takuu"
                    />
                    {remppa.onkoTakuuta && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, paddingTop: 1 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 7 }}>
                                <TextField
                                    id="standard-basic"
                                    variant="standard"
                                    label="Takuu päättyy"
                                    type="date"
                                    name="takuuPaattyy"
                                    value={remppa.takuuPaattyy}
                                    onChange={kasitteleMuutos}
                                    slotProps={{ inputLabel: { shrink: true } }}
                                    sx={{ minWidth: '120px' }}
                                />
                                <TextField
                                    id="standard-basic"
                                    variant="standard"
                                    label="Takuutodistus"
                                    type="file"
                                    name="takuutodistus"
                                    onChange={kasitteleMuutos}
                                    fullWidth
                                    slotProps={{ inputLabel: { shrink: true } }}
                                />
                            </Box>

                            {/* Nykyinen takuutodistus ja sen poisto */}
                            {nykyinenTakuutodistus && (
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2 }}>
                                    <Link
                                        href={
                                            String(nykyinenTakuutodistus).startsWith('http')
                                                ? nykyinenTakuutodistus
                                                : `${palvelin}/ladatutTiedostot/${nykyinenTakuutodistus}`
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {nykyinenTakuutodistus}
                                    </Link>
                                    <Button
                                        size="small"
                                        color="error"
                                        onClick={poistaNykyinenTakuutodistus}
                                    >
                                        Poista
                                    </Button>
                                </Box>
                            )}
                        </Box>
                    )}
                </Box>

                {/* Nykyiset kuvat ja uusien lisäys */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, paddingTop: 1 }}>
                    <Typography name="valiotsikko">
                        Kuvat:
                    </Typography>

                    {nykyisetKuvat.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                            {nykyisetKuvat.map((kuvaNimi) => (
                                <Box
                                    key={kuvaNimi}
                                    sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}
                                >
                                    <img
                                        src={`${palvelin}/ladatutTiedostot/${kuvaNimi}`}
                                        alt={kuvaNimi}
                                        style={{ width: 90, height: 70, objectFit: 'cover', borderRadius: 4 }}
                                    />
                                    <Button
                                        size="small"
                                        color="error"
                                        onClick={() => poistaNykyinenKuva(kuvaNimi)}
                                    >
                                        Poista
                                    </Button>
                                </Box>
                            ))}
                        </Box>
                    )}

                    <TextField
                        id="standard-basic"
                        variant="standard"
                        type="file"
                        name="kuvat"
                        onChange={kasitteleMuutos}
                        slotProps={{
                            inputLabel: { shrink: true },
                            htmlInput: { multiple: true },
                        }}
                    />
                </Box>

                {/* Error viesti */}
                <Typography variant="body1" sx={{ mt: 2, color: '#c73636', fontWeight: 800}}>
                   {viesti}
                </Typography>

                {/* Painikkeet */}
                <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, paddingTop: 1, justifyContent: 'flex-end' }}>
                    <Button
                        variant="outlined"
                        color="primary"
                        onClick={() => navigate(-1)} // Palauttaa edelliselle sivulle
                        sx={{ width: 130 }}
                    >
                        Peruuta
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={tallennaRemppa}
                        sx={{ width: 130 }}
                    >
                        Tallenna
                    </Button>
                </Box>
            </Box>
        </Container>
    )
}

export default RemppaMuokkauslomake