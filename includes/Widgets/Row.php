<?php
namespace WP_Composer\Widgets;

use WP_Composer\Base\Widget_Base;
use WP_Composer\Managers\Controls_Manager;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Row Widget.
 */
class Row extends Widget_Base {

	public function get_name() {
		return 'row';
	}

	public function get_title() {
		return __( 'Row', 'wp-composer' );
	}

	public function get_icon() {
		return 'layout';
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

		$this->add_control( 'direction', [
			'type'    => Controls_Manager::SELECT,
			'label'   => __( 'Direction', 'wp-composer' ),
			'default' => 'row',
			'options' => [
				'row'            => __( 'Row', 'wp-composer' ),
				'column'         => __( 'Column', 'wp-composer' ),
				'row-reverse'    => __( 'Row Reverse', 'wp-composer' ),
				'column-reverse' => __( 'Column Reverse', 'wp-composer' ),
			],
		] );

		$this->add_control( 'justify', [
			'type'    => Controls_Manager::SELECT,
			'label'   => __( 'Justify Content', 'wp-composer' ),
			'default' => 'flex-start',
			'options' => [
				'flex-start'    => __( 'Start', 'wp-composer' ),
				'center'        => __( 'Center', 'wp-composer' ),
				'flex-end'      => __( 'End', 'wp-composer' ),
				'space-between' => __( 'Space Between', 'wp-composer' ),
				'space-around'  => __( 'Space Around', 'wp-composer' ),
			],
		] );

		$this->add_control( 'align', [
			'type'    => Controls_Manager::SELECT,
			'label'   => __( 'Align Items', 'wp-composer' ),
			'default' => 'stretch',
			'options' => [
				'stretch'    => __( 'Stretch', 'wp-composer' ),
				'flex-start' => __( 'Start', 'wp-composer' ),
				'center'     => __( 'Center', 'wp-composer' ),
				'flex-end'   => __( 'End', 'wp-composer' ),
			],
		] );

		$this->add_control( 'gap', [
			'type'    => Controls_Manager::NUMBER,
			'label'   => __( 'Gap (px)', 'wp-composer' ),
			'default' => 20,
		] );

		$this->end_controls_section();

		$this->start_controls_section(
			'style_section',
			[
				'label' => __( 'Style', 'wp-composer' ),
				'tab'   => Controls_Manager::TAB_STYLE,
			]
		);

		$this->add_control( 'margin', [
			'type'    => Controls_Manager::MARGIN,
			'label'   => __( 'Margin', 'wp-composer' ),
			'default' => '0px',
		] );

		$this->add_control( 'padding', [
			'type'    => Controls_Manager::PADDING,
			'label'   => __( 'Padding', 'wp-composer' ),
			'default' => '0px',
		] );

		$this->add_control( 'background', [
			'type'    => Controls_Manager::BACKGROUND,
			'label'   => __( 'Background', 'wp-composer' ),
			'default' => [
				'color' => '#FFFFFF',
				'image' => '',
				'gradient' => '',
			],
		] );

		$this->add_control( 'image', [
			'type'    => Controls_Manager::IMAGE,
			'label'   => __( 'Image', 'wp-composer' ),
			'default' => '',
		] );

		$this->end_controls_section();
	}

	public function render( $settings, $children = [], $renderer = null ) {
		$style = sprintf(
			'display: flex; flex-direction: %s; justify-content: %s; align-items: %s; gap: %spx;',
			$settings['direction'] ?? 'row',
			$settings['justify'] ?? 'flex-start',
			$settings['align'] ?? 'stretch',
			$settings['gap'] ?? 20
		);

		echo '<div class="wp-composer-row" style="' . esc_attr( $style ) . '">';
		if ( $renderer && ! empty( $children ) ) {
			$renderer->render_widgets( $children );
		}
		echo '</div>';
	}

	protected function get_editor_template() {
		return '<div class="wp-composer-row" data-wp-composer-type="row"></div>';
	}

	protected function get_editor_rules() {
		return [
			'droppable' => true,
		];
	}
}
