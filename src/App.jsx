import { useState, useEffect } from 'react'
import CssBaseline from "@mui/material/CssBaseline"
import { createTheme, ThemeProvider } from "@mui/material/styles"
import { grey } from '@mui/material/colors'
import { Routes, Route, useNavigate } from 'react-router'

import Navigation from "./components/Navigation"
import Remppalistaus from "./components/Remppalistaus"
import Tilastot from "./components/Tilastot"
import Remppalomake from  "./components/Remppalomake"
import RemppaMuokkauslomake from  "./components/RemppaMuokkauslomake"
import Remppahaku from './components/Remppahaku'
import Virhe from "./components/Virhe"
import { getRempat } from './services/rempat'


// Tyylit
const theme = createTheme({
  palette: {
    primary: {
      main: '#b27d13', 
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#e7edf0',
    },
    background: {
      default: '#ffffff', 
    },
    text: { 
      primary: grey[800], 
      secondary: grey[600]
    },
  },
  typography: {
    fontFamily: [
      'Outfit',
    ],
    button: {
      fontWeight: 800,
      letterSpacing: '0.5px',
    },
  },
  components: {
    MuiToolbar: {
      styleOverrides: {
        root: {
           backgroundColor: '#cb7746',
           color: '#4e3625',
         }, 
      },
    }, 
  },  
})

// Pääkomponentti
function App() {
  const [rempat, setRempat] = useState([])
  const [viesti, setViesti] = useState('')
  const navigate = useNavigate()
  
  // Remppojen haku palvelimelta
  const haeRempat = async () => {
      try {
          const response = await getRempat()
          if (response.status !== 200) {
              throw new Error('Remonttien haku ei onnistunut')
          }
          setRempat(response.data)
          setViesti(response.data.length === 0 ? 'Ei remontteja' : '')
      } catch (error) {
          navigate('/virhe', {
              replace: true,
              state: { virheviesti: error.message }
          })
      }
  }

  useEffect(() => {
      haeRempat()
  }, [])
  
  return (
    <ThemeProvider theme={theme}>
        <CssBaseline />
        <Routes>
          <Route path='/' element={<Navigation />}>
        <Route index element={<Tilastot rempat={rempat} />} />
            <Route path='/listaus' element={<Remppalistaus rempat={rempat} haeRempat={haeRempat} viesti={viesti} />} />
            <Route path="/haku" element={<Remppahaku rempat={rempat} haeRempat={haeRempat} />} />           
            <Route path='/lomake' element={<Remppalomake haeRempat={haeRempat} />} />
            <Route path="/muokkaus/:id" element={<RemppaMuokkauslomake rempat={rempat} haeRempat={haeRempat} />} /> 
            <Route path='/virhe' element={<Virhe />} />
            <Route path='*' element={<Virhe virhe='Kyseistä sivua ei ole' />} />
          </Route>
        </Routes> 
    </ThemeProvider>
  )
}

export default App
