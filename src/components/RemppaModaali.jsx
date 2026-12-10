import { Dialog, DialogTitle, DialogContent, DialogActions, 
    Typography, Button, Box, ImageList, ImageListItem, IconButton, Link } from "@mui/material"; 
import CloseIcon from '@mui/icons-material/Close';
import { useState } from 'react';
 
function RemppaModaali ({ remppa, open, onClose, muokkaaRemppa, poistaRemppa }) {
    const [isoKuva, setIsoKuva] = useState(null); // Tila isolle kuvalle
    const palvelin = import.meta.env.VITE_API_URL || 'http://localhost:8080';

    if (!remppa) return null;

    let aloitusPvm = remppa.aloitusPvm ? new Date(remppa.aloitusPvm).toLocaleDateString('fi-FI') : '–';
    let lopetusPvm = remppa.lopetusPvm ? new Date(remppa.lopetusPvm).toLocaleDateString('fi-FI') : '–';
    const kokonaisKustannukset = Number(remppa.tyonKustannukset || 0) + Number(remppa.materiaaliKustannukset || 0);
    const onkoTakuuVoimassa = Boolean(remppa.onkoTakuuta);
    const onkoTakuuPaattyy = remppa.takuuPaattyy != null && remppa.takuuPaattyy !== '';
    const onkoTakuutodistus = remppa.takuutodistus != null && remppa.takuutodistus !== '';
    const takuutodistusUrl = onkoTakuutodistus
        ? (String(remppa.takuutodistus).startsWith('http')
            ? remppa.takuutodistus
            : `${palvelin}/ladatutTiedostot/${remppa.takuutodistus}`)
        : null;
    
    return (
        <>
            {/* Modaali-ikkuna (Dialog) */}
            <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pr: 1 }}>
                    <span>{remppa.nimi}</span>
                    <IconButton onClick={onClose} aria-label="Sulje">
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                
                <DialogContent dividers>
                    <Typography variant="body1"><strong>Kategoria:</strong> {remppa.kategoria}</Typography>
                    <Typography variant="body1">
                        <strong>Ajankohta:</strong> { aloitusPvm} – {lopetusPvm }
                    </Typography>
                    <Typography variant="body1"><strong>Urakoitsija:</strong> {remppa.urakoitsija || '–'}</Typography>
                    <Typography variant="body1">
                        <strong>Kustannukset:</strong> {kokonaisKustannukset} € 
                         (työ: {remppa.tyonKustannukset || 0} €, materiaalit: {remppa.materiaaliKustannukset || 0} €)
                    </Typography>

                    {remppa.onkoKotitalousvahennys && (
                        <Typography variant="body1">
                            <strong>Kotitalousvähennys:</strong> {remppa.kotitalousvahennys || 0} €
                        </Typography>
                    )}

                    {/* Näytetään takuutiedot vain jos ne eivät ole null/tyhjiä */}
                    {onkoTakuuVoimassa && onkoTakuuPaattyy && (
                        <Typography variant="body1">
                            <strong>Takuu päättyy:</strong> {new Date(remppa.takuuPaattyy).toLocaleDateString('fi-FI')}
                        </Typography>
                    )}

                    {onkoTakuuVoimassa && onkoTakuutodistus && (
                        <Typography variant="body1">
                            <strong>Takuutodistus:</strong>{' '}
                            <Link href={takuutodistusUrl} target="_blank" rel="noopener noreferrer">
                                {remppa.takuutodistus}
                            </Link>
                        </Typography>
                    )}

                    {/* Kuvat ImageListillä */}
                    {remppa.kuvat && remppa.kuvat.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                            <ImageList sx={{ width: '100%', maxHeight: 250 }} cols={3} rowHeight={120}>
                                {remppa.kuvat.map((kuva, index) => {
                                    const kuvaUrl = `${palvelin}/ladatutTiedostot/${kuva}`;
                                    return (
                                        <ImageListItem 
                                            key={index} 
                                            onClick={() => setIsoKuva(kuvaUrl)}
                                            sx={{ cursor: 'pointer', '&:hover': { opacity: 0.8 } }}
                                        >
                                            <img 
                                                src={kuvaUrl} 
                                                alt={`Remonttikuva ${index + 1}`} 
                                                loading="lazy"
                                                style={{ height: '100%', objectFit: 'cover', borderRadius: '4px' }}
                                            />
                                        </ImageListItem>
                                    );
                                })}
                            </ImageList>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between' }}>
                    <Button
                        variant="outlined"
                        color="error"
                        onClick={() => poistaRemppa(remppa.id)}
                    >
                        Poista
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={() => muokkaaRemppa(remppa)}
                    >
                        Muokkaa
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Erillinen modaali isolle kuvalle */}
            <Dialog open={Boolean(isoKuva)} onClose={() => setIsoKuva(null)} maxWidth="md">
                <DialogContent sx={{ p: 1, textAlign: 'center' }}>
                    <img src={isoKuva} alt="Iso remonttikuva" style={{ width: '100%', height: 'auto', maxHeight: '80vh', objectFit: 'contain' }} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsoKuva(null)}>Sulje kuva</Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default RemppaModaali