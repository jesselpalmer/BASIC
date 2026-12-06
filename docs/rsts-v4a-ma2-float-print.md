# Floating-point `PRINT` on archived RSTS V4A-12 MA2

Twelve authored programs ran on the reconstructed `RSTS V4A-12 V4A12MA2`
image. LIST matched every submitted line. Both RUNs agreed within each
program. The reference preserves source entry, LIST, and both RUN bodies
with terminal spacing and CRLF. [Terminal reference](rsts-v4a-ma2-float-print-reference.json)

## Fixed and exponential forms

Numbers in the captures have a leading blank or minus and one trailing blank.
Fixed output drops unnecessary fractional zeros and omits the leading zero
before a decimal point. Both source spellings `0` and `-0` print the same
numeric field. Exponential output has a leading decimal point, uppercase
`E`, and a blank or minus for the exponent sign. For example, `1E7` prints
with mantissa and exponent `.1E 8`. Negative exponents have no zero padding
in the one-digit cases.

| Source value   | Printed spelling before numeric field padding |
| -------------- | --------------------------------------------- |
| `12345.6`      | `12345.6`                                     |
| `999999`       | `999999`                                      |
| `1000000`      | `.1E 7`                                       |
| `.012345`      | `.012345`                                     |
| `.0123451`     | `.123451E-1`                                  |
| `.000001`      | `.000001`                                     |
| `.0000011`     | `.11E-5`                                      |
| `.0000001`     | `.1E-6`                                       |
| `.1234567E-28` | `.123457E-28`                                 |

The `PLACES` and `WIDTH` cases distinguish digit positions from the magnitude
alone. For the values tested, fixed output fits at most six digit positions
after rounding and omitting redundant fractional zeros. The zeros after the
decimal point and before the first nonzero digit count toward those positions.
Examples with more positions use exponential form. The `FIXHI` and `LOWEND`
examples show carries that change the displayed form. The literal `999999.6`
prints as `.1E 7`, and `.0000009999996` prints as `.000001`.

## Rounding and layout

The output uses up to six significant digits in the captured cases. Computed
`1/3`, `2/3`, `1/7`, and `SQR(2)` print as `.333333`, `.666667`, `.142857`,
and `1.41421`. The literal `1.234565` prints as `1.23456` and `1.234566` as
`1.23457`. Those literal cases include source conversion as well as output
conversion.

The `TIES` probe checks exact stored values at two decimal halfway points.
The captured `CVTF$` bytes use the calibrated order from the V4A build record.
The negative values have byte 192 in place of 64. All four tests round away
from zero at the sixth significant digit. [V4A conversion byte order](rsts-v4a-build.md)

| Exact magnitude      | Positive `CVTF$` bytes | Positive output | Negative output |
| -------------------- | ---------------------- | --------------- | --------------- |
| `65/64` = `1.015625` | `0 0 64 130`           | `1.01563`       | `-1.01563`      |
| `67/64` = `1.046875` | `0 0 64 134`           | `1.04688`       | `-1.04688`      |

In `ZONES`, semicolon adds no spacing beyond the numeric fields. The bracketed
fraction is `[ .125 ]`. Commas put `-.125` at zero-based column 14 and the next
exponential field's leading blank at column 28. `INTS` includes archived
integral results above the profile's earlier 46,500 limit.
[Selected terminal layout](print-layout-conformance.md)

## Selected-profile implementation

Ordinary `PRINT` follows the numeric conversion used by `PRINTA` at octal
`075432` in the pinned loader. It normalizes the magnitude in descending
powers of ten from the shared MA2 decimal table, retaining each stored
multiplication result. The routine scales the normalized value by one of the
stored factors at `077432..077440`, extracts decimal digits from the integral
part and rounds from the seventh significant digit. It trims redundant
fractional zeros before testing whether fixed form fits. This scaling explains
why the exact stored value `999999.5` prints as `999999`, while the magnitudes
in `TIES` round up. Separate exact `CVT$F` probes at the two exponent extremes
produced `.293874E-38` and `.170141E 39` for the minimum positive and maximum
positive words. The formatted numeric field uses the same text layout as
ordinary strings. [Pinned loader](rsts-v4a-build.md) ·
[Selected PRINT syntax](language-v1.md#print)

## Earlier selected-profile boundary

At `1fe68a9`, the pinned ORBIT listing reaches its first inputs in the
repository's selected MA2 profile. With the host random callback returning
`0.5` and responses `0` and `200`, its first distance report reaches label 440
and raises `UNSUPPORTED_MA2_VALUE` with reason `integer-domain`. With numeric
formatting enabled, the same controlled inputs print `226.434` and reach the
third input. The original interpreter and full gameplay remain unverified.
[Corpus ledger](classic-games-ledger.json)

## Replay

Use Python with `pexpect` 4.9.0, the pinned SIMH build, and the raw pre-REFRESH
RK05 image with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[V4A build](rsts-v4a-build.md) ·
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-float-print.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```
