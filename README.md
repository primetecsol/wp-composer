# WP Composer

WP Composer is a modern, extendable drag-and-drop page builder for WordPress. It provides an admin-side React builder UI and a PHP rendering layer for the frontend.

## Requirements

- WordPress 6.0+
- PHP 8.0+
- Node.js 18+ (only for development/building assets)

## Install

1. Copy this folder to:
   - `wp-content/plugins/wp-composer/`
2. Activate **WP Composer** in **WP Admin → Plugins**.

## Usage

- Open any **Post** or **Page** in the WordPress editor.
- Click **Edit with WP Composer**.
- The builder opens at:
  - `wp-admin/admin.php?page=wp-composer-builder&post_id=<ID>`

## Build (Frontend Assets)

The plugin loads built assets from:

- `dist/assets/builder.js`
- `dist/assets/index.css`

If you change anything in `src/`, rebuild assets:

```bash
cd wp-content/plugins/wp-composer
npm install
npm run build
```

Notes:
- `npm run dev` starts Vite, but the plugin currently enqueues `dist/` assets (not the Vite dev server).

## Project Structure

- `wp-composer.php`: Plugin bootstrap, admin pages, builder asset enqueue.
- `includes/`: PHP side (managers, widgets, REST API, frontend renderer).
- `src/`: React builder UI and controls (TypeScript).
- `dist/`: Built assets consumed by WordPress.

## Extending

### Add a Widget

1. Create a widget class in `includes/Widgets/` extending `WP_Composer\Base\Widget_Base`.
2. Register it via the widgets manager (or hook):
   - Action: `wp_composer/widgets/register`

Example:

```php
add_action( 'wp_composer/widgets/register', function( $widgets_manager ) {
	$widgets_manager->register( new \WP_Composer\Widgets\My_Widget() );
} );
```

### Add Controls

Use control type constants from `WP_Composer\Managers\Controls_Manager`, for example:

```php
$this->add_control( 'title', [
	'label' => __( 'Title', 'wp-composer' ),
	'type'  => \WP_Composer\Managers\Controls_Manager::TEXT,
] );
```

### Group Controls into Sections (Tabs)

Controls can be grouped into sections and shown in the settings panel tabs:

```php
$this->start_controls_section(
	'content_section',
	[
		'label' => __( 'Content', 'wp-composer' ),
		'tab'   => \WP_Composer\Managers\Controls_Manager::TAB_CONTENT,
	]
);

$this->add_control( 'title', [
	'label' => __( 'Title', 'wp-composer' ),
	'type'  => \WP_Composer\Managers\Controls_Manager::TEXT,
] );

$this->end_controls_section();
```

### WordPress Media Picker (Images)

Image/background image selection in the builder uses the WordPress Media Library (`wp.media`). The builder enqueues media scripts via `wp_enqueue_media()` when loading the builder.

## REST API

WP Composer exposes endpoints under:

- `/wp-json/wp-composer/v1`

The builder receives `restUrl` and `nonce` via `wp_localize_script`.

