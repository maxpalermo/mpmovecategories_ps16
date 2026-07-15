{**
 * MpMoveCategories admin page template.
 *
 * @author    MpSoft <info@mpsoft.it>
 * @copyright MpSoft
 * @license   AFL-3.0
 *}

<div id="mpmovecategories-app" class="mpmovecategories-container">
    <div class="row mpmovecategories-trees">
        <div class="col-md-6 col-sm-12">
            <div class="panel">
                <div class="panel-heading">
                    <i class="icon-folder-open"></i> {l s='Categoria di default' mod='mpmovecategories'}
                </div>
                <div class="panel-body">
                    <p class="text-muted small">
                        {l s='Seleziona una sola categoria principale per i prodotti scelti.' mod='mpmovecategories'}
                    </p>
                    <div id="mpmovecategories-default-tree">
                        {$defaultCategoryTree nofilter}
                    </div>
                </div>
            </div>
        </div>

        <div class="col-md-6 col-sm-12">
            <div class="panel">
                <div class="panel-heading">
                    <i class="icon-folder"></i> {l s='Altre categorie associate' mod='mpmovecategories'}
                </div>
                <div class="panel-body">
                    <p class="text-muted small">
                        {l s='Spunta le categorie aggiuntive da assegnare o rimuovere dai prodotti.' mod='mpmovecategories'}
                    </p>
                    <div id="mpmovecategories-associated-tree">
                        {$associatedCategoryTree nofilter}
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="row">
        <div class="col-md-12">
            <div class="mpmovecategories-actions btn-toolbar">
                <div class="btn-group" role="group">
                    <button id="mpmovecategories-apply" type="button" class="btn btn-primary" disabled>
                        <i class="icon icon-check"></i> {l s='Associa ai prodotti' mod='mpmovecategories'}
                    </button>
                    <button id="mpmovecategories-regenerate" type="button" class="btn btn-warning" disabled>
                        <i class="icon icon-rotate-left"></i> {l s='Rigenera' mod='mpmovecategories'}
                    </button>
                    <button id="mpmovecategories-delete-categories" type="button" class="btn btn-danger" disabled>
                        <i class="icon icon-trash"></i> {l s='Elimina categorie' mod='mpmovecategories'}
                    </button>
                </div>
                <div class="btn-group">
                    <a href="{$manualeUrl|escape:'html':'UTF-8'}" target="_blank" class="btn btn-default">
                        <span class="icon-book"></span>
                        <span>{l s='Manuale' mod='mpmovecategories'}</span>
                    </a>
                </div>
                <div class="mpmovecategories-selection-info pull-right text-muted">
                    <span id="mpmovecategories-selected-count">0</span>
                    {l s='prodotti selezionati' mod='mpmovecategories'}
                </div>
            </div>
        </div>
    </div>

    <div class="row mpmovecategories-table">
        <div class="col-md-12">
            <div class="panel">
                <div class="panel-heading">
                    <i class="icon-shopping-cart"></i> {l s='Prodotti' mod='mpmovecategories'}
                </div>
                <div class="panel-body">
                    <div id="mpmovecategories-toolbar" class="btn-toolbar" role="toolbar">
                        <div class="btn-group" role="group">
                            <button id="mpmovecategories-refresh" type="button" class="btn btn-default">
                                <i class="icon-refresh"></i> {l s='Aggiorna' mod='mpmovecategories'}
                            </button>
                        </div>
                        <div class="btn-group" role="group">
                            <button id="mpmovecategories-select-page" type="button" class="btn btn-default">
                                <i class="icon-check-square-o"></i> {l s='Seleziona pagina' mod='mpmovecategories'}
                            </button>
                            <button id="mpmovecategories-deselect-page" type="button" class="btn btn-default">
                                <i class="icon-square-o"></i> {l s='Deseleziona pagina' mod='mpmovecategories'}
                            </button>
                        </div>
                    </div>

                    <table id="mpmovecategories-products-table" class="table table-hover table-striped">
                        <thead>
                            <tr>
                                <th data-field="state" data-checkbox="true"></th>
                                <th data-field="id_product" data-sortable="true" data-width="60">
                                    {l s='ID' mod='mpmovecategories'}
                                </th>
                                <th data-field="image" data-formatter="Mpmovecategories.formatImage" data-width="70">
                                    {l s='Immagine' mod='mpmovecategories'}
                                </th>
                                <th data-field="reference" data-sortable="true">
                                    {l s='Riferimento' mod='mpmovecategories'}
                                </th>
                                <th data-field="name" data-sortable="true">
                                    {l s='Nome' mod='mpmovecategories'}
                                </th>
                                <th data-field="price" data-sortable="true" data-formatter="Mpmovecategories.formatPrice" data-align="right">
                                    {l s='Prezzo' mod='mpmovecategories'}
                                </th>
                                <th data-field="active" data-formatter="Mpmovecategories.formatActive" data-align="center" data-width="90">
                                    {l s='Stato' mod='mpmovecategories'}
                                </th>
                                <th data-field="category_default" data-sortable="true">
                                    {l s='Cat. default' mod='mpmovecategories'}
                                </th>
                                <th data-field="associated_categories" data-formatter="Mpmovecategories.formatAssociatedCategories" data-width="220">
                                    {l s='Categorie associate' mod='mpmovecategories'}
                                </th>
                            </tr>
                        </thead>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

<input type="hidden" id="mpmovecategories-admin-url" value="{$adminControllerUrl|escape:'html':'UTF-8'}" />
<input type="hidden" id="mpmovecategories-token" value="{$token|escape:'html':'UTF-8'}" />
<script type="text/javascript">
    window.currentToken = '{$token|escape:'javascript':'UTF-8'}';
</script>