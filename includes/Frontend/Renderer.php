<?php
namespace WP_Composer\Frontend;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Frontend Renderer.
 */
class Renderer {

	/**
	 * Constructor.
	 */
	public function __construct() {
		add_filter( 'the_content', [ $this, 'render_content' ], 99 );
		add_action( 'wp_enqueue_scripts', [ $this, 'enqueue_assets' ] );
	}

	/**
	 * Enqueue Assets.
	 */
	public function enqueue_assets() {
		if ( ! $this->is_built_with_composer() ) {
			return;
		}

		wp_enqueue_style( 'wp-composer-frontend', WP_COMPOSER_ASSETS_URL . 'index.css', [], WP_COMPOSER_VERSION );
		wp_enqueue_script( 'wp-composer-frontend', WP_COMPOSER_ASSETS_URL . 'frontend.js', [], WP_COMPOSER_VERSION, true );
	}

	/**
	 * Check if post is built with WP Composer.
	 *
	 * @return bool
	 */
	private function is_built_with_composer() {
		$post_id = get_the_ID();
		if ( ! $post_id ) {
			return false;
		}
		$data = get_post_meta( $post_id, '_wp_composer_data', true );
		return ! empty( $data );
	}

	/**
	 * Render Content.
	 *
	 * @param string $content
	 * @return string
	 */
	public function render_content( $content ) {
		if ( ! $this->is_built_with_composer() ) {
			return $content;
		}

		$data = get_post_meta( get_the_ID(), '_wp_composer_data', true );
		
		ob_start();
		echo '<div class="wp-composer-wrapper">';
		$this->render_widgets( $data );
		echo '</div>';
		return ob_get_clean();
	}

	/**
	 * Render Widgets (Recursive).
	 *
	 * @param array $widgets
	 */
	public function render_widgets( $widgets ) {
		if ( ! is_array( $widgets ) ) {
			return;
		}

		foreach ( $widgets as $widget_data ) {
			$widget_type = isset( $widget_data['type'] ) ? $widget_data['type'] : '';
			$settings    = isset( $widget_data['settings'] ) ? $widget_data['settings'] : [];
			$children    = isset( $widget_data['children'] ) ? $widget_data['children'] : [];

			$widget_instance = wp_composer()->widgets_manager->get_widget( $widget_type );

			if ( $widget_instance ) {
				// Inject children rendering for layout widgets
				if ( ! empty( $children ) ) {
					// Layout widgets like Section/Column need to know how to render their inner content
					$widget_instance->render( $settings, $children, $this );
				} else {
					$widget_instance->render( $settings );
				}
			}
		}
	}
}
