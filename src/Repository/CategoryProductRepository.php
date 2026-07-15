<?php

namespace MpSoft\MpMoveCategories\Repository;

class CategoryProductRepository
{
    /**
     * Update the category associations for a product.
     *
     * @param int $idProduct
     * @param int $idCategoryDefault
     * @param array $idCategories Additional category IDs
     * @param bool $regenerate When true, remove existing associated categories before applying the new set.
     *
     * @return bool
     */
    public static function updateProductCategories($idProduct, $idCategoryDefault, array $idCategories, $regenerate = false)
    {
        $idProduct = (int) $idProduct;
        $idCategoryDefault = (int) $idCategoryDefault;
        $idCategories = array_filter(array_map('intval', $idCategories));

        if ($idCategoryDefault <= 0) {
            return false;
        }

        if (!in_array($idCategoryDefault, $idCategories, true)) {
            $idCategories[] = $idCategoryDefault;
        }

        if (!$regenerate) {
            $currentCategories = \Product::getProductCategories($idProduct);
            $idCategories = array_unique(array_merge($idCategories, array_map('intval', $currentCategories)));
        }

        $product = new \Product($idProduct, false, (int) \Context::getContext()->language->id);
        if (!\Validate::isLoadedObject($product)) {
            return false;
        }

        $product->id_category_default = $idCategoryDefault;

        if (!$product->updateCategories($idCategories)) {
            return false;
        }

        return (bool) $product->save();
    }

    /**
     * Bulk update products with the same category set.
     *
     * @param array $idProducts
     * @param int $idCategoryDefault
     * @param array $idCategories
     * @param bool $regenerate
     *
     * @return array ['success' => int, 'failed' => array]
     */
    public static function bulkUpdate(array $idProducts, $idCategoryDefault, array $idCategories, $regenerate = false)
    {
        $success = 0;
        $failed = [];

        foreach ($idProducts as $idProduct) {
            if (self::updateProductCategories((int) $idProduct, $idCategoryDefault, $idCategories, (bool) $regenerate)) {
                ++$success;
            } else {
                $failed[] = (int) $idProduct;
            }
        }

        return [
            'success' => $success,
            'failed' => $failed,
        ];
    }

    /**
     * Get current category IDs for a product.
     *
     * @param int $idProduct
     *
     * @return array
     */
    public static function getCategoryIds($idProduct)
    {
        return \Product::getProductCategories((int) $idProduct);
    }

    /**
     * Bulk delete specific categories from multiple products.
     * The default category of each product is preserved.
     *
     * @param array $idProducts
     * @param array $idCategoriesToRemove
     *
     * @return array ['success' => int, 'failed' => array]
     */
    public static function bulkDeleteCategories(array $idProducts, array $idCategoriesToRemove)
    {
        $idCategoriesToRemove = array_filter(array_map('intval', $idCategoriesToRemove));
        $success = 0;
        $failed = [];

        foreach ($idProducts as $idProduct) {
            $idProduct = (int) $idProduct;

            $product = new \Product($idProduct, false, (int) \Context::getContext()->language->id);
            if (!\Validate::isLoadedObject($product)) {
                $failed[] = $idProduct;
                continue;
            }

            $currentCategories = array_map('intval', \Product::getProductCategories($idProduct));
            $idCategoryDefault = (int) $product->id_category_default;

            $newCategories = array_values(array_filter($currentCategories, function ($cat) use ($idCategoriesToRemove, $idCategoryDefault) {
                return !in_array($cat, $idCategoriesToRemove, true) || $cat === $idCategoryDefault;
            }));

            if (!$product->updateCategories($newCategories)) {
                $failed[] = $idProduct;
                continue;
            }

            if ($product->save()) {
                ++$success;
            } else {
                $failed[] = $idProduct;
            }
        }

        return [
            'success' => $success,
            'failed' => $failed,
        ];
    }

    /**
     * Remove an associated category from a product.
     * The default category cannot be removed.
     *
     * @param int $idProduct
     * @param int $idCategory
     *
     * @return bool
     */
    public static function removeCategory($idProduct, $idCategory)
    {
        $idProduct = (int) $idProduct;
        $idCategory = (int) $idCategory;

        $product = new \Product($idProduct, false, (int) \Context::getContext()->language->id);
        if (!\Validate::isLoadedObject($product)) {
            return false;
        }

        if ((int) $product->id_category_default === $idCategory) {
            return false;
        }

        $categories = \Product::getProductCategories($idProduct);
        $categories = array_values(array_diff(array_map('intval', $categories), [$idCategory]));

        if (!$product->updateCategories($categories)) {
            return false;
        }

        return (bool) $product->save();
    }
}
