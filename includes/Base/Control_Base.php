<?php
namespace WP_Composer\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Control Base Class.
 */
abstract class Control_Base {

	/**
	 * Get Type.
	 *
	 * @return string
	 */
	abstract public function get_type();

	/**
	 * Enqueue Assets.
	 */
	public function enqueue() {
		// Enqueue scripts/styles for the control.
	}

	/**
	 * Get Default Settings.
	 *
	 * @return array
	 */
	public function get_default_settings() {
		return [];
	}

	/**
	 * Render Control.
	 *
	 * @param array $args
	 */
	public function render( $args ) {
		// Render control UI (for non-JS controls, though most will be JS-based).
	}
}
