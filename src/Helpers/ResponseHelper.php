<?php

namespace MpSoft\MpMoveCategories\Helpers;

class ResponseHelper
{
    /**
     * Send a JSON response and exit.
     *
     * @param bool $success
     * @param string $message
     * @param array $data
     */
    public static function json($success, $message = '', array $data = [])
    {
        header('Content-Type: application/json');
        echo json_encode(array_merge([
            'success' => (bool) $success,
            'message' => $message,
        ], $data));
        exit;
    }

    /**
     * Send a successful JSON response.
     *
     * @param string $message
     * @param array $data
     */
    public static function success($message = '', array $data = [])
    {
        self::json(true, $message, $data);
    }

    /**
     * Send an error JSON response.
     *
     * @param string $message
     * @param array $data
     */
    public static function error($message = '', array $data = [])
    {
        self::json(false, $message, $data);
    }
}
