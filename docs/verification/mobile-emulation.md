# Mobile and touch verification

## Browser-emulated profiles

Playwright ran all nine route types and a touch investigation flow in six Chromium browser contexts using these device descriptors:

| Profile | Orientation |
| --- | --- |
| Pixel 7 | Portrait |
| Pixel 7 | Landscape |
| iPhone 13 | Portrait |
| iPhone 13 | Landscape |
| iPad (7th generation) | Portrait |
| iPad (7th generation) | Landscape |

All six emulations passed route reflow without page-level horizontal overflow. They exercised touch navigation, graph zoom controls and entity selection, evidence examination, matrix selection and internal swipe scrolling when the matrix overflowed, timeline reordering, evidence presentation and a gated interview response, a challenge computed from the discovered graph, verdict submission, and adding an entity in the case creator. A one-finger drag across the blank graph canvas panned the network in the Pixel 7 portrait context. Existing graph tests also cover mouse drag, pan, and wheel zoom.

These are Chromium emulations. The iPhone and iPad descriptors set mobile viewports, touch capability, and user-agent profiles, but they do **not** run iOS Safari or iPadOS Safari. No physical phone or tablet was tested.

## Physical-device checklist

Before a device-specific release, repeat a short pass on a real Android phone, iPhone, and tablet:

1. Open the landing page and archive; enter a case and use the case navigation in portrait and landscape.
2. Examine a record, confirm its text and discovery count update, then review the evidence-backed graph and matrix.
3. Pan and zoom the graph with touch, select a node, and use the graph's accessible entity controls.
4. Swipe the matrix horizontally inside its labelled scroll region and select a cell.
5. Reorder an event, present examined evidence in an interview, solve the visible challenge, and submit a verdict.
6. Add a creator entity, rotate the device, refresh a nested route, and confirm text, focus, and controls remain usable.

Record device model, OS/browser version, orientation, any blocked gesture, and any clipped or obscured content. This checklist is not evidence that physical-device testing has occurred.
