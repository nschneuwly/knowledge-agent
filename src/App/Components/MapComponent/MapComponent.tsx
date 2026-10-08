import { type FC, useEffect, useId, useRef, useState } from 'react'
import './MapComponent.scss'
import '@arcgis/core/assets/esri/themes/dark/main.css'
import FeatureLayer from '@arcgis/core/layers/FeatureLayer'
import PortalItem from '@arcgis/core/portal/PortalItem'
import useAppStore from '../../Store/AppStore'
import '@arcgis/map-components/components/arcgis-map'
import HighlightOnHover from '../HighlightOnHover'
import '@arcgis/map-components/components/arcgis-zoom'
import '@arcgis/map-components/components/arcgis-scale-bar'

const EXTRA_LAYER_ITEM_ID = 'da8d7e7fbf82438c9e701ee66da2a455'

const MapComponent: FC = () => {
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
		setView(mapRef.current.view)

		let cancelled = false
		const map = mapRef.current.view.map

		return () => {
			cancelled = true
		}
	}, [viewReady, setView])

	return (
		<arcgis-map
			ref={mapRef}
			itemId={'d026b09c72304cd8a1872ccf7be095e0'}
			onarcgisViewReadyChange={() => {
				if (!mapRef.current) return
				setViewReady(true)
			}}
			id={mapId}
		>
			
			<HighlightOnHover view={view} layer={plzLayer} />
			<arcgis-zoom slot="bottom-right"></arcgis-zoom>
			<arcgis-scale-bar slot="bottom-left"></arcgis-scale-bar>
		</arcgis-map>
	)
}

export default MapComponent
