<?php

namespace MpSoft\MpMoveCategories\Helpers;

class ProductHelper
{
    /**
     * Load a lightweight product by ID.
     *
     * @param int $idProduct
     *
     * @return \Product|null
     */
    public static function load($idProduct)
    {
        $product = new \Product((int) $idProduct, false, (int) \Context::getContext()->language->id);
        if (!\Validate::isLoadedObject($product)) {
            return null;
        }

        return $product;
    }

    /**
     * Format a product for the Bootstrap Table response.
     *
     * @param array $row
     *
     * @return array
     */
    public static function formatRow(array $row)
    {
        $image = \Image::getCover((int) $row['id_product']);
        $imageUrl = '';
        if ($image && is_array($image) && !empty($image['id_image'])) {
            $idImage = (int) $image['id_image'];
            $imagePath = implode('/', str_split((string) $idImage));
            $imageUrl = \Context::getContext()->shop->getBaseURL() . 'img/p/' . $imagePath . '/' . $idImage . '.jpg';
        }

        return [
            'id' => (int) $row['id_product'],
            'id_product' => (int) $row['id_product'],
            'reference' => isset($row['reference']) ? $row['reference'] : '',
            'name' => isset($row['name']) ? $row['name'] : '',
            'price' => isset($row['price']) ? (float) $row['price'] : 0.0,
            'active' => (bool) $row['active'],
            'id_category_default' => (int) $row['id_category_default'],
            'category_default' => isset($row['category_default']) ? $row['category_default'] : '',
            'associated_categories' => isset($row['associated_categories']) ? $row['associated_categories'] : [],
            'image' => $imageUrl,
        ];
    }

    /**
     * Build the product edit URL for the backoffice.
     *
     * @param int $idProduct
     *
     * @return string
     */
    public static function getAdminUrl($idProduct)
    {
        $link = \Context::getContext()->link->getAdminLink('AdminProducts');

        return $link . (strpos($link, '?') === false ? '?' : '&') . 'id_product=' . (int) $idProduct . '&updateproduct';
    }

    /**
     * Check if product exists and is valid.
     *
     * @param int $idProduct
     *
     * @return bool
     */
    public static function exists($idProduct)
    {
        return \Validate::isLoadedObject(new \Product((int) $idProduct, false, (int) \Context::getContext()->language->id));
    }
}
