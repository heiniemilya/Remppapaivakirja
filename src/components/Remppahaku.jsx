import { Grid, Card, CardContent, CardMedia, Typography, Box, Button, Chip, IconButton } from "@mui/material"
import CloseIcon from '@mui/icons-material/Close'
import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router"
import RemppaModaali from './RemppaModaali'
import { deleteRemppa } from '../services/rempat'

function Remppahaku({ rempat , haeRempat}) {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const urlHakusana = searchParams.get('q') || ''
    const palvelin = import.meta.env.VITE_API_URL || 'http://localhost:8080'

    const [hakusana, setHakusana] = useState(urlHakusana)
    const [aktiivinenHaku, setAktiivinenHaku] = useState(urlHakusana)

    // State modaali-ikkunalle: tallennetaan klikattu remontti (null, jos ikkuna kiinni)
    const [valittuRemontti, setValittuRemontti] = useState(null)
    // Avaa modaalin klikatulle remontille
    const kasitteleKlikkaus = (remppa) => { setValittuRemontti(remppa) }
    // Sulkee modaalin
    const suljeDialogi = () => { setValittuRemontti(null) }

    // Päivitetään hakusana ja aktiivinen haku, kun URL-osoitteen hakuparametri muuttuu
    useEffect(() => {
        setHakusana(urlHakusana)
        setAktiivinenHaku(urlHakusana)
    }, [urlHakusana])

    const kasitteleMuutos = (e) => {
        setHakusana(e.target.value)
    }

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
        suljeDialogi()
        navigate(`/muokkaus/${muokattavaRemppa.id}`, { state: { remppa: muokattavaRemppa } })
    }
    
    const hae = (e) => {
        e?.preventDefault()
        const siistiHaku = hakusana.trim()
        if (!siistiHaku) return
        navigate(`/haku?q=${encodeURIComponent(siistiHaku)}`)
    }

    // Tyhjentää hakukentän ja palaa listaus-sivulle
    const tyhjennaHaku = () => {
        setHakusana('')
        setAktiivinenHaku('')
        navigate('/listaus')
    }

    const naytaHakutulokset = () => {
        // Jos hakua ei ole vielä tehty
        if (!aktiivinenHaku) return null

        // Jos rempat on undefined tai tyhjä
        if (!Array.isArray(rempat) || rempat.length === 0) {
            return (
                <Box sx={{ py: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Typography variant="h6" sx={{ my: 4 }}>Ei remonttitietoja saatavilla.</Typography>
                </Box>
            )
        }

        // Suodatetaan rempat-taulukko
        const suodatetutRempat = rempat.filter((remppa) => {
            // Etsitään, löytyykö hakusana remontin nimestä, kategoriasta tai urakoitsijasta
            const haku = aktiivinenHaku.toLowerCase()
            const nimiMatch = remppa.nimi.toLowerCase().includes(haku)
            const kategoriaMatch = remppa.kategoria.toLowerCase().includes(haku)
            const urakoitsijaMatch = remppa.urakoitsija?.toLowerCase().includes(haku) || false

            return nimiMatch || kategoriaMatch || urakoitsijaMatch
        })

        // Jos haku tuotti tulosta
        if (suodatetutRempat.length > 0) {
            return (
                <Box sx={{ py: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Grid container spacing={3} style={{ width: '100%', maxWidth: '1300px' }}>
                        {suodatetutRempat.map((remppa) => {
                            // Muutetaan Date-olioiksi ja tarkistetaan onko tyhjä
                            let aloitusPvm = remppa.aloitusPvm ? new Date(remppa.aloitusPvm).toLocaleDateString('fi-FI') : '–'
                            let lopetusPvm = remppa.lopetusPvm ? new Date(remppa.lopetusPvm).toLocaleDateString('fi-FI') : '–'

                            const kuvaNimi = Array.isArray(remppa.kuvat) ? remppa.kuvat[0] : remppa.kuvat
                            const ensimmainenKuva = kuvaNimi
                                ? `${palvelin}/ladatutTiedostot/${kuvaNimi}`
                                : 'placeholder.png'

                            const kokonaisKustannukset = Number(remppa.tyonKustannukset || 0) + Number(remppa.materiaaliKustannukset || 0)

                            // Kortti
                            return (
                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={remppa.id}>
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
                                        <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1 }}>
                                            <Typography variant="h6" component="div" sx={{ lineHeight: '22px' }}>
                                                {remppa.nimi}
                                            </Typography>
                                            <Typography variant="body2">
                                                {aloitusPvm} – {lopetusPvm}
                                            </Typography>
                                            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                                Kustannukset: {kokonaisKustannukset} €
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            )
                        })}
                    </Grid>
                </Box>
            ) // return
        } else {
            return (
                <Box sx={{ py: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Typography variant="h6" sx={{ my: 4 }}>Hakusanalla ei löytynyt remontteja.</Typography>
                </Box>
            )
        }
    }

    // Hakulomake
    return (
        <Box>
            <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                <form onSubmit={hae} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <label style={{ display: 'flex', alignItems: 'center' }}> Etsi remonttia:
                        <Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center', ml: 1 }}>
                            <input
                                type='text'
                                name='hakusana'
                                value={hakusana}
                                onChange={kasitteleMuutos}
                                style={{ padding: '4px 28px 4px 6px' }}
                            />
                            {/* Näytetään tyhjennysraksi vain jos haku on tehty */}
                            {aktiivinenHaku && (
                                <IconButton
                                    size="small"
                                    onClick={tyhjennaHaku}
                                    aria-label="Tyhjennä haku"
                                    sx={{ position: 'absolute', right: 2, p: '2px' }}
                                >
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            )}
                        </Box>
                    </label>
                    <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        sx={{ height: 27, boxShadow: "none" }}
                    >
                        Hae
                    </Button>
                </form>
            </Box>

            {naytaHakutulokset()}

            {/* Modaali-ikkuna (Dialog) */}
            <RemppaModaali
                remppa={valittuRemontti}
                open={Boolean(valittuRemontti)}
                onClose={suljeDialogi}
                muokkaaRemppa={kasitteleMuokkaus}
                poistaRemppa={kasittelePoisto}
            />
        </Box>
    )
}

export default Remppahaku