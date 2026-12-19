import { describe, expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { replacements } from "../lib/geometry"
import { checkUglyTraces } from "../lib/ugly-traces-solver"

const board: AnyCircuitElement = {
  type: "pcb_board",
  pcb_board_id: "board",
  center: { x: 0, y: 0 },
  width: 30,
  height: 30,
  thickness: 1.6,
  num_layers: 2,
  material: "fr4",
}

describe("UglyTracesSolver options and degenerate loop replacements", () => {
  test("accepts explicit undefined option properties without throwing", () => {
    const result = checkUglyTraces({
      circuitJson: [board],
      options: {
        clearance: undefined,
        minLengthSaved: undefined,
        maxWindowSegments: undefined,
      },
    })
    expect(result.findings).toEqual([])
  })

  test("replacements never returns degenerate 1-point paths for coinciding endpoints", () => {
    expect(replacements({ x: 2, y: 3 }, { x: 2, y: 3 })).toEqual([])

    const result = checkUglyTraces({
      circuitJson: [
        board,
        {
          type: "pcb_trace",
          pcb_trace_id: "loop_trace",
          route: [
            { route_type: "wire", x: 0, y: 0, width: 0.2, layer: "top" },
            { route_type: "wire", x: 0, y: 2, width: 0.2, layer: "top" },
            { route_type: "wire", x: 2, y: 2, width: 0.2, layer: "top" },
            { route_type: "wire", x: 0, y: 0, width: 0.2, layer: "top" },
          ],
        },
      ],
    })
    for (const finding of result.findings) {
      expect(finding.suggested.length).toBeGreaterThanOrEqual(2)
      expect(finding.explanation).not.toContain("-1 bends")
    }
  })
})
