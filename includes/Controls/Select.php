<?php
namespace WP_Composer\Controls;

use WP_Composer\Base\Control_Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Select Control.
 */
class Select extends Control_Base {

	public function get_type() {
		return 'select';
	}
}
