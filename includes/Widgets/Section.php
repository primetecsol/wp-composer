<?php
namespace WP_Composer\Widgets;

use WP_Composer\Base\Widget_Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Section Widget.
 */
class Section extends Widget_Base {

	public function get_name() {
		return 'section';
	}

	public function get_title() {
		return __( 'Section', 'wp-composer' );
	}

	public function get_icon() {
		return 'layout';
	}

	public function get_categories() {
		return [ 'layout' ];
	}

	protected function register_controls() {}

	public function render( $settings, $children = [], $renderer = null ) {
		echo '<section class="wp-composer-section">';
		if ( $renderer && ! empty( $children ) ) {
			$renderer->render_widgets( $children );
		}
		echo '</section>';
	}
}
