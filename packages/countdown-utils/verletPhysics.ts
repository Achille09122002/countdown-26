import { dist, lerp, map } from "countdown-engine/math"

export const VerletMode = {
    Push: "push",
    Pull: "pull",
    PushAndPull: "push_and_pull"
} as const

export type VerletModeType = typeof VerletMode[keyof typeof VerletMode]

export interface Body {
    positionX: number
    positionY: number
    lastPositionX?: number
    lastPositionY?: number
    accelerationX: number
    accelerationY: number
    isFixed: boolean
    drag: number
    radius: number
}

export interface Link {
    mode: VerletModeType
    bodyA: Body
    bodyB: Body
    stiffness: number
    distance: number
}

export interface BodyOptions {
    positionX?: number
    positionY?: number
    drag?: number
    isFixed?: boolean
    radius?: number
}

export interface LinkOptions {
    bodyA: Body
    bodyB: Body
    /** Rest length. Defaults to the current distance between the bodies */
    distance?: number
    mode?: VerletModeType
    /** 0..1 */
    stiffness?: number
}

export interface ChainOptions {
    startPositionX: number
    startPositionY: number
    endPositionX: number
    endPositionY: number
    elementCount: number
    bodyOptions?: BodyOptions
    linkOptions?: Omit<LinkOptions, "bodyA" | "bodyB">
}

export interface Bounds {
    left?: number
    right?: number
    top?: number
    bottom?: number
}

export class VerletPhysics {

    links: Link[] = []
    bodies: Body[] = []
    iterations = 16
    gravityX = 0
    gravityY = 0
    bounds: Bounds | undefined

    createChain({ startPositionX, startPositionY, endPositionX, endPositionY, elementCount, bodyOptions, linkOptions }: ChainOptions) {

        const bodies: Body[] = []
        const links: Link[] = []
        for (let i = 0; i < elementCount; i++) {

            const t = map(i, 0, elementCount - 1, 0, 1)
            const x = lerp(startPositionX, endPositionX, t)
            const y = lerp(startPositionY, endPositionY, t)
            const b = this.createBody({
                ...bodyOptions,
                positionX: x,
                positionY: y,
            })

            bodies.push(b)

            if (i > 0) {
                const link = this.createLink({
                    ...linkOptions,
                    bodyA: bodies[i - 1],
                    bodyB: bodies[i]
                })
                links.push(link)
            }
        }
        return {
            bodies,
            links
        }
    }

    createLink({ bodyA, bodyB, distance, mode, stiffness }: LinkOptions): Link {

        const link: Link = {
            mode: mode || VerletMode.PushAndPull,
            bodyA,
            bodyB,
            stiffness: stiffness || 0.01,
            distance: distance ? distance : dist(bodyA.positionX, bodyA.positionY, bodyB.positionX, bodyB.positionY)
        }
        this.links.push(link)
        return link
    }

    destroyLink(link: Link) {

        const id = this.links.indexOf(link)
        if (id === -1) {
            console.warn("can't destroy link", link, " because it is not part of the physics engine anymore. Possibly it was destroyed earlier.")
            return
        }
        this.links.splice(id, 1)
    }

    createBody({ positionX, positionY, drag, isFixed, radius }: BodyOptions = {}): Body {

        const body: Body = {
            positionX: positionX ?? 0,
            positionY: positionY ?? 0,
            accelerationX: 0,
            accelerationY: 0,
            isFixed: isFixed ?? false,
            drag: drag ?? 0,
            radius: radius ?? 0
        }
        this.bodies.push(body)
        return body
    }

    destroyBody(body: Body) {

        const id = this.bodies.indexOf(body)
        if (id === -1) {
            console.warn("can't destroy body", body, " because it is not part of the physics engine anymore. Possibly it was destroyed earlier.")
            return
        }
        this.bodies.splice(id, 1)
    }

    /** @param dt delta time in seconds */
    update(dt: number) {

        dt = Math.min(1 / 30, dt)

        const dtSqr = dt * dt
        for (const body of this.bodies) {

            const dragMulti = Math.exp(-dt * body.drag)

            if (!body.isFixed) {

                const lastPositionX = body.lastPositionX ?? body.positionX
                const lastPositionY = body.lastPositionY ?? body.positionY

                body.accelerationX += this.gravityX
                body.accelerationY += this.gravityY

                const newPosX = body.positionX + ((body.positionX - lastPositionX) * dragMulti + body.accelerationX * dtSqr)
                const newPosY = body.positionY + ((body.positionY - lastPositionY) * dragMulti + body.accelerationY * dtSqr)

                body.lastPositionX = body.positionX
                body.lastPositionY = body.positionY
                body.positionX = newPosX
                body.positionY = newPosY
            }
            else {

                body.lastPositionX = body.positionX
                body.lastPositionY = body.positionY
            }

            body.accelerationX = 0
            body.accelerationY = 0
        }

        for (let i = 0; i < this.iterations; i++) {

            for (const link of this.links) {
                if (link.bodyA.isFixed && link.bodyB.isFixed) {
                    continue
                }
                const diffX = link.bodyB.positionX - link.bodyA.positionX
                const diffY = link.bodyB.positionY - link.bodyA.positionY
                const distance = Math.max(0.00001, dist(diffX, diffY, 0, 0))
                let offsetOnLine = (link.distance - distance) / distance * link.stiffness
                if (link.mode === VerletMode.Push)
                    offsetOnLine = Math.max(offsetOnLine, 0)
                if (link.mode === VerletMode.Pull)
                    offsetOnLine = Math.min(offsetOnLine, 0)

                const offsetX = diffX * offsetOnLine
                const offsetY = diffY * offsetOnLine
                if (!link.bodyA.isFixed && !link.bodyB.isFixed) {
                    link.bodyA.positionX -= offsetX * 0.5
                    link.bodyA.positionY -= offsetY * 0.5
                    link.bodyB.positionX += offsetX * 0.5
                    link.bodyB.positionY += offsetY * 0.5
                }
                else if (link.bodyA.isFixed) {

                    link.bodyB.positionX += offsetX
                    link.bodyB.positionY += offsetY
                }
                else { // body b is fixed

                    link.bodyA.positionX -= offsetX
                    link.bodyA.positionY -= offsetY
                }
            }
        }
        if (this.bounds) {
            for (const body of this.bodies) {

                const impactFriction = 0.5
                const bounce = 0.5

                if (this.bounds.left !== undefined)
                    if (body.positionX < this.bounds.left + body.radius)
                        body.positionX = this.bounds.left + body.radius
                if (this.bounds.right !== undefined)
                    if (body.positionX > this.bounds.right - body.radius)
                        body.positionX = this.bounds.right - body.radius
                if (this.bounds.top !== undefined)
                    if (body.positionY < this.bounds.top + body.radius)
                        body.positionY = this.bounds.top + body.radius

                if (this.bounds.bottom !== undefined)
                    if (body.positionY > this.bounds.bottom - body.radius) {
                        body.positionY = this.bounds.bottom - body.radius
                        const lastY = body.lastPositionY ?? body.positionY
                        const lastX = body.lastPositionX ?? body.positionX
                        body.lastPositionY = body.positionY + (lastY - body.positionY) * -bounce
                        body.lastPositionX = body.positionX + (lastX - body.positionX) * impactFriction
                    }
            }
        }
    }

    /** Draw all links and bodies on top of the current frame, for debugging */
    displayDebug(ctx: CanvasRenderingContext2D) {

        ctx.save()
        ctx.resetTransform()

        ctx.strokeStyle = "rgba(0, 0, 255, 0.5)"
        ctx.lineWidth = 2
        ctx.beginPath()
        for (const link of this.links) {
            ctx.moveTo(link.bodyA.positionX, link.bodyA.positionY)
            ctx.lineTo(link.bodyB.positionX, link.bodyB.positionY)
        }
        ctx.stroke()

        ctx.fillStyle = "rgb(0, 0, 255)"
        for (const body of this.bodies) {
            ctx.beginPath()
            ctx.arc(body.positionX, body.positionY, 4, 0, Math.PI * 2)
            ctx.fill()
        }
        ctx.restore()
    }

    addForce(body: Body, x?: number, y?: number) {

        body.accelerationX += x ?? 0
        body.accelerationY += y ?? 0
    }
}
