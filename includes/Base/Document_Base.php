<?php
namespace WP_Composer\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Document Base Class.
 */
abstract class Document_Base {

	/**
	 * Post ID.
	 *
	 * @var int
	 */
	protected $post_id;

	/**
	 * Constructor.
	 *
	 * @param int $post_id
	 */
	public function __construct( $post_id ) {
		$this->post_id = $post_id;
	}

	/**
	 * Get Post ID.
	 *
	 * @return int
	 */
	public function get_post_id() {
		return $this->post_id;
	}

	/**
	 * Get Data.
	 *
	 * @return array
	 */
	public function get_data() {
		$data = get_post_meta( $this->post_id, '_wp_composer_data', true );
		return is_array( $data ) ? $data : [];
	}

	/**
	 * Save Data.
	 *
	 * @param array $data
	 */
	public function save_data( $data ) {
		update_post_meta( $this->post_id, '_wp_composer_data', $data );
	}
}
