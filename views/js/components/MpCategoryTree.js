/**
 * MpCategoryTree - Wrapper around the PrestaShop core category tree markup.
 *
 * Provides helpers to read/write default and associated category selections
 * without duplicating tree traversal logic.
 */
(function () {
    "use strict";

    if (typeof window.MpCategoryTree !== "undefined") {
        return;
    }

    window.MpCategoryTree = {
        defaultTreeId: "mpmovecategories-default-tree",
        associatedTreeId: "mpmovecategories-associated-tree",

        /**
         * Get the selected default category ID.
         * @returns {number|null}
         */
        getDefaultCategory: function () {
            var tree = document.getElementById(this.defaultTreeId);
            if (!tree) {
                return null;
            }
            var checked = tree.querySelector('input[name="category_default"]:checked');
            return checked ? parseInt(checked.value, 10) || null : null;
        },

        /**
         * Get the selected associated category IDs.
         * @returns {number[]}
         */
        getAssociatedCategories: function () {
            var tree = document.getElementById(this.associatedTreeId);
            if (!tree) {
                return [];
            }
            var inputs = tree.querySelectorAll('input[name^="associated_categories"]:checked');
            var ids = [];
            inputs.forEach(function (input) {
                var value = parseInt(input.value, 10);
                if (value) {
                    ids.push(value);
                }
            });

            return ids;
        },

        /**
         * Set the default category selection.
         * @param {number} id
         */
        setDefaultCategory: function (id) {
            var tree = document.getElementById(this.defaultTreeId);
            if (!tree) {
                return;
            }
            var input = tree.querySelector('input[name="category_default"][value="' + id + '"]');
            if (!input) {
                return;
            }
            input.checked = true;
            this._expandAncestors(input);
        },

        /**
         * Set the associated category selections.
         * @param {number[]} ids
         */
        setAssociatedCategories: function (ids) {
            var tree = document.getElementById(this.associatedTreeId);
            if (!tree) {
                return;
            }
            var idMap = {};
            ids.forEach(function (id) {
                idMap[id] = true;
            });

            var inputs = tree.querySelectorAll('input[name^="associated_categories"]');
            inputs.forEach(function (input) {
                input.checked = idMap.hasOwnProperty(parseInt(input.value, 10));
                if (input.checked) {
                    input.parentNode.classList.add("tree-selected");
                    this._expandAncestors(input);
                } else {
                    input.parentNode.classList.remove("tree-selected");
                }
            }.bind(this));
        },

        /**
         * Clear all selections.
         */
        clear: function () {
            var trees = [document.getElementById(this.defaultTreeId), document.getElementById(this.associatedTreeId)];
            trees.forEach(function (tree) {
                if (!tree) {
                    return;
                }
                var inputs = tree.querySelectorAll('input[type="radio"], input[type="checkbox"]');
                inputs.forEach(function (input) {
                    input.checked = false;
                    if (input.parentNode.classList.contains("tree-selected")) {
                        input.parentNode.classList.remove("tree-selected");
                    }
                });
            });
        },

        /**
         * Expand ancestor <ul> elements so the selected node is visible.
         * @param {HTMLInputElement} input
         */
        _expandAncestors: function (input) {
            var parent = input.closest("li.tree-item, li.tree-folder");
            while (parent) {
                parent.classList.add("tree-selected");
                var childUl = parent.querySelector("ul.tree");
                if (childUl) {
                    childUl.style.display = "block";
                }
                var folder = parent.querySelector(".icon-folder-close");
                if (folder) {
                    folder.classList.remove("icon-folder-close");
                    folder.classList.add("icon-folder-open");
                }
                parent = parent.parentElement.closest("li.tree-item, li.tree-folder");
            }
        },
    };
})();
