import { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import MenuIcon from '@mui/icons-material/Menu';
import { Typography, useMediaQuery, useTheme } from '@mui/material';
import { Link, Outlet, useLocation } from 'react-router'; 

// Navigaation linkit
const navItems = [
    { label: 'Tilastot', to: '/' },
    { label: 'Remontit', to: '/listaus' },
    { label: 'Lisää remontti', to: '/lomake' },
];

function Navigation() {
    // Haetaan nykyinen polku (URL), jotta tiedetään mikä tabi on aktiivinen
    const location = useLocation();
    const theme = useTheme();
    // Tarkistetaan onko näyttö pieni 
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    // Tila hampparivalikon (Drawer) aukiololle
    const [drawerOpen, setDrawerOpen] = useState(false);

    // Määritetään polut vastaamaan tabeja (0: /, 1: /listaus, 2: /lomake)
    // Jos oletetaan joku muu polku (esim. /muokkaus), näytetään ettei mikään tab ole aktiivinen tai pidetään tyhjänä
    const currentPath = location.pathname;
    const tabValue = currentPath === '/' ? 0 : currentPath === '/listaus' ? 1 : currentPath === '/lomake' ? 2 : false;

    return (
        <Box sx={{ width: '100%' }}>
            {/* Yläpalkki ja Logo */}
            <Box sx={{ 
                borderBottom: 1, 
                borderColor: 'divider', 
                bgcolor: 'secondary.main', 
                display: 'flex',          
                alignItems: 'center', 
                justifyContent: 'space-between', 
                px: 2,
                py: 1,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1 }}>
                    <Box 
                        component="img" 
                        src="remppa-logo.png" 
                        alt="Remppapäiväkirja logo" 
                        sx={{ height: 40, width: 'auto' }} 
                    />
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        Remppapäiväkirja
                    </Typography>
                </Box>

                {/* Pienellä näytöllä hampparipainike, isolla tabit */}
                {isMobile ? (
                    <IconButton
                        color="inherit"
                        aria-label="Avaa valikko"
                        edge="end"
                        onClick={() => setDrawerOpen(true)}
                    >
                        <MenuIcon />
                    </IconButton>
                ) : (
                    <Tabs 
                        value={tabValue} 
                        aria-label="icon label tabs example" 
                        sx={{ '& .MuiTabs-list': { justifyContent: 'flex-end' } }}
                    >
                        {navItems.map((item) => (
                            <Tab key={item.to} label={item.label} component={Link} to={item.to} />
                        ))}
                    </Tabs>
                )}
            </Box>

            {/* Sivusta aukeava mobiilivalikko (Drawer) */}
            <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
                <Box sx={{ width: 220 }} role="presentation" onClick={() => setDrawerOpen(false)}>
                    <List>
                        {navItems.map((item) => (
                            <ListItemButton
                                key={item.to}
                                component={Link}
                                to={item.to}
                                selected={currentPath === item.to}
                            >
                                <ListItemText primary={item.label} />
                            </ListItemButton>
                        ))}
                    </List>
                </Box>
            </Drawer>

            {/* Outlet renderöi reititysrakenteen mukaisen sivun (Tilastot, Remppalistaus, Remppalomake, Muokkaus, Virhe) */}
            <Box sx={{ p: 3 }}>
                <Outlet />
            </Box>
        </Box>
    );
}

export default Navigation;