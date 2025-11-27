export interface Loop {
    stop(): void
}

export function createLoop(func: (deltaTime: number) => void): Loop {

    let lastTime = 0
    let handle: number | undefined = undefined
    function update(time: number) {

        handle = requestAnimationFrame(update)

        const deltaTime = (time - lastTime) / 1000

        func(deltaTime)

        lastTime = time
    }
    handle = requestAnimationFrame(update)

    function stop() {
        if (handle !== undefined)
            cancelAnimationFrame(handle)
        handle = undefined
    }

    return {
        stop,
    }
}
