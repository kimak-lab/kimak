/**
 * Creates the generator of toast ids for one toaster: `toast-1`, `toast-2`, …. A counter, not a
 * random id, so a toaster created at module level gives the same ids on the server and on the
 * client. Ids the consumer chose are skipped.
 *
 * @param isTaken - Whether an id is already in use.
 */
export function createToastIdGenerator(isTaken: (id: string) => boolean): () => string {
  let count = 0;
  return () => {
    let id: string;
    do {
      count += 1;
      id = `toast-${count}`;
    } while (isTaken(id));
    return id;
  };
}
