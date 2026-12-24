# Aerofly Radar ✈️

Radar and multiplayer for **Aerofly FS Global** on Android. Install the app, fly, and see other pilots on a shared map, with no IP address to type.

**Radar website:** https://abflug-community.maiconveni2.workers.dev

## Features

**App**
- Reads your flight from Aerofly and shares it automatically
- Live map with pilots and towers, also as a small window over the sim
- Floating ATC window: taxi, takeoff, landing, emergency, chat and voice
- Automatic basic ATC when no human controller is online
- Traffic advisories, flight info, logbook and friends
- SimBrief flight plan import

**Website**
- Radar with photo, route, altitude, speed and flight charts
- Satellite map and 3D globe (experimental)
- Pilot tablet at `/efb`: charts, SimBrief plan and seatbelt sign (experimental)
- Controller scope at `/atc`

## How it works

1. Aerofly provides the aircraft position to the app on port 58585.
2. The app sends the flight to the server.
3. The website and other pilots receive the live position.

## Getting started

1. Download the APK from **Releases** and install it.
2. Open the app and start sharing your flight.
3. In Aerofly, turn on **Send flight data to FSWidgets Apps** and start a flight.

If the sim runs on another device, use **Sim on a different device** and enter that device's IP (same Wi-Fi network).

## Credits

Based on [Aerofly Connect](https://github.com/CaydanDaviau/Aerofly-Connect) by Cayden, MIT License (see `LICENSE`). Built with AI assistance (Claude by Anthropic).

Not affiliated with IPACS, the developer of Aerofly FS. For simulation only; do not use for real-world navigation.
