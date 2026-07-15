<?php
/**
 * MpMoveCategories admin controller.
 *
 * @author    MpSoft <info@mpsoft.it>
 * @copyright MpSoft
 * @license   AFL-3.0
 */

if (!defined('_PS_VERSION_')) {
    exit;
}

class AdminMpMoveCategoriesController extends ModuleAdminController
{
    public function __construct()
    {
        $this->bootstrap = true;
        parent::__construct();
    }

    public function initContent()
    {
        $action = \Tools::getValue('action', '');
        if ($action === 'manuale') {
            $this->serveManuale();
            return;
        }

        $this->content .= $this->renderMainPage();
        parent::initContent();
    }

    protected function serveManuale()
    {
        $file = _PS_MODULE_DIR_ . 'mpmovecategories/manuale.html';
        if (file_exists($file)) {
            header('Content-Type: text/html; charset=utf-8');
            header('Content-Length: ' . filesize($file));
            readfile($file);
        }
        exit;
    }

    public function renderMainPage()
    {
        $path = $this->module->getLocalPath() . 'views/templates/admin/mpmovecategories.tpl';
        $tpl = $this->context->smarty->createTemplate($path);

        $tpl->assign([
            'module' => $this->module,
            'adminControllerUrl' => $this->getAdminUrl(),
            'defaultCategoryTree' => \MpSoft\MpMoveCategories\Helpers\CategoryHelper::renderTree(
                'tree-default-category',
                'category_default',
                false,
                []
            ),
            'associatedCategoryTree' => \MpSoft\MpMoveCategories\Helpers\CategoryHelper::renderTree(
                'tree-associated-categories',
                'associated_categories',
                true,
                []
            ),
            'token' => \Tools::getAdminTokenLite('AdminMpMoveCategories'),
            'manualeUrl' => $this->context->link->getAdminLink('AdminMpMoveCategories') . '&action=manuale',
        ]);

        return $tpl->fetch();
    }

    public function ajaxProcessGetProducts()
    {
        \MpSoft\MpMoveCategories\Helpers\SecurityHelper::requireAccess();

        $search = trim(\Tools::getValue('search', ''));
        $sort = \Tools::getValue('sort', 'id_product');
        $order = \Tools::getValue('order', 'desc');
        $offset = (int) \Tools::getValue('offset', 0);
        $limit = (int) \Tools::getValue('limit', 20);

        $result = \MpSoft\MpMoveCategories\Repository\ProductRepository::getProducts($search, $sort, $order, $offset, $limit);

        $rows = [];
        foreach ($result['rows'] as $row) {
            $rows[] = \MpSoft\MpMoveCategories\Helpers\ProductHelper::formatRow($row);
        }

        \MpSoft\MpMoveCategories\Helpers\ResponseHelper::success('', [
            'total' => $result['total'],
            'rows' => $rows,
        ]);
    }

    public function ajaxProcessGetProductCategories()
    {
        \MpSoft\MpMoveCategories\Helpers\SecurityHelper::requireAccess();

        $idProduct = (int) \Tools::getValue('id_product', 0);
        if (!$idProduct) {
            \MpSoft\MpMoveCategories\Helpers\ResponseHelper::error('Product ID is required.');
        }

        $defaultCategory = 0;
        $product = \MpSoft\MpMoveCategories\Helpers\ProductHelper::load($idProduct);
        if ($product) {
            $defaultCategory = (int) $product->id_category_default;
        }

        \MpSoft\MpMoveCategories\Helpers\ResponseHelper::success('', [
            'default_category' => $defaultCategory,
            'categories' => \MpSoft\MpMoveCategories\Repository\CategoryProductRepository::getCategoryIds($idProduct),
        ]);
    }

    public function ajaxProcessUpdateCategories()
    {
        \MpSoft\MpMoveCategories\Helpers\SecurityHelper::requireAccess();

        $productIds = \Tools::getValue('products', []);
        $defaultCategory = (int) \Tools::getValue('default_category', 0);
        $associatedCategories = \Tools::getValue('associated_categories', []);

        if (empty($productIds)) {
            \MpSoft\MpMoveCategories\Helpers\ResponseHelper::error('Nessun prodotto selezionato.');
        }

        if ($defaultCategory <= 0) {
            \MpSoft\MpMoveCategories\Helpers\ResponseHelper::error('Seleziona una categoria di default.');
        }

        $productIds = \MpSoft\MpMoveCategories\Helpers\CategoryHelper::sanitizeIds((array) $productIds);
        $associatedCategories = \MpSoft\MpMoveCategories\Helpers\CategoryHelper::sanitizeIds((array) $associatedCategories);

        $result = \MpSoft\MpMoveCategories\Repository\CategoryProductRepository::bulkUpdate($productIds, $defaultCategory, $associatedCategories);

        \MpSoft\MpMoveCategories\Helpers\ResponseHelper::success(
            sprintf('Aggiornati %d prodotti su %d.', $result['success'], count($productIds)),
            $result
        );
    }

    public function ajaxProcessRegenerateCategories()
    {
        \MpSoft\MpMoveCategories\Helpers\SecurityHelper::requireAccess();

        $productIds = \Tools::getValue('products', []);
        $defaultCategory = (int) \Tools::getValue('default_category', 0);
        $associatedCategories = \Tools::getValue('associated_categories', []);

        if (empty($productIds)) {
            \MpSoft\MpMoveCategories\Helpers\ResponseHelper::error('Nessun prodotto selezionato.');
        }

        if ($defaultCategory <= 0) {
            \MpSoft\MpMoveCategories\Helpers\ResponseHelper::error('Seleziona una categoria di default.');
        }

        $productIds = \MpSoft\MpMoveCategories\Helpers\CategoryHelper::sanitizeIds((array) $productIds);
        $associatedCategories = \MpSoft\MpMoveCategories\Helpers\CategoryHelper::sanitizeIds((array) $associatedCategories);

        $result = \MpSoft\MpMoveCategories\Repository\CategoryProductRepository::bulkUpdate($productIds, $defaultCategory, $associatedCategories, true);

        \MpSoft\MpMoveCategories\Helpers\ResponseHelper::success(
            sprintf('Rigenerati %d prodotti su %d.', $result['success'], count($productIds)),
            $result
        );
    }

    public function ajaxProcessRemoveCategory()
    {
        \MpSoft\MpMoveCategories\Helpers\SecurityHelper::requireAccess();

        $idProduct = (int) \Tools::getValue('id_product', 0);
        $idCategory = (int) \Tools::getValue('id_category', 0);

        if (!$idProduct || !$idCategory) {
            \MpSoft\MpMoveCategories\Helpers\ResponseHelper::error('Dati mancanti.');
        }

        if (\MpSoft\MpMoveCategories\Repository\CategoryProductRepository::removeCategory($idProduct, $idCategory)) {
            \MpSoft\MpMoveCategories\Helpers\ResponseHelper::success('Categoria rimossa.');
        }

        \MpSoft\MpMoveCategories\Helpers\ResponseHelper::error('Impossibile rimuovere la categoria. Verifica che non sia la categoria di default.');
    }

    public function ajaxProcessDeleteCategories()
    {
        \MpSoft\MpMoveCategories\Helpers\SecurityHelper::requireAccess();

        $productIds = \Tools::getValue('products', []);
        $categoriesToRemove = \Tools::getValue('categories', []);

        if (empty($productIds)) {
            \MpSoft\MpMoveCategories\Helpers\ResponseHelper::error('Nessun prodotto selezionato.');
        }

        if (empty($categoriesToRemove)) {
            \MpSoft\MpMoveCategories\Helpers\ResponseHelper::error('Nessuna categoria selezionata per l\'eliminazione.');
        }

        $productIds = \MpSoft\MpMoveCategories\Helpers\CategoryHelper::sanitizeIds((array) $productIds);
        $categoriesToRemove = \MpSoft\MpMoveCategories\Helpers\CategoryHelper::sanitizeIds((array) $categoriesToRemove);

        $result = \MpSoft\MpMoveCategories\Repository\CategoryProductRepository::bulkDeleteCategories($productIds, $categoriesToRemove);

        \MpSoft\MpMoveCategories\Helpers\ResponseHelper::success(
            sprintf('Eliminate categorie da %d prodotti su %d.', $result['success'], count($productIds)),
            $result
        );
    }

    protected function getAdminUrl()
    {
        return $this->context->link->getAdminLink('AdminMpMoveCategories');
    }
}
