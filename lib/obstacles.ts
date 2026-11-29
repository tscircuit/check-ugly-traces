import type { AnyCircuitElement } from "circuit-json"
import type { Segment } from "./geometry"

export type Obstacle = Segment & {
  radius: number
  layers?: string[]
  traceId?: string
  routeIndex?: number
}

export function getObstacles(circuitJson: AnyCircuitElement[]) {
  const obstacles: Obstacle[] = []
  let boardCount = 0
  let unsupportedCopper = false
  for (const elm of circuitJson) {
    if (elm.type === "pcb_board") {
      boardCount += 1
      if (boardCount > 1) unsupportedCopper = true
      continue
    }
    if (elm.type === "pcb_trace") {
      for (let i = 0; i < elm.route.length - 1; i++) {
        const a = elm.route[i]
        const b = elm.route[i + 1]
        if (
          a &&
          b &&
          a.route_type === "wire" &&
          b.route_type === "wire" &&
          a.layer === b.layer
        ) {
          obstacles.push({
            a,
            b,
            radius: Math.max(a.width, b.width) / 2,
            layers: [a.layer],
            traceId: elm.pcb_trace_id,
            routeIndex: i,
          })
        }
      }
      for (const p of elm.route) {
        if (p.route_type === "via") {
          obstacles.push({
            a: p,
            b: p,
            radius:
              (p.outer_diameter ??
                ("via_diameter" in p && typeof p.via_diameter === "number"
                  ? p.via_diameter
                  : 0.6)) / 2,
          })
        }
      }
    } else if (elm.type === "pcb_via") {
      obstacles.push({ a: elm, b: elm, radius: elm.outer_diameter / 2 })
    } else if (
      elm.type === "pcb_smtpad" ||
      elm.type === "pcb_plated_hole" ||
      elm.type === "pcb_hole"
    ) {
      if ("pad_outline" in elm) {
        unsupportedCopper = true
        continue
      }
      const width =
        "width" in elm
          ? elm.width
          : "outer_width" in elm
            ? elm.outer_width
            : "rect_pad_width" in elm
              ? elm.rect_pad_width
              : "hole_width" in elm
                ? elm.hole_width
                : 0
      const height =
        "height" in elm
          ? elm.height
          : "outer_height" in elm
            ? elm.outer_height
            : "rect_pad_height" in elm
              ? elm.rect_pad_height
              : "hole_height" in elm
                ? elm.hole_height
                : 0
      const diameter =
        "radius" in elm
          ? elm.radius * 2
          : "outer_diameter" in elm
            ? elm.outer_diameter
            : "hole_diameter" in elm
              ? elm.hole_diameter
              : 0
      const drillDiameter =
        "hole_width" in elm && "hole_height" in elm
          ? Math.hypot(elm.hole_width ?? 0, elm.hole_height ?? 0)
          : "hole_diameter" in elm
            ? (elm.hole_diameter ?? 0)
            : 0
      const drillOffset = Math.hypot(
        "hole_offset_x" in elm ? (elm.hole_offset_x ?? 0) : 0,
        "hole_offset_y" in elm ? (elm.hole_offset_y ?? 0) : 0,
      )
      const radius = Math.max(
        Math.hypot(width ?? 0, height ?? 0) / 2,
        (diameter ?? 0) / 2,
        drillDiameter ? drillOffset + drillDiameter / 2 : 0,
      )
      if (!radius || !("x" in elm) || !("y" in elm)) {
        unsupportedCopper = true
        continue
      }
      obstacles.push({
        a: elm,
        b: elm,
        radius,
        layers: elm.type === "pcb_smtpad" ? [elm.layer] : undefined,
      })
    } else if (elm.type === "pcb_copper_pour" || elm.type === "pcb_keepout") {
      unsupportedCopper = true
    }
  }
  return { obstacles, unsupportedCopper }
}

export { pathIsClear } from "./path-is-clear"
