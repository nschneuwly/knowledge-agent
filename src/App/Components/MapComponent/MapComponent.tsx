import { type FC, useEffect, useId, useRef, useState } from 'react'
import './MapComponent.scss'
import '@arcgis/core/assets/esri/themes/light/main.css'
import FeatureLayer from '@arcgis/core/layers/FeatureLayer'
import PortalItem from '@arcgis/core/portal/PortalItem'
import useAppStore from '../../Store/AppStore'
import '@arcgis/map-components/components/arcgis-map'
import HighlightOnHover from '../HighlightOnHover'
import '@arcgis/map-components/components/arcgis-zoom'
import '@arcgis/map-components/components/arcgis-scale-bar'
import '@arcgis/map-components/components/arcgis-legend'
import '@esri/calcite-components/components/calcite-button'

const EXTRA_LAYER_ITEM_ID = 'da8d7e7fbf82438c9e701ee66da2a455'

interface MapComponentProps {
	onShowCode: () => void
}

const MapComponent: FC<MapComponentProps> = ({ onShowCode }) => {
	const mapRef = useRef<HTMLArcgisMapElement>(null)
	const setView = useAppStore(state => state.setView)
	const view = useAppStore(state => state.view)
	const [viewReady, setViewReady] = useState(false)
	const mapId = useId()
	const [plzLayer, setPlzLayer] = useState<FeatureLayer | null>(null)

	useEffect(() => {
		if (!viewReady || !mapRef.current) return
		mapRef.current.view.highlights = [
			{ name: 'click', color: 'orange' },
			{ name: 'hover', color: 'purple' },
		]
		mapRef.current.view.container?.style.setProperty('--esri-view-outline', 'none')
		const shadow = mapRef.current.shadowRoot
		const style = document.createElement('style')
		style.textContent = '.esri-view .esri-view-surface:focus::after { outline: none !important; }'
		shadow?.appendChild(style)
		setView(mapRef.current.view)

		let cancelled = false
		const map = mapRef.current.view.map

		return () => {
			cancelled = true
			style.remove()
		}
	}, [viewReady, setView])

	return (
		<arcgis-map
			ref={mapRef}
			itemId={'79b118211fba47748b407b2afe109220'}
			onarcgisViewReadyChange={() => {
				if (!mapRef.current) return
				setViewReady(true)
			}}
			id={mapId}
		>
			
			<HighlightOnHover view={view} layer={plzLayer} />
			<arcgis-zoom slot="bottom-right"></arcgis-zoom>
			<arcgis-scale-bar slot="bottom-left"></arcgis-scale-bar>
			<calcite-button
				slot="top-right"
				icon-start="code"
				appearance="outline-fill"
				onClick={onShowCode}
			></calcite-button>
			<arcgis-legend slot="top-left"></arcgis-legend>
		</arcgis-map>
	)
}

export default MapComponent
