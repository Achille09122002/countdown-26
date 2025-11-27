import { dist } from "countdown-engine/math"

/** Anything with a position can be dragged, e.g. a VerletPhysics body */
export interface DragTarget {
    positionX: number
    positionY: number
    radius?: number
}

export interface DragObjectOptions<T extends DragTarget> {
    target: T
    /** Custom hit test. Defaults to a circle with the target's radius (or 30) */
    isOverlapping?: (mouseX: number, mouseY: number) => boolean
    onStartDrag?: (target: T) => void
    onStopDrag?: (target: T) => void
}

export interface DragObject<T extends DragTarget = DragTarget> extends DragObjectOptions<T> {
    isGrabbed: boolean
    isOver: boolean
    grabOffsetX: number
    grabOffsetY: number
}

export class DragManager {

    dragObjects: DragObject<any>[] = []
    currentDragObject: DragObject<any> | undefined

    createDragObject<T extends DragTarget>({ target, isOverlapping, onStartDrag, onStopDrag }: DragObjectOptions<T>): DragObject<T> {

        const obj: DragObject<T> = {
            target,
            isOverlapping,
            onStartDrag,
            onStopDrag,
            isGrabbed: false,
            isOver: false,
            grabOffsetX: 0,
            grabOffsetY: 0,
        }
        this.dragObjects.push(obj)
        return obj
    }

    update(mouseX: number, mouseY: number, mouseIsPressed: boolean) {

        for (const obj of this.dragObjects) {

            let overlapping: boolean
            if (obj.isOverlapping)
                overlapping = obj.isOverlapping(mouseX, mouseY)
            else
                overlapping = dist(obj.target.positionX, obj.target.positionY, mouseX, mouseY) < (obj.target.radius || 30)

            obj.isOver = overlapping
        }
        if (this.currentDragObject) {

            // release object if not pressed
            if (!mouseIsPressed) {
                this.currentDragObject.onStopDrag?.(this.currentDragObject.target)
                this.currentDragObject.isGrabbed = false
                this.currentDragObject = undefined
            }
        } else {
            // try find newly grabbed object
            for (const obj of this.dragObjects) {

                if (mouseIsPressed && obj.isOver) {

                    obj.isGrabbed = true
                    obj.grabOffsetX = obj.target.positionX - mouseX
                    obj.grabOffsetY = obj.target.positionY - mouseY
                    this.currentDragObject = obj
                    obj.onStartDrag?.(obj.target)
                    break
                }
            }
        }

        // update grabbed object, if it exists
        if (this.currentDragObject) {
            this.currentDragObject.target.positionX = mouseX + this.currentDragObject.grabOffsetX
            this.currentDragObject.target.positionY = mouseY + this.currentDragObject.grabOffsetY
        }
    }
}
