# Autohandel-PRO

**Ein KI-gestütztes Dashboard zur Verwaltung, Analyse und Vermarktung von Fahrzeugbeständen für den Schweizer Automarkt.**

Autohandel-PRO ist eine moderne Full-Stack-Anwendung, die entwickelt wurde, um die Arbeitsabläufe von Autohändlern zu revolutionieren. Durch die Integration der leistungsstarken Google Gemini API über ein sicheres Backend werden zeitaufwändige Aufgaben wie die Erstellung von Inseraten, die Marktanalyse und das Social-Media-Marketing automatisiert und optimiert.

---

### ✨ Kernfunktionen

-   **🤖 KI-gestützte Inhalts-Erstellung:** Generieren und optimieren Sie verkaufsstarke Fahrzeugtitel, Beschreibungen und Ausstattungsmerkmale mit nur einem Klick.
-   **📈 Intelligente Marktanalyse:** Erhalten Sie datengestützte Preisschätzungen und Verkaufsstrategien durch KI-Analyse von Live-Marktdaten.
-   **📣 Automatisierte Social-Media-Kampagnen:** Entwerfen Sie mehrstufige Social-Media-Kampagnen, bearbeiten Sie Fahrzeugbilder mit Text-Prompts und generieren Sie ansprechende Videos.
-   **🗂️ Umfassende Bestandsverwaltung:** Verwalten Sie Ihren gesamten Fahrzeugbestand über eine intuitive und reaktionsschnelle Benutzeroberfläche mit persistenter Datenbank-Speicherung.
-   **📂 Smarter Daten-Import:** Importieren Sie Fahrzeugdaten mühelos aus lokalen Ordnerstrukturen, Fahrzeugausweisen oder Screenshots von Inseraten. Die KI extrahiert alle relevanten Informationen automatisch.
-   **🎨 Anpassbares Branding:** Passen Sie das Erscheinungsbild der Anwendung mit Ihrem eigenen Logo und Farbschema an Ihre Unternehmensidentität an.
-   **💬 Integrierter Posteingang:** Verwalten Sie Kundenanfragen und Ihre Kaufangebote an Verkäufer zentral an einem Ort.

---

### 🚀 Tech-Stack

-   **Frontend:** [React 19](https://react.dev/) mit TypeScript
-   **Backend:** [Node.js](https://nodejs.org/) mit [Express.js](https://expressjs.com/)
-   **Datenbank:** [SQLite](https://www.sqlite.org/) via [Prisma ORM](https://www.prisma.io/)
-   **Styling:** [TailwindCSS](https://tailwindcss.com/)
-   **KI-Modell:** [Google Gemini API](https://ai.google.dev/) (sicher über das Backend angebunden)
-   **Containerisierung:** [Docker](https://www.docker.com/)

---

### 🏁 Getting Started

Der schnellste Weg, die Anwendung lokal zu starten, ist mit Docker.

**Voraussetzungen:**
-   [Docker Desktop](https://www.docker.com/products/docker-desktop/)
-   [Git](https://git-scm.com/)

**Schritte:**

1.  **Projekt klonen:**
    ```bash
    git clone https://github.com/beispiel/autohandel-pro.git
    cd autohandel-pro
    ```

2.  **Anwendung starten:**
    -   **Windows-Benutzer:** Doppelklicken Sie einfach auf die Datei `start.bat`. Das Skript führt Sie durch die Einrichtung und startet die gesamte Anwendung (Frontend & Backend).
    -   **macOS / Linux-Benutzer:** Folgen Sie den Schritten in der `ANLEITUNG.md`.

3.  **Im Browser öffnen:**
    Besuchen Sie [http://localhost:3000](http://localhost:3000) in Ihrem Webbrowser.

> ➡️ Für eine detailliertere Schritt-für-Schritt-Anleitung inklusive Fehlerbehebung, lesen Sie bitte die **[ANLEITUNG.md](ANLEITUNG.md)**.

---

### 📂 Projektstruktur

-   **`src/`**: Frontend-Quellcode (React, TypeScript).
-   **`backend/`**: Backend-Quellcode (Node.js, Express, Prisma).
-   **`Dockerfile`**: Frontend Docker-Konfiguration.
-   **`backend/Dockerfile`**: Backend Docker-Konfiguration.
-   **`docker-compose.yml`**: Definiert, wie Frontend- und Backend-Dienste zusammen ausgeführt werden.
-   **`start.bat`**: Ein-Klick-Startskript für Windows.

---

### 🔧 Technische Dokumentation

Für einen tieferen Einblick in die Architektur, die Backend-API-Spezifikation und das Datenmodell, lesen Sie bitte das **[BRIEFING.md](BRIEFING.md)**.

---

### 🤝 Contributing

Wir freuen uns über Beiträge! Wenn Sie helfen möchten, die Anwendung zu verbessern, lesen Sie bitte die **[CONTRIBUTING.md](CONTRIBUTING.md)**, um zu erfahren, wie Sie starten können.
