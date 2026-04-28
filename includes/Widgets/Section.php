<?php
namespace WP_Composer\Widgets;

use WP_Composer\Base\Widget_Base;
use WP_Composer\Managers\Controls_Manager;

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

	protected function register_controls() {
		$this->start_controls_section(
			'style_section',
			[
				'label' => __( 'Style', 'wp-composer' ),
				'tab'   => Controls_Manager::TAB_STYLE,
			]
		);

		$this->add_control(
			'background_color',
			[
				'label'   => __( 'Background Color', 'wp-composer' ),
				'type'    => Controls_Manager::COLOR,
				'default' => '',
			]
		);

		$this->end_controls_section();
	}

	protected function get_editor_template() {
		return '<section class="wp-composer-section" data-wp-composer-type="section"></section>';
	}

	protected function get_editor_rules() {
		return [
			'droppable' => true,
		];
	}

	public function render( $settings, $children = [], $renderer = null ) {
		$style = '';
		if ( ! empty( $settings['background_color'] ) ) {
			$style = ' style="background-color: ' . esc_attr( $settings['background_color'] ) . ';"';
		}

		echo '<section class="wp-composer-section"' . $style . '>';
		if ( $renderer && ! empty( $children ) ) {
			$renderer->render_widgets( $children );
		}
		echo '</section>';
	}
}
