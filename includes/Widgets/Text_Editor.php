<?php
namespace WP_Composer\Widgets;

use WP_Composer\Base\Widget_Base;
use WP_Composer\Managers\Controls_Manager;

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
		$this->start_controls_section(
			'content_section',
			[
				'label' => __( 'Content', 'wp-composer' ),
				'tab'   => Controls_Manager::TAB_CONTENT,
			]
		);

		$this->add_control(
			'content',
			[
				'label'   => __( 'Content', 'wp-composer' ),
				'type'    => Controls_Manager::TEXTAREA,
				'default' => __( 'Your text here...', 'wp-composer' ),
			]
		);

		$this->end_controls_section();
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

	protected function get_editor_template() {
		return '<div class="wp-composer-text-editor" data-wp-composer-type="text-editor">Your text here...</div>';
	}

	protected function get_editor_rules() {
		return [
			'droppable' => false,
		];
	}
}
