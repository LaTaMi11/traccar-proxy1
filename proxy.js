const express = require('express');
const fetch = require('node-fetch');
const app = express();

const TRACCAR_SERVER = process.env.TRACCAR_SERVER;
const DEVICE_ID = process.env.DEVICE_ID;
const USER = process.env.TRACCAR_USER;
const PASS = process.env.TRACCAR_PASS;

app.get('/location', async (req, res) => {
    try {
        const response = await fetch(`${TRACCAR_SERVER}/api/positions?deviceId=${DEVICE_ID}&limit=1`, {
            headers: {
                'Authorization': 'Basic ' + Buffer.from(`${USER}:${PASS}`).toString('base64'),
                'Content-Type': 'application/json'
            }
        });

        const positions = await response.json();

        if (!positions || positions.length === 0) {
            return res.json({ city: 'Ei tietoa' });
        }

        const lat = positions[0].latitude;
        const lon = positions[0].longitude;

        const geoResponse = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
        const locationData = await geoResponse.json();

        const city = locationData.address.city || 
                     locationData.address.town || 
                     locationData.address.village || 
                     locationData.address.suburb || 
                     'Tuntematon alue';

        res.json({ city });

    } catch (err) {
        console.error('Virhe haussa:', err);
        res.json({ city: 'Virhe haussa' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Traccar-proxy käynnissä portissa ${PORT}`));
