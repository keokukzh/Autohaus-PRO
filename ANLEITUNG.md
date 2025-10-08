# Anleitung: Autohandel-PRO lokal ausführen

Diese Anleitung beschreibt, wie Sie die Anwendung mit Docker und Visual Studio Code schnell und einfach auf Ihrem lokalen Rechner starten können.

## 1. Voraussetzungen

Stellen Sie sicher, dass die folgende Software auf Ihrem System installiert ist:

1.  **Docker Desktop:** Unverzichtbar für die Ausführung der Anwendung in einem Container. [Download für Windows/Mac/Linux](https://www.docker.com/products/docker-desktop/).
2.  **Visual Studio Code:** Der empfohlene Code-Editor. [Download](https://code.visualstudio.com/).
3.  **VS Code Extension: Dev Containers** (empfohlen): Erleichtert die Arbeit mit Docker in VS Code erheblich. Sie können sie direkt in VS Code unter "Extensions" (Ctrl+Shift+X) installieren. Suchen Sie nach `ms-vscode-remote.remote-containers`.

## 2. Einrichtung

### Schritt 1: API-Schlüssel konfigurieren

Die KI-Funktionen der Anwendung benötigen einen Google Gemini API Key.

1.  **`.env.example`-Datei kopieren:** Erstellen Sie eine Kopie der Datei `.env.example` im Hauptverzeichnis des Projekts und benennen Sie sie in `.env` um.
2.  **API-Schlüssel eintragen:** Öffnen Sie die neue `.env`-Datei und fügen Sie Ihren Gemini API Key ein. Die Datei sollte danach so aussehen:

    ```
    API_KEY=DEIN_PERSOENLICHER_API_KEY
    ```
    > **WICHTIG:** Die `.env`-Datei ist in der `.gitignore` eingetragen und wird niemals in ein Git-Repository hochgeladen. Behandeln Sie Ihren API-Schlüssel wie ein Passwort.

### Schritt 2: Anwendung mit Docker starten

Der einfachste Weg, die Anwendung zu starten, ist über die Kommandozeile.

1.  **Terminal in VS Code öffnen:** Öffnen Sie das Projektverzeichnis in VS Code und dann ein neues Terminal (`Terminal` > `New Terminal` oder `Ctrl+Shift+`).
2.  **Docker Container bauen und starten:** Führen Sie den folgenden Befehl im Terminal aus:

    ```bash
    docker-compose up --build
    ```
    - `docker-compose up`: Startet die in der `docker-compose.yml`-Datei definierten Dienste.
    - `--build`: Erzwingt den Neuaufbau des Docker-Images. Dies ist wichtig, wenn Sie Änderungen am `Dockerfile` oder den Abhängigkeiten vorgenommen haben.

    Docker wird nun das Image erstellen, alle notwendigen Werkzeuge installieren und einen Webserver starten. Das kann beim ersten Mal einige Minuten dauern.

3.  **Anwendung im Browser öffnen:** Sobald der Prozess abgeschlossen ist und das Terminal eine Meldung wie `Listening on http://...:3000` anzeigt, können Sie die Anwendung in Ihrem Webbrowser öffnen:

    **[http://localhost:3000](http://localhost:3000)**

## 3. Entwicklung mit Live-Reload

Dank der Konfiguration in `docker-compose.yml` wird Ihr lokaler Projektordner direkt in den laufenden Container eingebunden (`volumes`). Das bedeutet:

-   Jede Änderung, die Sie an den `.tsx`, `.html` oder anderen Projektdateien speichern, wird **sofort in der Browser-Ansicht sichtbar**, ohne dass Sie den Docker-Container neu starten müssen.

## 4. Anhalten der Anwendung

Um die Anwendung zu stoppen, wechseln Sie zurück zum Terminal in VS Code und drücken Sie `Ctrl+C`.
