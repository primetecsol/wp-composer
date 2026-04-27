<?php
namespace WP_Composer\Widgets;

use WP_Composer\Base\Widget_Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Text Editor Widget.
 */
class Text_Editor extends Widget_Base {

	/**
	 * Get Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'text-editor';
	}

	/**
	 * Get Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Text Editor', 'wp-composer' );
	}

	/**
	 * Get Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'editor-paragraph';
	}

	/**
	 * Register Controls.
	 */
	protected function register_controls() {
	}

	/**
	 * Render.
	 *
	 * @param array $settings
	 * @param array $children
	 * @param object $renderer
	 */
	public function render( $settings, $children = [], $renderer = null ) {
		$content = ! empty( $settings['content'] ) ? $settings['content'] : '';
		echo '<div class="wp-composer-text-editor">' . wp_kses_post( $content ) . '</div>';
	}
}
