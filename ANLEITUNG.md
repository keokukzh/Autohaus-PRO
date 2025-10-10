# Anleitung: Autohandel-PRO lokal ausführen

Diese Anleitung beschreibt, wie Sie die Anwendung **Autohandel-PRO** schnell und einfach auf Ihrem lokalen Rechner starten können. Die Anwendung besteht nun aus einem Frontend- und einem Backend-Dienst, die beide von Docker verwaltet werden.

## 1. Voraussetzungen

Stellen Sie sicher, dass die folgende Software auf Ihrem System installiert und gestartet ist:

1.  **Docker Desktop:** Unverzichtbar für die Ausführung der Anwendung.
    -   [Download für Windows/Mac/Linux](https://www.docker.com/products/docker-desktop/)
2.  **Git:** Zum Herunterladen des Projekts.
    -   [Download](https://git-scm.com/)

## 2. Einrichtung & Start

### Methode 1: Der einfache Weg (für Windows-Benutzer)

Diese Methode automatisiert den gesamten Prozess.

1.  **Projekt herunterladen:** Öffnen Sie eine Kommandozeile (z.B. PowerShell) und führen Sie aus:
    ```bash
    git clone https://github.com/beispiel/autohandel-pro.git
    cd autohandel-pro
    ```

2.  **Skript ausführen:** Doppelklicken Sie im Projektordner einfach auf die Datei `start.bat`.

    **Was passiert jetzt?**
    -   Das Skript prüft, ob Docker läuft.
    -   Es fragt Sie nach Ihrem Google Gemini API-Schlüssel, falls dieser noch nicht konfiguriert ist.
    -   Es baut die Docker-Container für Frontend und Backend.
    -   Es initialisiert die Backend-Datenbank.
    -   Es startet die gesamte Anwendung.

3.  **Anwendung im Browser öffnen:** Sobald die Server laufen, öffnen Sie Ihren Browser unter:
    **[http://localhost:3000](http://localhost:3000)**

### Methode 2: Manuelle Einrichtung (für macOS, Linux & Fortgeschrittene)

1.  **Projekt herunterladen:**
    ```bash
    git clone https://github.com/beispiel/autohandel-pro.git
    cd autohandel-pro
    ```

2.  **API-Schlüssel konfigurieren:**
    -   Kopieren Sie die Datei `.env.example` und benennen Sie sie in `.env` um.
    -   Öffnen Sie die neue `.env`-Datei und fügen Sie Ihren Gemini API Key ein.
      ```
      API_KEY=DEIN_PERSOENLICHER_API_KEY
      ```

3.  **Docker-Images erstellen:**
    ```bash
    docker-compose build
    ```

4.  **Datenbank initialisieren (WICHTIG):** Führen Sie diesen Befehl aus, um das Datenbankschema zu erstellen.
    ```bash
    docker-compose run --rm backend npx prisma migrate dev --name init
    ```

5.  **Anwendung starten:**
    ```bash
    docker-compose up
    ```

6.  **Anwendung im Browser öffnen:**
    **[http://localhost:3000](http://localhost:3000)**

## 3. Entwicklung & Anhalten

-   **Live-Reload:** Dank der Docker-Konfiguration werden Code-Änderungen im Frontend und Backend sofort nach dem Speichern übernommen.
-   **Anwendung stoppen:** Um die Anwendung zu beenden, wechseln Sie zurück zum Terminal, in dem `docker-compose` läuft, und drücken Sie `Ctrl+C`.

## 4. Fehlerbehebung (Troubleshooting)

-   **Fehler: "Port is already allocated"**
    -   **Lösung:** Öffnen Sie die `docker-compose.yml`-Datei und ändern Sie die Ports (z.B. `"3000:3000"` zu `"3001:3000"` und `"3001:3001"` zu `"3002:3001"`).

-   **Fehler: "API Key not valid" oder ähnliche KI-Fehler**
    -   **Lösung:** Überprüfen Sie die `.env`-Datei und starten Sie die Docker-Container neu (`Ctrl+C` und `docker-compose up`).
