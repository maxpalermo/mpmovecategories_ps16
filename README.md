# MpMoveCategories

Modulo PrestaShop 1.6 per la gestione massiva delle associazioni prodotto-categoria.

## Descrizione

MpMoveCategories permette di impostare la categoria di default, associare categorie aggiuntive, rigenerare o eliminare categorie per uno o più prodotti contemporaneamente, direttamente dal backoffice.

## Caratteristiche

- **Treeview categorie orizzontali** in alto: categoria di default (radio) + categorie associate (checkbox)
- **Tabella prodotti** in basso con paginazione server-side (10, 20, 50, 100, 200, 500, 1000)
- **Ricerca estesa** su: nome, riferimento, ID, categoria di default, categorie associate
- **Colonna "Categorie associate"** con badge rimovibili singolarmente
- Tre pulsanti azione:
  - **Associa ai prodotti** — aggiunge categorie a quelle esistenti
  - **Rigenera** — reset completo + applica solo le categorie selezionate
  - **Elimina categorie** — rimuove le categorie spuntate dai prodotti selezionati

## Installazione

1. Carica la cartella `mpmovecategories/` in `modules/`
2. Backoffice → Moduli → Gestione moduli → cerca "Mp Move Categories" → Installa
3. Clicca "Configura" per aprire l'interfaccia

## Requisiti

- PrestaShop 1.6.1.x
- PHP 7.1+ (autoloading PSR-4 o fallback integrato)

## Struttura file

```
mpmovecategories/
├── mpmovecategories.php
├── config.xml
├── composer.json
├── controllers/admin/AdminMpMoveCategoriesController.php
├── src/
│   ├── Helpers/   (CategoryHelper, ProductHelper, ResponseHelper, SecurityHelper, ConfigHelper)
│   └── Repository/ (ProductRepository, CategoryProductRepository)
├── views/
│   ├── templates/admin/mpmovecategories.tpl
│   ├── css/admin.css
│   ├── css/icon-menu.css
│   └── js/
│       ├── admin.js
│       ├── helpers/ (MpAjaxHelper, MpNotificationHelper)
│       └── components/ (MpCategoryTree, MpProductTable, bstable/)
└── manuale.html
```

## Manuale

Il manuale completo in HTML è disponibile in `manuale.html` all'interno della cartella del modulo.

---

## Changelog

### v1.2.0 — 2026-07-15

#### Conversione a PrestaShop 1.6

- **Compatibilità versione**: `ps_versions_compliancy` aggiornato a `1.6.0.0` - `1.6.99.99`
- **Parent tab**: `AdminParentProducts` (PS 1.7) sostituito con `AdminCatalog` (PS 1.6)
- **Permessi**: `SecurityHelper` adattato a `Profile::getProfileAccess` (PS 1.6) al posto di `Access::isGranted`
- **Link prodotto**: `ProductHelper::getAdminUrl` adattato alla firma di `Link::getAdminLink` in PS 1.6
- **Categorie annidate**: `CategoryHelper::getNestedCategories` adattato alla firma di `Category::getNestedCategories` di PS 1.6 (senza `id_shop`)
- **Controller admin**: rimosso namespace e `use` statements; helper/repository richiamati con FQCN per compatibilità con il caricamento delle classi admin PS 1.6
- **Treeview**: rimosso CSS custom che forzava `max-height` e scroll annidati; si usa lo stile nativo di `HelperTreeCategories`
- **Autoload**: `composer update` eseguito nel container per rigenerare `vendor/autoload.php`

### v1.1.0 — 2026-07-15

#### Nuove funzionalità

- **Layout orizzontale**: Treeview categorie reimpstati in alto, affiancati in due colonne (50/50)
- **Colonna "Categorie associate"**: Nuova colonna nella tabella prodotti con badge per ogni categoria; icona rimozione singola categoria
- **Ricerca estesa**: Search su nome, riferimento, ID, categoria di default e categorie associate (subquery `EXISTS`)
- **Pulsante "Associa ai prodotti"**: Merge delle categorie selezionate con quelle esistenti
- **Pulsante "Rigenera"**: Reset completo categorie + applicazione solo di quelle selezionate
- **Pulsante "Elimina categorie"**: Rimozione delle categorie spuntate dal treeview "Altre categorie associate" dai prodotti selezionati (categoria default preservata)
- **Paginazione estesa**: Aggiunti valori 500 e 1000 alla pageList
- **Selezione prodotto neutra**: La selezione di un prodotto non modifica più i treeview (rimossa `loadSingleProductCategories`)
- **Bulk delete**: Metodo `CategoryProductRepository::bulkDeleteCategories()` per rimozione massiva
- **Manuale HTML**: File `manuale.html` con documentazione completa del modulo
- **Pulsante Manuale**: Pulsante nella toolbar admin che apre `manuale.html` in una nuova tab; action `manuale` nel controller serve il file HTML con header corretto

#### Fix e miglioramenti

- **Fix immagini prodotti**: Sostituito `getImageLink()` con costruzione diretta percorso immagine (`img/p/{1/2/3}/{id}.jpg`) per funzionamento corretto nel contesto admin

### v1.0.0 — 2026-07-15

#### Fix e miglioramenti

- **Fix template loading**: Risolto errore "Unable to load template" utilizzando `ModuleAdminController::createTemplate()` al posto di `Module::fetch()` per la risoluzione del percorso template admin
- **Fix autoloader**: Aggiunto fallback autoloader per ambienti senza Composer; verificato funzionamento PSR-4 con `MpSoft\MpMoveCategories\`
- **Fix treeview**: Rimosso `addJqueryPlugin('treeview')` non necessario; il core PrestaShop carica `tree.js` automaticamente tramite `Tree::render()`
- **Fix token treeview**: Esposto `window.currentToken` nel template per il corretto funzionamento del plugin tree core di PrestaShop
- **Fix paginazione Bootstrap 3**: Convertiti attributi `data-bs-toggle` → `data-toggle`, classi `btn-secondary` → `btn-default`, `dropdown-item` → elementi `ul/li` per compatibilità PrestaShop 1.7.8 (Bootstrap 3)
- **Fix icone paginazione**: Sostituite classi icone Bootstrap 4/5 con classi icon PrestaShop (`icon-refresh`, ecc.)
- **Fix query prodotti**: Rimosso filtro `p.active = 1` per mostrare tutti i prodotti; aggiunto `sortMap` per ordinamento corretto colonne
- **Fix admin URL**: Semplificato `getAdminUrl()` usando `Context::link->getAdminLink()` (token auto-generato)
- **Fix controller**: Rimosso `Module::getInstanceByName()` ridondante nel costruttore (gestito da `ModuleAdminController`)
