/**
 * GarysBootstrapTable - Bootstrap Table implementation for Garys plugin
 * Extends Bootstrap Table with custom functionality for product preview
 *
 * This class provides a reusable Bootstrap Table implementation that can be
 * adapted for other plugins with minimal changes.
 */
(function () {
    "use strict";

    if (typeof window.GarysBootstrapTable === "undefined") {
        window.GarysBootstrapTable = GarysBootstrapTable;
    }

    function GarysBootstrapTable(options) {
        this.options = $.extend(true, {}, GarysBootstrapTable.DEFAULTS, options);
        this.tableId = this.options.tableId || "bstable-products";
        this.state = {
            selectedReferences: {},
            filters: {
                onlyNotFound: false,
                onlyPriceChanges: false,
                onlyWithoutImages: false,
                onlyDisabled: false,
                searchQuery: "",
            },
        };
        this.psUrl = window.adminProductsUrl || "";
        console.log("Init Table");

        this.init();
    }

    GarysBootstrapTable.DEFAULTS = {
        tableId: "bstable-products",
        adminControllerUrl: "",
        pluginName: "garys",
        pageSize: 20,
        height: 600,
    };

    GarysBootstrapTable.prototype.init = function () {
        console.log("init table", this.tableId);

        var self = this;

        // Initialize Bootstrap Table
        this.$table = $("#" + this.tableId);

        // Destroy existing table instance if it exists
        if (this.$table.length && $.fn.bootstrapTable && this.$table.attr("data-toggle") === "table") {
            console.log("Destroying existing table instance");
            this.$table.bootstrapTable("destroy");
        }

        // Set up custom formatters
        this.setupFormatters();

        // Initialize table with Bootstrap Table
        const adminUrl = window.adminControllerUrl;
        console.log("URL ADMIN", adminUrl);
        this.$table.bootstrapTable({
            uniqueId: "id",
            url: adminUrl,
            method: "post",
            contentType: "application/x-www-form-urlencoded",
            serverSort: true,
            sidePagination: "server",
            pagination: true,
            search: true,
            showRefresh: true,
            pageSize: this.options.pageSize,
            pageList: [10, 20, 50, 100, 200, 500],
            classes: "table table-bordered table-hover",
            theadClasses: "thead-light",
            toolbar: "#search-toolbar",
            searchAlign: "right",
            showColumns: false,
            showExport: false,
            showToggle: false,
            locale: "it-IT",
            striped: true,
            bordered: true,
            hover: true,
            condensed: true,
            height: this.options.height,
            clickToSelect: true,
            iconsPrefix: "icon", // usa Font Awesome invece delle glyphicons
            icons: {
                detailOpen: "icon-plus icon-2x", // icona quando è chiuso
                detailClose: "icon-minus icon-2x", // icona quando è aperto
            },
            queryParams: function (params) {
                return {
                    ajax: 1,
                    action: "dispatchPluginAction",
                    plugin: "garys",
                    pluginAction: "getProductsPreviewPage",
                    params: {
                        limit: params.limit,
                        offset: params.offset,
                        search: params.search,
                        sort: params.sort == undefined ? "id" : params.sort,
                        order: params.order == undefined ? "asc" : params.order,
                        only_not_found: self.state.filters.onlyNotFound ? 1 : 0,
                        only_price_changes: self.state.filters.onlyPriceChanges ? 1 : 0,
                        only_without_images: self.state.filters.onlyWithoutImages ? 1 : 0,
                        only_disabled: self.state.filters.onlyDisabled ? 1 : 0,
                    },
                };
            },
            onCheck: function (row, $element) {
                self.handleRowCheck(row, true);
            },
            onUncheck: function (row, $element) {
                self.handleRowCheck(row, false);
            },
            onCheckAll: function (rows) {
                self.handleCheckAll(true);
            },
            onUncheckAll: function (rows) {
                self.handleCheckAll(false);
            },
            onSearch: function (text) {
                self.state.filters.searchQuery = text;
            },
            onPostBody: function () {
                console.log("GarysBootstrapTable Table pronta.");
                self.fixDropDownPagination();
                self.setBootstrapTableIcons();
            },
        });

        // Bind event handlers
        this.bindEvents();
    };

    GarysBootstrapTable.prototype.setBootstrapTableIcons = function () {
        // Set icons for refresh and clear search buttons
        document.querySelectorAll("button[name=refresh] i").forEach(function (i) {
            i.setAttribute("class", "icon-refresh");
        });

        document.querySelectorAll("button[name=clearSearch] i").forEach(function (i) {
            i.setAttribute("class", "icon-remove");
        });
    };

    GarysBootstrapTable.prototype.fixDropDownPagination = function () {
        // Normalize dropdown page-size markup to Bootstrap 3
        var btn_dropdown = document.querySelector(".fixed-table-pagination .page-list .btn-group.dropdown.dropup");
        if (btn_dropdown) {
            console.log("Trovato paginator");
            btn_dropdown.removeAttribute("data-bs-toggle");
            btn_dropdown.setAttribute("data-toggle", "dropdown");
            btn_dropdown.classList.remove("btn-secondary");
            btn_dropdown.classList.add("btn-default");

            // Fix the button inside the dropdown
            var dropdown_button = btn_dropdown.querySelector("button.dropdown-toggle");
            if (dropdown_button) {
                dropdown_button.removeAttribute("data-bs-toggle");
                dropdown_button.setAttribute("data-toggle", "dropdown");
                dropdown_button.classList.remove("btn-secondary");
                dropdown_button.classList.add("btn-default");
            }

            var menuDiv = btn_dropdown.querySelector(".dropdown-menu");
            if (menuDiv) {
                // If not already <ul>, convert it
                if (menuDiv.tagName !== "UL") {
                    var $ul = $('<ul class="dropdown-menu" role="menu"></ul>');

                    menuDiv.querySelectorAll("a").forEach(function (a) {
                        var $a = $(a);
                        var $li = $("<li></li>");
                        $a.removeClass("dropdown-item"); // BS4/5 class not needed here
                        $li.append($a);
                        $ul.append($li);
                    });

                    menuDiv.replaceWith($ul[0]);
                }
            }
        }

        // Close dropdowns when clicking outside
        $(document)
            .off("click.bs-table-page-size")
            .on("click.bs-table-page-size", function () {
                $(".fixed-table-pagination .dropdown-menu").removeClass("show");
            });
    };

    GarysBootstrapTable.prototype.setBootstrapTableIcons = function () {
        // Set icons for refresh and clear search buttons
        document.querySelectorAll("button[name=refresh] i").forEach(function (i) {
            i.setAttribute("class", "icon-refresh");
        });

        document.querySelectorAll("button[name=clearSearch] i").forEach(function (i) {
            i.setAttribute("class", "icon-remove");
        });
    };

    GarysBootstrapTable.prototype.setupFormatters = function () {
        var self = this;
        var psUrl = this.psUrl;

        // Image formatter
        window.formatImage = function (value, row, index) {
            var html = "";
            var popoverId = `image-popover-${index}`;

            // Build images list for popover (cover + extra images)
            var imagesHtml = "";
            if (value) {
                imagesHtml += `
                    <img src="${self.escapeHtml(value)}"
                         class="garys-popover-image"
                         onerror="this.style.display='none'">`;
            }
            if (row.image_list && Array.isArray(row.image_list) && row.image_list.length > 0) {
                row.image_list.forEach(function (url) {
                    if (url && url.trim() !== "") {
                        imagesHtml += `
                            <img src="${self.escapeHtml(url.trim())}"
                                 class="garys-popover-image"
                                 onerror="this.style.display='none'">`;
                    }
                });
            }

            // Popover element (hidden) - modern styling
            if (imagesHtml) {
                html += `
                    <div id="${popoverId}"
                         popover="auto"
                         class="garys-image-popover">
                        ${imagesHtml}
                    </div>`;
            }

            // Thumbnail image - clickable to show popover
            if (value) {
                html += `
                    <button type="button"
                            popovertarget="${popoverId}"
                            class="garys-thumbnail-button"
                            onclick="event.stopPropagation();">
                        <img src="${self.escapeHtml(value)}"
                             class="garys-thumbnail-image"
                             onerror="this.style.display='none'">
                    </button>`;
            } else {
                html += `<span class="text-muted">&mdash;</span>`;
            }

            return html;
        };

        // PrestaShop info formatter with OUTLET
        window.formatPsInfo = function (value, row, index) {
            var productId = row.exists_in_prestashop; // exists_in_prestashop ora contiene l'id_product
            var html = `<div style="display:flex; flex-direction:column; gap:4px;">`;

            if (productId > 0) {
                var sep = psUrl.indexOf("?") !== -1 ? "&" : "?";
                var activeLabel = row.ps_active ? ` <i class="icon icon-check"></i>` : `<i class="icon icon-exclamation"></i>`;
                var productUrl = `${self.escapeHtml(psUrl)}${sep}id_product=${productId}&updateproduct`;
                var bnt_color = row.ps_active ? "btn-success" : "btn-warning";
                html += `
                    <a href="${productUrl}" target="_blank" class="btn ${bnt_color}">
                        ${activeLabel}
                        <span>#${productId}</span>
                        <i class="icon icon-external-link"></i>
                    </a>
                `;
            } else {
                html += `
                    <span class="btn btn-default">
                        <i class="icon icon-shopping-cart"></i>
                        <span>Nuovo</span>
                    </span>`;
            }

            // Add OUTLET label if present
            if (row.outlet && row.outlet !== "") {
                html += `<span class="label label-warning">OUTLET</span>`;
            }

            html += `</div>`;
            return html;
        };

        // Price formatter
        window.formatPrice = function (value, row, index) {
            return self.formatPrice(value);
        };

        // Selling price formatter with delta
        window.formatSellingPrice = function (value, row, index) {
            var formatted = self.formatPrice(value);
            var exists = row.exists_in_prestashop;
            if (exists > 0 && row.current_price !== null && row.current_price !== undefined && row.price_delta !== null) {
                var delta = parseFloat(row.price_delta);
                var deltaClass = delta > 0 ? "text-danger" : delta < 0 ? "text-success" : "text-muted";
                var deltaIcon = delta > 0 ? "icon-arrow-up" : delta < 0 ? "icon-arrow-down" : "icon-minus";
                var deltaPrefix = delta > 0 ? "+" : "";
                formatted += '<br><small class="' + deltaClass + '"><i class="' + deltaIcon + '"></i> ' + self.escapeHtml(deltaPrefix + self.formatPrice(row.price_delta)) + "</small>";
            }
            return formatted;
        };

        // Current price formatter
        window.formatCurrentPrice = function (value, row, index) {
            var exists = row.exists_in_prestashop;
            return exists > 0 ? self.formatPrice(value) : '<span class="text-muted">&mdash;</span>';
        };

        // Weight formatter
        window.formatWeight = function (value, row, index) {
            return self.formatWeight(value);
        };

        // Truncated text formatter
        window.formatTruncated = function (value, row, index) {
            return self.formatTruncated(value, 100);
        };

        // Grouped prices formatter with bootstrap table style
        window.formatPrices = function (value, row, index) {
            var html = `
                <table class="table table-condensed"
                       style="margin:0; padding:0; font-size:11px; width:100%;">`;

            // Listino
            if (row.price !== null && row.price !== undefined && row.price !== "") {
                html += `
                    <tr>
                        <td style="padding:1px 2px; text-align:right;">
                            <small class="text-muted">Listino:</small>
                        </td>
                        <td style="padding:1px 2px; text-align:right;">
                            <strong>${self.formatPrice(row.price)} EUR</strong>
                        </td>
                        <td style="padding:1px 2px;"></td>
                    </tr>`;
            }

            // Acquisto
            if (row.wholesale_price !== null && row.wholesale_price !== undefined && row.wholesale_price !== "") {
                html += `
                    <tr>
                        <td style="padding:1px 2px; text-align:right;">
                            <small class="text-muted">Acquisto:</small>
                        </td>
                        <td style="padding:1px 2px; text-align:right;">
                            <strong>${self.formatPrice(row.wholesale_price)} EUR</strong>
                        </td>
                        <td style="padding:1px 2px;"></td>
                    </tr>`;
            }

            // Vendita with delta
            if (row.selling_price !== null && row.selling_price !== undefined && row.selling_price !== "") {
                var deltaHtml = "";
                var exists = row.exists_in_prestashop;
                if (exists > 0 && row.current_price !== null && row.current_price !== undefined && row.price_delta !== null) {
                    var delta = parseFloat(row.price_delta);
                    var deltaClass = delta > 0 ? "text-danger" : delta < 0 ? "text-success" : "text-muted";
                    var deltaIcon = delta > 0 ? "icon-arrow-up" : delta < 0 ? "icon-arrow-down" : "icon-minus";
                    var deltaPrefix = delta > 0 ? "+" : "";
                    deltaHtml = `<small class="${deltaClass}"><i class="${deltaIcon}"></i> ${self.escapeHtml(deltaPrefix + self.formatPrice(row.price_delta))}</small>`;
                }
                html += `
                    <tr>
                        <td style="padding:1px 2px; text-align:right;">
                            <small class="text-muted">Vendita:</small>
                        </td>
                        <td style="padding:1px 2px; text-align:right;">
                            <strong>${self.formatPrice(row.selling_price)} EUR</strong>
                        </td>
                        <td style="padding:1px 2px; text-align:right;">
                            ${deltaHtml}
                        </td>
                    </tr>`;
            }

            // Attuale PS
            if (row.exists_in_prestashop > 0 && row.current_price !== null && row.current_price !== undefined) {
                html += `
                    <tr>
                        <td style="padding:1px 2px; text-align:right;">
                            <small class="text-muted">Attuale PS:</small>
                        </td>
                        <td style="padding:1px 2px; text-align:right;">
                            <strong>${self.formatPrice(row.current_price)} EUR</strong>
                        </td>
                        <td style="padding:1px 2px;"></td>
                    </tr>`;
            }

            html += `
                </table>`;
            return html;
        };

        // Row style function for coloring based on existence
        window.rowStyle = function (row, index) {
            var exists = row.exists_in_prestashop;
            if (exists === true) {
                return {
                    classes: "row-exists",
                    css: { "background-color": "#dff0d8" }, // Light green for existing
                };
            } else if (exists === false) {
                return {
                    classes: "row-new",
                    css: { "background-color": "#fcf8e3" }, // Light yellow for new
                };
            }
            return {};
        };
    };

    GarysBootstrapTable.prototype.bindEvents = function () {
        var self = this;

        // Search
        $("#bstable-products-search-submit").on("click", function () {
            self.handleSearch();
        });

        $("#bstable-products-search-reset").on("click", function () {
            $("#bstable-products-search-query").val("");
            self.handleSearch();
        });

        $("#bstable-products-search-query").on("keypress", function (e) {
            if (e.which === 13) {
                self.handleSearch();
            }
        });

        // Filters
        $('input[name="bstable_products_only_not_found"]').on("change", function () {
            self.state.filters.onlyNotFound = $(this).val() === "1";
            self.$table.bootstrapTable("refresh");
        });

        $('input[name="bstable_products_only_price_changes"]').on("change", function () {
            self.state.filters.onlyPriceChanges = $(this).val() === "1";
            self.$table.bootstrapTable("refresh");
        });

        $('input[name="bstable_products_only_without_images"]').on("change", function () {
            self.state.filters.onlyWithoutImages = $(this).val() === "1";
            self.$table.bootstrapTable("refresh");
        });

        $('input[name="bstable_products_only_disabled"]').on("change", function () {
            self.state.filters.onlyDisabled = $(this).val() === "1";
            self.$table.bootstrapTable("refresh");
        });

        // Action buttons
        $("#bstable-products-download-excel").on("click", function () {
            self.downloadExcel();
        });

        $("#bstable-products-download-csv").on("click", function () {
            self.downloadCsv();
        });

        $("#bstable-products-refresh-existence").on("click", function () {
            self.refreshExistence();
        });

        $("#bstable-products-refresh-table-cache").on("click", function () {
            self.refreshTableCache();
        });

        $("#bstable-products-import-selected").on("click", function () {
            self.importSelected();
        });

        $("#bstable-products-import-all").on("click", function () {
            self.importAll();
        });
    };

    GarysBootstrapTable.prototype.handleRowCheck = function (row, checked) {
        var ref = row.reference || row.product_reference || "";
        if (ref !== "") {
            this.state.selectedReferences[ref] = checked;
        }
    };

    GarysBootstrapTable.prototype.handleCheckAll = function (checked) {
        var self = this;
        var rows = this.$table.bootstrapTable("getData");
        rows.forEach(function (row) {
            var ref = row.reference || row.product_reference || "";
            if (ref !== "") {
                self.state.selectedReferences[ref] = checked;
            }
        });
    };

    GarysBootstrapTable.prototype.handleSearch = function () {
        this.state.filters.searchQuery = $("#bstable-products-search-query").val().toLowerCase().trim();
        this.$table.bootstrapTable("refresh");
    };

    GarysBootstrapTable.prototype.getQueryParams = function (params) {
        // Convert Bootstrap Table params to backend format
        console.log("getQueryParams called", params);

        return {
            products_page: params.pageNumber || 1,
            products_page_size: params.pageSize || 20,
            only_not_found: this.state.filters.onlyNotFound ? 1 : 0,
            only_price_changes: this.state.filters.onlyPriceChanges ? 1 : 0,
            only_without_images: this.state.filters.onlyWithoutImages ? 1 : 0,
            only_disabled: this.state.filters.onlyDisabled ? 1 : 0,
            search_query: this.state.filters.searchQuery || "",
        };
    };

    GarysBootstrapTable.prototype.getSelectedReferences = function () {
        return Object.keys(this.state.selectedReferences).filter(
            function (ref) {
                return this.state.selectedReferences[ref];
            }.bind(this),
        );
    };

    GarysBootstrapTable.prototype.downloadExcel = async function () {
        var self = this;
        var downloadBtn = $("#bstable-products-download-excel");
        if (downloadBtn.length) {
            downloadBtn.prop("disabled", true);
            downloadBtn.html('<span class="icon icon-download icon-spin"></span> Download...');
        }

        try {
            var queryParams = self.getQueryParams({
                pageNumber: 1,
                pageSize: 10000,
            });

            var response = await window.dispatchPluginAction(window.adminControllerUrl, "garys", "downloadExcel", queryParams);

            if (response && response.result === "ok" && response.download_url) {
                window.location.href = response.download_url;
                self.showModal("Successo", "Download Excel avviato.", "success");
            } else {
                self.showModal("Errore", response && response.message ? response.message : "Errore download Excel.", "error");
            }
        } catch (error) {
            self.showModal("Errore", error.message || "Errore download Excel.", "error");
        } finally {
            if (downloadBtn.length) {
                downloadBtn.prop("disabled", false);
                downloadBtn.html('<span class="icon icon-download"></span> Download Excel');
            }
        }
    };

    GarysBootstrapTable.prototype.downloadCsv = async function () {
        var self = this;
        var downloadBtn = $("#bstable-products-download-csv");
        if (downloadBtn.length) {
            downloadBtn.prop("disabled", true);
            downloadBtn.html('<span class="icon icon-download icon-spin"></span> Download...');
        }

        try {
            var queryParams = self.getQueryParams({
                pageNumber: 1,
                pageSize: 10000,
            });

            var response = await window.dispatchPluginAction(window.adminControllerUrl, "garys", "downloadCsv", queryParams);

            if (response && response.result === "ok" && response.download_url) {
                window.location.href = response.download_url;
                self.showModal("Successo", "Download CSV avviato.", "success");
            } else {
                self.showModal("Errore", response && response.message ? response.message : "Errore download CSV.", "error");
            }
        } catch (error) {
            self.showModal("Errore", error.message || "Errore download CSV.", "error");
        } finally {
            if (downloadBtn.length) {
                downloadBtn.prop("disabled", false);
                downloadBtn.html('<span class="icon icon-download"></span> Download CSV');
            }
        }
    };

    GarysBootstrapTable.prototype.refreshExistence = async function () {
        var self = this;
        var refreshBtn = $("#bstable-products-refresh-existence");
        if (refreshBtn.length) {
            refreshBtn.prop("disabled", true);
            refreshBtn.html('<span class="icon icon-refresh icon-spin"></span> Aggiornamento...');
        }

        try {
            var queryParams = self.getQueryParams({
                pageNumber: 1,
                pageSize: self.options.pageSize,
            });

            var response = await window.dispatchPluginAction(window.adminControllerUrl, "garys", "refreshProductsExistence", queryParams);

            if (response && response.result === "ok") {
                self.$table.bootstrapTable("load", response.products);
                self.$table.bootstrapTable("refreshOptions", {
                    totalRows: response.productsPagination.total_rows,
                });
                self.showModal("Successo", "Stato esistenza prodotti aggiornato da PrestaShop.", "success");
            } else {
                self.showModal("Errore", response && response.message ? response.message : "Errore aggiornamento esistenza prodotti.", "error");
            }
        } catch (error) {
            self.showModal("Errore", error.message || "Errore aggiornamento esistenza prodotti.", "error");
        } finally {
            if (refreshBtn.length) {
                refreshBtn.prop("disabled", false);
                refreshBtn.html('<span class="icon icon-refresh"></span> Aggiorna esistenza');
            }
        }
    };

    GarysBootstrapTable.prototype.refreshTableCache = async function () {
        var self = this;
        var refreshBtn = $("#bstable-products-refresh-table-cache");
        if (refreshBtn.length) {
            refreshBtn.prop("disabled", true);
            refreshBtn.html('<span class="icon icon-refresh icon-spin"></span> Ricarica...');
        }

        try {
            var queryParams = self.getQueryParams({
                pageNumber: 1,
                pageSize: 10000,
            });

            var response = await window.dispatchPluginAction(window.adminControllerUrl, "garys", "getProductsPreviewPage", queryParams);

            if (response && response.result === "ok") {
                self.$table.bootstrapTable("load", response.products);
                self.$table.bootstrapTable("refreshOptions", {
                    totalRows: response.productsPagination.total_rows,
                });
                self.showModal("Successo", "Tabella ricaricata dalla cache.", "success");
            } else {
                self.showModal("Errore", response && response.message ? response.message : "Errore ricarica tabella.", "error");
            }
        } catch (error) {
            self.showModal("Errore", error.message || "Errore ricarica tabella.", "error");
        } finally {
            if (refreshBtn.length) {
                refreshBtn.prop("disabled", false);
                refreshBtn.html('<span class="icon icon-refresh"></span> Ricarica tabella');
            }
        }
    };

    GarysBootstrapTable.prototype.importSelected = async function () {
        // Get selected rows from Bootstrap Table
        var selectedRows = this.$table.bootstrapTable("getSelections");

        if (!selectedRows || selectedRows.length === 0) {
            this.showModal("Attenzione", "Nessun prodotto selezionato.", "warning");
            return;
        }

        // Show confirmation modal
        var confirmed = await this.showConfirmModal("Conferma importazione", "Vuoi importare " + selectedRows.length + " prodotti selezionati?", "Importa", "Annulla");

        if (!confirmed) {
            return;
        }

        // Show loading modal
        var loadingDialog = this.showLoadingModal("Importazione in corso", "Importazione di " + selectedRows.length + " prodotti in corso...");

        // Send selected row IDs to backend for import
        if (typeof window.dispatchPluginAction === "function") {
            try {
                var selectedIds = selectedRows.map(function (row) {
                    return row.id;
                });
                var response = await window.dispatchPluginAction(window.adminControllerUrl, "garys", "fetchImport", {
                    import_type: "product",
                    mode: "selected",
                    chunk_index: 1,
                    chunk_total: 1,
                    ids: selectedIds,
                });

                // Hide loading modal
                if (loadingDialog) {
                    loadingDialog.close();
                }

                if (response && response.result === "ok") {
                    this.showModal("Importazione completata", response.message, "success");
                    // Refresh table after import
                    this.$table.bootstrapTable("refresh");
                } else {
                    this.showModal("Errore importazione", response && response.message ? response.message : "Errore sconosciuto", "error");
                }
            } catch (error) {
                // Hide loading modal on error
                if (loadingDialog) {
                    loadingDialog.close();
                }
                this.showModal("Errore durante l'importazione", error.message, "error");
            }
        }
    };

    GarysBootstrapTable.prototype.importAll = async function () {
        // Show confirmation modal
        var confirmed = await this.showConfirmModal("Conferma importazione", "Vuoi importare tutti i prodotti?", "Importa", "Annulla");

        if (!confirmed) {
            return;
        }

        // Show loading modal
        var loadingDialog = this.showLoadingModal("Importazione in corso", "Importazione di tutti i prodotti in corso...");

        // Send import request to backend with mode "all" (backend will load all data from preview.json)
        if (typeof window.dispatchPluginAction === "function") {
            try {
                var response = await window.dispatchPluginAction(window.adminControllerUrl, "garys", "fetchImport", {
                    import_type: "product",
                    mode: "all",
                    chunk_index: 1,
                    chunk_total: 1,
                    rows: [],
                });

                // Hide loading modal
                if (loadingDialog) {
                    loadingDialog.close();
                }

                if (response && response.result === "ok") {
                    this.showModal("Importazione completata", response.message, "success");
                    // Refresh table after import
                    this.$table.bootstrapTable("refresh");
                } else {
                    this.showModal("Errore importazione", response && response.message ? response.message : "Errore sconosciuto", "error");
                }
            } catch (error) {
                // Hide loading modal on error
                if (loadingDialog) {
                    loadingDialog.close();
                }
                this.showModal("Errore durante l'importazione", error.message, "error");
            }
        }
    };

    // Utility functions
    GarysBootstrapTable.prototype.formatPrice = function (value) {
        if (value === null || value === undefined || value === "") return "";
        return parseFloat(value).toFixed(2).replace(".", ",");
    };

    GarysBootstrapTable.prototype.formatWeight = function (value) {
        if (value === null || value === undefined || value === "") return "";
        var n = parseFloat(value);
        if (isNaN(n)) return "";
        return n.toFixed(3).replace(".", ",") + " kg";
    };

    GarysBootstrapTable.prototype.formatTruncated = function (value, maxLength) {
        if (!value) return "";
        var str = String(value);
        if (str.length <= maxLength) return this.escapeHtml(str);
        var truncated = str.substring(0, maxLength) + "...";
        return '<span class="truncated-text" data-full="' + this.escapeHtml(str) + '" data-truncated="' + this.escapeHtml(truncated) + '">' + this.escapeHtml(truncated) + "</span>";
    };

    GarysBootstrapTable.prototype.escapeHtml = function (str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    };

    // Modal functions
    GarysBootstrapTable.prototype.showModal = function (title, message, type) {
        var dialog = document.createElement("dialog");
        dialog.className = "garys-modal";

        var iconHtml = "";
        if (type === "success") {
            iconHtml = `<div class="garys-modal-success">✓</div>`;
        } else if (type === "error") {
            iconHtml = `<div class="garys-modal-error">✕</div>`;
        } else if (type === "warning") {
            iconHtml = `<div class="garys-modal-warning" style="color:#f0ad4e;font-size:48px;margin-bottom:12px;">!</div>`;
        }

        dialog.innerHTML = `
            <div class="garys-modal-header">
                <h3 class="garys-modal-title">${this.escapeHtml(title)}</h3>
                <button class="garys-modal-close" onclick="this.closest('dialog').close()">×</button>
            </div>
            <div class="garys-modal-body">
                ${iconHtml}
                <p>${this.escapeHtml(message)}</p>
            </div>
            <div class="garys-modal-footer">
                <button class="garys-modal-btn garys-modal-btn-primary" onclick="this.closest('dialog').close()">OK</button>
            </div>
        `;

        document.body.appendChild(dialog);
        dialog.showModal();

        dialog.addEventListener("close", function () {
            document.body.removeChild(dialog);
        });
    };

    GarysBootstrapTable.prototype.showConfirmModal = function (title, message, yesLabel, noLabel) {
        return new Promise(
            function (resolve) {
                var dialog = document.createElement("dialog");
                dialog.className = "garys-modal";

                dialog.innerHTML = `
                <div class="garys-modal-header">
                    <h3 class="garys-modal-title">${this.escapeHtml(title)}</h3>
                    <button class="garys-modal-close" onclick="this.closest('dialog').close()">×</button>
                </div>
                <div class="garys-modal-body">
                    <p>${this.escapeHtml(message)}</p>
                </div>
                <div class="garys-modal-footer">
                    <button class="garys-modal-btn garys-modal-btn-secondary" data-action="cancel">${this.escapeHtml(noLabel)}</button>
                    <button class="garys-modal-btn garys-modal-btn-primary" data-action="confirm">${this.escapeHtml(yesLabel)}</button>
                </div>
            `;

                document.body.appendChild(dialog);
                dialog.showModal();

                dialog.addEventListener("click", function (e) {
                    if (e.target.dataset.action === "confirm") {
                        dialog.close();
                        document.body.removeChild(dialog);
                        resolve(true);
                    } else if (e.target.dataset.action === "cancel") {
                        dialog.close();
                        document.body.removeChild(dialog);
                        resolve(false);
                    }
                });

                dialog.addEventListener("close", function () {
                    if (document.body.contains(dialog)) {
                        document.body.removeChild(dialog);
                    }
                    resolve(false);
                });
            }.bind(this),
        );
    };

    GarysBootstrapTable.prototype.showLoadingModal = function (title, message) {
        var dialog = document.createElement("dialog");
        dialog.className = "garys-modal";

        dialog.innerHTML = `
            <div class="garys-modal-header">
                <h3 class="garys-modal-title">${this.escapeHtml(title)}</h3>
            </div>
            <div class="garys-modal-body">
                <div class="garys-modal-loading">
                    <div class="garys-modal-spinner"></div>
                    <p>${this.escapeHtml(message)}</p>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);
        dialog.showModal();

        return dialog;
    };

    // Global instance accessor
    window.garysBootstrapTable = null;
})();
