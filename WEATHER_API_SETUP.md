# Weather API Setup

## ✅ Implementiran stvarni vanjski API poziv!

Aplikacija sada poziva **stvarni vanjski weather API** (Visual Crossing) umjesto simulacije.

## Kako funkcionira:

### 1. **Stvarni API poziv** (kada je API ključ konfiguriran)
- Poziva Visual Crossing API: `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/{city}`
- Dohvaća stvarne vremenske podatke za odabrani grad
- Prikazuje izvor: "🌍 Visual Crossing API"

### 2. **Fallback simulacija** (kada nema API ključa)
- Koristi se kada API ključ nije konfiguriran
- Generira nasumične podatke za demo svrhe
- Prikazuje izvor: "🎲 Simulacija"

## Postupak konfiguracije:

### Korak 1: Dobijte besplatni API ključ
1. Idite na: https://openweathermap.org/api
2. Registrirajte se (besplatno)
3. Kopirajte API ključ

### Korak 2: Konfigurirajte environment varijablu
```bash
# U server direktoriju kreirajte .env datoteku
cd server
cp env.example .env

# Uredite .env datoteku i dodajte svoj API ključ
OPENWEATHER_API_KEY=your_actual_api_key_here
```

### Korak 3: Restartirajte server
```bash
npm start
```

## Funkcionalnosti:

### 🌍 **Stvarni API poziv**
- **Gradovi**: Zagreb, Split, Rijeka, Osijek, Zadar, Dubrovnik, itd.
- **Podaci**: Temperatura, opis, vlažnost, vjetar, tlak, "osjeća se kao"
- **Jezik**: Hrvatski
- **Jedinice**: Metričke (°C, km/h, hPa)

### 🎲 **Fallback simulacija**
- Automatski se aktivira kada API nije dostupan
- Generira različite podatke za svaki grad
- Prikazuje upozorenje o nedostajućem API ključu

### 🎛️ **Frontend funkcionalnosti**
- **Dropdown za odabir grada** - 10 hrvatskih gradova
- **Automatsko osvježavanje** - klik na "🔄 Osvježi"
- **Prikaz izvora podataka** - API ili simulacija
- **Error handling** - prikaz grešaka i upozorenja

## Testiranje:

### Bez API ključa (fallback):
```bash
curl "http://localhost:3001/api/weather?city=Split"
# Vraća simulirane podatke
```

### S API ključem (stvarni API):
```bash
curl "http://localhost:3001/api/weather?city=Split"
# Vraća stvarne podatke s Visual Crossing API-ja
```

## API endpoint:

```
GET /api/weather?city={grad}
```

**Parametri:**
- `city` (opcionalno) - naziv grada (default: Zagreb)

**Odgovor:**
```json
{
  "message": "Weather data from external Visual Crossing API",
  "data": {
    "city": "Split",
    "country": "HR",
    "temperature": 22,
    "description": "sunčano",
    "humidity": 65,
    "windSpeed": 15,
    "pressure": 1013,
    "feelsLike": 24,
    "timestamp": "2025-10-01T01:58:25.609Z",
    "icon": "01d"
  },
  "source": "Visual Crossing"
}
```

## Napomene:

- **Besplatni API ključ** omogućuje 1000 poziva/dan
- **Fallback simulacija** osigurava da aplikacija uvijek radi
- **Error handling** prikazuje korisne poruke korisniku
- **Responsive design** - radi na svim uređajima
