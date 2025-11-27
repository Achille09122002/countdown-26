export interface SpringSettings {
    /** The angular frequency in radians per second */
    omega: number
    /** The damping ratio of the spring */
    zeta: number
}

export interface SpringSettingsOptions {
    /** Oscillations per second (approximate) */
    frequency: number
    /** Time in seconds until the amplitude is halved */
    halfLife: number
}

export function createSpringSettings({ frequency, halfLife }: SpringSettingsOptions): SpringSettings {

    const omega = 2 * Math.PI * frequency
    const zeta = -Math.log(0.5) / (omega * halfLife)
    return { omega, zeta }
}

export interface SpringOptions {
    /** Oscillations per second (approximate) */
    frequency?: number
    /** Time in seconds until the amplitude is halved */
    halfLife?: number
    /** Start position */
    position?: number
    /** Start velocity */
    velocity?: number
    /** Target position (defaults to the start position) */
    target?: number
    /** Wrap range, e.g. 360 for angles in degrees, so the spring takes the shortest way around */
    wrap?: number
}

export class Spring {

    settings: SpringSettings
    position: number
    velocity: number
    target: number
    wrap: number | undefined

    constructor({ frequency = 1, halfLife = 0.1, position, velocity, target, wrap }: SpringOptions = {}) {
        this.settings = createSpringSettings({ frequency, halfLife })

        this.position = position ?? 0
        this.velocity = velocity ?? 0
        this.target = target ?? position ?? 0
        this.wrap = wrap
    }

    /**
     * @param deltaTime Simulation delta time in seconds
     */
    step(deltaTime: number) {

        if (this.wrap !== undefined) {
            let distToTarget = this.target - this.position
            if (distToTarget > this.wrap)
                distToTarget %= this.wrap

            if (distToTarget > this.wrap / 2)
                distToTarget -= this.wrap
            this.target = this.position + distToTarget
        }

        // Implicit method
        const f = 1 + 2 * deltaTime * this.settings.zeta * this.settings.omega
        const oo = this.settings.omega * this.settings.omega
        const hoo = deltaTime * oo
        const hhoo = deltaTime * hoo
        const detInv = 1 / (f + hhoo)
        const detX = f * this.position + deltaTime * this.velocity + hhoo * this.target
        const detV = this.velocity + hoo * (this.target - this.position)
        this.position = detX * detInv
        this.velocity = detV * detInv
    }
}
