<?php
/**
 * Plugin Name:       Accordion
 * Description:       Simple accessible Gutenberg accordion block.
 * Version:           0.1.0
 * Requires at least: 6.8
 * Requires PHP:      7.4
 * Author:            DevTask
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       accordion
 *
 * @package Devtask
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the devtask/accordion block from compiled build metadata.
 */
function devtask_accordion_block_init() {
	wp_register_block_types_from_metadata_collection( __DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php' );
}
add_action( 'init', 'devtask_accordion_block_init' );
