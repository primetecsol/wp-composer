<?php
namespace WP_Composer\Managers;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Widgets Manager.
 */
class Widgets_Manager {

	/**
	 * Widgets.
	 *
	 * @var array
	 */
	private $widgets = [];

	/**
	 * Constructor.
	 */
	public function __construct() {
		$this->register_default_widgets();
		
		/**
		 * Action: wp_composer/widgets/register
		 * 
		 * @param Widgets_Manager $this
		 */
		do_action( 'wp_composer/widgets/register', $this );
	}

	/**
	 * Register Default Widgets.
	 */
	private function register_default_widgets() {
		$this->register( new \WP_Composer\Widgets\Section() );
		$this->register( new \WP_Composer\Widgets\Row() );
		$this->register( new \WP_Composer\Widgets\Column() );
		$this->register( new \WP_Composer\Widgets\Heading() );
		$this->register( new \WP_Composer\Widgets\Text_Editor() );
	}

	/**
	 * Register Widget.
	 *
	 * @param object $widget_instance
	 */
	public function register( $widget_instance ) {
		$this->widgets[ $widget_instance->get_name() ] = $widget_instance;
	}

	/**
	 * Get Widgets.
	 *
	 * @return array
	 */
	public function get_widgets() {
		return $this->widgets;
	}

	/**
	 * Get Widget.
	 *
	 * @param string $name
	 * @return object|null
	 */
	public function get_widget( $name ) {
		return isset( $this->widgets[ $name ] ) ? $this->widgets[ $name ] : null;
	}
}
