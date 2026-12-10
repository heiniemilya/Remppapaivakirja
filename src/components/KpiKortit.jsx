import { Grid, Card, CardContent, Typography, Box } from "@mui/material"

function KpiKortit({ rempat = [] }) {
    // Kokonaiskustannukset (työ + materiaalit)
    const kokonaisKustannukset = rempat.reduce((summa, r) => {
        return summa + Number(r.tyonKustannukset || 0) + Number(r.materiaaliKustannukset || 0)
    }, 0)

    // Kotitalousvähennykset yhteensä
    const kotitalousvahennykset = rempat.reduce((summa, r) => {
        return r.onkoKotitalousvahennys ? summa + Number(r.kotitalousvahennys || 0) : summa
    }, 0)

    // Voimassa olevat takuut (verrataan tätä päivää takuun päättymispäivään)
    const tanaan = new Date()
    const voimassaOlevatTakuut = rempat.filter(r => {
        return r.onkoTakuuta && r.takuuPaattyy && new Date(r.takuuPaattyy) >= tanaan
    }).length

    return (
        <Box sx={{ width: '100%', maxWidth: '1300px' , mb: 4}}>
            <Grid container spacing={3}>
                {/* Kortti 3: Tehdyt remontit */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card sx={{ height: '100%', bgcolor: 'secondary.main' }}>
                        <CardContent>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Remontteja tehty
                            </Typography>
                            <Typography variant="h4" fontWeight="bold">
                                {rempat.length} kpl
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            
                {/* Kortti 1: Kokonaiskustannukset */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card sx={{ height: '100%', bgcolor: 'secondary.main' }}>
                        <CardContent>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Kustannukset yht.
                            </Typography>
                            <Typography variant="h4" fontWeight="bold" color="primary.main">
                                {kokonaisKustannukset.toLocaleString('fi-FI')} €
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Kortti 2: Kotitalousvähennys */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card sx={{ height: '100%', bgcolor: 'secondary.main' }}>
                        <CardContent>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Kotitalousvähennys yht.
                            </Typography>
                            <Typography variant="h4" fontWeight="bold" color="primary.main">
                                {kotitalousvahennykset.toLocaleString('fi-FI')} €
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>


                {/* Kortti 4: Takuut */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card sx={{ height: '100%', bgcolor: 'secondary.main' }}>
                        <CardContent>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Voimassa olevat takuut
                            </Typography>
                            <Typography variant="h4" fontWeight="bold" color="primary.main">
                                {voimassaOlevatTakuut} kpl
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    )
}

export default KpiKortit