import "./main.css"
import { SequenceRunner, type SketchInfo, type Sequence } from "./sequenceRunner.ts"
import { initMenu, initTransitionUI } from "./sequenceRunnerUI.ts"

// Every sketches/<name>/package.json with a "sequence" block is part of the sequence.
// Picked up automatically, also when added while the dev server runs.
const packageFiles = import.meta.glob<{ sequence?: SketchInfo }>("../sketches/*/package.json", { eager: true, import: "default" })

const allSequences = Object.entries(packageFiles).flatMap(([path, pkg]) => {
	if (!pkg.sequence)
		return []
	const url = path.replace(/^\.\.\//, "").replace(/package\.json$/, "") // "sketches/<name>/"
	return [{ url, info: pkg.sequence }]
})

const isDisabled = (info: SketchInfo) => info.disabled === true || info.disabled === "true"

let enabled = allSequences.filter(s => !isDisabled(s.info))
if (enabled.length === 0) {
	console.warn("No enabled sketches found, falling back to disabled ones (e.g. samples).")
	enabled = allSequences
}

const sequenceData: Sequence[] = enabled.map(({ url, info }) => {
	const content = String(info.content)
	let nextNum = Number.parseInt(content) - 1
	if (nextNum < 0)
		nextNum = 3
	return {
		url,
		content,
		nextContent: nextNum.toString(),
		author: info.author ?? "unknown",
		count: 0,
	}
})

const runner = new SequenceRunner(sequenceData, "3")

initMenu(runner)
initTransitionUI(runner)

runner.restart()
