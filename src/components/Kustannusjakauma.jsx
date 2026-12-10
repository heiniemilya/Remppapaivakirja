import { Card, CardContent, Typography, Box, LinearProgress } from "@mui/material"

function Kustannusjakauma({ rempat = [] }) {
    if (!Array.isArray(rempat)) return null

    // Lasketaan kokonaiskustannukset
    const tyoYhteensa = rempat.reduce((summa, r) => summa + Number(r.tyonKustannukset || 0), 0) 
    const materiaalitYhteensa = rempat.reduce((summa, r) => summa + Number(r.materiaaliKustannukset || 0), 0)
    const yhteensa = tyoYhteensa + materiaalitYhteensa
    // Lasketaan prosenttiosuudet
    const tyoProsentti = yhteensa > 0 ? Math.round((tyoYhteensa / yhteensa) * 100) : 0 
    const materiaaliProsentti = yhteensa > 0 ? 100 - tyoProsentti : 0 

    return (
        <Card sx={{ height: "100%", bgcolor: "secondary.main" }}>
            <CardContent>
                <Typography variant="h6" gutterBottom>
                    Työ vs. materiaalit
                </Typography>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}>
                    <Box>
                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                            <Typography variant="body1">
                                Työkustannukset ({tyoProsentti} %)
                            </Typography>
                            <Typography variant="body1">
                                {tyoYhteensa.toLocaleString("fi-FI")} €
                            </Typography>
                        </Box>
                        <LinearProgress variant="determinate" value={tyoProsentti} sx={{ height: 8, borderRadius: 4 }} />
                    </Box>

                    <Box>
                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                            <Typography variant="body1">
                                Materiaalit ({materiaaliProsentti} %)
                            </Typography>
                            <Typography variant="body1">
                                {materiaalitYhteensa.toLocaleString("fi-FI")} €
                            </Typography>
                        </Box>
                        <LinearProgress variant="determinate" value={materiaaliProsentti} 
                            sx={{ 
                                height: 8, 
                                borderRadius: 4,
                                backgroundColor: "#c6513f33",
                                "& .MuiLinearProgress-bar": {
                                    backgroundColor: "#c6513f",
                                },
                            }} 
                        />
                    </Box>
                </Box>
            </CardContent>
        </Card>
    )
}

export default Kustannusjakauma