<?php
/**
 * Plugin Name:       Carousel
 * Description:       Accessible, responsive Gutenberg carousel block with PHP rendering and vanilla JS frontend.
 * Version:           0.1.0
 * Requires at least: 6.8
 * Requires PHP:      7.4
 * Author:            DevTask
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       carousel
 *
 * @package Devtask
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the block(s) metadata from `blocks-manifest.php` and registers the block type(s).
 */
function devtask_carousel_block_init() {
	wp_register_block_types_from_metadata_collection( __DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php' );
}
add_action( 'init', 'devtask_carousel_block_init' );
