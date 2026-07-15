/**
 * MpAjaxHelper - Minimal AJAX helper using the Fetch API.
 */
(function () {
    "use strict";

    if (typeof window.MpAjaxHelper !== "undefined") {
        return;
    }

    window.MpAjaxHelper = {
        /**
         * Read the admin token from the hidden input.
         * @returns {string}
         */
        getToken: function () {
            var input = document.getElementById("mpmovecategories-token");
            return input ? input.value : "";
        },

        /**
         * Read the admin controller URL from the hidden input.
         * @returns {string}
         */
        getAdminUrl: function () {
            var input = document.getElementById("mpmovecategories-admin-url");
            return input ? input.value : "";
        },

        /**
         * Build a FormData object with token and extra data.
         * @param {Object} data
         * @returns {FormData}
         */
        buildFormData: function (data) {
            var formData = new FormData();
            formData.append("ajax", "1");
            formData.append("token", this.getToken());

            for (var key in data) {
                if (!Object.prototype.hasOwnProperty.call(data, key)) {
                    continue;
                }
                var value = data[key];
                if (Array.isArray(value)) {
                    value.forEach(function (item) {
                        formData.append(key + "[]", item);
                    });
                } else if (value !== null && value !== undefined) {
                    formData.append(key, value);
                }
            }

            return formData;
        },

        /**
         * Append query parameters to a URL.
         * @param {string} url
         * @param {Object} params
         * @returns {string}
         */
        appendParams: function (url, params) {
            var separator = url.indexOf("?") === -1 ? "?" : "&";
            var parts = [];
            for (var key in params) {
                if (Object.prototype.hasOwnProperty.call(params, key)) {
                    var value = params[key];
                    if (Array.isArray(value)) {
                        value.forEach(function (item) {
                            parts.push(encodeURIComponent(key) + "[]=" + encodeURIComponent(item));
                        });
                    } else {
                        parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(value));
                    }
                }
            }

            return parts.length ? url + separator + parts.join("&") : url;
        },

        /**
         * Send a POST request and parse JSON.
         * @param {string} url
         * @param {Object} data
         * @returns {Promise<Object>}
         */
        post: async function (url, data) {
            var response = await fetch(url, {
                method: "POST",
                body: this.buildFormData(data || {}),
                headers: {
                    "X-Requested-With": "XMLHttpRequest",
                },
            });

            if (!response.ok) {
                throw new Error("HTTP " + response.status + " " + response.statusText);
            }

            return await response.json();
        },

        /**
         * Send a GET request and parse JSON.
         * @param {string} url
         * @param {Object} params
         * @returns {Promise<Object>}
         */
        get: async function (url, params) {
            var fullUrl = this.appendParams(url, params || {});
            var response = await fetch(fullUrl, {
                method: "GET",
                headers: {
                    "X-Requested-With": "XMLHttpRequest",
                },
            });

            if (!response.ok) {
                throw new Error("HTTP " + response.status + " " + response.statusText);
            }

            return await response.json();
        },
    };
})();
