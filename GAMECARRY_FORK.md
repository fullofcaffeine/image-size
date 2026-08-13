# GameCarry security maintenance for image-size 1.x

## Why this branch exists

Metro 0.84.4 declares `image-size` version `^1.0.2`. It uses the v1 default API
with an image file path. The archived upstream v1 release still has
denial-of-service cases in its ICNS, JXL, and HEIF parsers.

GameCarry previously used a security fork based on `image-size` 2.x. That
version removed the default file-path API. Metro therefore gave a path string
to an API that accepted only image bytes, and a real Android development build
could not bundle its assets.

## What changed

This branch starts from upstream v1.2.1. It keeps the v1 path, byte-array, and
callback APIs. It makes two bounded parser changes:

1. An ISO BMFF box with a declared size of zero extends to the end of the input.
   Every caller receives a positive, bounded size.
2. An ICNS entry must include its eight-byte header, advance by at least eight
   bytes, and fit inside the declared file. The v1 file API still samples at
   most 512 KiB, so it does not require the complete image payload in memory.

The package version is `1.2.2-gamecarry.1`.
Reviewed `dist` files are committed because GameCarry installs dependencies
with package scripts disabled. The exact Git revision is ready to use without
executing package code during installation.

## Verification and removal

The focused tests include the real v1 file-path call that Metro uses. They also
cover zero-sized ICNS, JXL, and HEIF structures. The complete upstream tests,
lint, build, and GameCarry Metro/Expo checks must pass against the exact commit.

Remove this branch after a maintained compatible dependency fixes these parser
cases and GameCarry passes the same Metro and Expo checks without the fork.
