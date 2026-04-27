<?php
namespace WP_Composer\API;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Builder Controller.
 */
class Builder_Controller extends \WP_REST_Controller {

	/**
	 * Namespace.
	 *
	 * @var string
	 */
	protected $namespace = 'wp-composer/v1';

	/**
	 * Rest Base.
	 *
	 * @var string
	 */
	protected $rest_base = 'builder';

	/**
	 * Constructor.
	 */
	public function __construct() {
		add_action( 'rest_api_init', [ $this, 'register_routes' ] );
	}

	/**
	 * Register Routes.
	 */
	public function register_routes() {
		register_rest_route( $this->namespace, '/' . $this->rest_base . '/(?P<id>[\d]+)', [
			[
				'methods'             => \WP_REST_Server::READABLE,
				'callback'            => [ $this, 'get_item' ],
				'permission_callback' => [ $this, 'get_item_permissions_check' ],
			],
			[
				'methods'             => \WP_REST_Server::EDITABLE,
				'callback'            => [ $this, 'update_item' ],
				'permission_callback' => [ $this, 'update_item_permissions_check' ],
			],
		] );

		register_rest_route( $this->namespace, '/' . $this->rest_base . '/config', [
			'methods'             => \WP_REST_Server::READABLE,
			'callback'            => [ $this, 'get_config' ],
			'permission_callback' => [ $this, 'get_config_permissions_check' ],
		] );
	}

	/**
	 * Get Item.
	 *
	 * @param \WP_REST_Request $request
	 * @return \WP_REST_Response
	 */
	public function get_item( $request ) {
		$post_id = $request['id'];
		$data = get_post_meta( $post_id, '_wp_composer_data', true );

		return rest_ensure_response( [
			'id'   => $post_id,
			'data' => is_array( $data ) ? $data : [],
		] );
	}

	/**
	 * Update Item.
	 *
	 * @param \WP_REST_Request $request
	 * @return \WP_REST_Response
	 */
	public function update_item( $request ) {
		$post_id = $request['id'];
		$data    = $request->get_param( 'data' );

		update_post_meta( $post_id, '_wp_composer_data', $data );

		return rest_ensure_response( [
			'success' => true,
		] );
	}

	/**
	 * Get Config.
	 *
	 * @return \WP_REST_Response
	 */
	public function get_config() {
		$widgets    = wp_composer()->widgets_manager->get_widgets();
		$categories = wp_composer()->categories_manager->get_categories();
		
		$widgets_config = [];
		foreach ( $widgets as $widget ) {
			$widgets_config[] = $widget->get_config();
		}

		return rest_ensure_response( [
			'widgets'    => $widgets_config,
			'categories' => $categories,
		] );
	}

	/**
	 * Permissions Check.
	 */
	public function get_item_permissions_check( $request ) {
		return current_user_can( 'edit_post', $request['id'] );
	}

	/**
	 * Permissions Check.
	 */
	public function update_item_permissions_check( $request ) {
		return current_user_can( 'edit_post', $request['id'] );
	}

	/**
	 * Permissions Check.
	 */
	public function get_config_permissions_check() {
		return current_user_can( 'edit_posts' );
	}
}
