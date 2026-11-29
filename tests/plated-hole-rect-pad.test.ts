import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { checkUglyTraces } from "../lib"

test("does not suggest routing through circular_hole_with_rect_pad copper pads", () => {
  const circuitJson: AnyCircuitElement[] = [
    {
      type: "pcb_board",
      pcb_board_id: "board_0",
      center: { x: 3, y: 0 },
      width: 20,
      height: 20,
      thickness: 1.6,
      num_layers: 2,
      material: "fr4",
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "ph_rect_pad",
      shape: "circular_hole_with_rect_pad",
      hole_shape: "circle",
      pad_shape: "rect",
      x: 3,
      y: 1.0,
      hole_diameter: 0.8,
      rect_pad_width: 4,
      rect_pad_height: 2.4,
      hole_offset_x: 0,
      hole_offset_y: 0,
      layers: ["top", "bottom"],
    },
    {
      type: "pcb_trace",
      pcb_trace_id: "trace_detour",
      route: [
        { route_type: "wire", x: 0, y: 0, width: 0.2, layer: "top" },
        { route_type: "wire", x: 0.6, y: -0.6, width: 0.2, layer: "top" },
        { route_type: "wire", x: 5.4, y: -0.6, width: 0.2, layer: "top" },
        { route_type: "wire", x: 6, y: 0, width: 0.2, layer: "top" },
      ],
    },
  ]

  const result = checkUglyTraces({ circuitJson })
  expect(result.skippedUnsupportedGeometry).toBe(false)
  expect(result.findings).toEqual([])
})

test("marks hole_with_polygon_pad as unsupported copper instead of shrinking to hole_diameter", () => {
  const circuitJson: AnyCircuitElement[] = [
    {
      type: "pcb_board",
      pcb_board_id: "board_0",
      center: { x: 3, y: 0 },
      width: 20,
      height: 20,
      thickness: 1.6,
      num_layers: 2,
      material: "fr4",
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "ph_poly_pad",
      shape: "hole_with_polygon_pad",
      hole_shape: "circle",
      x: 3,
      y: 1.0,
      hole_diameter: 0.8,
      hole_offset_x: 0,
      hole_offset_y: 0,
      pad_outline: [
        { x: -2, y: -1.2 },
        { x: 2, y: -1.2 },
        { x: 2, y: 1.2 },
        { x: -2, y: 1.2 },
      ],
      layers: ["top", "bottom"],
    },
    {
      type: "pcb_trace",
      pcb_trace_id: "trace_detour",
      route: [
        { route_type: "wire", x: 0, y: 0, width: 0.2, layer: "top" },
        { route_type: "wire", x: 0.6, y: -0.6, width: 0.2, layer: "top" },
        { route_type: "wire", x: 5.4, y: -0.6, width: 0.2, layer: "top" },
        { route_type: "wire", x: 6, y: 0, width: 0.2, layer: "top" },
      ],
    },
  ]

  const result = checkUglyTraces({ circuitJson })
  expect(result.skippedUnsupportedGeometry).toBe(true)
  expect(result.findings).toEqual([])
})
