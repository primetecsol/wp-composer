<?php
namespace WP_Composer\Managers;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Templates Manager.
 */
class Templates_Manager {

	/**
	 * Constructor.
	 */
	public function __construct() {
		add_action( 'init', [ $this, 'register_post_type' ] );
	}

	/**
	 * Register Templates Post Type.
	 */
	public function register_post_type() {
		register_post_type( 'wpc_template', [
			'labels' => [
				'name'          => __( 'Templates', 'wp-composer' ),
				'singular_name' => __( 'Template', 'wp-composer' ),
			],
			'public'       => false,
			'show_ui'      => true,
			'show_in_menu' => 'wp-composer',
			'supports'     => [ 'title' ],
		] );
	}

	/**
	 * Save Template.
	 *
	 * @param string $title
	 * @param array  $data
	 * @return int|\WP_Error
	 */
	public function save_template( $title, $data ) {
		$post_id = wp_insert_post( [
			'post_title'  => $title,
			'post_type'   => 'wpc_template',
			'post_status' => 'publish',
		] );

		if ( ! is_wp_error( $post_id ) ) {
			update_post_meta( $post_id, '_wp_composer_data', $data );
		}

		return $post_id;
	}

	/**
	 * Get Template.
	 *
	 * @param int $id
	 * @return array
	 */
	public function get_template( $id ) {
		return get_post_meta( $id, '_wp_composer_data', true );
	}
}
