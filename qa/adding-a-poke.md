# Add a mascot Poke

Register a unique ID, a selector label, a balloon caption and a play function in `mascot-pokes.js`. Each registration automatically adds a choice between the Poke button and the recipient selector. Set an optional numeric order to position the choice. The sender selects one effect for all recipients. Older packets and unknown IDs use the bump. Put the sender's name in the shared balloon by supplying only the caption.

The drop and cannon are working examples. Position the visiting mascot with `scene.move(visitor, x, y)`. Each local target has a sprite, center coordinates and size. Add any props to `scene.layer` and schedule callbacks with `scene.after(milliseconds, callback)`. The controller removes the layer and cancels pending callbacks if a new poke arrives, the game ends or the viewport changes.

At contact, call `scene.impact()` to show the caption and target sprites. When the impact animation settles, call `scene.holdAndRecover()` for a five-second hold, a two-second pause and the usual jump-and-run. Use `scene.holdAndRecover({squished:true})` to add the unsquish. For custom timing, finish with `scene.stop()`. The controller supplies the still version when motion is disabled.

Run `node qa/pokes.cjs`, then open the Qwirkle practice table linked from the mascot guide. Verify the effect with one and four mascots and confirm an online recipient sees the sender's name.
