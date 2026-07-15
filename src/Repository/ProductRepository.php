<?php

namespace MpSoft\MpMoveCategories\Repository;

class ProductRepository
{
    /**
     * Get paginated products with optional filters.
     *
     * @param string $search Search query
     * @param string $sort Column to sort
     * @param string $order asc|desc
     * @param int $offset
     * @param int $limit
     *
     * @return array ['rows' => array, 'total' => int]
     */
    public static function getProducts($search = '', $sort = 'id_product', $order = 'desc', $offset = 0, $limit = 20)
    {
        $context = \Context::getContext();
        $idLang = (int) $context->language->id;
        $idShop = (int) $context->shop->id;
        $sqlFilter = '';

        if ($search !== '') {
            $like = '%' . pSQL($search) . '%';
            $sqlFilter = " AND (pl.name LIKE '{$like}' OR p.reference LIKE '{$like}' OR p.id_product LIKE '{$like}' OR cl.name LIKE '{$like}' OR EXISTS (
                SELECT 1 FROM " . _DB_PREFIX_ . "category_product cp
                INNER JOIN " . _DB_PREFIX_ . "category_lang cpl ON cp.id_category = cpl.id_category AND cpl.id_lang = {$idLang} AND cpl.id_shop = {$idShop}
                WHERE cp.id_product = p.id_product AND cpl.name LIKE '{$like}'
            ))";
        }

        $sortMap = [
            'id_product' => 'p.id_product',
            'name' => 'pl.name',
            'reference' => 'p.reference',
            'price' => 'p.price',
            'active' => 'p.active',
            'category_default' => 'cl.name',
        ];
        $sortField = isset($sortMap[$sort]) ? $sortMap[$sort] : 'p.id_product';
        $order = strtoupper($order) === 'ASC' ? 'ASC' : 'DESC';

        $sql = new \DbQuery();
        $sql->select('COUNT(p.id_product) as total');
        $sql->from('product', 'p');
        $sql->leftJoin('product_lang', 'pl', 'p.id_product = pl.id_product AND pl.id_lang = ' . $idLang . ' AND pl.id_shop = ' . $idShop);
        $sql->leftJoin('category', 'c', 'p.id_category_default = c.id_category');
        $sql->leftJoin('category_lang', 'cl', 'c.id_category = cl.id_category AND cl.id_lang = ' . $idLang . ' AND cl.id_shop = ' . $idShop);
        $sql->where('1 = 1' . $sqlFilter);

        $total = (int) \Db::getInstance()->getValue($sql);

        $sql = new \DbQuery();
        $sql->select('p.id_product, p.reference, p.price, p.active, p.id_category_default, pl.name, cl.name as category_default, pl.link_rewrite');
        $sql->from('product', 'p');
        $sql->leftJoin('product_lang', 'pl', 'p.id_product = pl.id_product AND pl.id_lang = ' . $idLang . ' AND pl.id_shop = ' . $idShop);
        $sql->leftJoin('category', 'c', 'p.id_category_default = c.id_category');
        $sql->leftJoin('category_lang', 'cl', 'c.id_category = cl.id_category AND cl.id_lang = ' . $idLang . ' AND cl.id_shop = ' . $idShop);
        $sql->where('1 = 1' . $sqlFilter);
        $sql->orderBy(bqSQL($sortField) . ' ' . $order);
        $sql->limit((int) $limit, (int) $offset);

        $rows = \Db::getInstance()->executeS($sql);
        if (!$rows) {
            $rows = [];
        }

        $rows = self::attachAssociatedCategories($rows, $idLang, $idShop);

        return [
            'rows' => $rows,
            'total' => $total,
        ];
    }

    /**
     * Attach associated categories to each product row in a bulk query.
     *
     * @param array $rows
     * @param int $idLang
     * @param int $idShop
     *
     * @return array
     */
    protected static function attachAssociatedCategories(array $rows, $idLang, $idShop)
    {
        if (empty($rows)) {
            return $rows;
        }

        $productIds = array_map('intval', array_column($rows, 'id_product'));
        $in = implode(',', $productIds);

        $sql = new \DbQuery();
        $sql->select('cp.id_product, cp.id_category, cl.name');
        $sql->from('category_product', 'cp');
        $sql->innerJoin('category_lang', 'cl', 'cp.id_category = cl.id_category AND cl.id_lang = ' . (int) $idLang . ' AND cl.id_shop = ' . (int) $idShop);
        $sql->where('cp.id_product IN (' . $in . ')');
        $sql->orderBy('cl.name ASC');

        $categories = \Db::getInstance()->executeS($sql);
        if (!$categories) {
            $categories = [];
        }

        $map = [];
        foreach ($categories as $category) {
            $idProduct = (int) $category['id_product'];
            if (!isset($map[$idProduct])) {
                $map[$idProduct] = [];
            }
            $map[$idProduct][] = [
                'id_category' => (int) $category['id_category'],
                'name' => $category['name'],
            ];
        }

        foreach ($rows as $key => $row) {
            $rows[$key]['associated_categories'] = isset($map[(int) $row['id_product']]) ? $map[(int) $row['id_product']] : [];
        }

        return $rows;
    }

    /**
     * Get a single product row.
     *
     * @param int $idProduct
     *
     * @return array|null
     */
    public static function getProduct($idProduct)
    {
        $context = \Context::getContext();
        $idLang = (int) $context->language->id;
        $idShop = (int) $context->shop->id;

        $sql = new \DbQuery();
        $sql->select('p.id_product, p.reference, p.price, p.active, p.id_category_default, pl.name, cl.name as category_default, pl.link_rewrite');
        $sql->from('product', 'p');
        $sql->leftJoin('product_lang', 'pl', 'p.id_product = pl.id_product AND pl.id_lang = ' . $idLang . ' AND pl.id_shop = ' . $idShop);
        $sql->leftJoin('category', 'c', 'p.id_category_default = c.id_category');
        $sql->leftJoin('category_lang', 'cl', 'c.id_category = cl.id_category AND cl.id_lang = ' . $idLang . ' AND cl.id_shop = ' . $idShop);
        $sql->where('p.id_product = ' . (int) $idProduct);

        return \Db::getInstance()->getRow($sql);
    }

    /**
     * Get product categories as id list.
     *
     * @param int $idProduct
     *
     * @return array
     */
    public static function getCategoryIds($idProduct)
    {
        return \Product::getProductCategories((int) $idProduct);
    }
}
