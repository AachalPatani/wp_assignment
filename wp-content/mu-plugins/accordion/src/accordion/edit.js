import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	PlainText,
	RichText,
} from '@wordpress/block-editor';
import { Button, PanelBody, ToggleControl } from '@wordpress/components';
import './editor.scss';

export default function Edit( { attributes, setAttributes } ) {
	const blockProps = useBlockProps();
	const { items = [], allowMultiple = false, openFirst = true } = attributes;

	const addItem = () => {
		setAttributes( {
			items: [ ...items, { title: '', content: '' } ],
		} );
	};

	const updateItem = ( index, field, value ) => {
		const nextItems = items.map( ( item, i ) =>
			i === index ? { ...item, [ field ]: value } : item
		);
		setAttributes( { items: nextItems } );
	};

	const removeItem = ( index ) => {
		setAttributes( {
			items: items.filter( ( _, i ) => i !== index ),
		} );
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Accordion Settings', 'accordion' ) }>
					<ToggleControl
						label={ __( 'Allow multiple items open', 'accordion' ) }
						checked={ allowMultiple }
						onChange={ ( value ) =>
							setAttributes( { allowMultiple: value } )
						}
					/>
					<ToggleControl
						label={ __(
							'Open first item by default',
							'accordion'
						) }
						checked={ openFirst }
						onChange={ ( value ) =>
							setAttributes( { openFirst: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ items.length === 0 && (
					<p className="devtask-accordion__empty">
						{ __(
							'No accordion items yet. Click "Add Item" below to start.',
							'accordion'
						) }
					</p>
				) }

				{ items.map( ( item, index ) => (
					<div
						key={ index }
						className="devtask-accordion__editor-item"
					>
						<div className="devtask-accordion__editor-actions">
							<Button
								size="small"
								variant="tertiary"
								isDestructive
								onClick={ () => removeItem( index ) }
							>
								{ __( 'Remove', 'accordion' ) }
							</Button>
						</div>

						<PlainText
							value={ item.title || '' }
							onChange={ ( value ) =>
								updateItem( index, 'title', value )
							}
							placeholder={ __(
								'Accordion heading…',
								'accordion'
							) }
						/>

						<RichText
							tagName="div"
							value={ item.content || '' }
							onChange={ ( value ) =>
								updateItem( index, 'content', value )
							}
							placeholder={ __(
								'Accordion content…',
								'accordion'
							) }
						/>
					</div>
				) ) }

				<Button variant="primary" onClick={ addItem }>
					{ __( 'Add Item', 'accordion' ) }
				</Button>
			</div>
		</>
	);
}
