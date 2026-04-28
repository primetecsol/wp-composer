<?php
namespace WP_Composer\Widgets;

use WP_Composer\Base\Widget_Base;
use WP_Composer\Managers\Controls_Manager;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Heading Widget.
 */
class Heading extends Widget_Base {

	/**
	 * Get Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'heading';
	}

	/**
	 * Get Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Heading', 'wp-composer' );
	}

	/**
	 * Get Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'heading';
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

		$this->add_control( 'title', [
			'label'   => __( 'Title', 'wp-composer' ),
			'type'    => Controls_Manager::TEXT,
			'default' => __( 'Enter your title', 'wp-composer' ),
		] );

		$this->add_control( 'tag', [
			'label'   => __( 'HTML Tag', 'wp-composer' ),
			'type'    => Controls_Manager::SELECT,
			'default' => 'h2',
			'options' => [
				'h1'   => 'H1',
				'h2'   => 'H2',
				'h3'   => 'H3',
				'h4'   => 'H4',
				'h5'   => 'H5',
				'h6'   => 'H6',
				'div'  => 'div',
				'span' => 'span',
				'p'    => 'p',
			],
		] );

		$this->end_controls_section();

		$this->start_controls_section(
			'style_section',
			[
				'label' => __( 'Style', 'wp-composer' ),
				'tab'   => Controls_Manager::TAB_STYLE,
			]
		);

		$this->add_control( 'color', [
			'label' => __( 'Text Color', 'wp-composer' ),
			'type'  => Controls_Manager::COLOR,
		] );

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
		$title = ! empty( $settings['title'] ) ? $settings['title'] : '';
		$tag   = ! empty( $settings['tag'] ) ? $settings['tag'] : 'h2';
		$color = ! empty( $settings['color'] ) ? $settings['color'] : '';

		$style = '';
		if ( $color ) {
			$style = sprintf( ' style="color: %s;"', esc_attr( $color ) );
		}

		printf( '<%1$s class="wp-composer-heading"%2$s>%3$s</%1$s>', esc_attr( $tag ), $style, esc_html( $title ) );
	}

	protected function get_editor_template() {
		return '<h2 class="wp-composer-heading" data-wp-composer-type="heading">Heading</h2>';
	}

	protected function get_editor_rules() {
		return [
			'droppable' => false,
		];
	}
}
