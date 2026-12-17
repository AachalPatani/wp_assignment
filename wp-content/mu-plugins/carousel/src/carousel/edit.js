import { __, sprintf } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	Button,
	Notice,
	PanelBody,
	RangeControl,
	TextareaControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import { useState } from '@wordpress/element';
import './editor.scss';
import {
	addSlide,
	updateSlide,
	removeSlide,
	reorderSlides,
	isSlideEmpty,
	extractMediaData,
} from './utils';

export default function Edit( { attributes, setAttributes } ) {
	const blockProps = useBlockProps( {
		className: 'devtask-carousel-editor',
	} );
	const {
		slides = [],
		autoplay,
		autoplaySpeed,
		showArrows,
		showDots,
		slidesDesktop,
		slidesTablet,
		slidesMobile,
	} = attributes;

	// Active drag-and-drop reorder state: { from, over } or null.
	const [ dragState, setDragState ] = useState( null );
	// Slide index awaiting inline delete confirmation for non-empty slides.
	const [ confirmIndex, setConfirmIndex ] = useState( null );

	const handleAddSlide = () => {
		setAttributes( { slides: addSlide( slides ) } );
	};

	const handleUpdateSlide = ( index, fieldOrPatch, value ) => {
		setAttributes( {
			slides: updateSlide( slides, index, fieldOrPatch, value ),
		} );
	};

	const handleRemoveSlide = ( index ) => {
		setAttributes( { slides: removeSlide( slides, index ) } );
		setConfirmIndex( null );
	};

	const requestRemoveSlide = ( index ) => {
		if ( isSlideEmpty( slides[ index ] ) ) {
			handleRemoveSlide( index );
			return;
		}
		setConfirmIndex( index );
	};

	const handleReorder = ( from, to ) => {
		const nextSlides = reorderSlides( slides, from, to );
		if ( nextSlides === slides ) {
			return;
		}
		setAttributes( { slides: nextSlides } );
		setConfirmIndex( null );
	};

	const moveSlide = ( index, direction ) => {
		handleReorder( index, index + direction );
	};

	const handlePointerDown = ( event, index ) => {
		if ( event.button !== 0 ) {
			return;
		}
		// Keep pointermove/pointerup routed to the drag handle even if the cursor leaves it.
		event.currentTarget.setPointerCapture( event.pointerId );
		setDragState( { from: index, over: index } );
	};

	const handlePointerMove = ( event ) => {
		if ( ! dragState ) {
			return;
		}
		const container = event.currentTarget.closest(
			'.devtask-carousel-editor'
		);
		if ( ! container ) {
			return;
		}
		const items = container.querySelectorAll(
			'.devtask-carousel-editor__slide'
		);

		// Determine target drop index from pointer Y relative to each slide card.
		let over = 0;
		items.forEach( ( item, i ) => {
			if ( event.clientY >= item.getBoundingClientRect().top ) {
				over = i;
			}
		} );

		if ( over !== dragState.over ) {
			setDragState( { ...dragState, over } );
		}
	};

	const handlePointerUp = () => {
		if ( ! dragState ) {
			return;
		}
		handleReorder( dragState.from, dragState.over );
		setDragState( null );
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Carousel Settings', 'carousel' ) }>
					<ToggleControl
						label={ __( 'Autoplay', 'carousel' ) }
						help={ __(
							'Automatically advances slides. Pauses on hover, focus, and reduced motion.',
							'carousel'
						) }
						checked={ Boolean( autoplay ) }
						onChange={ ( value ) =>
							setAttributes( { autoplay: value } )
						}
					/>
					<RangeControl
						label={ __( 'Autoplay speed (ms)', 'carousel' ) }
						value={ autoplaySpeed }
						onChange={ ( value ) =>
							setAttributes( { autoplaySpeed: value } )
						}
						min={ 1000 }
						max={ 15000 }
						step={ 500 }
						disabled={ ! autoplay }
					/>
					<ToggleControl
						label={ __( 'Show arrows', 'carousel' ) }
						checked={ Boolean( showArrows ) }
						onChange={ ( value ) =>
							setAttributes( { showArrows: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Show dots', 'carousel' ) }
						checked={ Boolean( showDots ) }
						onChange={ ( value ) =>
							setAttributes( { showDots: value } )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Slides Visible', 'carousel' ) }
					initialOpen={ true }
				>
					<RangeControl
						label={ __( 'Desktop (≥ 1024px)', 'carousel' ) }
						value={ slidesDesktop }
						onChange={ ( value ) =>
							setAttributes( { slidesDesktop: value } )
						}
						min={ 1 }
						max={ 6 }
						step={ 1 }
					/>
					<RangeControl
						label={ __( 'Tablet (768px – 1023px)', 'carousel' ) }
						value={ slidesTablet }
						onChange={ ( value ) =>
							setAttributes( { slidesTablet: value } )
						}
						min={ 1 }
						max={ 4 }
						step={ 1 }
					/>
					<RangeControl
						label={ __( 'Mobile (< 768px)', 'carousel' ) }
						value={ slidesMobile }
						onChange={ ( value ) =>
							setAttributes( { slidesMobile: value } )
						}
						min={ 1 }
						max={ 3 }
						step={ 1 }
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<div className="devtask-carousel-editor__header">
					<div>
						<h2 className="devtask-carousel-editor__title">
							{ __( 'Carousel Slides', 'carousel' ) }
						</h2>
						<p className="devtask-carousel-editor__meta">
							{ sprintf(
								/* translators: 1: slide count, 2: desktop visible, 3: tablet visible, 4: mobile visible */
								__(
									'%1$d slide(s) · Visible: %2$d desktop / %3$d tablet / %4$d mobile',
									'carousel'
								),
								slides.length,
								slidesDesktop,
								slidesTablet,
								slidesMobile
							) }
						</p>
					</div>
					<Button variant="primary" onClick={ handleAddSlide }>
						{ __( 'Add Slide', 'carousel' ) }
					</Button>
				</div>

				{ slides.length === 0 && (
					<div className="devtask-carousel-editor__empty">
						<p>
							{ __(
								'No slides added yet. Click "Add Slide" to create your first slide.',
								'carousel'
							) }
						</p>
					</div>
				) }

				{ slides.map( ( slide, index ) => (
					<div
						key={ index }
						className={
							'devtask-carousel-editor__slide' +
							( dragState && dragState.from === index
								? ' is-drag-source'
								: '' ) +
							( dragState &&
							dragState.over === index &&
							dragState.from !== index
								? ' is-over'
								: '' )
						}
					>
						<div className="devtask-carousel-editor__actions">
							<button
								type="button"
								className={
									'devtask-carousel-editor__drag-handle' +
									( dragState && dragState.from === index
										? ' is-active'
										: '' )
								}
								onMouseDown={ ( event ) => {
									// Prevent the editor block wrapper from intercepting the drag gesture.
									event.preventDefault();
									event.stopPropagation();
								} }
								onPointerDown={ ( event ) =>
									handlePointerDown( event, index )
								}
								onPointerMove={ handlePointerMove }
								onPointerUp={ handlePointerUp }
								onPointerCancel={ () => setDragState( null ) }
								title={ __( 'Drag to reorder', 'carousel' ) }
								tabIndex={ -1 }
								aria-hidden="true"
							>
								⋮⋮
							</button>
							<span className="devtask-carousel-editor__slide-label">
								{ sprintf(
									/* translators: %d: 1-based slide index */
									__( 'Slide %d', 'carousel' ),
									index + 1
								) }
							</span>
							<Button
								variant="secondary"
								size="small"
								onClick={ () => moveSlide( index, -1 ) }
								disabled={ index === 0 }
							>
								{ __( 'Move up', 'carousel' ) }
							</Button>
							<Button
								variant="secondary"
								size="small"
								onClick={ () => moveSlide( index, 1 ) }
								disabled={ index === slides.length - 1 }
							>
								{ __( 'Move down', 'carousel' ) }
							</Button>
							{ confirmIndex === index ? (
								<>
									<Button
										variant="primary"
										size="small"
										isDestructive
										onClick={ () =>
											handleRemoveSlide( index )
										}
									>
										{ __( 'Confirm delete', 'carousel' ) }
									</Button>
									<Button
										variant="secondary"
										size="small"
										onClick={ () =>
											setConfirmIndex( null )
										}
									>
										{ __( 'Cancel', 'carousel' ) }
									</Button>
								</>
							) : (
								<Button
									variant="secondary"
									size="small"
									isDestructive
									onClick={ () =>
										requestRemoveSlide( index )
									}
								>
									{ __( 'Delete', 'carousel' ) }
								</Button>
							) }
						</div>

						<div className="devtask-carousel-editor__body">
							<div className="devtask-carousel-editor__media">
								{ slide.imageUrl ? (
									<div className="devtask-carousel-editor__preview">
										<img
											src={ slide.imageUrl }
											alt={ slide.imageAlt || '' }
										/>
									</div>
								) : (
									<div className="devtask-carousel-editor__placeholder">
										{ __(
											'No image selected',
											'carousel'
										) }
									</div>
								) }

								<MediaUploadCheck
									fallback={
										<Notice
											status="warning"
											isDismissible={ false }
										>
											{ __(
												'You do not have permission to upload media.',
												'carousel'
											) }
										</Notice>
									}
								>
									<div className="devtask-carousel-editor__media-buttons">
										<MediaUpload
											onSelect={ ( media ) =>
												handleUpdateSlide(
													index,
													extractMediaData( media )
												)
											}
											allowedTypes={ [ 'image' ] }
											value={ slide.imageId || undefined }
											render={ ( { open } ) => (
												<Button
													variant="secondary"
													onClick={ open }
												>
													{ slide.imageUrl
														? __(
																'Replace image',
																'carousel'
															)
														: __(
																'Select image',
																'carousel'
															) }
												</Button>
											) }
										/>
										{ slide.imageUrl && (
											<Button
												variant="link"
												isDestructive
												onClick={ () =>
													handleUpdateSlide( index, {
														imageId: 0,
														imageUrl: '',
														imageAlt: '',
													} )
												}
											>
												{ __(
													'Remove image',
													'carousel'
												) }
											</Button>
										) }
									</div>
								</MediaUploadCheck>

								{ ( slide.imageId > 0 || slide.imageUrl ) && (
									<TextControl
										label={ __( 'Alt text', 'carousel' ) }
										value={ slide.imageAlt || '' }
										onChange={ ( value ) =>
											handleUpdateSlide(
												index,
												'imageAlt',
												value
											)
										}
										help={ __(
											'Describe the image for screen readers. Leave empty if decorative.',
											'carousel'
										) }
									/>
								) }
							</div>

							<div className="devtask-carousel-editor__fields">
								<TextControl
									label={ __( 'Heading', 'carousel' ) }
									value={ slide.heading || '' }
									onChange={ ( value ) =>
										handleUpdateSlide(
											index,
											'heading',
											value
										)
									}
									placeholder={ __(
										'Enter slide heading…',
										'carousel'
									) }
								/>
								<TextareaControl
									label={ __( 'Short text', 'carousel' ) }
									value={ slide.text || '' }
									onChange={ ( value ) =>
										handleUpdateSlide(
											index,
											'text',
											value
										)
									}
									placeholder={ __(
										'Enter a short description…',
										'carousel'
									) }
									rows={ 3 }
								/>
								<div className="devtask-carousel-editor__button-fields">
									<TextControl
										label={ __(
											'Button label (optional)',
											'carousel'
										) }
										value={ slide.buttonText || '' }
										onChange={ ( value ) =>
											handleUpdateSlide(
												index,
												'buttonText',
												value
											)
										}
										placeholder={ __(
											'e.g. Learn more',
											'carousel'
										) }
									/>
									<TextControl
										type="url"
										label={ __(
											'Button URL (optional)',
											'carousel'
										) }
										value={ slide.buttonUrl || '' }
										onChange={ ( value ) =>
											handleUpdateSlide(
												index,
												'buttonUrl',
												value
											)
										}
										placeholder="https://example.com"
									/>
								</div>
								{ Boolean( slide.buttonUrl ) && (
									<ToggleControl
										label={ __(
											'Open link in new tab',
											'carousel'
										) }
										checked={ Boolean(
											slide.buttonNewTab
										) }
										onChange={ ( value ) =>
											handleUpdateSlide(
												index,
												'buttonNewTab',
												value
											)
										}
									/>
								) }
							</div>
						</div>
					</div>
				) ) }

				{ slides.length > 0 && (
					<div className="devtask-carousel-editor__footer">
						<Button variant="primary" onClick={ handleAddSlide }>
							{ __( 'Add Slide', 'carousel' ) }
						</Button>
					</div>
				) }
			</div>
		</>
	);
}
