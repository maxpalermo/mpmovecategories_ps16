/**
 * MpNotificationHelper - Display PrestaShop backoffice notifications or fall back to toasts.
 */
(function () {
    "use strict";

    if (typeof window.MpNotificationHelper !== "undefined") {
        return;
    }

    window.MpNotificationHelper = {
        /**
         * Show a success message.
         * @param {string} message
         */
        success: function (message) {
            if (typeof showSuccessMessage === "function") {
                showSuccessMessage(message);
            } else {
                this.toast(message, "success");
            }
        },

        /**
         * Show an error message.
         * @param {string} message
         */
        error: function (message) {
            if (typeof showErrorMessage === "function") {
                showErrorMessage(message);
            } else {
                this.toast(message, "danger");
            }
        },

        /**
         * Show a warning/notice message.
         * @param {string} message
         */
        warning: function (message) {
            if (typeof showNoticeMessage === "function") {
                showNoticeMessage(message);
            } else {
                this.toast(message, "warning");
            }
        },

        /**
         * Inject a Bootstrap 3 toast-like alert at the top of the page.
         * @param {string} message
         * @param {string} type success|warning|danger
         */
        toast: function (message, type) {
            var container = document.getElementById("mpmovecategories-toasts");
            if (!container) {
                container = document.createElement("div");
                container.id = "mpmovecategories-toasts";
                container.className = "mpmovecategories-toasts";
                document.body.appendChild(container);
            }

            var alertClass = "alert-" + type;
            var item = document.createElement("div");
            item.className = "alert " + alertClass + " alert-dismissible fade in mpmovecategories-toast";
            item.setAttribute("role", "alert");
            item.innerHTML =
                '<button type="button" class="close" data-dismiss="alert" aria-label="Close"><span aria-hidden="true">&times;</span></button>' +
                '<span class="alert-message">' + this.escapeHtml(message) + "</span>";

            container.appendChild(item);

            setTimeout(function () {
                if (item.parentNode) {
                    item.parentNode.removeChild(item);
                }
            }, 5000);
        },

        /**
         * Escape HTML to prevent XSS.
         * @param {string} str
         * @returns {string}
         */
        escapeHtml: function (str) {
            var div = document.createElement("div");
            div.textContent = str;
            return div.innerHTML;
        },
    };
})();
