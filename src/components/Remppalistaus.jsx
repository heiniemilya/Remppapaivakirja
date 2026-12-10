import { Grid, Card, CardContent, CardMedia, Typography, Box, Chip } from '@mui/material'
import { useState } from 'react'
import RemppaModaali from './RemppaModaali'
import Remppahaku from './Remppahaku'
import { useNavigate } from 'react-router'
import { deleteRemppa } from '../services/rempat'

function Remppalistaus({rempat, haeRempat, viesti}) {
    const navigate = useNavigate()
    const [valittuRemontti, setValittuRemontti] = useState(null) // Avaa modaalin klikatulle remontille'
    const kasitteleKlikkaus = (remppa) => { setValittuRemontti(remppa) } // Avaa modaalin klikatulle remontille
    const suljeDialogi = () => { setValittuRemontti(null) } // Sulkee modaalin
    const palvelin = import.meta.env.VITE_API_URL || 'http://localhost:8080'

    // Remonttien järjestäminen lopetuspäivämäärän mukaan
    const jarjestetytRempat = [...rempat].sort((a, b) => {
        const aikaA = a.lopetusPvm ? new Date(a.lopetusPvm).getTime() : Infinity
        const aikaB = b.lopetusPvm ? new Date(b.lopetusPvm).getTime() : Infinity
        return aikaB - aikaA
    })

    // Rempan poisto
    const kasittelePoisto = async (id) => {
        const res = await deleteRemppa(id)
        if (res.status === 200) {
            suljeDialogi()
            await haeRempat()
        }
    }

    // Rempan muokkaus
    const kasitteleMuokkaus = (muokattavaRemppa) => {
        navigate(`/muokkaus/${muokattavaRemppa.id}`, { state: { remppa: muokattavaRemppa } })
    }
    
    return (
        <Box>
            <Remppahaku rempat={rempat}/>
            <Box sx={{ py: 3 , display: 'flex', flexDirection:'column', alignItems: 'center' }}>
                {/*  Viesti jos taulukko tyhjä */}
                {viesti && (
                    <Typography variant="h6" sx={{ my: 4 }}>
                        {viesti}
                    </Typography>
                )}
                {!viesti && rempat.length === 0 && (
                    <Typography variant="h6" sx={{ my: 4 }}>
                        Ei remontteja
                    </Typography>
                )}
                <Grid container spacing={3} style={{ width: '100%', maxWidth: '1300px' }}>
                    {/*  Remppataulukon läpikäynti map-metodilla */}
                    {jarjestetytRempat.map((remppa) => {
                        // Muutetaan päivämäärät Date-olioiksi
                        let aloitusPvm = remppa.aloitusPvm ? new Date(remppa.aloitusPvm).toLocaleDateString('fi-FI') : '–'
                        let lopetusPvm = remppa.lopetusPvm ? new Date(remppa.lopetusPvm).toLocaleDateString('fi-FI') : '–'

                        // Otetaan ensimmäinen kuva kortin esikatselukuvaksi, tai näytetään placeholder jos kuvia ei ole
                        const kuvaNimi = Array.isArray(remppa.kuvat) ? remppa.kuvat[0] : remppa.kuvat
                        const ensimmainenKuva = kuvaNimi
                            ? `${palvelin}/ladatutTiedostot/${kuvaNimi}`
                            : 'placeholder.png'

                        const kokonaisKustannukset = Number(remppa.tyonKustannukset || 0) + Number(remppa.materiaaliKustannukset || 0)

                        // nimi: '',
                        // kategoria: '',
                        // urakoitsija: '',
                        // aloitusPvm: '',
                        // lopetusPvm: '',
                        // tyonKustannukset: '',
                        // materiaaliKustannukset: '',
                        // onkoKotitalousvahennys: false,
                        // kotitalousvahennys: '',
                        // onkoTakuuta: false,
                        // takuuPaattyy: '',
                        // takuutodistus: '',
                        // kuvat: [],

                        return (
                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={remppa.id}>
                                {/* Kortti, jota klikkaamalla avataan tarkemmat tiedot */}
                                <Card 
                                    onClick={() => kasitteleKlikkaus(remppa)}
                                    sx={{ 
                                        cursor: 'pointer', 
                                        height: '100%', 
                                        display: 'flex', 
                                        flexDirection: 'column',
                                        transition: '0.2s',
                                        '&:hover': { transform: 'scale(1.02)', boxShadow: 6 } 
                                    }}
                                >
                                    <Box sx={{ position: 'relative' }}>
                                        <Chip 
                                            label={remppa.kategoria} 
                                            size="small" 
                                            sx={{ 
                                                position: 'absolute', 
                                                top: 8, 
                                                right: 8, 
                                                zIndex: 1, 
                                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                                fontWeight: 'bold'
                                            }} 
                                        />
                                        <CardMedia
                                            component="img"
                                            height="160"
                                            image={ensimmainenKuva}
                                            alt={remppa.nimi}
                                        />
                                    </Box>
                                    <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1}}>
                                        <Typography variant="h6" component="div" sx={{ lineHeight: '22px' }}>
                                            {remppa.nimi}
                                        </Typography>
                                        <Typography variant="body2">
                                            {aloitusPvm} – {lopetusPvm}
                                        </Typography>
                                        <Typography variant="body1" sx={{ fontWeight: 'bold'}}>
                                            Kustannukset: {kokonaisKustannukset} €
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        )
                    })}
                </Grid>

                {/* Modaali-ikkuna (Dialog) */}
                <RemppaModaali
                    remppa={valittuRemontti}
                    open={Boolean(valittuRemontti)}
                    onClose={suljeDialogi}
                    muokkaaRemppa={kasitteleMuokkaus}
                    poistaRemppa={kasittelePoisto}
                />
            </Box>
        </Box>
    )
}

export default Remppalistaus