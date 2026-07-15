<?php
/**
 * Copyright since 2007 PrestaShop SA and Contributors
 * PrestaShop is an International Registered Trademark & Property of PrestaShop SA
 *
 * NOTICE OF LICENSE
 *
 * This source file is subject to the Academic Free License version 3.0
 * that is bundled with this package in the file LICENSE.md.
 * It is also available through the world-wide-web at this URL:
 * https://opensource.org/licenses/AFL-3.0
 * If you did not receive a copy of the license and are unable to
 * obtain it through the world-wide-web, please send an email
 * to license@prestashop.com so we can send you a copy immediately.
 *
 * @author    Massimiliano Palermo <maxx.palermo@gmail.com>
 * @copyright Since 2016 Massimiliano Palermo
 * @license   https://opensource.org/licenses/AFL-3.0 Academic Free License version 3.0
 */

if (!defined('_PS_VERSION_')) {
    exit;
}

$autoload = __DIR__ . '/vendor/autoload.php';
if (file_exists($autoload)) {
    require_once $autoload;
} else {
    spl_autoload_register(function ($class) {
        $prefix = 'MpSoft\\MpMoveCategories\\';
        $baseDir = __DIR__ . '/src/';

        $len = strlen($prefix);
        if (strncmp($prefix, $class, $len) !== 0) {
            return;
        }

        $relativeClass = substr($class, $len);
        $file = $baseDir . str_replace('\\', '/', $relativeClass) . '.php';

        if (file_exists($file)) {
            require $file;
        }
    }, true, true);
}

class MpMoveCategories extends Module
{
    public function __construct()
    {
        $this->name = 'mpmovecategories';
        $this->tab = 'administration';
        $this->version = '1.2.0';
        $this->author = 'Massimiliano Palermo';
        $this->need_instance = 0;
        $this->ps_versions_compliancy = [
            'min' => '1.6.0.0',
            'max' => '1.6.99.99',
        ];
        $this->bootstrap = true;

        parent::__construct();

        $this->displayName = $this->l('Mp Move Categories');
        $this->description = $this->l('Associate products to categories and set the default category.');
        $this->confirmUninstall = $this->l('Are you sure you want to uninstall this module?');
    }

    public function install()
    {
        if (
            !parent::install()
            || !$this->installTab()
            || !$this->registerHook('actionAdminControllerSetMedia')
        ) {
            return false;
        }

        return true;
    }

    public function uninstall()
    {
        if (!$this->uninstallTab() || !parent::uninstall()) {
            return false;
        }

        return true;
    }

    public function installTab()
    {
        $tab = Tab::getInstanceFromClassName('AdminMpMoveCategories');
        if ($tab->id) {
            return true;
        }

        $tab = new Tab();
        $tab->class_name = 'AdminMpMoveCategories';
        $tab->module = $this->name;
        $tab->id_parent = (int) Tab::getIdFromClassName('AdminCatalog');

        foreach (Language::getLanguages(false) as $lang) {
            $tab->name[$lang['id_lang']] = 'Move Categories';
        }

        return $tab->add();
    }

    public function uninstallTab()
    {
        $tab = Tab::getInstanceFromClassName('AdminMpMoveCategories');
        if ($tab && Validate::isLoadedObject($tab)) {
            return $tab->delete();
        }

        return true;
    }

    public function getContent()
    {
        Tools::redirectAdmin(
            $this->context->link->getAdminLink('AdminMpMoveCategories')
        );
    }

    public function hookActionAdminControllerSetMedia($params)
    {
        if (!$this->isControllerActive()) {
            return;
        }

        $this->context->controller->addCSS($this->_path . 'views/js/components/bstable/bootstrap-table.min.css');
        $this->context->controller->addCSS($this->_path . 'views/css/admin.css');
        $this->context->controller->addCSS($this->_path . 'views/css/icon-menu.css');

        $this->context->controller->addJS($this->_path . 'views/js/components/bstable/bootstrap-table.min.js');
        $this->context->controller->addJS($this->_path . 'views/js/components/bstable/bootstrap-table-it-IT.min.js');
        $this->context->controller->addJS($this->_path . 'views/js/helpers/MpAjaxHelper.js');
        $this->context->controller->addJS($this->_path . 'views/js/helpers/MpNotificationHelper.js');
        $this->context->controller->addJS($this->_path . 'views/js/components/MpCategoryTree.js');
        $this->context->controller->addJS($this->_path . 'views/js/components/MpProductTable.js');
        $this->context->controller->addJS($this->_path . 'views/js/admin.js');
    }

    protected function isControllerActive()
    {
        if (!isset($this->context->controller)) {
            return false;
        }

        return $this->context->controller->controller_name === 'AdminMpMoveCategories';
    }
}
