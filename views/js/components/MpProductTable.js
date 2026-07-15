/**
 * MpProductTable - Bootstrap Table wrapper for the product grid.
 */
(function () {
    "use strict";

    if (typeof window.MpProductTable !== "undefined") {
        return;
    }

    window.MpProductTable = {
        tableId: "mpmovecategories-products-table",

        /**
         * Initialize the Bootstrap Table instance.
         */
        init: function () {
            var table = document.getElementById(this.tableId);
            if (!table) {
                return;
            }

            this.$table = $("#" + this.tableId);
            this.adminUrl = MpAjaxHelper.getAdminUrl();
            this.token = MpAjaxHelper.getToken();

            this.$table.bootstrapTable({
                url: this.adminUrl,
                method: "get",
                sidePagination: "server",
                serverSort: true,
                pagination: true,
                search: true,
                showRefresh: false,
                pageSize: 20,
                pageList: [10, 20, 50, 100, 200, 500, 1000],
                locale: "it-IT",
                classes: "table table-hover table-striped",
                theadClasses: "thead-light",
                queryParams: this.queryParams.bind(this),
                responseHandler: this.responseHandler.bind(this),
                onCheck: this.onCheck.bind(this),
                onUncheck: this.onUncheck.bind(this),
                onCheckAll: this.onSelectionChange.bind(this),
                onUncheckAll: this.onSelectionChange.bind(this),
                onPostBody: this.onPostBody.bind(this),
            });
        },

        /**
         * Handle a single row check.
         */
        onCheck: function () {
            this.onSelectionChange();
        },

        /**
         * Handle a single row uncheck.
         */
        onUncheck: function () {
            this.onSelectionChange();
        },

        /**
         * Build query parameters sent to the controller.
         * @param {Object} params
         * @returns {Object}
         */
        queryParams: function (params) {
            return {
                ajax: 1,
                action: "getProducts",
                token: this.token,
                limit: params.limit,
                offset: params.offset,
                search: params.search || "",
                sort: params.sort || "id_product",
                order: params.order || "desc",
            };
        },

        /**
         * Convert backend response to Bootstrap Table format.
         * @param {Object} response
         * @returns {Object}
         */
        responseHandler: function (response) {
            if (!response || !response.success) {
                return { total: 0, rows: [] };
            }

            return {
                total: response.total || 0,
                rows: response.rows || [],
            };
        },

        /**
         * Refresh the table data.
         */
        refresh: function () {
            if (this.$table) {
                this.$table.bootstrapTable("refresh");
            }
        },

        /**
         * Get the IDs of selected products.
         * @returns {number[]}
         */
        getSelectedIds: function () {
            if (!this.$table) {
                return [];
            }
            var rows = this.$table.bootstrapTable("getSelections");
            var ids = [];
            rows.forEach(function (row) {
                if (row && row.id_product) {
                    ids.push(parseInt(row.id_product, 10));
                }
            });

            return ids;
        },

        /**
         * Select every visible row on the current page.
         */
        selectPage: function () {
            if (this.$table) {
                this.$table.bootstrapTable("checkAll");
            }
        },

        /**
         * Deselect every visible row on the current page.
         */
        deselectPage: function () {
            if (this.$table) {
                this.$table.bootstrapTable("uncheckAll");
            }
        },

        /**
         * Update the selected counter and the apply button state.
         */
        onSelectionChange: function () {
            var count = this.getSelectedIds().length;
            var counter = document.getElementById("mpmovecategories-selected-count");
            if (counter) {
                counter.textContent = count;
            }
            ["mpmovecategories-apply", "mpmovecategories-regenerate", "mpmovecategories-delete-categories"].forEach(function (id) {
                var btn = document.getElementById(id);
                if (btn) {
                    btn.disabled = count === 0;
                }
            });
        },

        /**
         * Post-body hook for minor UI fixes.
         */
        onPostBody: function () {
            this.fixPaginationIcons();
            this.fixPaginationDropdown();
            this.bindRemoveCategoryEvents();
        },

        /**
         * Bind delegated click events to remove associated category badges.
         */
        bindRemoveCategoryEvents: function () {
            var self = this;
            var table = document.getElementById(this.tableId);
            if (!table) {
                return;
            }
            table.querySelectorAll(".mpmovecategories-remove-category").forEach(function (icon) {
                icon.addEventListener("click", function (event) {
                    event.stopPropagation();
                    var badge = this.closest(".mpmovecategories-category-badge");
                    if (!badge) {
                        return;
                    }
                    var idProduct = parseInt(badge.getAttribute("data-id_product"), 10);
                    var idCategory = parseInt(badge.getAttribute("data-id_category"), 10);
                    self.removeCategory(idProduct, idCategory);
                });
            });
        },

        /**
         * Remove a single associated category from a product via AJAX.
         * @param {number} idProduct
         * @param {number} idCategory
         */
        removeCategory: async function (idProduct, idCategory) {
            if (!confirm("Rimuovere questa categoria dal prodotto?")) {
                return;
            }

            try {
                var response = await MpAjaxHelper.post(MpAjaxHelper.getAdminUrl(), {
                    action: "removeCategory",
                    id_product: idProduct,
                    id_category: idCategory,
                });

                if (response && response.success) {
                    MpNotificationHelper.success(response.message || "Categoria rimossa.");
                    this.refresh();
                } else {
                    MpNotificationHelper.error(response && response.message ? response.message : "Errore durante la rimozione.");
                }
            } catch (error) {
                MpNotificationHelper.error(error.message || "Errore di comunicazione.");
            }
        },

        /**
         * Ensure Bootstrap Table pagination icons match PrestaShop backoffice style.
         */
        fixPaginationIcons: function () {
            document.querySelectorAll("button[name=refresh] i").forEach(function (icon) {
                icon.className = "icon-refresh";
            });
            document.querySelectorAll("button[name=clearSearch] i").forEach(function (icon) {
                icon.className = "icon-remove";
            });
        },

        /**
         * Convert Bootstrap 4/5 pagination dropdown markup to Bootstrap 3
         * so it works with PrestaShop 1.7.8 backoffice styles.
         */
        fixPaginationDropdown: function () {
            var btnDropdown = document.querySelector(".fixed-table-pagination .page-list .btn-group.dropdown.dropup");
            if (!btnDropdown) {
                return;
            }

            btnDropdown.removeAttribute("data-bs-toggle");
            btnDropdown.setAttribute("data-toggle", "dropdown");
            btnDropdown.classList.remove("btn-secondary");
            btnDropdown.classList.add("btn-default");

            var dropdownButton = btnDropdown.querySelector("button.dropdown-toggle");
            if (dropdownButton) {
                dropdownButton.removeAttribute("data-bs-toggle");
                dropdownButton.setAttribute("data-toggle", "dropdown");
                dropdownButton.classList.remove("btn-secondary");
                dropdownButton.classList.add("btn-default");
            }

            var menuDiv = btnDropdown.querySelector(".dropdown-menu");
            if (menuDiv && menuDiv.tagName !== "UL") {
                var ul = document.createElement("ul");
                ul.className = "dropdown-menu";
                ul.setAttribute("role", "menu");

                menuDiv.querySelectorAll("a").forEach(function (a) {
                    a.classList.remove("dropdown-item");
                    var li = document.createElement("li");
                    li.appendChild(a);
                    ul.appendChild(li);
                });

                menuDiv.replaceWith(ul);
            }

            // Close dropdowns when clicking outside.
            document.removeEventListener("click.bs-table-page-size", this._closePaginationDropdown);
            document.addEventListener("click.bs-table-page-size", this._closePaginationDropdown);
        },

        _closePaginationDropdown: function () {
            document.querySelectorAll(".fixed-table-pagination .dropdown-menu").forEach(function (menu) {
                menu.classList.remove("show");
            });
        },
    };

    /**
     * Format a cover image for the table.
     * @param {string} value
     * @param {Object} row
     * @returns {string}
     */
    window.Mpmovecategories = window.Mpmovecategories || {};
    window.Mpmovecategories.formatImage = function (value, row) {
        if (value) {
            return '<img src="' + MpProductTable.escapeHtml(value) + '" class="mpmovecategories-thumb" alt="" />';
        }
        return '<span class="text-muted">-</span>';
    };

    /**
     * Format a price value.
     * @param {number} value
     * @returns {string}
     */
    window.Mpmovecategories.formatPrice = function (value) {
        var price = parseFloat(value);
        if (isNaN(price)) {
            return "-";
        }
        return price.toFixed(2).replace(".", ",") + " €";
    };

    /**
     * Format the active status badge.
     * @param {boolean} value
     * @returns {string}
     */
    window.Mpmovecategories.formatActive = function (value) {
        if (value) {
            return '<span class="label label-success">' + MpProductTable.escapeHtml(Mpmovecategories.translations.active) + "</span>";
        }
        return '<span class="label label-danger">' + MpProductTable.escapeHtml(Mpmovecategories.translations.inactive) + "</span>";
    };

    /**
     * Format the associated categories as removable badges.
     * @param {Array} categories
     * @param {Object} row
     * @returns {string}
     */
    window.Mpmovecategories.formatAssociatedCategories = function (categories, row) {
        if (!categories || !categories.length) {
            return '<span class="text-muted">-</span>';
        }

        var html = '<div class="mpmovecategories-category-list">';
        categories.forEach(function (cat) {
            var isDefault = cat.id_category === row.id_category_default;
            var badgeClass = isDefault ? "label-info" : "label-default";
            html += '<span class="label ' + badgeClass + ' mpmovecategories-category-badge" data-id_product="' + row.id_product + '" data-id_category="' + cat.id_category + '">';
            html += MpProductTable.escapeHtml(cat.name);
            if (!isDefault) {
                html += ' <i class="icon-remove mpmovecategories-remove-category" title="Rimuovi categoria"></i>';
            }
            html += "</span> ";
        });
        html += "</div>";

        return html;
    };

    MpProductTable.escapeHtml = function (str) {
        var div = document.createElement("div");
        div.textContent = String(str || "");
        return div.innerHTML;
    };

    window.Mpmovecategories.translations = window.Mpmovecategories.translations || {
        active: "Attivo",
        inactive: "Disattivo",
    };
})();
