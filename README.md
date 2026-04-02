# Movie Media - React + Express


### Waarom React en Express?

React heb ik gekozen omdat het veel gebruikt word en ik het zelf ook wil leren.
Express heb ik gekozen omdat ik op youtube had gezocht wat een makkelijke manier was om een api te maken

### Waarom een film site?

Laatste tijd was ik veel bezig met mijn thuis server en zelfhosten.
Thuis had ik al Jellyfin geinstalleerd wat mij op het idee bracht om een film site te maken.


### Hoe werkt het?

Je upload een film op de site door het film bestand de titel en de taal op te geven, dan haalt hij op een externe website (https://www.themoviedb.org) de beschrijving, rating, uitgebracht jaartal en de poster op.
Deze info slaat hij op in de database en kan je zien in de fims sectie. 

### Installeren
  
- maak een mysql database aan met de tabel media, je kan het .sql script vinden in `/assets/Movie_Database.sql` of het handmatig erin zetten via de foto van dbdiagram.
- voer `npm run install:all` uit om al de dependencies te installeren.
- om de client en server te starten kan je `npm run dev` uitvoeren.
- Je kan de feature tests uitvoeren door `npm run test` uit te voeren.
> [!TIP]
> je kan ze ook individueel starten met `npm run dev:client` en `npm run dev:server`

> [!NOTE]
> er zit een test film in `/assets/new_kids_nitro(2011).mp4`

![dbdiagram voorbeeld](assets/Movie_Database.png)

### API Key en .env?

kopieer het env voorbeeld van `/server/.env.example` in `/server/.env`

voer hier je database `gebruikersnaam` `wachtwoord` `databasehost` en `databasenaam` in 
> [!IMPORTANT]
> de server draait op een mysql database

maak een account aan op https://www.themoviedb.org/login en kopieer de api key van https://www.themoviedb.org/settings/api in je .env

### Applicatie Starten

> [!IMPORTANT]
> Server runt op http://localhost:3000 en de client runt op http://localhost:5173.
> om de UI versie te testen open je de client (http://localhost:5173)


### Feature tests uitvoeren

om de feature tests uit te voeren run je de command `npm run test`

## API Endpoints:

- `GET /api/movies` - Haal alle films op
- `GET /api/movies/:id` - Haal één film op
- `GET /api/movies/count` - Haal film aantal op
- `POST /upload` - Upload één film
- `DELETE /api/movies/:id` - één film Verwijder
- `PUT /api/movies/:id` - Filmgegevens aanpassen
- `GET /movies` - Krijg de HTML van de films pagina
- `GET /show/:id` - Krijg de HTML van film info pagina
- `GET /upload` - Krijg de HTML van de upload pagina
