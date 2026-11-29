import type { AnyCircuitElement, LayerRef } from "circuit-json"
import { segmentDistance, segments, type Point } from "./geometry"
import type { Obstacle } from "./obstacles"

export function pathIsClear(input: {
  path: Point[]
  layer: LayerRef
  width: number
  clearance: number
  obstacles: Obstacle[]
  board: AnyCircuitElement | undefined
}) {
  const { path, layer, width, clearance, obstacles, board } = input
  if (!board || board.type !== "pcb_board" || !board.width || !board.height) {
    return false
  }
  const { width: boardWidth, height: boardHeight } = board
  const margin = width / 2 + clearance
  const boardMargin =
    width / 2 + Math.max(clearance, board.min_board_edge_clearance ?? 0)
  if (board.outline?.length) return false
  for (const point of path) {
    if (
      Math.abs(point.x - board.center.x) > boardWidth / 2 - boardMargin ||
      Math.abs(point.y - board.center.y) > boardHeight / 2 - boardMargin
    ) {
      return false
    }
  }
  for (const segment of segments(path)) {
    for (const obstacle of obstacles) {
      if (obstacle.layers && !obstacle.layers.includes(layer)) continue
      if (segmentDistance(segment, obstacle) < margin + obstacle.radius) {
        return false
      }
    }
  }
  return true
}
