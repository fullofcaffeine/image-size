# GameCarry security maintenance

## Why this fork exists

The upstream repository is archived. Its latest npm release is affected by
three image-parser denial-of-service cases:

- `GHSA-w3rx-r6r6-pgpr` for a zero-length ICNS entry.
- `GHSA-5p2g-fcmc-qvqq` for zero-length JXL and HEIF boxes.

A malformed image can otherwise keep the Node.js event loop in an infinite
loop. Metro uses this package while it processes React Native assets.

## What changed

This fork keeps the upstream API and makes two bounded changes:

1. An ISO BMFF box with declared size zero receives its standard meaning: it
   extends to the end of the input. All box consumers therefore receive a
   positive, bounded size.
2. An ICNS entry must include its eight-byte header and must fit inside both the
   declared file and the supplied input.

The package version is `2.0.3-gamecarry.1`. Reviewed `dist` files are committed
with the source because GameCarry disables dependency scripts during frozen
installs. An exact Git revision is ready to use without running package code.

## Verification and removal

The upstream test suite passes with focused ICNS, JXL, HEIF, and shared box
reader regressions. GameCarry also runs Expo native-project generation, Metro
bundle exports, its full local test suite, and a production dependency audit
against the exact fork revision.

Remove this fork after an active upstream publishes a release that fixes all
three parser cases and GameCarry passes the same checks against that release.
