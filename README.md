# Сайт Гига Голоса

Статический сайт без сборки: `index.html`, `style.css`, `demo.js`, `logo.svg`,
шрифты в `fonts/` (Golos Text и Unbounded, SIL OFL — лицензии рядом).
Шрифты лежат здесь же, а не грузятся с Google: сайт продукта, который обещает
не отправлять голос в интернет, сам тоже никуда не ходит.

Посмотреть локально: открыть `index.html` в браузере.

GitHub Pages: Settings → Pages → Deploy from a branch → `main`, папка `/ (root)`.
Свой домен: файл `CNAME` с именем домена и запись CNAME у регистратора.

Пакет для скачивания лежит в `downloads/` прямо в репозитории; при новой версии
положите новый .deb и поправьте ссылки в `index.html` и `changelog.html`.

Домен — `giga.golos.cc.cd` (файл `CNAME`). `404.html`, `og:image` и `og:url` написаны
под него: ресурсы 404 берутся от корня домена `/…`.

Как включить домен и HTTPS:
1. Репозиторий сделать открытым (GitHub Pages на бесплатном тарифе — только для открытых).
2. DNS у регистратора `golos.cc.cd`: запись CNAME, имя `giga`, значение `ultrasasha.github.io`.
3. Settings → Pages: Deploy from a branch → `main`, `/ (root)`; Custom domain —
   `giga.golos.cc.cd` (подставится из CNAME).
4. Когда DNS проверится (от минут до суток), GitHub сам выпустит сертификат
   Let's Encrypt; затем отметить «Enforce HTTPS» — все запросы по http будут
   перенаправляться на https.
5. Желательно подтвердить домен (Settings → Pages → Add a verified domain, TXT-запись
   `_github-pages-challenge-UltraSasha.giga.golos.cc.cd`): так никто другой не сможет
   привязать этот поддомен к своему Pages.
Адрес `ultrasasha.github.io/giga-golos-site/` после этого сам перенаправляет на домен.

Облик и принятые решения — в `DESIGN.md`.
