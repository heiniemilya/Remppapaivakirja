import { useState } from 'react'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Typography from '@mui/material/Typography'
import Container from '@mui/material/Container'
import InputAdornment from '@mui/material/InputAdornment'
import { useNavigate } from 'react-router'
import { addRemppa } from '../services/rempat'

function Remppalomake({ haeRempat }) {
    const navigate = useNavigate()
    
    const [remppa, setRemppa] = useState({
        nimi: '',
        kategoria: '',
        urakoitsija: '',
        aloitusPvm: '',
        lopetusPvm: '',
        tyonKustannukset: '',
        materiaaliKustannukset: '',
        onkoKotitalousvahennys: false,
        kotitalousvahennys: '',
        onkoTakuuta: false,
        takuuPaattyy: '',
        takuutodistus: '',
        kuvat: '',
    })

    const [viesti, setViesti] = useState('')

    // muutetaan lomakkeen kenttien arvoja
    const kasitteleMuutos = (e) => {
        const target = e.target
        // Tarkistetaan kentän tyyppi ja haetaan oikea arvo
        const value = 
            target.type === 'checkbox'
                ? target.checked // Merkitään true
            : target.type === 'file'
                ? Array.from(target.files) // Muutetaan tiedostolista taulukoksi
            : target.value
        const name = target.name
        setRemppa(remppa => ({...remppa, [name]: value}))
        setViesti('')
    }

    // lisätään remppa listaan, jos kaikki pakolliset kentät on täytetty
    const lisaaRemppa = async () => {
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

        const formData = new FormData()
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

        if (Array.isArray(remppa.takuutodistus) && remppa.takuutodistus[0]) {
            formData.append('takuutodistus', remppa.takuutodistus[0])
        }

        if (Array.isArray(remppa.kuvat)) {
            remppa.kuvat.forEach((tiedosto) => {
                formData.append('kuvat', tiedosto)
            })
        }
        

        const response = await addRemppa(formData)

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
                Lisää uusi remontti
            </Typography>
            
            <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, }}>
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
                 <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0,}}>
                    <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, height:45, alignItems: 'flex-end', }}>
                        <Typography name= "valiotsikko" sx={{ alignSelf: 'flex-end' }}>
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
                            slotProps={{ inputLabel: { shrink: true } }} // Pakottaa päivämäärän otsikon pysymään ylhäällä
                        />
                        <Typography style={{paddingTop: 5}}>–</Typography>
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
                    <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, height:45, alignItems: 'flex-end', }}>
                        <Typography name= "valiotsikko" sx={{ alignSelf: 'flex-end' }}>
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
                    <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, height: 57}}>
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
                                sx={{ width: '180px', mb: '12px'}}
                                slotProps={{ input: {endAdornment: <InputAdornment position="end">€</InputAdornment>} }}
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
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 7, paddingTop: 1 }}>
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
                    )}
                </Box>

                {/* Kuvat */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 , paddingTop: 1 }}>
                    <Typography name= "valiotsikko">
                        Kuvat:
                    </Typography>
                    <TextField 
                        id="standard-basic" 
                        variant="standard"
                        type="file"
                        name="kuvat" 
                        onChange={kasitteleMuutos}
                        slotProps={{ 
                            inputLabel: { shrink: true }, 
                            htmlInput: { multiple: true }  //  sallii useamman tiedoston valinnan
                        }}
                    />
                </Box>
                 
                {/* Error viesti */}
                <Typography variant="body1" sx={{ mt: 2, color: '#c73636', fontWeight: 800}}>
                   {viesti}
                </Typography>

                {/* Painikkeet */}
                <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 , paddingTop: 1, justifyContent: 'flex-end' }}>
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
                        onClick={lisaaRemppa}
                        sx={{ width: 130 }}
                    >
                        Lisää
                    </Button>
                </Box>
            </Box>

        </Container>  
   )
}

export default Remppalomake