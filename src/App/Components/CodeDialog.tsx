import { type FC, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import '@arcgis/coding-components/components/arcgis-code-editor'
import '@esri/calcite-components/components/calcite-dialog'

const SNIPPET = `<arcgis-assistant
    heading="Knowledge-Assistent"
    entry-message="Stelle Fragen zu den Entitäten und Beziehungen im Knowledge Graph.">
    <arcgis-assistant-knowledge-agent
        service-url="https://vsaz0084.esri-de.com/server/rest/services/Hosted/TestingKnowledgeGraph/KnowledgeGraphServer"
    />
</arcgis-assistant>`

interface CodeDialogProps {
	open: boolean
	onClose: () => void
}

const CodeDialog: FC<CodeDialogProps> = ({ open, onClose }) => {
	const { t } = useTranslation()
	const dialogRef = useRef<HTMLCalciteDialogElement>(null)
	const editorRef = useRef<HTMLArcgisCodeEditorElement>(null)

	useEffect(() => {
		const codeEditor = editorRef.current
		const dialog = dialogRef.current
		if (!codeEditor || !dialog) return
		let disposed = false
		let cleanup: (() => void) | undefined

		customElements.whenDefined('arcgis-code-editor').then(async () => {
			codeEditor.editorOptions = { wordWrap: 'on', scrollBeyondLastLine: false }
			await codeEditor.componentOnReady()
			if (disposed) return
			const editor = codeEditor.editorInstance
			if (!editor) return
			const fitEditor = () => {
				codeEditor.style.height = `${editor.getContentHeight() + 10}px`
			}
			const sizeListener = editor.onDidContentSizeChange(
				(event: { contentHeightChanged: boolean }) => {
					if (event.contentHeightChanged) fitEditor()
				},
			)
			const onOpen = () => {
				editor.layout()
				fitEditor()
			}
			dialog.addEventListener('calciteDialogOpen', onOpen)
			fitEditor()
			cleanup = () => {
				sizeListener.dispose()
				dialog.removeEventListener('calciteDialogOpen', onOpen)
			}
		})

		return () => {
			disposed = true
			cleanup?.()
		}
	}, [])

	return (
		<calcite-dialog
			ref={dialogRef}
			slot="dialogs"
			modal
			fullscreen-disabled
			width="m"
			heading={t('show-code')}
			open={open}
			oncalciteDialogClose={onClose}
		>
			<arcgis-code-editor
				ref={editorRef}
				language="html"
				value={SNIPPET}
				style={{ display: 'block', boxSizing: 'border-box', height: '2rem' }}
			/>
		</calcite-dialog>
	)
}

export default CodeDialog
