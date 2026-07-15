<?php

namespace MpSoft\MpMoveCategories\Helpers;

class SecurityHelper
{
    /**
     * Check whether the current employee is allowed to update this controller tab.
     *
     * @param string $controller
     *
     * @return bool
     */
    public static function hasPermission($controller = 'AdminMpMoveCategories')
    {
        $idProfile = (int) \Context::getContext()->employee->id_profile;
        $idTab = (int) \Tab::getIdFromClassName($controller);
        $access = \Profile::getProfileAccess($idProfile, $idTab);

        return is_array($access) && !empty($access['edit']);
    }

    /**
     * Validate the admin token sent in the request.
     *
     * @param string $controller
     *
     * @return bool
     */
    public static function validateToken($controller = 'AdminMpMoveCategories')
    {
        $token = \Tools::getValue('token');
        $expected = \Tools::getAdminTokenLite($controller);

        return $token === $expected;
    }

    /**
     * Ensure the user has permission and a valid token; otherwise send a JSON error.
     *
     * @param string $controller
     */
    public static function requireAccess($controller = 'AdminMpMoveCategories')
    {
        if (!\Context::getContext()->employee || !\Context::getContext()->employee->isLoggedBack()) {
            ResponseHelper::error('Unauthorized.');
        }

        if (!self::validateToken($controller)) {
            ResponseHelper::error('Invalid security token.');
        }

        if (!self::hasPermission()) {
            ResponseHelper::error('Access denied.');
        }
    }
}
