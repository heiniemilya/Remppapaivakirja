import { Card, CardContent, Typography, Box, Chip } from "@mui/material"

function Takuulista({ rempat = [] }) {
    if (!Array.isArray(rempat)) return null

    const tanaan = new Date()
    tanaan.setHours(0, 0, 0, 0)

    // Lasketaan päivämäärä, joka on kolme kuukautta tästä päivästä eteenpäin
    const kolmeKuukautta = new Date(tanaan)
    kolmeKuukautta.setMonth(kolmeKuukautta.getMonth() + 3)

    // Suodatetaan remontit, joilla on voimassa oleva takuu (onkoTakuuta = true ja takuuPaattyy >= tänään)
    const voimassaOlevat = rempat
        .filter((r) => {
            if (!r.onkoTakuuta) return false
            const paattyy = new Date(r.takuuPaattyy) 
            return !Number.isNaN(paattyy.getTime()) && paattyy >= tanaan
        })
        .sort((a, b) => new Date(a.takuuPaattyy) - new Date(b.takuuPaattyy)) // Järjestetään takuun päättymispäivän mukaan nousevaan järjestykseen

    return (
        <Box>
            <Card sx={{ height: "100%", bgcolor: "secondary.main" }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Voimassa olevat takuut 
                    </Typography>

                    {voimassaOlevat.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                            Ei voimassa olevia takuita.
                        </Typography>
                    ) : (
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                            {voimassaOlevat.map((remppa) => {
                                const paattyy = new Date(remppa.takuuPaattyy) //
                                const pianUmpeutumassa = paattyy <= kolmeKuukautta // Tarkistetaan, onko takuu päättymässä kolmen kuukauden sisällä

                                return (
                                    <Box
                                        key={remppa.id || remppa.nimi}
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            py: 1,
                                            px: 1.5,
                                            borderRadius: 1,
                                            bgcolor: "#f9fafb",
                                            gap: 2,
                                        }}
                                    >
                                        <Box>
                                            <Typography variant="body1" sx={{ fontWeight: "500" }}>
                                                {remppa.nimi}
                                            </Typography>
                                            <Typography variant="body2" sx={{ color:"text.secondary" }} >
                                                {remppa.urakoitsija || "–"}
                                            </Typography>
                                        </Box>

                                       <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 1.5 }}>
                                            <Typography variant="body2" sx={{ color:"text.secondary" }}>
                                                Päättyy {paattyy.toLocaleDateString("fi-FI")}
                                            </Typography>
                                            <Chip
                                                label={pianUmpeutumassa ? "Päättyy pian" : "Voimassa"}
                                                color={pianUmpeutumassa ? "warning" : "success"}
                                            />
                                       </Box>
                                    </Box>
                                )
                            })}
                        </Box>
                    )}
                </CardContent>
            </Card>
        </Box>
    )
}

export default Takuulista