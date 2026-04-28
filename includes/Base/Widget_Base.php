<?php
namespace WP_Composer\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Widget Base Class.
 */
abstract class Widget_Base {

	/**
	 * Controls.
	 *
	 * @var array
	 */
	private $controls = [];

	/**
	 * Current Section.
	 *
	 * @var string|null
	 */
	private $current_section = null;

	/**
	 * Get Name.
	 *
	 * @return string
	 */
	abstract public function get_name();

	/**
	 * Get Title.
	 *
	 * @return string
	 */
	abstract public function get_title();

	/**
	 * Get Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'wordpress';
	}

	/**
	 * Get Categories.
	 *
	 * @return array
	 */
	public function get_categories() {
		return [ 'basic' ];
	}

	/**
	 * Register Controls.
	 */
	abstract protected function register_controls();

	/**
	 * Render.
	 *
	 * @param array $settings
	 * @param array $children
	 * @param object $renderer
	 */
	abstract public function render( $settings, $children = [], $renderer = null );

	/**
	 * Add Control.
	 *
	 * @param string $id
	 * @param array  $args
	 */
	protected function add_control( $id, $args ) {
		if ( $this->current_section ) {
			$this->controls[ $this->current_section ]['controls'][ $id ] = $args;
		} else {
			$this->controls[ $id ] = $args;
		}
	}

	/**
	 * Start Controls Section.
	 *
	 * @param string $id
	 * @param array  $args
	 */
	protected function start_controls_section( $id, $args ) {
		$this->current_section = $id;
		$this->controls[ $id ] = array_merge( $args, [
			'type'     => 'section',
			'controls' => [],
		] );
	}

	/**
	 * End Controls Section.
	 */
	protected function end_controls_section() {
		$this->current_section = null;
	}

	/**
	 * Get Controls.
	 *
	 * @return array
	 */
	public function get_controls() {
		if ( empty( $this->controls ) ) {
			$this->register_controls();
		}
		return $this->controls;
	}

	/**
	 * Get Config.
	 *
	 * @return array
	 */
	public function get_config() {
		return [
			'name'       => $this->get_name(),
			'title'      => $this->get_title(),
			'icon'       => $this->get_icon(),
			'categories' => $this->get_categories(),
			'controls'   => $this->get_controls(),
			'editor'     => [
				'template' => $this->get_editor_template(),
				'rules'    => $this->get_editor_rules(),
			],
		];
	}

	protected function get_editor_template() {
		return '';
	}

	protected function get_editor_rules() {
		return [];
	}
}
