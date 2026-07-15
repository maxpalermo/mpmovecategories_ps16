<?php

namespace MpSoft\MpMoveCategories\Helpers;

class ConfigurationHelper
{
    /**
     * Get a module configuration value.
     *
     * @param string $key
     * @param mixed $default
     *
     * @return mixed
     */
    public static function get($key, $default = null)
    {
        $value = \Configuration::get(self::prefix($key));

        return $value !== false ? $value : $default;
    }

    /**
     * Set a module configuration value.
     *
     * @param string $key
     * @param mixed $value
     *
     * @return bool
     */
    public static function set($key, $value)
    {
        return \Configuration::updateValue(self::prefix($key), $value);
    }

    /**
     * Delete a module configuration value.
     *
     * @param string $key
     *
     * @return bool
     */
    public static function delete($key)
    {
        return \Configuration::deleteByName(self::prefix($key));
    }

    /**
     * Prefix the configuration key.
     *
     * @param string $key
     *
     * @return string
     */
    protected static function prefix($key)
    {
        return 'MPMOVECATEGORIES_' . strtoupper($key);
    }
}
