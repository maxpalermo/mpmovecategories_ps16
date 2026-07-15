<?php

namespace MpSoft\MpMoveCategories\Helpers;

class CategoryHelper
{
    /**
     * Render the PrestaShop core category tree.
     *
     * @param string $id Tree DOM id
     * @param string $inputName Input name for the tree nodes
     * @param bool $useCheckbox Use checkboxes; otherwise radios
     * @param array $selectedCategories Selected category IDs
     * @param int|null $rootCategory Root category ID
     *
     * @return string HTML
     */
    public static function renderTree($id, $inputName, $useCheckbox, array $selectedCategories = [], $rootCategory = null)
    {
        $tree = new \HelperTreeCategories($id, null, $rootCategory);
        $tree->setInputName($inputName)
            ->setUseCheckBox($useCheckbox)
            ->setUseSearch(true)
            ->setSelectedCategories(array_map('intval', $selectedCategories));

        return $tree->render();
    }

    /**
     * Build a flat list of categories for quick pickers / autocomplete.
     *
     * @return array
     */
    public static function getNestedCategories()
    {
        $idLang = (int) \Context::getContext()->language->id;
        $rootCategory = (int) \Category::getRootCategory()->id;

        return \Category::getNestedCategories($rootCategory, $idLang, false, null, true);
    }

    /**
     * Get categories associated to a product.
     *
     * @param int $idProduct
     *
     * @return array
     */
    public static function getProductCategories($idProduct)
    {
        $product = new \Product((int) $idProduct, false, (int) \Context::getContext()->language->id);
        if (!\Validate::isLoadedObject($product)) {
            return [];
        }

        return \Product::getProductCategoriesFull($product->id, (int) \Context::getContext()->language->id);
    }

    /**
     * Validate an array of category IDs.
     *
     * @param array $ids
     *
     * @return array
     */
    public static function sanitizeIds(array $ids)
    {
        return array_filter(array_map('intval', $ids));
    }
}
