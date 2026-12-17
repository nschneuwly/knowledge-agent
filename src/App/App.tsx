import { type FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import './App.scss'
import AppErrorComponent from './Components/AppErrorComponent'
import CodeDialog from './Components/CodeDialog'
import HookDemo from './Components/HookDemo'
import MapComponent from './Components/MapComponent/MapComponent'
import ToggleLang from './Components/ToggleLang'
import useAppStore from './Store/AppStore'
import esriLogoUrl from '../../static/gnav-dist-esri-suisse-no-tm.svg'

import '@arcgis/map-components/components/arcgis-layer-list'
import '@esri/calcite-components/components/calcite-shell'
import '@esri/calcite-components/components/calcite-shell-panel'
import '@esri/calcite-components/components/calcite-navigation'
import '@esri/calcite-components/components/calcite-navigation-logo'
import '@esri/calcite-components/components/calcite-label'
import '@esri/calcite-components/components/calcite-notice'
import '@esri/calcite-components/components/calcite-button'

import "@arcgis/ai-components/components/arcgis-assistant";
import "@arcgis/ai-components/components/arcgis-assistant-agent";
import "@arcgis/ai-components/components/arcgis-assistant-data-exploration-agent";
import "@arcgis/ai-components/components/arcgis-assistant-knowledge-agent";
import { LangGraphAgent } from './LangGraphAssistant'

const App: FC = () => {
	const view = useAppStore(state => state.view)
	const { t } = useTranslation()
	const [codeOpen, setCodeOpen] = useState(false)

	return (
		<div className="app">
			<calcite-shell>
				<CodeDialog open={codeOpen} onClose={() => setCodeOpen(false)} />
				<MapComponent onShowCode={() => setCodeOpen(true)} />
				<calcite-navigation slot="header">
					<calcite-navigation-logo
						slot="logo"
						heading="ArcGIS Knowledge Agent"
					/>
					<div slot="content-end" className="app-navigation-logo">
						<img src={esriLogoUrl} alt="Esri Suisse" />
					</div>
					
				</calcite-navigation>
				
				<calcite-shell-panel slot="panel-end" resizable width="l" id="assistant-panel">
					<calcite-panel>
						<arcgis-assistant
							heading={t('knowledge-assistant-heading')}
							entry-message={t('knowledge-assistant-welcome')}
							suggestedPrompts={[t('knowledge-assistant-prompt')]}
						>
							<arcgis-assistant-knowledge-agent
								service-url="https://vsaz0084.esri-de.com/server/rest/services/Hosted/TestingKnowledgeGraph/KnowledgeGraphServer"
							/>
						</arcgis-assistant>
					</calcite-panel>
				</calcite-shell-panel>
			</calcite-shell>
			
			
		</div>
	)
}

export default App
