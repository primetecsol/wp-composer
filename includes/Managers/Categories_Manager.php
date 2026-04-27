<?php
namespace WP_Composer\Managers;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Categories Manager.
 */
class Categories_Manager {

	/**
	 * Categories.
	 *
	 * @var array
	 */
	private $categories = [];

	/**
	 * Constructor.
	 */
	public function __construct() {
		$this->register_default_categories();
		
		/**
		 * Action: wp_composer/categories/register
		 * 
		 * @param Categories_Manager $this
		 */
		do_action( 'wp_composer/categories/register', $this );
	}

	/**
	 * Register Category.
	 *
	 * @param string $id
	 * @param array  $args
	 */
	public function register( $id, $args ) {
		$this->categories[ $id ] = wp_parse_args( $args, [
			'title' => '',
			'icon'  => 'wordpress',
		] );
	}

	/**
	 * Get Categories.
	 *
	 * @return array
	 */
	public function get_categories() {
		return $this->categories;
	}

	/**
	 * Register Default Categories.
	 */
	private function register_default_categories() {
		$this->register( 'basic', [
			'title' => __( 'Basic', 'wp-composer' ),
			'icon'  => 'layout',
		] );

		$this->register( 'layout', [
			'title' => __( 'Layout', 'wp-composer' ),
			'icon'  => 'columns',
		] );

		$this->register( 'advanced', [
			'title' => __( 'Advanced', 'wp-composer' ),
			'icon'  => 'star',
		] );
	}
}
