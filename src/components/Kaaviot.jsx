import { Grid, Card, CardContent, Typography, Box } from "@mui/material"
import { BarChart } from "@mui/x-charts/BarChart"
import { PieChart } from "@mui/x-charts/PieChart"

function Kaaviot({ rempat = [] }) {
    if (!Array.isArray(rempat) || rempat.length === 0) {
        return null
    }

    // Käydään remontit läpi ja kootaan niistä vuosikohtainen yhteenveto-olio (acc alkaa tyhjänä oliona {})
    const vuosiKooste = rempat.reduce((acc, remppa) => {
        // Haetaan aloitusvuosi merkkijonona aloituspäivämäärästä
        const vuosi = String(new Date(remppa.aloitusPvm).getFullYear())

        // Jos vuodelle ei ole vielä omaa kohtaa kertymässä, luodaan nollatut summat
        if (!acc[vuosi]) {
            acc[vuosi] = { tyo: 0, materiaalit: 0, vahennys: 0 }
        }

        // Lisätään remontin työkustannukset kyseisen vuoden summaan
        acc[vuosi].tyo += Number(remppa.tyonKustannukset || 0)
        // Lisätään remontin materiaalikustannukset kyseisen vuoden summaan
        acc[vuosi].materiaalit += Number(remppa.materiaaliKustannukset || 0)
        // Lisätään kotitalousvähennys vain, jos se on valittu käyttöön
        acc[vuosi].vahennys += remppa.onkoKotitalousvahennys
            ? Number(remppa.kotitalousvahennys || 0)
            : 0

        // Palautetaan päivitetty kertymä seuraavalle kierrokselle (ja lopputulokseksi)
        return acc
    }, {})

    // Poimitaan vuodet vuosiKooste-oliosta taulukoksi ja järjestetään ne aikajärjestykseen
    const vuodet = Object.keys(vuosiKooste).sort()
    // Työkustannus-taulukko vuosien mukaisessa järjestyksessä
    const tyoData = vuodet.map((v) => vuosiKooste[v].tyo)
    // Materiaalikustannus-taulukko vuosien mukaisessa järjestyksessä
    const materiaaliData = vuodet.map((v) => vuosiKooste[v].materiaalit)
    // Kotitalousvähennys-taulukko vuosien mukaisessa järjestyksessä
    const vahennysData = vuodet.map((v) => vuosiKooste[v].vahennys)

    // Itse tehdyt vs. urakoitsija
    const itseTehdyt = rempat.filter(
        (r) => r.urakoitsija?.trim().toLowerCase() === "itse"
    ).length
    const urakoitsijalla = rempat.length - itseTehdyt

    return (
        <Box sx={{ width: "100%", maxWidth: "1300px", mx: "auto", mb: 4 }}>
            <Grid container spacing={3}>
                {/* Vuosittaiset kustannukset ja kotitalousvähennys */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Card sx={{ height: "100%" , bgcolor: "secondary.main" }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Kustannukset ja kotitalousvähennys vuosittain (€)
                            </Typography>
                            <BarChart
                                height={280}
                                xAxis={[{ scaleType: "band", data: vuodet }]}
                                series={[
                                    { data: tyoData, label: "Työ", color: "#b27d13" },
                                    { data: materiaaliData, label: "Materiaalit", color: "#c6513f" },
                                    { data: vahennysData, label: "Kotitalousvähennys", color: "#5c8d89" },
                                ]}
                            />
                        </CardContent>
                    </Card>
                </Grid>

                {/* Itse vs. urakoitsija */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Card sx={{ height: "100%" , bgcolor: "secondary.main" }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Remonttien tekotapa
                            </Typography>
                            <PieChart
                                height={280}
                                series={[
                                    {
                                        innerRadius: 45,
                                        paddingAngle: 3,
                                        cornerRadius: 4,
                                        data: [
                                            { id: 0, value: itseTehdyt, label: "Itse", color: "#b27d13" },
                                            { id: 1, value: urakoitsijalla, label: "Urakoitsija", color: "#c6513f" },
                                        ],
                                    },
                                ]}
                            />
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    )
}

export default Kaaviot