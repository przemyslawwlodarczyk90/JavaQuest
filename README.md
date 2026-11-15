<div align="center">
  <img src="frontend/public/favicon.svg" width="76" height="76" alt="" />

  <h1>JavaQuest</h1>

  <p><strong>Platforma do nauki programowania z quizami i systemem powtórek.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Java-21-b5502a?logo=openjdk&logoColor=white" alt="Java 21" />
    <img src="https://img.shields.io/badge/Spring_Boot-3.4-4d8332?logo=springboot&logoColor=white" alt="Spring Boot 3.4" />
    <img src="https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white" alt="PostgreSQL 16" />
  </p>

  <p><a href="#szybki-start">Uruchom lokalnie</a> · <a href="#co-sprawdzić-po-uruchomieniu">Zobacz aplikację</a> · <a href="#architektura">Przejdź do kodu</a></p>
</div>

JavaQuest zaczął się jako moje repetytorium Javy. Rozwinąłem go w aplikację full-stack, która łączy sześć kursów, serwerowy silnik quizów i model utrwalania wiedzy oparty na historii prób. Katalog i lekcje możesz przeglądać od razu w **trybie gościa**.

## Co sprawdzić po uruchomieniu

1. **Otwórz lekcję HashMap.** Porównaj teorię, zadania z podpowiedziami i podgląd quizu z maksymalnie trzema pytaniami. [HashMap w lokalnej aplikacji](http://localhost:8082/rozdzial/_03_collections/08_HashMap)
2. **Wejdź w „Powtórkę rozdziału”.** To ostatnia lekcja ukończonego rozdziału Javy, JavaScriptu, Reacta lub Linuksa. Quiz korzysta z puli całego rozdziału, a zakładka „Zadania” tasuje ćwiczenia przy każdym wejściu. [Powtórka kolekcji w lokalnej aplikacji](http://localhost:8082/rozdzial/_03_collections/ChapterReview)
3. **Załóż lokalne konto.** Rozpocznij quiz, odśwież stronę i wznów próbę. Po odpowiedzi zobaczysz wyjaśnienie, a po ukończeniu wynik. Konto zapisuje również ukończone lekcje, punkty i tematy do powtórki.

## Co kryje się pod interfejsem

| Mechanizm | Jak działa |
| --- | --- |
| **Quiz z rotacją pytań** | Nowa próba obejmuje do 20 pytań. Losowanie uwzględnia wcześniejsze błędy i pytania jeszcze niewidziane. Backend zapisuje odpowiedzi, wznawia otwartą próbę i ocenia wynik. [Kod silnika](src/main/java/com/example/javaquest/platform/quiz/QuizService.java) |
| **Mastery i plan powtórek** | Historia zaliczonych prób oraz bieżący czas wyznaczają poziom opanowania lekcji. Zaliczanie po odpowiednim odstępie może podnieść poziom. Dłuższa przerwa może go obniżyć. Wstrzykiwany `Clock` pozwala testować te granice. [Reguły](src/main/java/com/example/javaquest/platform/mastery/MasteryPolicy.java) |
| **Powtórki rozdziałów** | Przy starcie loader składa pulę pytań i zadań z lekcji danego rozdziału. Powtórka powstaje, gdy wszystkie jego lekcje mają teorię, zadania i quiz. [Importer treści](src/main/java/com/example/javaquest/platform/content/LessonContentLoader.java) |
| **Gość i konto** | Publiczny odczyt udostępnia kursy, treści i podgląd quizu. Oceniane próby, postęp i dane konta wymagają uwierzytelnienia. [Konfiguracja dostępu](src/main/java/com/example/javaquest/platform/auth/SecurityConfig.java) |

## Kursy

| Kurs | Zakres |
| --- | --- |
| **Java** | Od składni i kolekcji po współbieżność, bazy danych, Springa i architekturę. |
| **JavaScript** | Język, asynchroniczność, moduły i środowisko przeglądarki. |
| **React** | Komponenty, stan, routing, formularze, integracja z API i przykłady w JSX oraz TSX. |
| **Linux** | Terminal, administracja, Bash, usługi, kontenery i wdrożenie aplikacji Spring Boot. |
| **OCP Java 21** | Trening do egzaminu 1Z0-830 z pytaniami testowymi i otwartymi. |
| **Sieci i cyberbezpieczeństwo** | Rozwijany kurs z diagramami i scenariuszami diagnostycznymi. Gotowe materiały obejmują m.in. Ethernet, IP, TCP i DNS. |

## Szybki start

**Wymagania** JDK 21 lub nowszy oraz Node.js 20.19+ z linii 20 albo Node.js 22.12 lub nowszy. Maven Wrapper jest w repozytorium.

<details open>
<summary><strong>Windows · PowerShell</strong></summary>

```powershell
Push-Location frontend
npm ci
npm run build
Pop-Location

.\mvnw.cmd spring-boot:run "-Dspring-boot.run.mainClass=com.example.javaquest.web.JavaQuestApplication" "-Dspring-boot.run.profiles=h2" "-Dspring-boot.run.arguments=--app.mail.confirmation-required=false"
```

</details>

<details>
<summary><strong>Linux · macOS</strong></summary>

```bash
(cd frontend && npm ci && npm run build)

./mvnw spring-boot:run \
  -Dspring-boot.run.mainClass=com.example.javaquest.web.JavaQuestApplication \
  -Dspring-boot.run.profiles=h2 \
  -Dspring-boot.run.arguments=--app.mail.confirmation-required=false
```

</details>

Po zakończeniu importu treści otwórz [JavaQuest na porcie 8082](http://localhost:8082). Profil H2 trzyma dane w pamięci, więc lokalne konta i postęp znikają po zatrzymaniu procesu. Podane polecenie pozwala zarejestrować konto bez konfiguracji SMTP.

**PostgreSQL** uruchomisz przez `docker compose up -d`. Pomiń wtedy argument `spring-boot.run.profiles=h2`. Konfigurację SMTP i stały sekret JWT możesz ustawić w lokalnym pliku na podstawie [wzoru konfiguracji](src/main/resources/javaquest-platform-secrets.properties.example).

## Architektura

```mermaid
flowchart LR
    Browser["React · Vite"] -->|"REST /api · JWT dla konta"| Spring["Spring Boot"]
    Spring --> Quiz["Quiz · Mastery · Postęp"]
    Spring --> Catalog["Katalog · Treść lekcji"]
    Quiz --> DB[("PostgreSQL / H2")]
    Catalog --> DB
    JSON["Lekcje JSON"] --> Loader["Import i składanie powtórek"]
    Loader --> DB
```

Spring Boot serwuje produkcyjny build Reacta i API na tym samym porcie. Przy starcie aplikacja odtwarza treść kursów z JSON. Dane kont, postęp użytkowników i historia prób są przechowywane osobno od importowanych materiałów.

- [Frontend](frontend/src) · React, React Router i Vite
- [Backend platformy](src/main/java/com/example/javaquest/platform) · Spring Web, Spring Security, JPA i Hibernate
- [Treść kursów](src/main/resources/content) · teoria, ćwiczenia i banki pytań
- [Testy platformy](src/test/java/com/example/javaquest/platform) · JUnit 5, AssertJ, MockMvc i H2
- [Swagger UI w lokalnej aplikacji](http://localhost:8082/swagger-ui.html) · kontrakty API

## Testy

```bash
./mvnw test -Dtest=MasteryPolicyTest,QuizRulesTest,QuizMasteryIntegrationTest,LinuxCourseApiRegressionTest,ReactCourseApiRegressionTest,OcpCourseApiRegressionTest
(cd frontend && npm ci && npm run test:api)
```

W PowerShell użyj `.\mvnw.cmd` oraz przekaż cały argument `-Dtest=...` w cudzysłowie. Testy integracyjne sprawdzają m.in. dostęp gościa, zapis wyniku i pule powtórek na podstawie materiałów źródłowych.
