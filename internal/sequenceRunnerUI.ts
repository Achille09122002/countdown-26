import type { SequenceRunner, Sequence } from "./sequenceRunner.ts"

export function initMenu(sequencePlayer: SequenceRunner) {

    const menu = document.getElementById("menu")!

    document.querySelectorAll("[data-toggle-menu]").forEach(el => el.addEventListener("click", () => {
        menu.classList.toggle("hidden")
    }))

    // on li with class author click filter the sequence
    menu.addEventListener("click", (e) => {
        const target = e.target as HTMLElement
        if (target.classList.contains("author")) {

            menu.classList.toggle("hidden")
            const filter = target.getAttribute("author-name")

            sequencePlayer.setFilter(filter === "random" || filter === null ? undefined : filter)
            sequencePlayer.restart()

            showFilter()
        }
    })

    function showFilter() {

        // if current author highlight the li
        document
            .querySelectorAll(".author")
            .forEach((link) =>
                link.classList.toggle(
                    "selected",
                    link.getAttribute("author-name") === sequencePlayer.currentFilter ||
                    (link.getAttribute("author-name") === "random" && sequencePlayer.currentFilter === undefined)
                )
            )
    }

    // Fill menu
    const authorNames = [...new Set(sequencePlayer.sequences.map((item) => item.author))].sort()

    const liElements = authorNames.map(
        (name) => `<li class="author link" author-name="${name}">${name}</li>`
    )

    const authorList = document.getElementById("authorList")!
    authorList.innerHTML = `<ul><li class="author link selected" author-name="random">Random</li>${liElements.join("")}</ul>`

    showFilter()
}


let transition: ReturnType<typeof setTimeout> | undefined
export function initTransitionUI(sequencePlayer: SequenceRunner) {

    const authorName = document.getElementById("authorName")!
    sequencePlayer.addEventListener("sequencechanged", (e) => {

        const { detail } = e as CustomEvent<Sequence>

        if (sequencePlayer.currentFilter === undefined) {
            authorName.innerHTML = detail.author
            authorName.style.opacity = "1"
        } else {
            authorName.innerHTML = ""
            authorName.style.opacity = "0"
        }

        //set timeout to fade out authorName
        clearTimeout(transition)

        transition = setTimeout(() => {
            authorName.style.opacity = "0"
        }, 3000)
    })
}
