<?php
namespace WP_Composer\Managers;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Controls Manager.
 */
class Controls_Manager {

	const TEXT       = 'text';
	const SELECT     = 'select';
	const COLOR      = 'color';
	const NUMBER     = 'number';
	const TEXTAREA   = 'textarea';
	const MARGIN     = 'margin';
	const PADDING    = 'padding';
	const BACKGROUND = 'background';
	const IMAGE      = 'image';

	const TAB_CONTENT = 'content';
	const TAB_STYLE   = 'style';
	const TAB_ADVANCED = 'advanced';

	/**
	 * Controls.
	 *
	 * @var array
	 */
	private $controls = [];

	/**
	 * Constructor.
	 */
	public function __construct() {
		$this->register_default_controls();

		/**
		 * Action: wp_composer/controls/register
		 * 
		 * @param Controls_Manager $this
		 */
		do_action( 'wp_composer/controls/register', $this );
	}

	/**
	 * Register Default Controls.
	 */
	private function register_default_controls() {
		$this->register( self::TEXT, new \WP_Composer\Controls\Text() );
		$this->register( self::SELECT, new \WP_Composer\Controls\Select() );
		$this->register( self::COLOR, new \WP_Composer\Controls\Color() );
	}

	/**
	 * Register Control.
	 *
	 * @param string $id
	 * @param object $control_instance
	 */
	public function register( $id, $control_instance ) {
		$this->controls[ $id ] = $control_instance;
	}

	/**
	 * Get Controls.
	 *
	 * @return array
	 */
	public function get_controls() {
		return $this->controls;
	}

	/**
	 * Get Control.
	 *
	 * @param string $id
	 * @return object|null
	 */
	public function get_control( $id ) {
		return isset( $this->controls[ $id ] ) ? $this->controls[ $id ] : null;
	}
}
