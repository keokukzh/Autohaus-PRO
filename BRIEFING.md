# Technisches Briefing & Backend-Spezifikation: Autohandel-PRO

## 1. Projektübersicht

**Autohandel-PRO** ist eine KI-gestützte Single-Page-Anwendung (SPA) zur Verwaltung, Analyse und Vermarktung von Fahrzeugbeständen. Die Anwendung kombiniert eine moderne Benutzeroberfläche mit leistungsstarken KI-Funktionen der Google Gemini API, um Arbeitsabläufe für Autohändler zu automatisieren und zu optimieren.

**Kernfunktionen:**
- **Bestandsverwaltung:** Hinzufügen, Bearbeiten, Löschen von Fahrzeugen mit persistenter Speicherung.
- **KI-Content-Generierung:** Automatische Optimierung von Titeln, Beschreibungen und Merkmalen.
- **KI-Analyse:** Verkaufsstrategie-Analyse, Preisanalyse durch Google Search Grounding.
- **Marketing-Automatisierung:** Ein KI-gestützter Social-Media-Kampagnen-Generator, der eine 3-stufige Kampagne entwirft, inklusive KI-Bildbearbeitung und Posting-Simulation.
- **Daten-Import:** Manueller, bildbasierter und intelligenter, KI-gestützter Import aus lokalen Ordnerstrukturen.
- **Personalisierung:** Anpassbares Händler-Branding (Logo, Theme-Farbe).

---

## 2. Architektur & Technologiestack

- **Frontend:** React 19, TypeScript, TailwindCSS
- **KI-Anbindung:** Google Gemini API (`@google/genai`)
- **Datenpersistenz (aktuell):** Browser Local Storage (für Prototyping und Einzelplatznutzung)
- **Architektur:**
    - **Component-Based:** Die UI ist in wiederverwendbare React-Komponenten aufgeteilt.
    - **Zentrales State-Management:** React Context API (`AppContext.tsx`) wird genutzt, um den globalen Zustand (Fahrzeugliste, Filter, UI-Status) zu verwalten und "Prop Drilling" zu vermeiden.
    - **Service-Schicht:** Alle Interaktionen mit der Gemini API sind in `services/geminiService.ts` gekapselt, um eine klare Trennung der Verantwortlichkeiten zu gewährleisten.

---

## 3. Backend-Anbindung: Spezifikation

Das aktuelle System nutzt den Browser `localStorage` zur Datenspeicherung und führt KI-Anfragen direkt vom Client aus. Für eine produktive, sichere und skalierbare Anwendung mit mehreren Benutzern muss ein Backend implementiert werden.

**Verantwortlichkeiten des Backends:**
1.  **Datenbank-Interaktion:** Speichern, Abrufen und Verwalten aller Fahrzeug- und Benutzerdaten.
2.  **Sichere KI-Anfragen:** Alle Anfragen an die Google Gemini API **müssen** über das Backend laufen, um den API-Schlüssel sicher zu verwahren.
3.  **Authentifizierung & Autorisierung:** (Zukünftiger Schritt) Verwaltung von Benutzer-Logins.

### 3.1. API Endpunkte

Alle Endpunkte sollten unter dem Präfix `/api` laufen.

#### Fahrzeug-Verwaltung (CRUD)

- **`GET /api/vehicles`**
  - **Beschreibung:** Ruft die gesamte Liste der Fahrzeuge ab.
  - **Antwort:** `200 OK`
    ```json
    [
      { "id": "uuid-1", "make": "Audi", "model": "RS6", ... },
      { "id": "uuid-2", "make": "BMW", "model": "M3", ... }
    ]
    ```

- **`POST /api/vehicles`**
  - **Beschreibung:** Erstellt ein neues Fahrzeug.
  - **Request Body:**
    ```json
    { "make": "Tesla", "model": "Model Y", "year": 2023, ... }
    ```
  - **Antwort:** `201 Created`
    ```json
    { "id": "new-uuid", "make": "Tesla", "model": "Model Y", ... }
    ```

- **`PUT /api/vehicles/:id`**
  - **Beschreibung:** Aktualisiert ein bestehendes Fahrzeug.
  - **Request Body:**
    ```json
    { "id": "uuid-1", "price": 120000, "status": "Reserviert", ... }
    ```
  - **Antwort:** `200 OK`
    ```json
    { "id": "uuid-1", "price": 120000, "status": "Reserviert", ... }
    ```

- **`DELETE /api/vehicles/:id`**
  - **Beschreibung:** Löscht ein Fahrzeug.
  - **Antwort:** `204 No Content`

#### KI-Service Endpunkte

Diese Endpunkte kapseln die Anfragen an die Gemini API. Der API-Schlüssel darf **niemals** den Client verlassen.

- **`POST /api/ai/optimize-text`**
  - **Beschreibung:** Optimiert einen Titel oder eine Beschreibung.
  - **Request Body:**
    ```json
    {
      "vehicle": { "make": "Audi", "model": "RS6", ... },
      "field": "title" // oder "description"
    }
    ```
  - **Antwort:** `200 OK`
    ```json
    { "optimizedText": "Exklusiver Audi RS6 Avant Performance in Nardograu..." }
    ```

- **`POST /api/ai/sales-strategy`**
  - **Beschreibung:** Generiert eine Verkaufsstrategie.
  - **Request Body:**
    ```json
    {
      "vehicle": { "id": "uuid-1", "make": "Audi", ... }
    }
    ```
  - **Antwort:** `200 OK`
    ```json
    {
      "targetAudience": "...",
      "keySellingPoints": ["...", "..."],
      "priceAssessment": "..."
    }
    ```

- **`POST /api/ai/extract-from-text`**
  - **Beschreibung:** Extrahiert Fahrzeugdaten aus einem Textblock (für den Ordner-Import).
  - **Request Body:**
    ```json
    {
      "text": "Fahrzeug Info Text hier...",
      "titleHint": "audi-a4-avant-2022"
    }
    ```
  - **Antwort:** `200 OK`
    ```json
    { "make": "Audi", "model": "A4", "price": 45000, ... }
    ```

- **Weitere KI-Endpunkte** sollten nach demselben Muster für `social-media-campaign`, `market-analysis` etc. erstellt werden.

### 3.2. Datenmodell (Beispiel für Datenbank)

Ein mögliches Schema (z.B. für Prisma ORM) könnte so aussehen:

```prisma
model Vehicle {
  id                String   @id @default(uuid())
  make              String
  model             String
  year              Int
  price             Int
  mileage           Int
  fuelType          String
  transmission      String
  imageUrl          String
  title             String
  description       String   @db.Text
  status            String   @default("Verfügbar")
  firstRegistration String
  features          String[]
  color             String
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  todos             Todo[]
}

model Todo {
  id          String   @id @default(uuid())
  text        String
  completed   Boolean  @default(false)
  vehicleId   String
  vehicle     Vehicle  @relation(fields: [vehicleId], references: [id])
}
```

---

## 4. Umstellung des Frontends

Um das Frontend an das Backend anzubinden, müssen folgende Schritte durchgeführt werden:

1.  **API Client erstellen:** Eine neue Service-Datei (z.B. `services/apiService.ts`) erstellen, die `fetch` oder `axios` verwendet, um Anfragen an die oben definierten Endpunkte zu senden.
2.  **`AppContext.tsx` anpassen:**
    - Die Logik, die `localStorage` liest und schreibt, muss durch API-Aufrufe ersetzt werden.
    - Beim Start der App (`useEffect`) sollte ein `GET /api/vehicles`-Aufruf erfolgen.
    - `addVehicle`, `updateVehicle`, `deleteVehicle` müssen die entsprechenden `POST`, `PUT`, `DELETE`-Anfragen an das Backend senden und den lokalen Zustand mit der Antwort aktualisieren.
3.  **`geminiService.ts` anpassen:**
    - Alle direkten Aufrufe an `ai.models.generateContent` etc. müssen entfernt werden.
    - Stattdessen rufen die Funktionen in diesem Service die neuen Endpunkte im `apiService.ts` auf (z.B. `getSalesStrategy` ruft `POST /api/ai/sales-strategy` auf).
4.  **API-Schlüssel entfernen:** Die Prüfung `if (!process.env.API_KEY)` muss aus dem Frontend-Code entfernt werden. Die API-Key-Verwaltung ist alleinige Aufgabe des Backends.
