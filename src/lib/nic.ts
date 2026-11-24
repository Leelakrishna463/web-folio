// Where the Contact page's network card sits, shared by the card and the page's bus to the CPU.

/** the wide card: I/O bracket on its left end, edge connector on its right, facing the CPU */
export const NIC = { X0: 60, X1: 756, Y0: 128, Y1: 500 } as const;

const MID = (NIC.Y0 + NIC.Y1) / 2, FINGER = 9;
// the fingers' grid is set so eight of them centre exactly on each profile chip (the chips sit ten fingers apart)
const EDGE_Y = MID - FINGER / 2 - 18 * FINGER - (3 + (FINGER * 0.66) / 2);

/** the connector's gold fingers on the wide card; its key sits in the gap between the first two chips' buses */
export const NIC_EDGE = {
  x: NIC.X1, y: EDGE_Y, len: 2 * (MID - EDGE_Y), d: 18, side: 'r' as const,
  key: MID - 5 * FINGER - EDGE_Y, pitch: FINGER, snug: true,
};

/** the upright card's foot, below its chips (one row per profile) and jacks */
export const narrowFoot = (links: number) => 306 + links * 66;

/** an address on two lines, split before the @ ("name" / "@domain"); anything else stays whole */
export const emailLines = (email: string) => {
  const at = email.indexOf('@');
  return at > 0 ? [email.slice(0, at), email.slice(at)] : [email];
};
