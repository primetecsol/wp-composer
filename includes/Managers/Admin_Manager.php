<?php
namespace WP_Composer\Managers;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Admin Manager.
 */
class Admin_Manager {

	/**
	 * Constructor.
	 */
	public function __construct() {
		add_action( 'edit_form_after_title', [ $this, 'render_edit_button' ] );
		add_action( 'admin_enqueue_scripts', [ $this, 'enqueue_admin_assets' ] );
	}

	/**
	 * Enqueue Admin Assets.
	 */
	public function enqueue_admin_assets() {
		$screen = get_current_screen();
		if ( ! $screen || ! in_array( $screen->post_type, [ 'post', 'page' ] ) ) {
			return;
		}

		wp_enqueue_style( 'wp-composer-admin', WP_COMPOSER_ASSETS_URL . 'admin.css', [], WP_COMPOSER_VERSION );
	}

	/**
	 * Render Edit Button.
	 *
	 * @param \WP_Post $post
	 */
	public function render_edit_button( $post ) {
		$url = admin_url( 'admin.php?page=wp-composer-builder&post_id=' . $post->ID );
		?>
		<div id="wp-composer-edit-button-container" style="margin: 20px 0;">
			<a href="<?php echo esc_url( $url ); ?>" class="button button-primary button-hero">
				<span class="dashicons dashicons-layout" style="vertical-align: middle; margin-right: 5px;"></span>
				<?php esc_html_e( 'Edit with WP Composer', 'wp-composer' ); ?>
			</a>
		</div>
		<?php
	}
}
