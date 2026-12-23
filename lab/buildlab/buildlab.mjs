// buildlab: buildings that finish (module K4). A builder that puts blocks into a world whose areas load and
// unload, on a server that can stop at any moment. Run `node check_buildlab.mjs 1` (or 2, 3, all).
//
// The world:
//   world.loaded(x, z)        is the area around this column loaded? Areas are 16 x 16 columns.
//   world.get(x, y, z)        the block there ('air' if empty), or null if the area isn't loaded.
//   world.set(x, y, z, block) puts a block. If the area isn't loaded it does nothing, and it doesn't tell you.
//                             It returns undefined either way, as a silent command does.
// The log, which survives when the server stops. Each append is atomic: it happened completely or not at all.
//   log.append(record)        any plain object      log.read()   all records, oldest first
// Everything else, including your Builder, is lost. A new Builder is made with the same world and log.
//
// The rules:
//   * A building ends up either complete or, if it is cancelled, exactly as the ground was before it.
//   * Never overwrite a block until the log holds what was there. The world may be all that remembers it.
//   * One block belongs to one building. A request that touches a block of a building that is waiting,
//     being built, finished or being undone is refused. Once undone, the ground is free again.

/** A key for a position. PROVIDED. */
export const key = b => `${b.x},${b.y},${b.z}`;

export class Builder {
  constructor(world, log) { this.world = world; this.log = log; /* TODO: rebuild what you need from log.read() */ }
  /**
   * Ask for a building: blocks is a list of { x, y, z, block }, no position twice. Returns true if accepted, and
   * then it survives a crash. Returns false if it overlaps another building or if the id was used before.
   * Asking doesn't change the world, and the areas needn't be loaded.
   */
  request(id, blocks) { return false; } // TODO (parts 1 and 3)
  /**
   * Do some work: at most `budget` calls to world.set, over all buildings, oldest request first. Blocks whose area
   * isn't loaded wait; the others don't wait for them. When a tick finishes a building, status says so at once.
   */
  tick(budget) { } // TODO (parts 1 and 2)
  /** 'building' (also while it waits), 'done', 'undoing', 'undone', or null for an id never accepted. */
  status(id) { return null; } // TODO (part 1)
  /** Undo a building, finished or not. Returns false if there is nothing to undo. Ticks then do the work. */
  cancel(id) { return false; } // TODO (part 3)
}
