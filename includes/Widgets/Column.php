<?php
namespace WP_Composer\Widgets;

use WP_Composer\Base\Widget_Base;
use WP_Composer\Managers\Controls_Manager;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Column extends Widget_Base {

	public function get_name() {
		return 'column';
	}

	public function get_title() {
		return __( 'Column', 'wp-composer' );
	}

	public function get_icon() {
		return 'columns';
	}

	public function get_categories() {
		return [ 'layout' ];
	}

	protected function register_controls() {
		$this->start_controls_section(
			'layout_section',
			[
				'label' => __( 'Layout', 'wp-composer' ),
				'tab'   => Controls_Manager::TAB_CONTENT,
			]
		);

		$this->add_control( 'width', [
			'label'       => __( 'Column Width', 'wp-composer' ),
			'type'        => Controls_Manager::TEXT,
			'default'     => '100%',
			'description' => __( 'Width in pixels or percentage (e.g., 200px, 50%, 1/2, 1/3, 1/4)', 'wp-composer' ),
		] );

		$this->add_control( 'min_height', [
			'label'   => __( 'Min Height', 'wp-composer' ),
			'type'    => Controls_Manager::NUMBER,
			'default' => 50,
		] );

		$this->end_controls_section();
	}

	public function render( $settings, $children = [], $renderer = null ) {
		$width     = ! empty( $settings['width'] ) ? $settings['width'] : '100%';
		$min_height = ! empty( $settings['min_height'] ) ? $settings['min_height'] : 50;

		$style = sprintf(
			'width: %s; min-height: %spx;',
			esc_attr( $width ),
			absint( $min_height )
		);

		echo '<div class="wp-composer-column" style="' . $style . '">';
		if ( $renderer && ! empty( $children ) ) {
			$renderer->render_widgets( $children );
		}
		echo '</div>';
	}

	protected function get_editor_template() {
		return '<div class="wp-composer-column" data-wp-composer-type="column"></div>';
	}

	protected function get_editor_rules() {
		return [
			'droppable' => true,
		];
	}
}
