// A random port for a test's local server, never one Chromium refuses to load
// ("net::ERR_UNSAFE_PORT"; the list is Chromium's net/base/port_util.cc). A run that drew one,
// such as 5060, failed before the game even loaded.

const UNSAFE = new Set([
  1, 7, 9, 11, 13, 15, 17, 19, 20, 21, 22, 23, 25, 37, 42, 43, 53, 69, 77, 79, 87, 95, 101, 102, 103,
  104, 109, 110, 111, 113, 115, 117, 119, 123, 135, 137, 139, 143, 161, 179, 389, 427, 465, 512, 513,
  514, 515, 526, 530, 531, 532, 540, 548, 554, 556, 563, 587, 601, 636, 989, 990, 993, 995, 1719,
  1720, 1723, 2049, 3659, 4045, 4190, 5060, 5061, 6000, 6566, 6665, 6666, 6667, 6668, 6669, 6679,
  6697, 10080,
]);

/** Whether Chromium loads pages from this port. */
export const safePort = (port) => !UNSAFE.has(port);

/**
 * `AYVAGO_TEST_PORT` when set, else a random port in [base, base + span) that Chromium accepts.
 * @param {number} base
 * @param {number} span
 */
export function testPort(base, span) {
  const fixed = Number(process.env.AYVAGO_TEST_PORT);
  if (fixed) return fixed;
  for (;;) {
    const port = base + Math.floor(Math.random() * span);
    if (safePort(port)) return port;
  }
}
