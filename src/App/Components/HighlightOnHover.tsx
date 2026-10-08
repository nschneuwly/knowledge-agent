import type FeatureLayer from '@arcgis/core/layers/FeatureLayer'
import type MapView from '@arcgis/core/views/MapView'
import type { GraphicHit } from '@arcgis/core/views/types'
import { type FC, useEffect, useState } from 'react'
import '@esri/calcite-components/dist/components/calcite-label'
import '@esri/calcite-components/dist/components/calcite-checkbox'

interface HighlightOnHoverProps {
	view: MapView | null
	layer: FeatureLayer | null
}

const HighlightOnHover: FC<HighlightOnHoverProps> = ({ view, layer }) => {
	const [enabled, setEnabled] = useState(true)

	useEffect(() => {
		if (!view || !layer || !enabled) return

		let highlightHandle: { remove(): void } | null = null
		let hitTestPending = false
		const handlePointerMove = async (event: { x: number; y: number }) => {
			if (hitTestPending) return
			hitTestPending = true
			try {
				const response = await view.hitTest(event, { include: [layer] })
				const graphics = response.results
					.filter((r): r is GraphicHit => r.type === 'graphic')
					.map(r => r.graphic)
				const lv = await view.whenLayerView(layer)
				highlightHandle?.remove()
				highlightHandle = graphics.length
					? lv.highlight(graphics, { name: 'hover' })
					: null
			} finally {
				hitTestPending = false
			}
		}
		const handle = view.on('pointer-move', handlePointerMove)

		return () => {
			handle.remove()
			highlightHandle?.remove()
		}
	}, [view, layer, enabled])

	return (
		<></>
	)
}

export default HighlightOnHover
