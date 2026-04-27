<?php
namespace WP_Composer\Controls;

use WP_Composer\Base\Control_Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Color Control.
 */
class Color extends Control_Base {

	public function get_type() {
		return 'color';
	}
}
