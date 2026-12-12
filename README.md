# SurvieMap

    npm install
    npm run dev

Monitoring data is simulated (src/data.js).

The "Real Hubballi map" view uses OpenStreetMap tiles and needs internet. All flood data, roads, shelters and routes in the simulation are fictional.

## Real-time updates
Dashboard has a Live updates switch. By default it plays a scripted demo feed (src/live.js). To use a real server set VITE_REALTIME_URL=wss://your-server/live; it should send {"type":"reports"|"shelters","data":[...]} using the shapes in src/city.js. Changes also sync between open tabs on the same device.
