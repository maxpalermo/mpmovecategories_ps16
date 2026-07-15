/**
 * MpMoveCategories admin entry point.
 */
(function () {
    "use strict";

    var App = {
        init: function () {
            if (typeof $ === "undefined") {
                console.error("[MpMoveCategories] jQuery is required.");
                return;
            }

            MpProductTable.init();
            this.bindEvents();
        },

        bindEvents: function () {
            var refreshBtn = document.getElementById("mpmovecategories-refresh");
            if (refreshBtn) {
                refreshBtn.addEventListener("click", function () {
                    MpProductTable.refresh();
                });
            }

            var selectPageBtn = document.getElementById("mpmovecategories-select-page");
            if (selectPageBtn) {
                selectPageBtn.addEventListener("click", function () {
                    MpProductTable.selectPage();
                });
            }

            var deselectPageBtn = document.getElementById("mpmovecategories-deselect-page");
            if (deselectPageBtn) {
                deselectPageBtn.addEventListener("click", function () {
                    MpProductTable.deselectPage();
                });
            }

            var applyBtn = document.getElementById("mpmovecategories-apply");
            if (applyBtn) {
                applyBtn.addEventListener("click", this.onApply.bind(this));
            }

            var regenerateBtn = document.getElementById("mpmovecategories-regenerate");
            if (regenerateBtn) {
                regenerateBtn.addEventListener("click", this.onRegenerate.bind(this));
            }

            var deleteCategoriesBtn = document.getElementById("mpmovecategories-delete-categories");
            if (deleteCategoriesBtn) {
                deleteCategoriesBtn.addEventListener("click", this.onDeleteCategories.bind(this));
            }
        },

        onApply: async function () {
            await this.applyCategories(false);
        },

        onRegenerate: async function () {
            await this.applyCategories(true);
        },

        onDeleteCategories: async function () {
            var products = MpProductTable.getSelectedIds();
            if (products.length === 0) {
                MpNotificationHelper.warning("Seleziona almeno un prodotto.");
                return;
            }

            var categoriesToRemove = MpCategoryTree.getAssociatedCategories();
            if (!categoriesToRemove || categoriesToRemove.length === 0) {
                MpNotificationHelper.warning("Seleziona almeno una categoria da eliminare nel treeview 'Altre categorie associate'.");
                return;
            }

            if (!confirm("Confermi l'eliminazione delle categorie selezionate dai prodotti scelti?")) {
                return;
            }

            var btn = document.getElementById("mpmovecategories-delete-categories");
            var originalHtml = btn ? btn.innerHTML : "";
            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="icon icon-spinner icon-spin"></i> Eliminazione...';
            }

            try {
                var response = await MpAjaxHelper.post(MpAjaxHelper.getAdminUrl(), {
                    action: "deleteCategories",
                    products: products,
                    categories: categoriesToRemove,
                });

                if (response && response.success) {
                    MpNotificationHelper.success(response.message || "Categorie eliminate con successo.");
                    MpProductTable.refresh();
                } else {
                    MpNotificationHelper.error(response && response.message ? response.message : "Errore durante l'eliminazione.");
                }
            } catch (error) {
                MpNotificationHelper.error(error.message || "Errore di comunicazione con il server.");
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
            }
        },

        applyCategories: async function (regenerate) {
            var products = MpProductTable.getSelectedIds();
            if (products.length === 0) {
                MpNotificationHelper.warning("Seleziona almeno un prodotto.");
                return;
            }

            var defaultCategory = MpCategoryTree.getDefaultCategory();
            if (!defaultCategory) {
                MpNotificationHelper.warning("Seleziona una categoria di default.");
                return;
            }

            var associatedCategories = MpCategoryTree.getAssociatedCategories();
            var actionId = regenerate ? "mpmovecategories-regenerate" : "mpmovecategories-apply";
            var btn = document.getElementById(actionId);
            var originalHtml = btn ? btn.innerHTML : "";
            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="icon icon-spinner icon-spin"></i> ' + (regenerate ? "Rigenerazione..." : "Associazione...");
            }

            try {
                var response = await MpAjaxHelper.post(MpAjaxHelper.getAdminUrl(), {
                    action: regenerate ? "regenerateCategories" : "updateCategories",
                    products: products,
                    default_category: defaultCategory,
                    associated_categories: associatedCategories,
                });

                if (response && response.success) {
                    MpNotificationHelper.success(response.message || "Categorie aggiornate con successo.");
                    MpProductTable.refresh();
                } else {
                    MpNotificationHelper.error(response && response.message ? response.message : "Errore durante l'aggiornamento.");
                }
            } catch (error) {
                MpNotificationHelper.error(error.message || "Errore di comunicazione con il server.");
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
            }
        },
    };

    document.addEventListener("DOMContentLoaded", function () {
        App.init();
    });
})();
