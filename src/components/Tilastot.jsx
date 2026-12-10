import Box from '@mui/material/Box'
import KpiKortit from './KpiKortit'
import Kaaviot from './Kaaviot'
import Takuulista from './Takuulista'
import Kustannusjakauma from './Kustannusjakauma'
import { Grid } from '@mui/material'

function Tilastot({rempat}) {
   
    return (
        <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            mt: 1
        }}>
            <KpiKortit rempat={rempat}/>
            <Kaaviot rempat={rempat}/>
            <Box sx={{ width: "100%", maxWidth: "1300px", mb: 4 }}>
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 7 }}>
                        <Takuulista rempat={rempat} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 5 }}>
                        <Kustannusjakauma rempat={rempat} />
                    </Grid>
                </Grid>
            </Box>
        </Box>
    )
}

export default Tilastot