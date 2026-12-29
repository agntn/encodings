/**
 * Outputs of independent implementations, frozen so the tests need none of them installed.
 *
 * - `javascript`: base-x 5.0.1 (base58 in three alphabets), node-base91 0.3.4 (basE91) and
 *   base32-encode 2.0.0 (Crockford), multiformats 14.0.5 (`base256emoji.baseEncode`, no
 *   prefix), over seeded random bytes with frequent zero bytes.
 * - `python`: CPython 3.12.13 `base64.b32encode`, `b32hexencode`, `a85encode` and `b85encode`,
 *   `binascii.b2a_uu(backtick=True)` (one line), base45 0.4.4 and pyzmq 27.2.0 `z85.encode`
 *   (multiples of four bytes only), over `random.seed(7)` bytes.
 * - `base58checkVariants`: @scure/base 2.4.0 `createBase58check` with @noble/hashes 2.4.0
 *   `blake256` (Decred), and `base58xrp` over the payload and its double SHA-256 (XRP Ledger).
 * - `cashAddresses`: @bitauth/libauth 3.0.0 `encodeCashAddressFormat`, version byte first.
 * - `codePages`: glibc 2.44 `iconv` over every byte, for the EBCDIC code pages. CPython has no
 *   cp1141 and reads 0xBC in cp273 as U+203E where IBM and glibc have U+00AF.
 * - `monero`: monero-python 1.1.1 `monero.base58.encode`, Monero's block base58. It reads
 *   `jpXCZedGfVR` as eight zero bytes, where Monero's own C++ refuses the overflow.
 * - `gnupg`: GnuPG 2.4.9 `gpg --enarmor` over 100 bytes, `(i * 37 + 11) % 256`. It labels the
 *   block ARMORED FILE, adds a Comment header and still writes the CRC24.
 * - `whatwg`: entities 8.1.0 `decodeHTML`, the text-content reading of HTML references, over
 *   the corners of the WHATWG tokenizer: legacy names without `;`, the Windows-1252 remap,
 *   out-of-range numbers and names that stand for two code points.
 * - `integers`: CPython 3.14.9 `int.to_bytes` and `format(n, "o")`, with base 9, base 62 and the
 *   bijective numerals written digit by digit through `divmod`.
 * - `baudot`: python-baudot 0.1.1.post2 `encode_str` with `ITA2_STANDARD` and `ITA2_US`, over
 *   `random.seed(7)` capitals, figures and spaces. It fills the figures of F, G and H, which
 *   ITU-T S.1 leaves unassigned, so the ITA2 rows go without them.
 * - `prefixCodes`: bitarray 3.11.0 `encode` and `decode`, the second codebook from
 *   `bitarray.util.huffman_code` over its text. It throws on bits left at the end, where
 *   `prefix` hands them back.
 * - `codePoints`: CPython 3.14.9 `ord` over each character, a BOM and U+10FFFF included, in
 *   decimal and as `f"U+{ord(c):04X}"`.
 * - `chessSquares`: python-chess 1.11.2 `SQUARE_NAMES` for every index, through `square_mirror`
 *   for a8 = 0 and `flip_diagonal` for file by file, and `square_file` with `square_rank`.
 * - `chessBitboards`: python-chess 1.11.2 `SquareSet` over named `BB_` masks, as `f"{bb:016x}"`
 *   and the `square_name` of each square it holds.
 * - `chessPositions`: python-chess 1.11.2 `Board(fen).fen(en_passant="fen")` over the PGN
 *   standard's examples and `random.Random(113)` games, `piece_at(...).symbol()` per square in
 *   each layout, `str(board)` as the diagram, and `pieces_mask` for each of `PNBRQKpnbrqk` as
 *   `f"{mask:016x}"`, joined, as the bitboards.
 * - `protoc`: libprotoc 37.1 `protoc --decode_raw`, fixed values in wire order.
 * - `crypo`: CPython 3.14.10 `base64.b64encode`, then `bytes.translate` on all 65 symbols.
 *   Tables from https://gist.github.com/tunelko/49b7e64c1688d62d0ecd at revision
 *   `4d3a525d91bd06541c2881cc281c1db6aa427a19`. The last input visits digits 0 through 63.
 * - `meganTxt`: `agntn/puzzles` at `19ae42fc4f62d9c4a8bcd79ae3218eb2dec2d7fd`,
 *   `src/collections/iamabananaamaa/gif.ts`. SHA-256 of the published WIF, no newline.
 */

/** Rows keyed by encoding name; `hex` is the input. */
export type VectorRow = Readonly<Record<string, string>>;

export const meganTxt = {
  text: "jZXbm2zukIKdShNxcJnrkuXPm2XRSZGY=M1Gku=9gKGJc/9uju1eoJ=ynhfSjuXPddfvc2n4cJyqlMf2dLD4k2Nvi2refuSI",
  wifSha256: "9a8768206462f58b429f1ed0aa885b016a88d1b14f5c5e8f5a6d0f4b004aa9b7",
} as const;

export const crypo = [
  { hex: "", megan35: "", atom128: "" },
  { hex: "44", megan35: "=355", atom128: "A/CC" },
  { hex: "ac", megan35: "7355", atom128: "=/CC" },
  { hex: "c3a9", megan35: "qA/5", atom128: "qZ5C" },
  { hex: "476f2b", megan35: "=wC7", atom128: "Alw=" },
  {
    hex: "00108310518720928b30d38f41149351559761969b71d79f8218a39259a7a29aabb2dbafc31cb3d35db7e39ebbf3dfbf",
    megan35: "3GHIJKLMNOPQRSTUb=cdefghijklmnopWXYZ/12+406789VaqrstuvwxyzABCDEF",
    atom128: "/128GhIoPQROSTeUbADfgHijKLM+n0pFWXY456xyzB7=39VaqrstJklmNuZvwcdE",
  },
] as const;

export const javascript: readonly VectorRow[] = [
  {
    hex: "",
    base256: "",
    base58: "",
    "base58-flickr": "",
    "base58-ripple": "",
    base91: "",
    "base32-crockford": "",
  },
  {
    hex: "00",
    base256: "🚀",
    base58: "1",
    "base58-flickr": "1",
    "base58-ripple": "r",
    base91: "AA",
    "base32-crockford": "00",
  },
  {
    hex: "000001",
    base256: "🚀🚀🪐",
    base58: "112",
    "base58-flickr": "112",
    "base58-ripple": "rrp",
    base91: "AAEA",
    "base32-crockford": "00002",
  },
  {
    hex: "ff",
    base256: "🥂",
    base58: "5Q",
    "base58-flickr": "5p",
    "base58-ripple": "nQ",
    base91: "/C",
    "base32-crockford": "ZW",
  },
  {
    hex: "2700ed00234768e72fd7401b8f9400ed6debf9a5a94700d574000046acba0000",
    base256: "💙🚀🥀🚀🔥🤩😴❄👌🧐😋🙏😛⚽🚀🥀🌷💌🚩🌞👋🤩🚀🔵😈🚀🚀💓😶🤓🚀🚀",
    base58: "3dFihefKZvL2h81kAfxX83f95rvHWFMw9xhxskwrxN4w",
    "base58-flickr": "3CfHGDEjyVk2G81KaEXw83E95RVhvfmW9XGXSKWRXn4W",
    "base58-ripple": "sdE56eCKZvLp63rkwCxX3sC9nivHWEMA9x6x1kAix4hA",
    base91: 'nAmKcMaX>|c9c#OZ:Ag>k{l1U{K"c:BAcMw]CAA',
    "base32-crockford": "4W0ET0138XMEEBYQ80DRZ500XNPYQYD5N53G1NBM0004DB5T0000",
  },
  {
    hex: "2a1fde2ae0bae6bdf886b2e1a8006e00e7",
    base256: "😆👍🐷😆💧🤓🍑🌱🥵💝🤟😯✊🚀😻🚀❄",
    base58: "Pxe19cmfg9demPwif8cRgTx",
    "base58-flickr": "oXD19BLEF9CDLoWHE8BqFsX",
    "base58-ripple": "Pxer9cmCg9demPA5C3cRgTx",
    base91: "9|w$5(>ljh/JJTj7jny(5",
    "base32-crockford": "58FXWAQ0QBKBVY46PBGTG03E03KG",
  },
  {
    hex: "b0471b827d321c0027bc600000aedf31f3585600266055b800c5da961e009ef0b21cbe770b795d792469252c98c54e9edbe7",
    base256:
      "🍓🤩🙏🎂💘😔💕🚀💙💟😥🚀🚀🚶☎💜📸💥😪🚀💖😥👀🎀🚀💸😗☕😘🚀🐶💡🤟💕😖✔🌗🏃🤪🏃🥰🌟💔💪🤫💸👇🐶🤑❄",
    base58: "3AyUtxMNMz1QWkSNThMgodGxDtaTsvVk7T19o1j5gFE8tbgKyTWuQXmbUeu4kR66LKik6",
    "base58-flickr": "3aYtTXmnmZ1pvKrnsGmFNCgXdTzsSVuK7s19N1J5Ffe8TAFjYsvUpwLAtDU4Kq66kjHK6",
    "base58-ripple": "swy7txM4MzrQWkS4T6MgodGxDt2T1vVkfTr9orjngEN3tbgKyTWuQXmb7euhkRaaLK5ka",
    base91: "5VlvY}4)Ct3_WEAAzs{jZf{A9BCeCCe!GQ9A[N;jk?F&V@gP;MUP@D{wt@4^YB",
    "base32-crockford":
      "P13HQ0KX68E009XWC0001BPZ67SNGNG04SG5BE00RQD9C7G0KVRB475YEW5QJQBS4HMJAB4RRN79XPZ7",
  },
  {
    hex: "d000293d29000000004f60e700764c00c8618f99eb324ce85e00aaf7e0fa7f2bdd00d0ab208ff83b8ba62cc10097",
    base256:
      "👎🚀🤔😌🤔🚀🚀🚀🚀🎶😥❄🚀💦💯🚀🌚🤤😛👈💌😔💯🌴👊🚀😰🎼💧🍎☝🙄🤯🚀👎🤨😅😛🥵🤷💀🎈💪▶🚀🏆",
    base58: "PiWrZfgE4CMAQTBtZZBaGi2mjnt7E2YdHY3fQR8VPW9J69NPr4yCkHCGRqxHiLN",
    "base58-flickr": "oHvRyEFe4cmapsbTyybzgH2LJMT7e2xChx3Epq8uov9i69noR4YcKhcgqQXhHkn",
    "base58-ripple": "P5WiZCgNhUMwQTBtZZB2G5pmj8tfNpYdHYsCQR3VPW9Ja94PihyUkHUGRqxH5L4",
    base91: "aCKaAdAAAA,b)UIt+1BtS!{j>g.a{{DtO_S9u(CpDATeZV!s|w1j~QQQB",
    "base32-crockford":
      "T002JF990000002FC3KG0XJC034633WSXCS4ST2Y02NFFR7TFWNXT06GNCG8ZY1VHEK2SG80JW",
  },
  {
    hex: "dde4f5003faaaa7f5fdacf389a2d",
    base256: "🤯🎤🤐🚀🙌😰😰☝🥳😗😵💞😮😉",
    base58: "2QaQNFYBdoSrmbKV1a1A",
    "base58-flickr": "2pzpnfxbCNrRLAju1z1a",
    "base58-ripple": "pQ2Q4EYBdoSimbKVr2rw",
    base91: "!N4VcsA8p(IlMJV2tA",
    "base32-crockford": "VQJFA01ZNAN7YQYTSWW9MB8",
  },
  {
    hex: "4b00df821b7a598a5990980072cc774f8b1d1d6fb584a70afa3cd200087beaf9009d5ad104f0d483ca345600",
    base256: "😃🚀☎🎂🙏💐🙋💫🙋🔴🤫🚀🥺⚠✔🎶💀😭😭😓💨😐❌🌖🍎😱🤠🚀🌔☹🐸🚩🚀🍃😞🤲🌌💡📌🌻😷😇😪🚀",
    base58: "RPQtYPPk3HK8MVApRF6xSyDhRzxhKqo5vU4LcKYyJS5gqYxLNDkhLsmQbmeo",
    "base58-flickr": "qopTxooK3hj8muaPqf6XrYdGqZXGjQN5Vt4kBjxYir5FQxXkndKGkSLpALDN",
    "base58-ripple": "RPQtYPPksHK3MVwFREaxSyD6Rzx6Kqonv7hLcKYyJSngqYxL4Dk6L1mQbmeo",
    base91: ';Acg9J9,8itLgDEUs>WljKvq{P.bt4%KOBKip](C:6T5L"V{k0^iFA',
    "base32-crockford": "9C0DZ0GVF9CRMPCGK0075K3Q9Y5HT7BFPP2AE2QT7K90023VXBWG17ATT42F1N43S8T5C00",
  },
  {
    hex: "e700005574009a93",
    base256: "❄🚀🚀👀😈🚀😮😫",
    base58: "fdzPP7L6nPC",
    "base58-flickr": "ECZoo7k6Moc",
    "base58-ripple": "CdzPPfLa8PU",
    base91: "xCuW:[Y4{Z",
    "base32-crockford": "WW000NBM02D96",
  },
  {
    hex: "",
    base256: "",
    base58: "",
    "base58-flickr": "",
    "base58-ripple": "",
    base91: "",
    "base32-crockford": "",
  },
  {
    hex: "c2103ff0445f0dd314002f3700e41a52607d0071e0cda1ea1f00b11100017b00006a001a6919324a4530238b131b00e3a8e0",
    base256:
      "➡🐉🙌💡💛🥳🌍🤧💾🚀👌🎉🚀🎤😊❣😥💘🚀✅💧🙅🌿🐸👍🚀💢☀🚀🪐☹🚀🚀😬🚀😊🌟🤣😔🖤🙂🤗🔥💀🖥🙏🚀👆✊💧",
    base58: "3PggAfXGo6Wj5pbVKZjkvpXHXn895XnfBDi6jMwF8H8j6NDAc6eHjnrAV1Ye4hjECr4sh",
    "base58-flickr": "3oFFaEwgN6vJ5PAujyJKVPwhwM895wMEbdH6JmWf8h8J6ndaB6DhJMRau1xD4GJecR4SG",
    "base58-ripple": "sPggwCXGoaWjnFbVKZjkvFXHX839nX8CBD5ajMAE3H3ja4DwcaeHj8iwVrYeh6jNUih16",
    base91: "NvxFswV;JlKAmoDA^S/BEW_)L&[4,~uWoM5F5VAAeC1x(j$YhY}I)?DT@Q#dVB",
    "base32-crockford":
      "R883ZW24BW6X65005WVG1S0TA9G7T03HW36T3TGZ02RH2001FC000TG039MHJCJA8MR272RK3C0E7A70",
  },
  {
    hex: "6656c8c114c7380072220c4d9900b87100e30e981d0063006912e4000041db090b6b270072009dd5fd90f2006400fb00e1a0e88518b47f06c100c5ed",
    base256:
      "😚😪🌚▶💾😨💞🚀🥺😁🌘🙈👈🚀🎀✅🚀👆🌏🤫😭🚀💃🚀🌟💻🎤🚀🚀💗🤑🌕🌗🙃💙🚀🥺🚀🍃🔵💍🔴👐🚀😳🚀🍊🚀😯😲🌴🖕😍🚨☝🌒▶🚀💸🥀",
    base58: "K8s7ttkGT8mnufBDEhwZUHpWLPAbuYDe5TspryYrPoJxP8PeYdifyd3a5JD58vxC39oTp17krEPK6jFpDi",
    "base58-flickr":
      "j8S7TTKgs8LMUEbdeGWythPvkoaAUxdD5sSPRYxRoNiXo8oDxCHEYC3z5id58VXc39NsP17KReoj6JfPdH",
    "base58-ripple":
      "K31fttkGT3m8uCBDN6AZ7HFWLPwbuYDenT1FiyYiPoJxP3PeYd5Cyds2nJDn3vxUs9oTFrfkiNPKajEFD5",
    base91: 'B#Ko2OjxF"UYl/{a+>"E;?9(2C5*6yVDXBXLJ=Ef_<JAXBckt}nOPAZA*C,T1/{v9<MJsIZ*3C',
    "base32-crockford":
      "CSBCHG8MRWW00WH21H6SJ05RE40E63MR3M0660392BJ00021VC4GPTS701S017ENZP8F403403XG1RD0X22HHD3Z0V0G1HFD",
  },
  {
    hex: "e4230085a7722800003bd5fee90500001b00d57c2a0768f9f0028d",
    base256: "🎤🔥🚀🖕❌🥺😢🚀🚀🤷🔵📣💣🌑🚀🚀🙏🚀🔵🎊😆🌓😴🚩💡☄🎵",
    base58: "XqMnFSQEimKkvQZmuFVSsShD9CxSMuSMcZCEY",
    "base58-flickr": "wQmMfrpeHLjKVpyLUfurSrGd9cXrmUrmBycex",
    "base58-ripple": "XqM8ESQN5mKkvQZmuEVS1S6D9UxSMuSMcZUNY",
    base91: "{KvW.bwvCAtpp^N{CA[9Ctz`5@0k)v*Wj",
    "base32-crockford": "WGHG11D7E8M0001VTQZEJ18000DG1NBW583PHYFG0A6G",
  },
  {
    hex: "a5f10d031d00ff64007b000065df9a3c00",
    base256: "🌞💩🌍🛰😭🚀🥂😳🚀☹🚀🚀✋☎😮😱🚀",
    base58: "2ZSjzcGEp2G1YBa5rhWT6q6P",
    "base58-flickr": "2yrJZBgeP2g1xbz5RGvs6Q6o",
    "base58-ripple": "pZSjzcGNFpGrYB2ni6WTaqaP",
    base91: '6x()kUk_)R"]BA+!.l8CA',
    "base32-crockford": "MQRGT0RX03ZP803V0006BQWT7G00",
  },
  {
    hex: "d7d896c83c5d88ec00c17be000",
    base256: "🧐🐾☕🌚😱🤪😹📍🚀▶☹💧🚀",
    base58: "JyjtRVUKZaLvqg9cH5",
    "base58-flickr": "iYJTqutjyzkVQF9Bh5",
    "base58-ripple": "JyjtRV7KZ2Lvqg9cHn",
    base91: "@*XN)qFv1plBoFcA",
    "base32-crockford": "TZC9DJ1WBP4ER061FFG00",
  },
  {
    hex: "c402324da5e88efd00a51e33348aed00d9e0750000ef004e0002d43300006a39000024",
    base256: "💎☄😔🙈🌞🌴🤞💍🚀🌞😘😎😇💫🥀🚀🍒💧🤘🚀🚀👅🚀👇🚀☄📌😎🚀🚀😬✌🚀🚀🥰",
    base58: "LZMAhiESR4tfRxKaLAAoBgMvwu2J8dDRNAWTLdkWRqtrJj8F",
    "base58-flickr": "kymaGHerq4TEqXjzkaaNbFmVWU2i8CdqnavskCKvqQTRiJ8f",
    "base58-ripple": "LZMw65NSRhtCRxK2LwwoBgMvAupJ3dDR4wWTLdkWRqtiJj3E",
    base91: ",H]aVa@^0sE0JjgSIm1WK)1CBtcBnD$A].AA7#cAuWC",
    "base32-crockford": "RG134KD5X27FT0553RSK92QD03CY0X8003QG0KG00BA36000D8WG0014",
  },
  {
    hex: "073035b600dfe00400d789ee7d00004d182f528b0000a618c1",
    base256: "🌓🤗🌹🤬🚀☎💧🌌🚀🧐🗣🤢💘🚀🚀🙈😍👌❣💀🚀🚀🎈😍▶",
    base58: "3tm8fsUZSnvcnm7ANkUfXk3BKby4RecLM6",
    "base58-flickr": "3TL8EStyrMVBML7anKtEwK3bjAY4qDBkm6",
    "base58-ripple": "stm3C17ZS8vc8mfw4k7CXksBKbyhRecLMa",
    base91: "It!xtApCnA3;[oGLAAh)Nx|HBA2O,tB",
    "base32-crockford": "0WR3BDG0VZG0806QH7Q7T0009MC2YMMB000AC661",
  },
  {
    hex: "1eeb17fcb80b0000940000ef29003434ec49cf78908087000136302259",
    base256: "😘💌❤👼🎀🌗🚀🚀⚽🚀🚀👅🤔🚀😇😇📍😀😵😣🔴😕🙊🚀🪐🤦🤗😁🙋",
    base58: "2QQiDMCsJeGfotpvEsxTRh7q3Sfqnc8bby2Ft9bE",
    "base58-flickr": "2ppHdmcSiDgENTPVeSXsqG7Q3rEQMB8AAY2fT9Ae",
    "base58-ripple": "pQQ5DMU1JeGCotFvN1xTR6fqsSCq8c3bbypEt9bN",
    base91: 'ZfJCHoXAC"SAK&<BaSeiB:|_PD;XlBiCCM~A',
    "base32-crockford": "3VNHFZ5R1C00150003QJJ01M6KP4KKVRJ208E0016RR24P8",
  },
  {
    hex: "00ed005d5f6c6177834beecacafc1f8400e15b0000905f3e9d94ef00000000ecaca5003d0d6c1788feb1a2007896459a22000024f900f4f462e5c0",
    base256:
      "🚀🥀🚀🤪🥳🍀🤤✔🌻😃🤢😷😷👼👍😐🚀😯😩🚀🚀🔴🥳🌸🍃⚽👅🚀🚀🚀🚀📍😶🌞🚀😌🌍🍀❤😹📣💢🧡🚀😣☕🙂😮😁🚀🚀🥰🚩🚀👻👻👉🙇🥴",
    base58: "13A3GBoYDMF46hhr4Db4sLeH99tn5mkHNspkDAwuYhXZFLw23PFzD6PFXPzSv64qJLmxfkWap52zoGXLb",
    "base58-flickr":
      "13a3gbNxdmf46GGR4dA4SkDh99TM5LKhnSPKdaWUxGwyfkW23ofZd6ofwoZrV64QikLXEKvzP52ZNgwkA",
    "base58-ripple":
      "rswsGBoYDMEha66ihDbh1LeH99t8nmkH41FkDwAuY6XZELApsPEzDaPEXPzSvahqJLmxCkW2FnpzoGXLb",
    base91: '0k1WG(AIA&RQ~gc,~~3LU)BCAAT(u:M,cBAAAA2f6D(3|9CBu~0HFA^0]/DDAA&+J"M{NP|Q',
    "base32-crockford":
      "03PG0QAZDHGQF0TBXV5CNZ0ZGG0E2PR00285YFMXJKQG000003PAS9807M6PR5W8ZTRT403RJS2SM8G000JFJ07MYHHEBG0",
  },
  {
    hex: "8c3a003500001f00f4afb6779b9fb04300c3fd",
    base256: "👑✨🚀🌹🚀🚀👍🚀👻💰🤬✔🙆💁🍓😏🚀❓💍",
    base58: "SfweS3hgiN2gZwMKvwf33CGio6",
    "base58-flickr": "rEWDr3GFHn2FyWmjVWE33cgHN6",
    "base58-ripple": "SCAeSs6g54pgZAMKvACssUG5oa",
    base91: '!:vWNAT|C"?9$&Q[RisBb?jB',
    "base32-crockford": "HGX00D8000FG1X5FPSVSQ7XG8C0C7Z8",
  },
  {
    hex: "11400080f7d700d1850f00c6fa7f62cd7e6865d089c5ab0e1c3450611300a33cfd00",
    base256: "☀😋🚀😕🎼🧐🚀🤲🖕🌎🚀⬇🍎☝👉🙅😠😴✋👎🗣💸🤨🌏💕😇😒🤤🖥🚀🎁😱💍🚀",
    base58: "PcpwfkQVdJuZDiiX7bXWRudT8WjP2KyDm563g74eJ7cAC7",
    "base58-flickr": "oBPWEKpuCiUydHHw7AwvqUCs8vJo2jYdL563F74Di7Bac7",
    "base58-ripple": "PcFACkQVdJuZD55XfbXWRudT3WjPpKyDmnasgfheJfcwUf",
    base91: "RABAw}QBp%pF@Qz~Y*Z^i#FXd!k8_>0Eo)mAeOH}BA",
    "base32-crockford": "2500107QTW0D318F033FMZV2SNZ6GSEGH72TP3GW6H8624R0MCYFT00",
  },
  {
    hex: "47464a0db514dfeabeca",
    base256: "🤩💓🖤🌍💨💾☎🐸😖😷",
    base58: "51FajiSHWwR1qj",
    "base58-flickr": "51fzJHrhvWq1QJ",
    "base58-ripple": "nrE2j5SHWARrqj",
    base91: "8RDdcl=_apKPD",
    "base32-crockford": "8X34M3DN2KFYNFPA",
  },
  {
    hex: "3e242c457800e775a7c7082b370055ae664aab312dae008bd1a9907644",
    base256: "🌸🥰💪🙂😣🚀❄🤘❌😨🌔🙄🎉🚀👀🚶😚🖤🤨💜😉🚶🚀💀🤲👋🔴💦💛",
    base58: "3pcwhLaitzdYcLgviYA8kzyWuNnF7gFLhWvZidwq",
    "base58-flickr": "3PBWGkzHTZCxBkFVHxa8KZYvUnMf7FfkGvVyHCWQ",
    "base58-ripple": "sFcA6L25tzdYcLgv5Yw3kzyWu48EfgEL6WvZ5dAq",
    base91: "`Lja1_jn(%*KNikTH7e8d0jJ{H|A!I>d)<AD",
    "base32-crockford": "7RJ2RHBR03KQB9Y710NKE02NNSK4NASH5PQ012YHN687CH0",
  },
  {
    hex: "4830b21de3fdb9410d5f6e2100ccdbbd0022ba00ba",
    base256: "😄🤗🤟😭👆💍🍺💗🌍🥳😻👏🚀⚠🤑🌱🚀😁🤓🚀🤓",
    base58: "5SU6WMJMcCbsfv4hYKrDGnMpzxoKf",
    "base58-flickr": "5rt6vmimBcASEV4GxjRdgMmPZXNjE",
    "base58-ripple": "nS7aWMJMcUb1Cvh6YKiDG8MFzxoKC",
    base91: "/tPm$*T4z49rJQEAJnfI|LECgQ",
    "base32-crockford": "90RB47F3ZPWM23AZDRGG1K6VQM025EG0Q8",
  },
  {
    hex: "6e3461e2007fd5e87000c583001c3cba64009123a10b30b7b000212430e7cd6778da913500da00a60c",
    base256: "😻😇🤤💆🚀☝🔵🌴⭐🚀💸🌻🚀💕😱🤓😳🚀😤🔥🌿🌗🤗✈🍓🚀👏🥰🤗❄🙅😝😣😗😤🌹🚀😗🚀🎈🌘",
    base58: "RAoXoa9WQddPCyf13BWdckMuYHYMTsGBFkgWo3psriSqSW6ZddV6Adk7",
    "base58-flickr": "qaNwNz9vpCCocYE13bvCBKmUxhxmsSgbfKFvN3PSRHrQrv6yCCu6aCK7",
    "base58-ripple": "RwoXo29WQddPUyCrsBWdckMuYHYMT1GBEkgWosF1i5SqSWaZddVawdkf",
    base91: 'r5y14Ar8qUcA3KG"MVbNxWBZn%p1v)ZL$MUU4`9_mKmJ0ky(oE',
    "base32-crockford": "DRT63RG0FZAYGW00RP1G071WQ9J01493M45K1DXG00GJ8C77SNKQHPMH6M0DM0561G",
  },
  {
    hex: "06079291f63aeb0006ec63af00d1d4e900cc54980800000d81570500",
    base256: "🌒🌓🌼😤🤮✨💌🚀🌒📍💃💰🚀🤲📌💣🚀⚠💋🤫🌔🚀🚀🌍🌺😑🌑🚀",
    base58: "4bd2cSKaxAufoqyh3htS4KY6c1YgSAuwsgc5u1",
    "base58-flickr": "4AC2BrjzXaUENQYG3GTr4jx6B1xFraUWSFB5U1",
    "base58-ripple": "hbdpcSK2xwuCoqy6s6tShKYacrYgSwuA1gcnur",
    base91: '*Tfjj^Q#Q"};1{LtZdZK(,o))AC"rBK8AA',
    "base32-crockford": "0R3S54FP7BNG01QCCEQG1MEMX40CRN4R100003C1AW2G0",
  },
  {
    hex: "9c03f2070047eb8ada92b62ab66887dc4f764d06ca00d3de4ccede3412527a00ca98f49a9397ac00e6277049f672de6523ac3f96cbeef42902",
    base256:
      "🍻🛰👐🌓🚀🤩💌💫😗🌼🤬😆🤬😴🙊🌊🎶💦🙈🌒😷🚀🤧🐷💯😟🐷😇💻❣💐🚀😷🤫👻😮😫🏆😶🚀🍑💙⭐😀🤮🥺🐷✋🔥😶🙌☕🕺🤢👻🤔☄",
    base58: "KedSf7V6cE6QkoPH9bhruLG9gdm55j9pSUnAAoVZyznVQqCiu2WA3ia2x1FZcHt9RdAjGP21WvaSG1",
    "base58-flickr":
      "jDCrE7u6Be6pKNoh9AGRUkg9FCL55J9PrtMaaNuyYZMupQcHU2va3Hz2X1fyBhT9qCaJgo21vVzrg1",
    "base58-ripple":
      "KedSCfVacNaQkoPH9b6iuLG9gdmnnj9FS78wwoVZyz8VQqU5upWws52pxrEZcHt9RdwjGPprWv2SGr",
    base91: "OK.}BA&fU5XNZ8CgmKq}2p&R*Ri6l.Ykh:bXBrMcnN|S5qfep1)B;Zf1Fq[YQ}m,:%BW*A",
    "base32-crockford":
      "KG1Z41R08ZNRNPMJPRNBCT47VH7QCK86S80D7QJCSVF384JJF80CN67MKA9SFB00WRKQ0JFPEBF6A8XC7YBCQVQM5410",
  },
  {
    hex: "3454b8818afcc4a23cb50062f90098858ee4b6000ed15816a7e03d00b3009800fc80a0",
    base256: "😇💋🎀🌺💫👼💎🧡😱💨🚀👉🚩🚀🤫🖕🤞🎤🤬🚀🌏🤲💥😂❌💧😌🚀🙁🚀🤫🚀👼😕😲",
    base58: "6DrPGrBdqinHMF9xFJkbzG1z4N8hL8bstm576PuruEbh7MXM",
    "base58-flickr": "6dRogRbCQHMhmf9XfiKAZg1Z4n8Gk8ASTL576oURUeAG7mwm",
    "base58-ripple": "aDiPGiBdq58HME9xEJkbzGrzh436L3b1tmnfaPuiuNb6fMXM",
    base91: '<4$mjHFc4c@:wW#|v()4%+BErv]i)?">9A?Hp1+>eLo',
    "base32-crockford": "6HABH0CAZK2A4F5N01HFJ04RGP7E9DG01V8NG5N7W0YG1CR0K00FS050",
  },
  {
    hex: "004cba480a00",
    base256: "🚀💯🤓😄🌖🚀",
    base58: "19f5ZyhH",
    "base58-flickr": "19E5yYGh",
    "base58-ripple": "r9CnZy6H",
    base91: "*hiQVHAA",
    "base32-crockford": "016BMJ0A00",
  },
  {
    hex: "0c1300bf8f9563b72ac647c800000d00785600ef7734371959ea5acb00",
    base256: "🌘🖥🚀👶😛🤙💃✈😆⬇🤩🌚🚀🚀🌍🚀😣😪🚀👅✔😇🎉🤣🙋🐸😞🕺🚀",
    base58: "YnvX4F3JQhzq5so7sxDrLT9S8bKc9YE95gmDMd9",
    "base58-flickr": "xMVw4f3ipGZQ5SN7SXdRks9r8AjB9xe95FLdmC9",
    "base58-ripple": "Y8vXhEsJQ6zqn1of1xDiLT9S3bKc9YN9ngmDMd9",
    base91: '11v(GLPUWg9IODZAaSC"SPK&ZylT3+3%"0BA',
    "base32-crockford": "1G9G1FWFJNHVEAP68Z40000D01W5C07FEWT3E6ASX9DCP00",
  },
  {
    hex: "2454a400bfa0800097d5d8e2003e319d6586abacabc059fe070300ba000088d646fdbbce2203a80700001fddd4de00930064ec00701580cbfde306efba00",
    base256:
      "🥰💋⚡🚀👶😲😕🚀🏆🔵🐾💆🚀🌸💜🍃✋💝🤨😶🤨🥴🙋📣🌓🛰🚀🤓🚀🚀😹💅💓💍😙😟😁🛰✊🌓🚀🚀👍🤯📌🐷🚀😫🚀😳📍🚀⭐💿😕🕺💍👆🌒👅🤓🚀",
    base58: "3ARhpLYbx4U1TBrQxqZ9KYWuRzwTDAr9y1C8ViPm5denqpV1Q7VuoBueuSvgoL5PUberZdqhgTbAyMXXfzA1u",
    "base58-flickr":
      "3aqGPkxAX4t1sbRpXQy9jxvUqZWsdaR9Y1c8uHoL5CDMQPu1p7uUNbUDUrVFNk5otADRyCQGFsAaYmwwEZa1U",
    "base58-ripple":
      "swR6FLYbxh7rTBiQxqZ9KYWuRzATDwi9yrU3V5Pmnde8qFVrQfVuoBueuSvgoLnP7beiZdq6gTbwyMXXCzwru",
    base91: '84oOcswDJtheDgcAY*P#Xv6jIPL#}swA.oBA}4:xp(fklEO{AA3r&2g>p1G"L^Bt@BJ1pWUu[]CA',
    "base32-crockford":
      "4HAA805ZM20015YNV3H00FHHKNJRDAXCNF05KZG70C0BM000H3B4DZDVSRH07A070001ZQEMVR096034XG0705C0SFYY61QFQ800",
  },
  {
    hex: "63e4ed7c7708ee383f7ea34c00c2ce502c56000700000836",
    base256: "💃🎤🥀🎊✔🌔🤢💞🙌😠🎁💯🚀➡😟😒💪😪🚀🌓🚀🚀🌔🤦",
    base58: "A7C9Ab5RowPD39tidGfzhqd1ijbCCF2fw",
    "base58-flickr": "a7c9aA5qNWod39THCgEZGQC1HJAccf2EW",
    "base58-ripple": "wfU9wbnRoAPDs9t5dGCz6qdr5jbUUEpCA",
    base91: "fM^UD_{>B3y|R0JA*Uzwbe#TAA:C2A",
    "base32-crockford": "CFJETZ3Q13Q3GFVYMD601GPEA0P5C0070000GDG",
  },
  {
    hex: "e6cc00db007c35afd1a08cae2b333ace000978001b112195d6e8d84416de895e00002bb994162700eb7e6fc85be9d4210087501bbc709eb97100",
    base256:
      "🍑⚠🚀🤑🚀🎊🌹💰🤲😲👑🚶🙄😎✨😟🚀🌕😣🚀🙏☀👏🤙💅🌴🐾💛😂🐷🗣👊🚀🚀🙄🍺⚽😂💙🚀💌😠😓🌚😩💣📌👏🚀🙊😒🙏💟⭐🐶🍺✅🚀",
    base58: "36mQM7iLTkEuRzkNvCVAVukWfWmhD7ZEhQUVVuc4nxY3cL8ekxN3LPdhNy7mceSiSuBYaocVZQix4U55",
    "base58-flickr":
      "36Lpm7HksKeUqZKnVcuauUKvEvLGd7yeGptuuUB4MXx3Bk8DKXn3koCGnY7LBDrHrUbxzNBuypHX4t55",
    "base58-ripple":
      "samQMf5LTkNuRzk4vUVwVukWCWm6DfZN6Q7VVuch8xYscL3ekx4sLPd64yfmceS5SuBY2ocVZQ5xh7nn",
    base91: 'ak1(2Ao8]lHX>[!0>[FJPDdB@YXXDl`o:Gt)rwDBv(SoCl?Gs8f_r+daUpIAtukCa?K2"TA',
    "base32-crockford":
      "WV601PR0FGTTZMD0HJQ2PCSTSR00JY003C8J35EPX3C485PYH5F0001BQ6A1C9R0XDZ6ZJ2VX7A22047A0DVRW4YQ5RG0",
  },
  {
    hex: "000000964262bd70053300f5e7709bbaacecf573000374b7da77",
    base256: "🚀🚀🚀☕💚👉🌱⭐🌑😎🚀🤐❄⭐🙆🤓😶📍🤐🌈🚀🛰😈✈😗✔",
    base58: "111471CdZb62uCw1o4uazB8fu1M94bYkaPp",
    "base58-flickr": "111471cCyA62UcW1N4UzZb8EU1m94AxKzoP",
    "base58-ripple": "rrrhfrUdZbapuUArohu2zB3CurM9hbYk2PF",
    base91: "AAv(lX8]lg@jMc,o2mT1U^N4y(1[a8GV",
    "base32-crockford": "000015J2CAYQ019K03TYEW4VQAPESXBK001Q9DYTEW",
  },
  {
    hex: "d1b30004a9d1727b44644700076eee00c8798e0855450000990031233c9b00",
    base58: "4CTdFd7yPQUindA8nYqQhxTWnGKshX46RRyejWCa4WB",
    "base58-flickr": "4csCfC7YoptHMCa8MxQpGXsvMgjSGw46qqYDJvcz4vb",
    "base58-ripple": "hUTdEdfyPQ758dw38YqQ6xTW8GK16XhaRRyejWU2hWB",
    base91: ')3H"n7`0=Kv+zBVBc%F"lVDMA8IAPjZLiM4<EA',
    "base32-crockford": "T6SG0159T5S7PH348W00EVQE0347K3G8AN2G004S00RJ6F4V00",
  },
  {
    hex: "744900cb7f9557f600c805d000e3",
    base58: "jkXHN8KF8TrN7q7wYSE",
    "base58-flickr": "JKwhn8jf8sRn7Q7Wxre",
    "base58-ripple": "jkXH43KE3Ti4fqfAYSN",
    base91: "2ax(?~8qcrXLXAOtWB",
    "base32-crockford": "EH4G1JVZJNBZC0680Q801RR",
  },
  {
    hex: "fea3560a2bb7ac0072c71ff7773c73",
    base58: "88C5h24gTqgK94kud1ke6",
    "base58-flickr": "88c5G24FsQFj94KUC1KD6",
    "base58-ripple": "33Un6phgTqgK9hkudrkea",
    base91: 'VL50Yex,M"WyHoIVG.B',
    "base32-crockford": "ZTHNC2HBPYP00WP73ZVQEF3K",
  },
  {
    hex: "000046b8",
    base58: "116P9",
    "base58-flickr": "116o9",
    "base58-ripple": "rraP9",
    base91: "AAHDX",
    "base32-crockford": "0004DE0",
  },
];

export const python: readonly VectorRow[] = [
  {
    hex: "ca25301d6d0023d900721fcb0044499d5c00602069daeee87f7c00fde52500affa27a0b3e900002100",
    base85: "$|W!zZ2%+L0CFG807OZhTmWDoY1;1Se|!M_<s|^G`X`{X=>PyB00",
    base32: "ZISTAHLNAAR5SADSD7FQARCJTVOAAYBANHNO52D7PQAP3ZJFACX7UJ5AWPUQAABBAA======",
    base32hex: "P8IJ07BD00HTI03I3V5G0H29JLE00O10D7DETQ3VFG0FRP9502NVK9T0MFKG001100======",
    ascii85: 'asA_^D#bg6!-01)!(9DL>QA.SC"i"=Is_7pjWso1qBqrBkl:],!!',
    base45: ":OPW364ZD.N4O20*04N10ZD9HSB%6C8HD59UB5GS50Q/S+304SV9EKNKTX0000",
    uuencodeLine: 'IRB4P\'6T`(]D`<A_+`$1)G5P`8"!IVN[H?WP`_>4E`*_Z)Z"SZ0``(0``\n',
  },
  {
    hex: "e4c5b10056fc0042cbfe008edc8eb7c24d0077005d0200a31bc8c9001f6a381a00330d00c000b1f200ee9f0000875269b9000d982e855572a863cd74fc0e8f63b0b2ba0000ac00b02b3d665baa00ca2b570eee4af2b3430034",
    base85:
      "<i)W7R{Q`$%l-h4+>W=xO#pWQT>=238_3B3A8I%n05c5$zyPuG0Pddv0Ebd(xd08AE`?QcsAJ7^{0@&}u(G-U0IUG8D?MggssPF>R}St<^0Pw#Gy",
    base32:
      "4TC3CACW7QAEFS76ACHNZDVXYJGQA5YALUBABIY3ZDEQAH3KHANAAMYNADAABMPSADXJ6AAAQ5JGTOIABWMC5BKVOKUGHTLU7QHI6Y5QWK5AAAFMACYCWPLGLOVABSRLK4HO4SXSWNBQANA=",
    base32hex:
      "SJ2R202MVG045IVU027DP3LNO96G0TO0BK1018ORP34G07RA70D00COD03001CFI03N9U000GT96JE801MC2T1ALEAK67JBKVG78UOTGMAT0005C02O2MFB6BEL01IHBAS7ESINIMD1G0D0=",
    ascii85:
      "jMeA(<r;qabPhL%glAk\\9`TA;>lk#$)p$,$+)3bR!&G&a^]:Y1!:HHZ!/FHd\\H!)+/qm;GW+4(or!nctYd1h?!3?1).m7KKWW:0l<t=Xjo!:[`1]",
    base45:
      "K-S.GM%:AL10MZP730W*RHAN2X9:1F5YBS302N3LIPW/3747610/S1CCOEMMD50O4K030$IAKHNFW1T*54 A.CL /P-%VW5I9FM6NN$30-30:K5D.C5ML5PPB0BR5UVUU7L871",
  },
  {
    hex: "47636c007ba6d61fb5d742095d4cf23da6f7361d8d00000e2066e7f47e846746c825db003e4fbb00ef30f972dcce642f09ea099720007535005c4284fd2d5d25088500",
    base85: "M`LUNd#2VOwbw!kT}<*lruQ}-jQ{`+AZF+EeuQU6$R*nVK2N&<?=bmt+|Fb#3F--#AOLkW09-<Z{ViQ32!#L",
    base32:
      "I5RWYAD3U3LB7NOXIIEV2THSHWTPONQ5RUAAADRAM3T7I7UEM5DMQJO3AA7E7OYA54YPS4W4ZZSC6CPKBGLSAADVGUAFYQUE7UWV2JIIQUAA====",
    base32hex:
      "8THMO03RKRB1VDEN884LQJ7I7MJFEDGTHK0003H0CRJV8VK4CT3CG9ER00V4VEO0TSOFISMSPPI2U2FA16BI003L6K05OGK4VKMLQ988GK00====",
    ascii85: "7q6?8H`#@9[F[_O>tjfPVY;thN;rqg+D0g/IY;?'a<fR@5#8cjmkFQXgs0F`$0hh`+96OA!*hjDr@M;$#_`6",
    base45:
      "519ITDJSF53RL:MUF8YZB3SU%4L%$66$HE00E44PETX:FN2DRDP*URL*7$SNWAU3OV6-R.TCIB1P91224Z E220II8D0W+YBL3100",
  },
  {
    hex: "00e800d589167a525c9f695b091200617d36ddc99d7547b14200821c",
    base85: "0O$bKi57ZNT%T!M2@(KdeKy_6opndCLI8ps",
    base32: "ADUABVMJCZ5FEXE7NFNQSEQAMF6TNXOJTV2UPMKCACBBY===",
    base32hex: "03K01LC92PT54N4VD5DGI4G0C5UJDNE9JLQKFCA20211O===",
    ascii85: "!9aF5M&(D8>b>_7#nd5HI5]p'STRH-63)TW",
    base45: "750X40*EH*KF-VBGEDR61720E$FW1SY+J%29LF88KG",
    z85: "0o:BkI57znt+t.m2[^kDEkY{6OPNDcli8PS",
    uuencodeLine: '<`.@`U8D6>E)<GVE;"1(`87TVW<F==4>Q0@""\'```\n',
  },
  {
    hex: "c39096008986a8a59e5d",
    base85: "!;qE$iH4}9o?Q",
    base32: "YOIJMAEJQ2UKLHS5",
    base32hex: "OE89C049GQKAB7IT",
    ascii85: "_iU/aM2%t*Sm;",
    base45: "OWOF/IGHHIEL-0K",
    uuencodeLine: '*PY"6`(F&J*6>70``\n',
  },
  {
    hex: "",
    base85: "",
    base32: "",
    base32hex: "",
    ascii85: "",
    base45: "",
    z85: "",
  },
  {
    hex: "f366020049159977004fc7fd004a00db470875000035e7097d01232f21f2267869ebc300936500009b44",
    base85: "^JW47NfnuQ08hvL07?McM+kKQ05#_ceE}mcA@U}8Y3suPlVtz^n?w",
    base32: "6NTAEACJCWMXOACPY76QASQA3NDQQ5IAAA26OCL5AERS6IPSEZ4GT26DACJWKAAATNCA====",
    base32hex: "UDJ040292MCNE02FOVUG0IG0RD3GGT8000QUE2BT04HIU8FI4PS6JQU3029MA000JD20====",
    ascii85: "o4A%(8JRY;!)LZ6!(m7G7gO5;!&`pGI/tQG+n?t)C$WY:P@X^oRm[",
    base45: "UYUHB0YA92IJY10WCPT10*404:8RZE810F9T6 F7K45D4%%4PHDFTONSI000DSJ",
    uuencodeLine: "J\\V8\"`$D5F7<`3\\?]`$H`VT<(=0``-><)?0$C+R'R)GAIZ\\,`DV4``)M$\n",
  },
  {
    hex: "f8",
    base85: "_y",
    base32: "7A======",
    base32hex: "V0======",
    ascii85: "p]",
    base45: "N5",
    uuencodeLine: "!^```\n",
  },
  {
    hex: "32fa92ee662b0827e6c66b000086438fbaf85100e648c0a900cb0006942127db181a",
    base85: "GWwG4W-ACM=EiFP0ER=4y7*B5=19P)0LuUdlp!bE7#a",
    base32: "GL5JF3TGFMECPZWGNMAABBSDR65PQUIA4ZEMBKIAZMAANFBBE7NRQGQ=",
    base32hex: "6BT95RJ65C42FPM6DC0011I3HUTFGK80SP4C1A80PC00D5114VDHG6G=",
    ascii85: '1A[1%Ah+-7k/M0:!/<k%](f,&k"*:e!6Y?HPT_F/(`E',
    base45: "0K6*PIA-CH11%7TWND:20FO8TSN AA25T1GON40600VWIX15523",
    uuencodeLine: 'B,OJ2[F8K""?FQFL``(9#C[KX40#F2,"I`,L`!I0A)]L8&@``\n',
  },
  {
    hex: "4c88a1bfdbcc6819d2469241d498857ac90026fee7e662592ebc67d36badffb8006e00c4e49f0b00f2fa00ef7f7237ea000077139b80df390062720000eba17c780e9d00d700d974adb965002266637197005ff8",
    base85:
      "Oo*Ys+stSg(ngX&)R={O$p9w)=jLKrF1%;cYpwsd0B!)p<ev)w^7;Vpe{whK004Irn}FXr0Ag|g0PCTAcn+Na*8tgct+{0YB4%T8mjGY*",
    base32:
      "JSEKDP63ZRUBTUSGSJA5JGEFPLEQAJX647TGEWJOXRT5G25N764AA3QAYTSJ6CYA6L5AB337OI36UAAAO4JZXAG7HEAGE4QAADV2C7DYB2OQBVYA3F2K3OLFAARGMY3RS4AF76A=",
    base32hex:
      "9I4A3FURPHK1JKI6I90T9645FB4G09NUSVJ64M9ENHJT6QTDVUS00RG0OJI9U2O0UBT01RRVE8RUK000ES9PN06V74064SG003LQ2V3O1QEG1LO0R5QAREB500H6CORHIS05VU0=",
    ascii85:
      '9SfCWgWX=KdRKBce<kr9aT*[ekN65V0"biGCT[WH!,_eTjIZe[o(i@TIr[L5!!%3VRt0BV!+KsK!:->+GRg8Ef)XKGXgr!C,%b>)QN1Cf',
    base45:
      "HU97KKIZR97DAQQ1MIJ*QF*GLIP$-4BETMJC*+5T5DPRDYEWK20G40R+SQH1CWUE5015G437000I2FSTJ+9S820OIEA50UIK:7F7%J58R3MRD/LQYCVF4WPC14J/5C",
    z85: "oO/yS*STsG^NGx=!r>@o:P9W!>JlkRf1+&CyPWSD0b.!P<EV!W]7&vPE@WHk004iRN$fxR0aG%G0pctaCN*nA/8TGCT*@0yb4+t8MJgy/",
  },
  {
    hex: "1c4a1b481ee6a028a8ef00c1a93700b33f6a9edd0064e4baf200cf0000008320adab16a298002100f3eec5dc435d009b4da7eb28c8",
    base85: "97-EV9_FAZsP6#5sW$+#KWd)c0A%F4@&L~O004s^t*aKIm;fOF^X|pmLtOxyO{eQ9$N",
    base32:
      "DRFBWSA642QCRKHPADA2SNYAWM7WVHW5ABSOJOXSADHQAAAAQMQK3KYWUKMAAIIA6PXMLXCDLUAJWTNH5MUMQ===",
    base32hex:
      "3H51MI0USQG2HA7F030QIDO0MCVML7MT01IE9ENI037G0000GCGARAOMKAC00880UFNCBN23BK09MJD7TCKCG===",
    ascii85: "*(h/@*p0+DW:'`&WAag`5AHeG!+b0%nc6u9!!%WoXfE53QiJ90oBsTQ6X9\\]9rI;*a8",
    base45: ".P39K3Z+35BK2GLD40THL:30Y08Y3KA209-SWQUR7Q000/PG:.LY%2W9JX74V$UR0PAN8K30Y 9ZWTK4",
  },
  {
    hex: "d00000a6da242bd7e444783e9689857e7860ca7d7633120076bf003d0063be5b850300b3bc16820068a7be9f0000f700004f2ecbd19d1ab609bac868ded80000ba53000000cb00bd570057376516f7c6005271645d15503f00620013a5009c9d",
    base85:
      "&;S6Y+9WI2<V1KrmWhRacwowXb~6$HcE12U0As#eg#!SyycU80Xs5oP008#@08cK<(VZH$3A)H=-q-*Dx>EoE0LuWqR{&QxWfu3w08(*eT@_G20Ac_Wr2w3r",
    base32:
      "2AAABJW2EQV5PZCEPA7JNCMFPZ4GBST5OYZREADWX4AD2ADDXZNYKAYAWO6BNAQANCT35HYAAD3QAACPF3F5DHI2WYE3VSDI33MAAAF2KMAAAAGLAC6VOACXG5SRN56GABJHCZC5CVID6ADCAAJ2KAE4TU======",
    base32hex:
      "Q00019MQ4GLTFP24F0V9D2C5FPS61IJTEOPH403MNS03Q033NPDOA0O0MEU1D0G0D2JRT7O003RG002F5R5T378QMO4RLI38RRC0005QAC00006B02ULE02N6TIHDTU601972P2T2L83U032009QA04SJK======",
    ascii85:
      "ci='Cg*A3#j@\"5VQAL<EG[S[BFu'a2G/\"#?!+W`IK`_=]]G?)!BW&S:!!)`n!)G5jd@D2a$+e2khUhf.\\l/S/!6YAU<rc;\\AJY$[!)dfI>np1#!+GpAV#[$V",
    base45:
      "DDQV30:PRIO5Q%S29FH1JJ*G 9F.QPJ.EIC2O0FG10920-2OV G:300ZNPJGGADJ4O0007AVY109-5LMQ/G3FA14FPX7S000:ON000N40940.:A71B3ZCPEV$103FEOYBN6A820J00U%K/ZJ",
    z85: "=&s6y*9wi2<v1kRMwHrACWOWxB#6:hCe12u0aS-EG-.sYYCu80xS5Op008-[08Ck<^vzh:3a!h>?Q?/dX(eOe0lUwQr@=qXwFU3W08^/Et[{g20aC{wR2W3R",
  },
  {
    hex: "c7e45b00fae4eaf222002e140000a02800c145000038fb547100818ce900f5867912ce8ec08700b8e735c9bebcb8295a1881a01194ddba4317000036729a68f3077ce6008a871cb3e3fc",
    base85:
      "$K+c8`sC{JA^<KF005vU0Kr87066<paR7mg=>YYHc@oZ!z=r_1=QYW`ytpY^7=fS>l-;^R7XSb@a++xK2YluLiiaGt<NN",
    base32:
      "Y7SFWAH24TVPEIQAFYKAAAFAFAAMCRIAAA4PWVDRACAYZ2IA6WDHSEWOR3AIOAFY4424TPV4XAUVUGEBUAIZJXN2IMLQAABWOKNGR4YHPTTABCUHDSZ6H7A=",
    base32hex:
      "OVI5M07QSJLF48G05OA00050500C2H8000SFML3H020OPQ80UM37I4MEHR08E05OSSQSJFLSN0KLK641K08P9NDQ8CBG001MEAD6HSO7FJJ012K73IPU7V0=",
    ascii85:
      "a5gG)qW-r4+oj50!!&Z?!5V)(!''jTE<(QKklCC2GnSD_^kVp\"k;CAq]XTCo(kJ=lPhio<(B=FnEgg\\5#CPY6MME1Xj88",
    base45:
      "7CPVMBDWVQVTJD46$50005BKD40OW8B10ZYV%CE:GGNKTY1VYDF35QCFO440EATVMPR%NBA5I43RAK* ISON%+2910/LE2CDQ.0K3T3NHCS3: S",
  },
  {
    hex: "0000cf5100066400d4592018f403dfee00593513008688df876f00567867a7",
    base85: "007TX00v|L)L9@H^aJ1S09iE?0EUR)hi?E@cxR^",
    base32: "AAAM6UIAAZSABVCZEAMPIA675YAFSNITACDIRX4HN4AFM6DHU4======",
    base32hex: "000CUK800PI01L2P40CF80UVTO05ID8J0238HNS7DS05CU37KS======",
    ascii85: '!!(>B!!Zs6e6*n2oE4"=!*M/m!/?<eLMm/nG\\<o',
    base45: "000I9Q600+SC1%QQ247%U-DS:10.V6:20TDHL5H-10/9FW3",
    uuencodeLine: "?``#/40`&9`#462`8]`/?[@!9-1,`AHC?AV\\`5GAGIP``\n",
  },
  {
    hex: "a8c2f003df779dc82757000000b00e0000151700ba21c400",
    base85: "sKW3A-*=tJCszOf0I&`K02LPix*@~>",
    base32: "VDBPAA67O6O4QJ2XAAAABMAOAAABKFYAXIQ4IAA=",
    base32hex: "L31F00UVEUESG9QN00001C0E0001A5O0N8GS800=",
    ascii85: "W5A$+hfkX4-W^9J!3cq5!#6:M\\fnul",
    base45: "2FLIFUCBSR.J /4000-30TY1L00%+2*NN1ZO",
    z85: "Skw3a?/>TjcSZoF0i=}k02lpIX/[#(",
    uuencodeLine: '8J,+P`]]WG<@G5P```+`.```5%P"Z(<0`\n',
  },
  {
    hex: "11002c93430068ac0a9000a4f30f0f32186e2e9300931b00fb5e",
    base85: "5dbWcLjY*33XlM#^A8U)7;Y|;0FxU4`(6",
    base32: "CEACZE2DABUKYCUQACSPGDYPGIMG4LUTACJRWAH3LY======",
    base32hex: "2402P4Q301KAO2KG02IF63OF68C6SBKJ029HM07RBO======",
    ascii85: "&HFAG6NCf$$BP7`o+)?e(iCsi!0\\?%qd'",
    base45: "W62QS57L8LAD4F1T30XWUK-1:33/*5C30RI30ZV",
    uuencodeLine: ':$0`LDT,`:*P*D`"D\\P\\/,AAN+I,`DQL`^UX`\n',
  },
  {
    hex: "85516d76382935b6002c0c9b57774011a7e6a5e0834079884f7eb2a78434344d9ade3736c606df9748cf00dcd7753fa0327c50d80ad15da7c73600526633e9",
    base85: "g;8yGI4L!@04xlfS9d@Wr{<;LgFtzRPkyqegfuiwn%*}y#s=S)NY4P=*L6RjGJH_j3ejDs$2I^`W;5v",
    base32:
      "QVIW25RYFE23MABMBSNVO52ACGT6NJPAQNAHTCCPP2ZKPBBUGRGZVXRXG3DANX4XJDHQBXGXOU72AMT4KDMAVUK5U7DTMACSMYZ6S===",
    base32hex:
      "GL8MQTHO54QRC01C1IDLETQ026JUD9F0GD07J22FFQPAF11K6H6PLNHN6R30DNSN937G1N6NEKVQ0CJSA3C0LKATKV3JC02ICOPUI===",
    ascii85: "Ki)]13%6_n!%\\PJ=*HnAVrji6K0X^<:O]UIKJYM[Rbft]`Wk=e8C%:kf6'<N142pN$IN.Wa#3oqAi&Z",
    base45:
      "J%GW$DM47PZ6:00WQ1Q2BL487ALT/KUQGHGFA2AFQM4WGOR61QJ4:6O1P:BS999+40WAR/189H6-9AOG1Z$BD8P$10I-C85",
  },
  {
    hex: "f3bdd2e95e3eb681cc0000b437cd70c8540062734ad39640f075c0daf6008f9af82bb99b1d00a647b0076b963377e74ece552e986de03b87471d497e03a4feeed626b80e00",
    base85:
      "^S#pPUOu*g%m4tiH_dR!Q~+XgO4F7=@O8l2_5hEX_$#@a9RQ|Bum@|FGk51s&Q&g$ZQwhHM;%Fi1El`$)+V?P00",
    base32:
      "6O65F2K6H23IDTAAAC2DPTLQZBKAAYTTJLJZMQHQOXANV5QAR6NPQK5ZTMOQBJSHWADWXFRTO7TU5TSVF2MG3YB3Q5DR2SL6AOSP53WWE24A4AA=",
    base32hex:
      "UEUT5QAU7QR83J0002Q3FJBGP1A00OJJ9B9PCG7GEN0DLTG0HUDFGATPJCEG19I7M03MN5HJEVJKTJIL5QC6RO1RGT3HQIBU0EIFTRMM4QS0S00=",
    ascii85:
      'o=`T:?9YfKbQ%XM2pH<_;ugBK9%0(kn9)P#p&L/Bpa`nE*<;s,YQns01O&"Wc;cKaD;[L27ib0M"/Pqaeg@m:!!',
    base45:
      "R U%TQ6-BB3NOZP040K27RBE*RA3KCUK9Y:I.HU5HOL4V.6I GV+KN:T3.0LIBM2RDZM6*AT 3Q3+53+DTN7P:84D9WK0CAWC3R3CN00",
  },
  {
    hex: "a930f84900",
    base85: "sWA9S00",
    base32: "VEYPQSIA",
    base32hex: "L4OFGI80",
    ascii85: "WA+*=!!",
    base45: "MHLLHV00",
    uuencodeLine: "%J3#X20``\n",
  },
  {
    hex: "40bb6baf1a95fc8bb0fca999002c14cf193700f31ec02aea590012330647845ea3001b14d7cf074fd32a6c07043e2d3e00007c5fbb4a2bff821a0500289f54f9a1e05500b953d5e7aa1faa079e7ec07791a4d815484bff2bf86677",
    base85:
      "K)Y+N8kPKuu>7f+04x;G88-m)9>6N<SpX6<21kTmqW~Ke*Utw}(<*ES1U@Z3004YnyGkqnf*J(?D4$gMq2N^jxl`5WsvoKco_@f0k)+raNK5}K_-1z",
    base32:
      "IC5WXLY2SX6IXMH4VGMQALAUZ4MTOAHTD3ACV2SZAAJDGBSHQRPKGAA3CTL46B2P2MVGYBYEHYWT4AAAPRP3WSRL76BBUBIAFCPVJ6NB4BKQBOKT2XT2UH5KA6PH5QDXSGSNQFKIJP7SX6DGO4======",
    base32hex:
      "82TMNBOQINU8NC7SL6CG0B0KPSCJE07J3R02LQIP009361I7GHFA600R2JBSU1QFQCL6O1O47OMJS000FHFRMIHBVU11K18052FL9UD1S1AG1EAJQNJQK7TA0UF7TG3NI6IDG5A89FVINU36ES======",
    ascii85:
      '5eCg8)O:5YYl(Jg!%\\i1))hQe*l\'8j=TB\'j#"O>QUAu5If?X[tdjf/="?nD$!!%CR]1OURJf4dm.%aK7U#8oN\\Pq&AWZS5GSpnJ!OegVE85&t5ph"^',
    base45:
      "B88RRDAG3V-V%GM$JL:00HS2K83I50.*36J5EBBOD2WZ01XGDRK2J3WCRQ-0DVQPTD6O0HW5000OWFLUNDP56KGKS0465IXA+KKPXADJN*1R MLCMLT1K-EOOIICERC69SBW5IVT2",
  },
  {
    hex: "ca6904ebb57784a467620094b74cfc36ed4f0f0a00f86d8fe443135c0e00ea20cb2e77c9517871",
    base85: "%4r1awReQ1XJP=9w@myt?N1L10QhZ><U<o&4gl&P%Px1xQFw6",
    base32: "ZJUQJ25VO6CKIZ3CACKLOTH4G3WU6DYKAD4G3D7EIMJVYDQA5IQMWLTXZFIXQ4I=",
    base32hex: "P9KG9QTLEU2A8PR202ABEJ7S6RMKU3OA03S6R3V48C9LO3G0T8GCMBJNP58NGS8=",
    ascii85: 'b%V"E[<I;"B4:k*[nQ]Xm8"6"!;LDlj?jSc%KPc:b:\\"\\;0[\'',
    base45: "MQP:R0F.MQYG63DD30Y7N *V10UP+1N50C%DP%S6K2TY1-QT*UPK6FLDAN2",
    uuencodeLine: 'GRFD$Z[5WA*1G8@"4MTS\\-NU/#PH`^&V/Y$,37`X`ZB#++G?)47AQ\n',
  },
  {
    hex: "00b4000e18f700006598e135be3fc27a0663507000bf",
    base85: "0JH!O8211GWtibLzCXfx24hfg0KW",
    base32: "AC2AADQY64AAAZMY4E234P6CPIDGGUDQAC7Q====",
    base32hex: "02Q003GOUS000PCOS4QRSFU2F8366K3G02VG====",
    ascii85: '!42_9)#""1AXMF6^-BJ\\#%LJK!5A',
    base45: "040E00173000/$C8LSD2OGQOF 0R7AB40",
    uuencodeLine: "6`+0`#ACW``!EF.$UOC_\">@9C4'``OP``\n",
  },
  {
    hex: "0031c526ad77bb001de74a4cd20d975537f7001d6c9200ba85790053009600e2aee20092de008d4675642cfd59626700d01cb1fc00f4007fbb0002e42400a4c31f37fd0d44007255000f0063ede3005b00008f0000744bec5409c7121aadab",
    base85:
      "05QcTt#`Ws9p_3+(hZkYH}?P?Y?1)Fg?Ru|0G0sauHpca-T;k8b!064Sz>1Z&>XS+0Q3NVy8r^@BmkttA2<CCL;!MC01p6T?c)Gj0055w0CY?2R0+ot8m+4",
    base32:
      "AAY4KJVNO65QAHPHJJGNEDMXKU37OAA5NSJABOUFPEAFGAEWADRK5YQASLPABDKGOVSCZ7KZMJTQBUA4WH6AB5AAP65QAAXEEQAKJQY7G76Q2RAAOJKQADYAMPW6GAC3AAAI6AAAORF6YVAJY4JBVLNL",
    base32hex:
      "00OSA9LDEUTG07F7996D43CNAKRVE00TDI901EK5F405604M03HATOG0IBF013A6ELI2PVAPC9JG1K0SM7U01T00FUTG00N44G0A9GOV6VUGQH00E9AG03O0CFMU602R0008U000EH5UOL09OS91LBDB",
    ascii85:
      '!&;G>X`qAW*Tp$gdLDOC2tm:mCm"e0Km<Ys!1!WEY2TGEh>iO)F_!\'%=^l"DclB=g!;$8@])Von,QOXX+#j--6i_7-!"T\'>mGe1N!!&&[!-Cm#<!gSX)Qg%',
    base45:
      "410P-O$-L$SN5Z3UH9/OQ-5JH37T00TWD640E*G%10F30150+4MB30.2SV%H$$E.U5MDB/0D-DQOMMJ50$20$SNKG0 O4E$KQ.3Q:V%Q8JKEF00920E3U120000N3IQ20-Q93SAM7PYG3 3",
  },
  {
    hex: "a41b4bb4d8055f000ad7e81400888b12800000149c550089004b43d08c2c937167bb9bf00f71c4ca007aa6916e0b22b21fe1374fb4008d30f34134003c4c8f38e79395c403ff999bdf7600a57c680500fe9fdfdcb700e72232cd4e",
    base85:
      "q#H}L*acqz3fJfq0EmkcfB*m#oK*mc082yAj4YFJXS<v54{^lG0D7j8ZVMu^AK^Dov;d7T^FcHKJWP)`=aZGh1OJ(u-*y0{d}sv#{-596w*coNGR;l",
    base32:
      "UQNUXNGYAVPQACWX5AKABCELCKAAAAAUTRKQBCIAJNB5BDBMSNYWPO436AHXDRGKAB5KNELOBMRLEH7BG5H3IAENGDZUCNAAHRGI6OHHSOK4IA77TGN565QAUV6GQBIA72P57XFXADTSEMWNJY======",
    base32hex:
      "KGDKND6O0LFG02MNT0A0124B2A00000KJHAG12809D1T131CIDOMFESRU07N3H6A01TAD4BE1CHB47V16T7R804D63PK2D007H68UE77IEAS80VVJ6DTUTG0KLU6G180VQFTVN5N03JI4CMD9O======",
    ascii85:
      "U`2t6fEGU^$J4JU!/QOGJ,fQ`S5fQG!)#]+N%C04B=jZ&%roP1!.(N)D@7Yo+5o.SZiH(>o0G254A:eqkED1L\"94dYhf]!rHtWZ`rh&*'[fGS81<iP",
    base45:
      "QXKUP9-DRK0CUG1CFT1307QH88GK00GYJ230U10ZP8JWHZSI55D5WJ%.1N*OW20Q2L1-DHH4G14T:60YM9%H%XU$P61S7Y4IICT0.IXM0%IJBBSU30XWFKS0N8WNDS36N+9T0J6X1",
  },
  {
    hex: "f9af2fa2265900afd7946a601e3615059d02cb07648849d2",
    base85: "`L8dcCRqTl*OY2t9yS#PodU}TWQa-9",
    base32: "7GXS7IRGLEAK7V4UNJQB4NQVAWOQFSYHMSEETUQ=",
    base32hex: "V6NIV8H6B40AVLSKD9G1SDGL0MEG5IO7CI44JKG=",
    ascii85: "q6)HG-<U>Pf9C#X*]=`:SH?t>A;Eh*",
    base45: "JPV:067%4+30IBR7KD* 3QT29%J0UP-VC/E9",
    z85: "}l8DCcrQtL/oy2T9Ys-pODu$twqA?9",
    uuencodeLine: "8^:\\OHB99`*_7E&I@'C85!9T\"RP=DB$G2\n",
  },
  {
    hex: "00360000fbdc1fa5008d8820e60a00167a1658e981fd22c771ccf8002cb70394b900c521d8b3c691df00ae7b2f41ef7ab4cf6af3744385e1bcce6c002e8ac5004ac75a763700989f00ccceed43",
    base85:
      "05$*s``jO;0F8(s<_Z87dKOsef&C)Kam@GtEVl!cxd6o>*t5ow-vF+AFG25mw9jhubVG&Vyv}R@E{eqfO2=AuHvpKQ0L;$qLj",
    base32:
      "AA3AAAH33QP2KAENRAQOMCQACZ5BMWHJQH6SFR3RZT4AALFXAOKLSAGFEHMLHRUR34AK46ZPIHXXVNGPNLZXIQ4F4G6M43AAF2FMKACKY5NHMNYATCPQBTGO5VBQ====",
    base32hex:
      "00R0007RRGFQA04DH0GEC2G02PT1CM79G7UI5HRHPJS00B5N0EABI06547CB7HKHRS0ASUPF87NNLD6FDBPN8GS5S6UCSR005Q5CA02AOTD7CDO0J2FG1J6ETL1G====",
    ascii85:
      "!&afWqqN9i!0)dWjpD)(H59WIJc-e5EQn1X/@P_G\\H'SlfX&S[hZ0g+01#&Q[*NLYF@1c@]Zt<n/rIUJ9#k+Y2ZT5;!6iaU6N",
    base45:
      "910000 $V104630I9HU3TM00OJF ABMJG%H4HHE%FVHT5GK0KHNK-OZHRS4PS8SR2M$/5GCUR%MJNDIVES-G4*NITDY*5W+OIK9SJB+.6BDJO4087QM1",
  },
  {
    hex: "bbb30ceccd323a7014529b145b7482b23992183800b02cc9712ed9aee7694160008553",
    base85: "yR!`J%`!T06jGZMTXcf5Ig%JS0I)2{aW2`e=V?J;0EJT",
    base32: "XOZQZ3GNGI5HAFCSTMKFW5ECWI4ZEGBYACYCZSLRF3M25Z3JIFQABBKT",
    base32hex: "NEPGPR6D68T7052IJCA5MT42M8SP461O02O2PIBH5RCQTPR985G011AJ",
    ascii85: "]<_q4bq_>!'N1D7>BGJ&3Kb4=!3e#rEA#qIk@m4i!/4>",
    base45: " WNNS1F.PKH7RP2ARJCPBNNGNC7Z23-30ZT5*DEGNRLBT-B8/20%1",
    uuencodeLine: 'CN[,,[,TR.G`44IL46W2"LCF2&#@`L"S)<2[9KN=I06``A5,`\n',
  },
  {
    hex: "851eb1674600f77b0044b344487b3c564feccf3a0669009b9e39e3b92400f8008700dea40092802800004a5f56009ea7b6bc00811500ce6eff99290046cd000061be00d9000000ad00005a5402b2f000eb4f291ea998d7f646af0e71e54bbed57bca74",
    base85:
      "g&whIMgaGF07SDyNP9e1PwdY+25A7Bo;l;WBmnpThXCHB0Fr<x002r~Rsf!-w!8p=6#&j||CuQOM$G^KVZH#_00023003H40<!P`>rW{jshHRHMz0QW<x9TRd&+b",
    base32:
      "QUPLCZ2GAD3XWACEWNCEQ6Z4KZH6ZTZ2AZUQBG46HHR3SJAA7AAIOAG6UQAJFABIAAAEUX2WACPKPNV4ACARKAGON37ZSKIAI3GQAADBXYANSAAAACWQAAC2KQBLF4AA5NHSSHVJTDL7MRVPBZY6KS562V54U5A=",
    base32hex:
      "GKFB2PQ603RNM024MD24GUPSAP7UPJPQ0PKG16SU77HRI900V008E06UKG0950180004KNQM02FAFDLS020HA06EDRVPIA808R6G0031NO0DI00002MG002QAG1B5S00TD7II7L9J3BVCHLF1POUAITUQLTSKT0=",
    ascii85:
      "Kc[L37KE10!(=.]8:*I\":[HCg#&+(,SiPiA,QRT>LB-2,!0Vj\\!!#Vu<WJ_h[_)Tk'`cNss-Y;97a1o5@D2`p!!!#$!!$2%!j_:qlVArNWL2<27^!;Aj\\*><HcgF",
    base45:
      "D$GAJMA%8+CVN10$TMF79BS7U4A+8QL 0K3050KMZS O4%FV03HQ6SB3039G0004I9B*AP2KP4N*20LT2G4Q3EWB85Z.80002GC$40000%30000*IBFF0FFUTXT-85 JLQDR5.87$1J:SS5OATFQ2",
  },
  {
    hex: "67398160807473392925443a34c8622f001d18076d3dda",
    base85: "XE}jjfOK;?DJ4WYG{|Bv038?yZ9Uo",
    base32: "M44YCYEAORZTSKJFIQ5DJSDCF4AB2GAHNU65U===",
    base32hex: "CSSO2O40EHPJIA958GT39I325S01Q607DKUTK===",
    ascii85: "B/tNNJ95im.4%AC1rs,Z!$)m]D*?S",
    base45: "A2D0GGYAGMPE3956S8CU6PICT00V13K D%4",
    uuencodeLine: "79SF!8(!T<SDI)40Z-,AB+P`=&`=M/=H`\n",
  },
  {
    hex: "67b5ae053eb616b4003900",
    base85: "XSJ>cKDHLL0672",
    base32: "M6224BJ6WYLLIABZAA======",
    base32hex: "CUQQS19UMOBB801P00======",
    ascii85: "B=4lG5.266!'(#",
    base45: ":4D::LY-77*2C1000",
    uuencodeLine: "+9[6N!3ZV%K0`.0``\n",
  },
  {
    hex: "b5e400e10000005e94c280890700f9101200c851e5266e4316b8a9c6a000aa7f17498b00b6471130da329079489bae7dcfacf67cb26900e8ca9a210081ae00289befdb22a38d0b890acc90321d1800ae02070ea70dcf",
    base85:
      "wd4Td00019l)`|C2LSmH5&+0i<tA=J7PzU#pa80W7fFi%wnq^#+A@%NNSm&G&#d-*vS|S5%9<enfvx~3oA28qqm2uR3e1o)9T)(v0tXJK4bK",
    base32:
      "WXSABYIAAAAF5FGCQCEQOAHZCAJABSCR4UTG4QYWXCU4NIAAVJ7ROSMLAC3EOEJQ3IZJA6KITOXH3T5M6Z6LE2IA5DFJUIIAQGXAAKE357NSFI4NBOEQVTEQGIORQAFOAIDQ5JYNZ4======",
    base32hex:
      "MNI01O800005T562G24GE07P20901I2HSKJ6SGOMN2KSD800L9VHEICB02R4E49GR8P90UA8JEN7RJTCUPUB4Q80T359K880G6N00A4RTVDI58SD1E4GLJ4G68EHG05E083GT9ODPS======",
    ascii85:
      '[H%>H!!!"*Peqs-#6=Q2&cg!MjX+k4(:^?`TE)!A(J0Mb[RUo`g+nb88=Qc1c`HhfZ=s=&b*jIRJZ\\u$S+#)UUQ#Y<$I"Se*>edZ!XB45%F5',
    base45:
      "Y:M050000420C IABG$*0+LVIC2QEPR/SC.DB*2$KLAAK.OLL.2YPH/1NZ72DQR+BI289T2MJBQA7V/OM750QRPX74XHG+004WJSVRJUKSK1JG1EAINU3*30OB0G%1PX1",
  },
  {
    hex: "acd42cabcced0da000a809492eb94ea984f49ee8b98c0000b9742e4400685dbb5a52b37cffb0c7a50d0021cdb300d1c07200007b68d998ff5088459000007fe71a6bb800e04798390400b400cb00",
    base85:
      "tkf*4%<T=J0H_H`F1b#rg!G>1xr_h+xpXc>0BBviT2ixo|FFlU4FDm{vjEY+asU8(XxW(mP>4m4004jI8f&-!;76D_1OT)E%K!",
    base32:
      "VTKCZK6M5UG2AAFIBFES5OKOVGCPJHXIXGGAAAFZOQXEIADILW5VUUVTPT73BR5FBUACDTNTADI4A4QAAB5WRWMY75IIQRMQAAAH7ZY2NO4ABYCHTA4QIAFUADFQA===",
    base32hex:
      "LJA2PAUCTK6Q0058154ITEAEL62F97N8N660005PEGN48038BMTLKKLJFJVR1HT51K023JDJ038S0SG001TMHMCOVT88GHCG0007VPOQDES01O27J0SG805K035G0===",
    ascii85:
      'XOJf%bj>k4!2p2q0"F`VK_1l"\\VpLg\\TBGl!,,ZM>#M\\Ss00P?%0.QrZN/CgEW?)dB\\AdQ:l%Q%!!%N3)Jch_i(\'.p"9>e/b5_',
    base45:
      "9%L5T5 +PNW1X30$71 +5M.9G G04KPKN0001KN9%5E20A%B$IB3VMQEWYAP/S1DC4ESMBNQOIEX20LBDHFJ68AXZ8000S7GDF3YBN+FS:AJYM00YM%TP",
  },
  {
    hex: "cb10670700763518a2000045014b39fe276e728b072364d0b9a6e8a989a2c4c6d10282c1652c1119a6e2a1",
    base85: "%MfP=0CqJPq5uFz0ZTdlCvI|!2P0(Axu)o;iK4{D(E@_OWh@aHrsAO",
    base32: "ZMIGOBYAOY2RRIQAABCQCSZZ7YTW44ULA4RWJUFZU3UKTCNCYTDNCAUCYFSSYEIZU3RKC===",
    base32hex: "PC86E1O0EOQHH8G0012G2IPPVOJMSSKB0SHM9K5PKRKAJ2D2OJ3D20K2O5IIO48PKRHA2===",
    ascii85: "b7J:k!-U4:U&Y0^!D>HP-Z3s_#:!d+\\YeSiM5%r.d/np9ALnE2VW+9",
    base45: "9UP51DS202W6RLKO10G70-E7E:4SLER+0NXC6LNQIT:HHJ*O1JQ%NGPZCC72H4LQ3",
    uuencodeLine: "KRQ!G!P!V-1BB``!%`4LY_B=N<HL'(V30N:;HJ8FBQ,;1`H+!92P1&:;BH0``\n",
  },
  {
    hex: "00f0c2c12088a4007287f2b2f44800ba567a4eeb16b9db0080ba9a2d9439f4594c000079ae810084008c82e0002dd894bee21597dc83c54262be",
    base85: "0Pw=WAc&*@a)<J=^hf}@R(ekB7P;F1fV!G3lsWWSOaK6Ru7LoA0E~j*04>;*zTy>^+=InJV!i",
    base32:
      "ADYMFQJARCSAA4UH6KZPISAAXJLHUTXLC245WAEAXKNC3FBZ6RMUYAAAPGXICAEEACGIFYAAFXMJJPXCCWL5ZA6FIJRL4===",
    base32hex:
      "03OC5G90H2I00SK7UAPF8I00N9B7KJNB2QSTM040NAD2R51PUHCKO000F6N8204402685O005NC99FN22MBTP0U589HBS===",
    ascii85: "!:[kA+GcfnEej4koLJtn<dIO,(:i0\"J@_1$PWAA=9E5'<Y(6S+!/uNf!%lif^>]logk3R4@_M",
    base45:
      "F50.RO354:WKOLEUUUV*U640/-A//9C*2*URECG4MJAXI3+UGR9V20X2M.20530OOG0104HR-5O$W2L*R8.OXLC",
  },
  {
    hex: "a828c2d40d00ecdf",
    base85: "s3^kJ4FK%l",
    base32: "VAUMFVANADWN6===",
    base32hex: "L0KC5L0D03MDU===",
    ascii85: "W$oO4%05bP",
    base45: "SBLGSO/S1O.T",
    z85: "S3]Kj4fk+L",
    uuencodeLine: '(J"C"U`T`[-\\`\n',
  },
  {
    hex: "5ae14504661496c63c00070000e800ab1cd547194a61038c2c8298d79dc2834300bffa48ae1a04d1a500e06be8e368003f0024fe54",
    base85: "TH!?mW)zmjJOBp(0O$a#9Mwk|N?`+xEP|NVox+1d0KfW3t{Mc<r2yb-=;LSrKL8~DQ~",
    base32:
      "LLQUKBDGCSLMMPAAA4AAB2AAVMONKRYZJJQQHDBMQKMNPHOCQNBQBP72JCXBUBGRUUAOA27I4NUAAPYAET7FI===",
    base32hex:
      "BBGKA1362IBCCF000S001Q00LCEDAHOP99GG731CGACDF7E2GD1G1FVQ92N1K16HKK0E0QV8SDK00FO04JV58===",
    ascii85: '>2_mQAe^QN49,Td!9aE`*7[Os8mqg\\/:s8@S\\g"H!5JA$Xr7GjV#]Fhki6=V56)u.;u',
    base45: "0MBSW8W+CX2JFQ7$*0750 301T3L:86I98K09S5MEJL.JXQGB40$SVK0MIR0U%KVGS*JTT6DI/7KU4*1",
  },
  {
    hex: "96510069ee001983e24f440096a34e846d76104f722f4cdccd003e6b25b2002f8f2df0749900004d19b37eba98e80052ec0000d343b400532ef585003b8a3c",
    base85: "mQes{?f@Bs;!i{XmZMIDZFUe(axYBW%>X`YC9(i7k1g<YnE(Jy8MA)6nCJjf>;M4ML$m->F7<@~JBmC",
    base32:
      "SZIQA2POAAMYHYSPIQAJNI2OQRWXMECPOIXUZXGNAA7GWJNSAAXY6LPQOSMQAACNDGZX5OUY5AAFF3AAADJUHNAAKMXPLBIAHOFDY===",
    base32hex:
      "IP8G0QFE00CO7OIF8G09D8QEGHMNC42FE8NKPN6D00V6M9DI00NOUBFGEICG002D36PNTEKOT0055R00039K7D00ACNFB1807E53O===",
    ascii85: "Q;IWrmJn,Wi_MrBQD73.D0?IdE\\C,AblBqC-*dM(O\"KjCR/d4])7+e'R-4NJli7%76aQhl0(jnu4,Q-",
    base45:
      "60JF20/3U6A3KRS%Q8/1JU-9W$DZ22QJEBW9A-P4+7KY4210N4I-HUIFJW109B3.0G*EJ$10Q$TV407P8%106.5S GWN7F1",
  },
  {
    hex: "5315bb91687a7a0700006b750087d9383d00771f25320059af005d00d2100055b0687022f500a82019",
    base85: "Qx&_BXnJ}F003)s0EgK)JpgwfB{Be6uK-;D(hvYuuxM~1^#G_K82",
    base32: "KMK3XELIPJ5AOAAANN2QBB6ZHA6QA5Y7EUZAAWNPABOQBUQQABK3A2DQEL2QBKBADE======",
    base32hex: "ACARN4B8F9T0E000DDQG11UP70UG0TOV4KP00MDF01EG1KGG01AR0Q3G4BQG1A1034======",
    ascii85: ";\\cp,BR4t0!!$eW!/K5e4TK[J,r,I'Y5hi.dLZCYY\\7u\"o`1p5)#",
    base45: "TMA2WNG9D9JF000EQD030XKR1W7U2FRV4:10P5M3YB1PQ+10PDM-7EZ/UKBLP0",
    uuencodeLine: "I4Q6[D6AZ>@<``&MU`(?9.#T`=Q\\E,@!9KP!=`-(0`%6P:'`B]0\"H(!D`\n",
  },
  {
    hex: "2fb2fcfe009bee54993b008176eafc19caafcf74adda0208f399ab2aee958ae27b00155eaab9b3c9a3605304007d",
    base85: "FS7jp0GsYqnL7Z1cIx~Y%CFCKt=a+z^O>tE?v;w-djJ()s=2etqhM160DS",
    base32: "F6ZPZ7QATPXFJGJ3ACAXN2X4DHFK7T3UVXNAECHTTGVSV3UVRLRHWAAVL2VLTM6JUNQFGBAAPU======",
    base32hex: "5UPFPVG0JFN5969R020NDQNS375AVJRKLND0427JJ6LILRKLHBH7M00LBQLBJCU9KDG56100FK======",
    ascii85: '0=(NT!1WCUR6(D"G3\\uCb-0-5XkEg^o9lX/mZi[hHN4deWk#IXUL7"\'!.=',
    base45: "F16B:VK30$5UWGJ*20M1F7*V2SP8AQ1:LPB0 ZUXSLC7U4PHXOFPV2AQLZWMJTKCMAZ20",
  },
  {
    hex: "8033c0008126a997c01eff09003ce54dea0046008a0017588f7b0dd0c2b88efdb1661f571bc4b85ff3a4ce00c9f168e6d1a100f0d28cca933e06",
    base85: "fHS}VfhMV!z#jhz06gVQ>HtOniU1c_k9!T!!nlt8v1T7v8^pL@^Q6uI$?<6B(V+nF(u~TJJ_Y",
    base32:
      "QAZ4AAEBE2UZPQA674EQAPHFJXVAARQARIABOWEPPMG5BQVYR363CZQ7K4N4JOC76OSM4AGJ6FUONUNBADYNFDGKSM7AM===",
    base32hex:
      "G0PS00414QKPFG0UVS4G0F759NL00HG0H801EM4FFC6T1GLOHRUR2PGVASDS9E2VUEICS069U5KEDKD103OD536AICV0C===",
    ascii85: "J2=t@JL7@_^`NL^!'K@;l2X9RM?\"GpO*_>__RPX)Z\">(Z)oT6no;'Y3amj',d@gR0dYu>44pC",
    base45:
      "E9GCCOWEGZJL.CO*AWF10L:S9QTA%83KH .2B6IQX1XROK3I9JMD/3/M3*DN2 U-1Q$NPYBDPMQF50ZRQJRP%$7",
  },
];

export const base58checkVariants: readonly VectorRow[] = [
  { hex: "", blake256: "6YcPkx", ripple: "sQJm86" },
  { hex: "000001", blake256: "11Cx2mTj", ripple: "rrBAWpqR" },
  { hex: "cc", blake256: "Q341gxT", ripple: "QnrSWz6" },
  {
    hex: "0000a0c5810033970036e637005fbc37f9000087c2ba",
    blake256: "11Ff5iWJ34siz9chvBjVNYx3Jfu18uYsxBy",
    ripple: "rrECn5WJsh15z9c6vBjV4YxsJCur3u85mwH",
  },
  {
    hex: "f857e100c8d1d2000094c3ac3b5c33000090007fd02c555efcf50000e70077c7f5",
    blake256: "9KkKVx1hWZ5oAfHxpzh5nBGkFUzrAXa1U3iHPrfZrkVrAJhQ1BV",
    ripple: "9KkKVxr6WZnowCHxFz6n8BGkE7ziwX2r7s5HPiCZikViwHkqFKi",
  },
];

/** Bytes 0x00 to 0xFF read by glibc 2.44 `iconv -f <page> -t UTF-8`, as the hex of that UTF-8. */
export const codePages: Readonly<Record<string, string>> = {
  ibm037:
    "00010203c29c09c2867fc297c28dc28e0b0c0d0e0f10111213c29dc28508c2871819c292c28f1c1d1e1fc280c281c282c283c2840a171bc288c289c28ac28bc28c050607c290c29116c293c294c295c29604c298c299c29ac29b1415c29e1a20c2a0c3a2c3a4c3a0c3a1c3a3c3a5c3a7c3b1c2a22e3c282b7c26c3a9c3aac3abc3a8c3adc3aec3afc3acc39f21242a293bc2ac2d2fc382c384c380c381c383c385c387c391c2a62c255f3e3fc3b8c389c38ac38bc388c38dc38ec38fc38c603a2340273d22c398616263646566676869c2abc2bbc3b0c3bdc3bec2b1c2b06a6b6c6d6e6f707172c2aac2bac3a6c2b8c386c2a4c2b57e737475767778797ac2a1c2bfc390c39dc39ec2ae5ec2a3c2a5c2b7c2a9c2a7c2b6c2bcc2bdc2be5b5dc2afc2a8c2b4c3977b414243444546474849c2adc3b4c3b6c3b2c3b3c3b57d4a4b4c4d4e4f505152c2b9c3bbc3bcc3b9c3bac3bf5cc3b7535455565758595ac2b2c394c396c392c393c39530313233343536373839c2b3c39bc39cc399c39ac29f",
  ibm273:
    "00010203c29c09c2867fc297c28dc28e0b0c0d0e0f10111213c29dc28508c2871819c292c28f1c1d1e1fc280c281c282c283c2840a171bc288c289c28ac28bc28c050607c290c29116c293c294c295c29604c298c299c29ac29b1415c29e1a20c2a0c3a27bc3a0c3a1c3a3c3a5c3a7c3b1c3842e3c282b2126c3a9c3aac3abc3a8c3adc3aec3afc3ac7ec39c242a293b5e2d2fc3825bc380c381c383c385c387c391c3b62c255f3e3fc3b8c389c38ac38bc388c38dc38ec38fc38c603a23c2a7273d22c398616263646566676869c2abc2bbc3b0c3bdc3bec2b1c2b06a6b6c6d6e6f707172c2aac2bac3a6c2b8c386c2a4c2b5c39f737475767778797ac2a1c2bfc390c39dc39ec2aec2a2c2a3c2a5c2b7c2a940c2b6c2bcc2bdc2bec2ac7cc2afc2a8c2b4c397c3a4414243444546474849c2adc3b4c2a6c3b2c3b3c3b5c3bc4a4b4c4d4e4f505152c2b9c3bb7dc3b9c3bac3bfc396c3b7535455565758595ac2b2c3945cc392c393c39530313233343536373839c2b3c39b5dc399c39ac29f",
  ibm500:
    "00010203c29c09c2867fc297c28dc28e0b0c0d0e0f10111213c29dc28508c2871819c292c28f1c1d1e1fc280c281c282c283c2840a171bc288c289c28ac28bc28c050607c290c29116c293c294c295c29604c298c299c29ac29b1415c29e1a20c2a0c3a2c3a4c3a0c3a1c3a3c3a5c3a7c3b15b2e3c282b2126c3a9c3aac3abc3a8c3adc3aec3afc3acc39f5d242a293b5e2d2fc382c384c380c381c383c385c387c391c2a62c255f3e3fc3b8c389c38ac38bc388c38dc38ec38fc38c603a2340273d22c398616263646566676869c2abc2bbc3b0c3bdc3bec2b1c2b06a6b6c6d6e6f707172c2aac2bac3a6c2b8c386c2a4c2b57e737475767778797ac2a1c2bfc390c39dc39ec2aec2a2c2a3c2a5c2b7c2a9c2a7c2b6c2bcc2bdc2bec2ac7cc2afc2a8c2b4c3977b414243444546474849c2adc3b4c3b6c3b2c3b3c3b57d4a4b4c4d4e4f505152c2b9c3bbc3bcc3b9c3bac3bf5cc3b7535455565758595ac2b2c394c396c392c393c39530313233343536373839c2b3c39bc39cc399c39ac29f",
  ibm1140:
    "00010203c29c09c2867fc297c28dc28e0b0c0d0e0f10111213c29dc28508c2871819c292c28f1c1d1e1fc280c281c282c283c2840a171bc288c289c28ac28bc28c050607c290c29116c293c294c295c29604c298c299c29ac29b1415c29e1a20c2a0c3a2c3a4c3a0c3a1c3a3c3a5c3a7c3b1c2a22e3c282b7c26c3a9c3aac3abc3a8c3adc3aec3afc3acc39f21242a293bc2ac2d2fc382c384c380c381c383c385c387c391c2a62c255f3e3fc3b8c389c38ac38bc388c38dc38ec38fc38c603a2340273d22c398616263646566676869c2abc2bbc3b0c3bdc3bec2b1c2b06a6b6c6d6e6f707172c2aac2bac3a6c2b8c386e282acc2b57e737475767778797ac2a1c2bfc390c39dc39ec2ae5ec2a3c2a5c2b7c2a9c2a7c2b6c2bcc2bdc2be5b5dc2afc2a8c2b4c3977b414243444546474849c2adc3b4c3b6c3b2c3b3c3b57d4a4b4c4d4e4f505152c2b9c3bbc3bcc3b9c3bac3bf5cc3b7535455565758595ac2b2c394c396c392c393c39530313233343536373839c2b3c39bc39cc399c39ac29f",
  ibm1141:
    "00010203c29c09c2867fc297c28dc28e0b0c0d0e0f10111213c29dc28508c2871819c292c28f1c1d1e1fc280c281c282c283c2840a171bc288c289c28ac28bc28c050607c290c29116c293c294c295c29604c298c299c29ac29b1415c29e1a20c2a0c3a27bc3a0c3a1c3a3c3a5c3a7c3b1c3842e3c282b2126c3a9c3aac3abc3a8c3adc3aec3afc3ac7ec39c242a293b5e2d2fc3825bc380c381c383c385c387c391c3b62c255f3e3fc3b8c389c38ac38bc388c38dc38ec38fc38c603a23c2a7273d22c398616263646566676869c2abc2bbc3b0c3bdc3bec2b1c2b06a6b6c6d6e6f707172c2aac2bac3a6c2b8c386e282acc2b5c39f737475767778797ac2a1c2bfc390c39dc39ec2aec2a2c2a3c2a5c2b7c2a940c2b6c2bcc2bdc2bec2ac7cc2afc2a8c2b4c397c3a4414243444546474849c2adc3b4c2a6c3b2c3b3c3b5c3bc4a4b4c4d4e4f505152c2b9c3bb7dc3b9c3bac3bfc396c3b7535455565758595ac2b2c3945cc392c393c39530313233343536373839c2b3c39b5dc399c39ac29f",
  ibm437:
    "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f606162636465666768696a6b6c6d6e6f707172737475767778797a7b7c7d7e7fc387c3bcc3a9c3a2c3a4c3a0c3a5c3a7c3aac3abc3a8c3afc3aec3acc384c385c389c3a6c386c3b4c3b6c3b2c3bbc3b9c3bfc396c39cc2a2c2a3c2a5e282a7c692c3a1c3adc3b3c3bac3b1c391c2aac2bac2bfe28c90c2acc2bdc2bcc2a1c2abc2bbe29691e29692e29693e29482e294a4e295a1e295a2e29596e29595e295a3e29591e29597e2959de2959ce2959be29490e29494e294b4e294ace2949ce29480e294bce2959ee2959fe2959ae29594e295a9e295a6e295a0e29590e295ace295a7e295a8e295a4e295a5e29599e29598e29592e29593e295abe295aae29498e2948ce29688e29684e2968ce29690e29680ceb1c39fce93cf80cea3cf83c2b5cf84cea6ce98cea9ceb4e2889ecf86ceb5e288a9e289a1c2b1e289a5e289a4e28ca0e28ca1c3b7e28988c2b0e28899c2b7e2889ae281bfc2b2e296a0c2a0",
};

/**
 * GSMG.IO 5 BTC puzzle, phase 3.2.1 (puzzlehunt/gsmgio-5btc-puzzle README at fb92dd1). `shown` is
 * the blob after "One for one, four for one.", which the README prints in CP866, read as
 * Windows-1252 by CPython 3.12.13; `letters` is the README text it turns into.
 */
export const gsmg = {
  shown:
    "ÎÈ,Îø%_ÁøøÇ%ÍÏ/ÇÈ:_öøÃÑøÍÌ?Ç/øÈÍ,::ÈÅÑ,ÃÏøÍ`/È?Ï`>%ÁÂÈÉÏÃÃÎÅ///ÌöÃ%ÊÌÎ?,%ÑÅ??ÌÁÑÁÌö`ÏÏÍ,ÍÍ[À%ÃÏøÏÁ,?ÅË>ÅÂÎÈ:_>ÈÁÍ%ÇøÍ[Ç_Ê/ÂÑÑÁöøÈÎ[/ÉÂËøÉ/ÍÇø_ÀöÉÇ/ÉÇÍ`ÀÀÑÏÅÌÎÌÅø?Ã/ÉÑ:ËÁ>È`ÁËÉ_Å[ÇÍ/:_`Ç_>ÊÂ:Ñ?`ÇÍ[ÎÉ:[Ã_ÏÌ?È?_?Â%ÃÁÂ%[>ÅøøËÁ%Ë>%Ï/ÁÇ[>ÏÌ:>/`>/[Á/:ÇÃ:ÁÍ>øÁÁÏöÎÇö`ËÉöøø?Ë/%/Â:Í/ø%øøøÈÁ/ÃÎÎ>:øÊ`ÇË>,öÍÌË_,ÍÂ>>Ñ_?øÍ,?öÁ>Ë>%ÃÌÃ/ÂÅÁÍö_`ÉÂÉÏÈ>_:ÑÈÂÈÉÏÍ,ÍÏÃ>Ì_ÃøÁøÌÍÑÏÍÌÉÉÎÅÏÅø:øøÈ>ÅÍ`/%?/ÎË>,øøÍÇ?Ç,[/:ÊÅÇ_ÊøÂÇÑ[ÁÅËöÀ>ÈÈÈÁøÉÀ_:Ê,ÀÂËÈÑ/Â>/Ëö_`ÈÅÇÉÇÑ_[/ÀÅöÎ%ÇÍÎÉ///Â/Â`ÈÌÉÇÁÈÎ>øË,>ÂÑ>øÌÌÏ:Ê,Ã[:ö_ÇøÇÁ:ö_`À,ÉÈÉÊÑÌ%`ÇÀ?%ÇÍ?[ø?Á[Ï/,/Ã?_%Í?À/?Ì_ÇÌ,ÑÁÇÁ,Å,ÑÈÍÁ%_`>ÂøÍÇ?Î?Â%øÑ`ö/,ÂÀÍÌÂÍ%øÃ>>È[Ã_øÉÀËÃÀ,[/Î/:Ç/,ÑÁøÁ%`Î/ÂÂ,?ÑÈ`[ÃÎÍËÇ,Â[öÏ:Í/ÀÑÎÃ_ÅöÀ_Â/Ï:Ç_>Á,Á%ÇÍ?[ø`,ÍÇ_>ÌÑ>ÑÊÁÅöÉ:%Á>Â`ÁÌÁ_>øÍ[/%ÁÁÑ/öÎÊö_`ÇÀ_?À%Á?øÉ,É>>:ÉÂ??È>É_[`Â_ÀÑ/öÌ_ÊÀ__>É`ÂÅÈ%%É,[Ñ:ÍÑÇ_öÉøÎÑÁÇÌÏ/È%ÑøÑÈÍÀ?ÈËÃÉÅ:_/,_Ç>øÉ:Ñ>`ÌÈ:?Å`ÅÑÅÎÈ_ÏÂÈÅÇ%øÌÈÈøÅÑÃ?ÇËÅÁ_ø,øÑ`/ÈÍÀ?_/`ÉÈ:ÏÈÍÈ%`_ÈÏøøÍÂ_ÈÏÏÍÇ_>ÏöøÇÀÇ,Ê%Ã%_:Ñ>ÍËÇøÇÊÍÑÈÍ>ÑÑÁÀÎÃÀÑÊÁÎÀøø%_ÑÂÌÊÈÁÇ%ÉÏ`%ÏÈ:_/ÉÁÁ/ÏÇ`ÏÂ/:ËÑË_Ê>ÈÁÏ/ÃÌÅÎÀÂ_öø:ø_ÀÑ/Å//ÑÇÊöË_Ê>ÈÅÏÉ,[Éø,[ÑÏÉöÎÊÏ[?Èö_Ê:/:ÇÈ`/Á?È?ÈÍÇÊ?Ï`>Ã_øÉÀ[ÁÁÅ[ÅÈÑÈ_[>øÀÉ>:,Î>øøÉËöÊ>ÅöÁÏ/`ÀöÃ%Ï:ÍÈ`Á%Ë_Â`ÌÏÉ:_ÍÏÇöÎÌ?ËÁ%/ø///,_É>,ö>ÈÁö,ø:ÏÈ?`È/Ê:ÉÏ,%ÏÉ[?Ï:Í/,ÁÑÉËÅÍ>ÍÂ:[Í/?`ÁÅ%È,ÏÇÏÃ>ÑÁøÑÉÁÅÀ,`ÉÌÉÉ?ÉÍÏÑ>ÅÁ[öÁ_/:øÉ%ÉÏÅ`,Á/ö?Í__Á//ÎÑÂö%ÁÀÏÃÍÂË[öøÈËÃÁÉÌÍÌÁÇÏÉ`ÀÊÁ>/>ÊÁ%ËÃÍ%ÃÈø_É_[?ÉÁÈÎ,%%Â_ÀÁ,Ç:ÊÌÑÉËÌ`ÎÉöÀÅ:_/>øÉÇÇË>ÏÅËÉ,ÈÏ?ÀÊÎ:>__Å?_?ÀÑöøÂ?øÉÏøÈ?_Ñ>>ÑÇÃøÍ%ËøÍ[ÅÂ_?ÌÁÑÁ/ÍÎÀÑ/[ÅöÑÉ/ÍÅÑ`/,Ç`ËÃ?ËÑö_/ËÊ:,Ã?ÏÅÏÌÍÂ/ÍÁøÑöÎÊö_`ÇË_ÑÏø`Áø/_É:`%Ï//ÁÏ/öÁ%`ÂÁ/Ï?ÂÎÉ[ÎÏ://öÍ,ÈÎÍ,ÍÀÌ:ÈÂÇÃÅ/[À/ÃÎË_ÑÏ,ÂÇ%ÃÑÁÀøÍÇ,[:Ï%Á>/,ÁÈ,Ç,%_Â%ÈÊ`Î/,ÁÈÍÇ,Ç,Çøø_`ÎÎÀ?ÅøÏÇÈÏÉÑ[``_ÉÅ?ÎÌ>?À,À///ÂÏÂ:/ÅÀ/Ç>É>ÃË/?_:/ÁÁ/ÏÁ%,Ë%ÇÉ%ÏÑÅÑö",
  letters:
    "vtkvplmepphluwahtzmjpfipuxohaptukzztgikfwpuyatowynlebtqwffvgaaaxjflrxvokligooxeiexjywwukuucdlfwpwekogsngbvtzmnteulhpuchmrabiiejptvcaqbspqauhpmdjqhaqhuyddiwgxvxgpofaqizsentyesqmgchuazmyhmnrbzioyhucvqzcfmwxotomoblfeblcngppselsnlwaehcnwxznaynaceazhfzeunpeewjvhjysqjpposalabzuaplpppteafvvnzpryhsnkjuxsmkubnnimopukojensnlfxfabgeujmyqbqwtnmzitbtqwukuwfnxmfpepxuiwuxqqvgwgpzpptnguyaloavsnkppuhohkcazrghmrpbhicegsjdntttepqdmzrkdbstiabnasjmytghqhimcadgjvlhuvqaaababytxqhetvnpsknbinpxxwzrkfczjmhphezjmydkqtqrixlyhdolhuocpoecwakafomluodaoxmhxkiehekgkituelmynbpuhovoblpiyjakbduxbulpfnntcfmpqdsfdkcavazhakiepelyvabbkoitycfvushkbcjwzuadivfmgjdmbawzhmnekelhuocpykuhmnxiniregjqzlenbyexemnpucaleeiajvrjmyhdmodleopqkqnnzqbootnqmcybmdiajxmrdmmnqybgtllqkcizuihmjqpviehxwatlipitudotsfqgzmakmhnpqzinyxtzogygigvtmwbtghlpxttpgifohsgempkpiyatudomayqtzwtutlymtwppubmtwwuhmnwjphdhkrlflmzinushphruituniiedvfdirevdpplmibxrtehlqwylwtzmaqeeawhywbazsismrntewafxgvdbmjpzpmdiagaaihrjsmrntgwqkcqpkciwqjvrwcotjmrzazhtyaeototuhrowynfmpqdceegcgtitmcnpdqnzkvnppqsjrngjewaydjflwzutyelsmbyxwqzmuwhjvxoselapaaakmqnkjntejkpzwtoytarzqwklwqcowzuakeiqsgunubzcuaoyegltkwhwfniepiqegdkyqxqqoquwingecjemazpqlqwgykeajoummeaavibjledwfubscjptsfeqxuxehwqydrenanrelsfulftpmqmcoqetvkllbmdekhzrxiqsxyvqjdgzmanpqhhsnwgsqktwodrvznmmgomodijpbopqwptominnihfpulspucgbmoxeieauvdiacgjiqaugiyakhysfosijmasrzkfowgwxubauepijvrjmyhsmiwpyepamqzylwaaewajelybeawobvqcvwzaajuktvukudxztbhfgacdafvsmiwkbhlfiedpuhkczwlenaketkhklmbltryvaketuhkhkhppmyvvdogpwhtwqicyymqgovxnodkdaaabwbzagdahnqnfsaomzaeeawelkslhqlwigij",
} as const;

export const monero: readonly VectorRow[] = [
  { hex: "", "base58-blocks": "" },
  { hex: "00", "base58-blocks": "11" },
  { hex: "39", "base58-blocks": "1z" },
  { hex: "ff", "base58-blocks": "5Q" },
  { hex: "0000", "base58-blocks": "111" },
  { hex: "0039", "base58-blocks": "11z" },
  { hex: "0100", "base58-blocks": "15R" },
  { hex: "ffff", "base58-blocks": "LUv" },
  { hex: "000000", "base58-blocks": "11111" },
  { hex: "ffffff", "base58-blocks": "2UzHL" },
  { hex: "ffffffff", "base58-blocks": "7YXq9G" },
  { hex: "ffffffffff", "base58-blocks": "VtB5VXc" },
  { hex: "ffffffffffff", "base58-blocks": "3CUsUpv9t" },
  { hex: "ffffffffffffff", "base58-blocks": "Ahg1opVcGW" },
  { hex: "ffffffffffffffff", "base58-blocks": "jpXCZedGfVQ" },
  { hex: "0000000000000000", "base58-blocks": "11111111111" },
  { hex: "000000000000000000", "base58-blocks": "1111111111111" },
  { hex: "06156013762879f7ffffffffff", "base58-blocks": "22222222222VtB5VXc" },
  { hex: "48656c6c6f2c204d6f6e65726f21", "base58-blocks": "D7LMXYjYZ7S1xVPgU67i" },
];

export const protoc = {
  hex: "08071203089601190123456789abcdef25efcdab8908ffffffffffffffffff01",
  fields: [
    { field: 1, wire: 0, value: 7n },
    { field: 2, wire: 2, value: [{ field: 1, wire: 0, value: 150n }] },
    { field: 3, wire: 1, value: Uint8Array.of(1, 35, 69, 103, 137, 171, 205, 239) },
    { field: 4, wire: 5, value: Uint8Array.of(239, 205, 171, 137) },
    { field: 1, wire: 0, value: 18446744073709551615n },
  ],
} as const;

export const gnupg = {
  hex: "0b30557a9fc4e90e33587da2c7ec11365b80a5caef14395e83a8cdf2173c6186abd0f51a3f6489aed3f81d42678cb1d6fb20456a8fb4d9fe23486d92b7dc01264b7095badf04294e7398bde2072c51769bc0e50a2f54799ec3e80d32577ca1c6eb10355a",
  armored:
    '-----BEGIN PGP ARMORED FILE-----\nComment: Use "gpg --dearmor" for unpacking\n\nCzBVep/E6Q4zWH2ix+wRNluApcrvFDleg6jN8hc8YYar0PUaP2SJrtP4HUJnjLHW\n+yBFao+02f4jSG2St9wBJktwlbrfBClOc5i94gcsUXabwOUKL1R5nsPoDTJXfKHG\n6xA1Wg==\n=z6pb\n-----END PGP ARMORED FILE-----\n',
} as const;

export const whatwg: Readonly<Record<string, string>> = {
  "Universit&auml;t": "Universität",
  "it&#146;s": "it’s",
  "&copy 2001": "© 2001",
  "&copy2001": "©2001",
  "&notit;": "¬it;",
  "&notin;": "∉",
  "AT&T": "AT&T",
  "&ampere": "&ere",
  "&#x;": "&#x;",
  "&#0;": "\uFFFD",
  "&#x110000;": "\uFFFD",
  "&#xD800;": "\uFFFD",
  "&#129;": "\u0081",
  "&#x80;": "€",
  "&#x1F600;": "😀",
  "&#0000065;": "A",
  "&#99999999999;": "\uFFFD",
  "&hellip": "&hellip",
  "&hellip;": "…",
  "&fjlig;": "fj",
  "&nvlt;": "<\u20D2",
  "&NotEqualTilde;": "≂\u0338",
  "&Amp;": "&Amp;",
  "&;": "&;",
};

/** One number of 40 digits in each numeral, and `Hello` as a number. */
export const integers = {
  decimal: "1234567890123456789012345678901234567890",
  hex: "03a0c92075c0dbf3b8acbc5f96ce3f0ad2",
  octal: "16406222016560155763561262742771331617605322",
  base9: "83148456176406514527787617677760005720350",
  bijective9: "83148456176396514527787617677758895719349",
  base62: "SGanGcXwnJ9W342dtGIKHK",
  bijectiveLetters: "GRNCEECJJMJNTKPABNGCKYAPXKFJ",
  hello: "310939249775",
} as const;

/** Text and the codes python-baudot writes for it, a letters or figures shift first. */
export const baudot = {
  ita2: [
    { text: "U", codes: "31 7" },
    { text: "JZ", codes: "31 11 17" },
    { text: ".DE8G", codes: "27 28 31 9 1 27 6 31 26" },
    { text: "X:D6NCF10EPF", codes: "31 29 27 14 31 9 27 21 31 12 14 13 27 23 22 31 1 22 13" },
    {
      text: "91D-HO,,:D-:ZDOC9IS0J8H-T9/LG:",
      codes:
        "27 24 23 31 9 27 3 31 20 24 27 12 12 14 31 9 27 3 14 31 17 9 24 14 27 24 31 6 5 27 22 31 11 27 6 31 20 27 3 31 16 27 24 29 31 18 26 27 14",
    },
    {
      text: "-,MXG9'E-D)N5/81U3:3XTPL PF-T75V+2S(EH60KVJ50C?E9-UV W(5:3EF",
      codes:
        "27 3 12 31 28 29 26 27 24 5 31 1 27 3 31 9 27 18 31 12 27 16 29 6 23 31 7 27 1 14 1 31 29 16 22 18 4 22 13 27 3 31 16 27 7 16 31 30 27 17 19 31 5 27 15 31 1 20 27 21 22 31 15 30 11 27 16 22 31 14 27 25 31 1 27 24 3 31 7 30 4 19 27 15 16 14 1 31 1 13",
    },
  ],
  "us-tty": [
    { text: "R", codes: "31 10" },
    { text: "4 ", codes: "27 10 4" },
    { text: "?ED! ", codes: "27 25 31 1 9 27 13 4" },
    { text: "T.-/2S$Y?WB3", codes: "31 16 27 28 3 29 19 31 5 27 9 31 21 27 25 31 19 25 27 1" },
    {
      text: "WK)H5DN'SI&PZZ5FK2Z9RI19R$0W/Y",
      codes:
        "31 19 15 27 18 31 20 27 16 31 9 12 27 11 31 5 6 27 26 31 22 17 17 27 16 31 13 15 27 19 31 17 27 24 31 10 6 27 23 24 31 10 27 9 22 31 19 27 29 31 21",
    },
    {
      text: "OJFLJO?OA5:LQSAJ08X)-UI 6)./&D3'/;9ZZZZG4,ZDMEN2KHV(DGA-J8GX",
      codes:
        "31 24 11 13 18 11 24 27 25 31 24 3 27 16 14 31 18 23 5 3 11 27 22 6 31 29 27 18 3 31 7 6 4 27 21 18 28 29 26 31 9 27 1 11 29 30 24 31 17 17 17 17 26 27 10 12 31 17 9 28 1 12 27 19 31 15 20 30 27 15 31 9 26 3 27 3 31 11 27 6 31 26 29",
    },
  ],
} as const;

/** Codebooks with a text and the bits bitarray writes for it. */
export const prefixCodes = [
  {
    codebook: { A: "0", B: "10", R: "110", C: "1110", D: "1111" },
    text: "ABRACADABRA",
    bits: "01011001110011110101100",
  },
  {
    codebook: {
      " ": "110",
      ",": "01000",
      a: "111",
      c: "01110",
      d: "0110",
      e: "1011",
      h: "01001",
      k: "1001",
      n: "0101",
      r: "1000",
      s: "10100",
      t: "00",
      u: "10101",
      w: "01111",
    },
    text: "attack at dawn, then retreat at dusk",
    bits: "1110000111011101001110111001100110111011110101010001100001001101101011101000101100100010111110011011100110011010101101001001",
  },
] as const;

/** Text in four scripts and an emoji, and the code points CPython gives its characters. */
export const codePoints = {
  text: "Zażółć gęślą jaźń. Ελλάδα, Привет, 日本語 🎉\uFEFF\u{10FFFF}",
  numbers:
    "90 97 380 243 322 263 32 103 281 347 108 261 32 106 97 378 324 46 32 917 955 955 940 948 945 44 32 1055 1088 1080 1074 1077 1090 44 32 26085 26412 35486 32 127881 65279 1114111",
  hex: "U+005A U+0061 U+017C U+00F3 U+0142 U+0107 U+0020 U+0067 U+0119 U+015B U+006C U+0105 U+0020 U+006A U+0061 U+017A U+0144 U+002E U+0020 U+0395 U+03BB U+03BB U+03AC U+03B4 U+03B1 U+002C U+0020 U+041F U+0440 U+0438 U+0432 U+0435 U+0442 U+002C U+0020 U+65E5 U+672C U+8A9E U+0020 U+1F389 U+FEFF U+10FFFF",
} as const;

/** All 64 squares by index from 0 in each layout, and as pairs with a1 = 0. */
export const chessSquares = {
  a1: "a1 b1 c1 d1 e1 f1 g1 h1 a2 b2 c2 d2 e2 f2 g2 h2 a3 b3 c3 d3 e3 f3 g3 h3 a4 b4 c4 d4 e4 f4 g4 h4 a5 b5 c5 d5 e5 f5 g5 h5 a6 b6 c6 d6 e6 f6 g6 h6 a7 b7 c7 d7 e7 f7 g7 h7 a8 b8 c8 d8 e8 f8 g8 h8",
  a8: "a8 b8 c8 d8 e8 f8 g8 h8 a7 b7 c7 d7 e7 f7 g7 h7 a6 b6 c6 d6 e6 f6 g6 h6 a5 b5 c5 d5 e5 f5 g5 h5 a4 b4 c4 d4 e4 f4 g4 h4 a3 b3 c3 d3 e3 f3 g3 h3 a2 b2 c2 d2 e2 f2 g2 h2 a1 b1 c1 d1 e1 f1 g1 h1",
  file: "a1 a2 a3 a4 a5 a6 a7 a8 b1 b2 b3 b4 b5 b6 b7 b8 c1 c2 c3 c4 c5 c6 c7 c8 d1 d2 d3 d4 d5 d6 d7 d8 e1 e2 e3 e4 e5 e6 e7 e8 f1 f2 f3 f4 f5 f6 f7 f8 g1 g2 g3 g4 g5 g6 g7 g8 h1 h2 h3 h4 h5 h6 h7 h8",
  pairs:
    "(0, 0) (1, 0) (2, 0) (3, 0) (4, 0) (5, 0) (6, 0) (7, 0) (0, 1) (1, 1) (2, 1) (3, 1) (4, 1) (5, 1) (6, 1) (7, 1) (0, 2) (1, 2) (2, 2) (3, 2) (4, 2) (5, 2) (6, 2) (7, 2) (0, 3) (1, 3) (2, 3) (3, 3) (4, 3) (5, 3) (6, 3) (7, 3) (0, 4) (1, 4) (2, 4) (3, 4) (4, 4) (5, 4) (6, 4) (7, 4) (0, 5) (1, 5) (2, 5) (3, 5) (4, 5) (5, 5) (6, 5) (7, 5) (0, 6) (1, 6) (2, 6) (3, 6) (4, 6) (5, 6) (6, 6) (7, 6) (0, 7) (1, 7) (2, 7) (3, 7) (4, 7) (5, 7) (6, 7) (7, 7)",
} as const;

export const chessBitboards: readonly VectorRow[] = [
  { hex: "0000000810000000", square: "e4 d5" },
  { hex: "000000000000ff00", square: "a2 b2 c2 d2 e2 f2 g2 h2" },
  { hex: "0000001818000000", square: "d4 e4 d5 e5" },
  { hex: "8100000000000081", square: "a1 h1 a8 h8" },
  { hex: "ff000000000000ff", square: "a1 b1 c1 d1 e1 f1 g1 h1 a8 b8 c8 d8 e8 f8 g8 h8" },
  {
    hex: "55aa55aa55aa55aa",
    square:
      "b1 d1 f1 h1 a2 c2 e2 g2 b3 d3 f3 h3 a4 c4 e4 g4 b5 d5 f5 h5 a6 c6 e6 g6 b7 d7 f7 h7 a8 c8 e8 g8",
  },
  {
    hex: "ffffffffffffffff",
    square:
      "a1 b1 c1 d1 e1 f1 g1 h1 a2 b2 c2 d2 e2 f2 g2 h2 a3 b3 c3 d3 e3 f3 g3 h3 a4 b4 c4 d4 e4 f4 g4 h4 a5 b5 c5 d5 e5 f5 g5 h5 a6 b6 c6 d6 e6 f6 g6 h6 a7 b7 c7 d7 e7 f7 g7 h7 a8 b8 c8 d8 e8 f8 g8 h8",
  },
];

/** Positions as FEN, the board square by square in each layout, as `str(board)`, and as bitboards. */
export const chessPositions: readonly VectorRow[] = [
  {
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    a1: "RNBQKBNRPPPPPPPP................................pppppppprnbqkbnr",
    a8: "rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR",
    file: "RP....prNP....pnBP....pbQP....pqKP....pkBP....pbNP....pnRP....pr",
    diagram:
      "r n b q k b n r\np p p p p p p p\n. . . . . . . .\n. . . . . . . .\n. . . . . . . .\n. . . . . . . .\nP P P P P P P P\nR N B Q K B N R",
    bitboards:
      "000000000000ff000000000000000042000000000000002400000000000000810000000000000008000000000000001000ff00000000000042000000000000002400000000000000810000000000000008000000000000001000000000000000",
  },
  {
    fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
    a1: "RNBQKBNRPPPP.PPP............P...................pppppppprnbqkbnr",
    a8: "rnbqkbnrpppppppp....................P...........PPPP.PPPRNBQKBNR",
    file: "RP....prNP....pnBP....pbQP....pqK..P..pkBP....pbNP....pnRP....pr",
    diagram:
      "r n b q k b n r\np p p p p p p p\n. . . . . . . .\n. . . . . . . .\n. . . . P . . .\n. . . . . . . .\nP P P P . P P P\nR N B Q K B N R",
    bitboards:
      "000000001000ef000000000000000042000000000000002400000000000000810000000000000008000000000000001000ff00000000000042000000000000002400000000000000810000000000000008000000000000001000000000000000",
  },
  {
    fen: "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2",
    a1: "RNBQKBNRPPPP.PPP............P.....p.............pp.ppppprnbqkbnr",
    a8: "rnbqkbnrpp.ppppp..........p.........P...........PPPP.PPPRNBQKBNR",
    file: "RP....prNP....pnBP..p..bQP....pqK..P..pkBP....pbNP....pnRP....pr",
    diagram:
      "r n b q k b n r\np p . p p p p p\n. . . . . . . .\n. . p . . . . .\n. . . . P . . .\n. . . . . . . .\nP P P P . P P P\nR N B Q K B N R",
    bitboards:
      "000000001000ef000000000000000042000000000000002400000000000000810000000000000008000000000000001000fb00040000000042000000000000002400000000000000810000000000000008000000000000001000000000000000",
  },
  {
    fen: "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
    a1: "RNBQKB.RPPPP.PPP.....N......P.....p.............pp.ppppprnbqkbnr",
    a8: "rnbqkbnrpp.ppppp..........p.........P........N..PPPP.PPPRNBQKB.R",
    file: "RP....prNP....pnBP..p..bQP....pqK..P..pkBPN...pb.P....pnRP....pr",
    diagram:
      "r n b q k b n r\np p . p p p p p\n. . . . . . . .\n. . p . . . . .\n. . . . P . . .\n. . . . . N . .\nP P P P . P P P\nR N B Q K B . R",
    bitboards:
      "000000001000ef000000000000200002000000000000002400000000000000810000000000000008000000000000001000fb00040000000042000000000000002400000000000000810000000000000008000000000000001000000000000000",
  },
  {
    fen: "4k3/8/8/8/8/8/4P3/4K3 w - - 5 39",
    a1: "....K.......P...............................................k...",
    a8: "....k...............................................P.......K...",
    file: "................................KP.....k........................",
    diagram:
      ". . . . k . . .\n. . . . . . . .\n. . . . . . . .\n. . . . . . . .\n. . . . . . . .\n. . . . . . . .\n. . . . P . . .\n. . . . K . . .",
    bitboards:
      "000000000000100000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000000000000000000000000000000000000000000000000000001000000000000000",
  },
  {
    fen: "rnb1kbnr/ppp2p2/3pp3/6q1/P6P/4P2N/1PPP1PPR/RNBQKB2 b Qkq a3 0 9",
    a1: "RNBQKB...PPP.PPR....P..NP......P......q....pp...ppp..p..rnb.kbnr",
    a8: "rnb.kbnrppp..p.....pp.........q.P......P....P..N.PPP.PPRRNBQKB..",
    file: "R..P..prNP....pnBP....pbQP...p..K.P..p.kBP....pb.P..q..n.RNP...r",
    diagram:
      "r n b . k b n r\np p p . . p . .\n. . . p p . . .\n. . . . . . q .\nP . . . . . . P\n. . . . P . . N\n. P P P . P P R\nR N B Q K B . .",
    bitboards:
      "0000000081106e0000000000008000020000000000000024000000000000800100000000000000080000000000000010002718000000000042000000000000002400000000000000810000000000000000000040000000001000000000000000",
  },
  {
    fen: "rnb2knr/pp3qb1/4pp2/2p4P/PPp2N2/R3PPP1/3P3R/1NBQKB2 w - - 1 21",
    a1: ".NBQKB.....P...RR...PPP.PPp..N....p....P....pp..pp...qb.rnb..knr",
    a8: "rnb..knrpp...qb.....pp....p....PPPp..N..R...PPP....P...R.NBQKB..",
    file: "..RP..prN..P..pnB..pp..bQP......K.P..p..B.PN.pqk..P...bn.R..P..r",
    diagram:
      "r n b . . k n r\np p . . . q b .\n. . . . p p . .\n. . p . . . . P\nP P p . . N . .\nR . . . P P P .\n. . . P . . . R\n. N B Q K B . .",
    bitboards:
      "000000800370080000000000200000020000000000000024000000000001800000000000000000080000000000000010000330040400000042000000000000000440000000000000810000000000000000200000000000002000000000000000",
  },
  {
    fen: "2b3n1/1Q3kN1/2nq1p1r/2p1p2P/1p2P3/R1pN1PPR/3P4/2B1KB2 b - - 7 39",
    a1: "..B.KB.....P....R.pN.PPR.p..P.....p.p..P..nq.p.r.Q...kN...b...n.",
    a8: "..b...n..Q...kN...nq.p.r..p.p..P.p..P...R.pN.PPR...P......B.KB..",
    file: "..R........p..Q.B.p.pn.b.PN..q..K..Pp...B.P..pk...P...Nn..R.Pr..",
    diagram:
      ". . b . . . n .\n. Q . . . k N .\n. . n q . p . r\n. . p . p . . P\n. p . . P . . .\nR . p N . P P R\n. . . P . . . .\n. . B . K B . .",
    bitboards:
      "000000801060080000400000000800000000000000000024000000000081000000020000000000000000000000000010000020140204000040000400000000000400000000000000000080000000000000000800000000000020000000000000",
  },
  {
    fen: "6n1/3k1q2/b6P/2p3B1/R7/2pP1pPR/8/1Q2K2B w - - 0 61",
    a1: ".Q..K..B..........pP.pPRR.........p...B.b......P...k.q........n.",
    a8: "......n....k.q..b......P..p...B.R.........pP.pPR.........Q..K..B",
    file: "...R.b..Q.........p.p.....P...k.K.........p...q...P.B..nB.R..P..",
    diagram:
      ". . . . . . n .\n. . . k . q . .\nb . . . . . . P\n. . p . . . B .\nR . . . . . . .\n. . p P . p P R\n. . . . . . . .\n. Q . . K . . B",
    bitboards:
      "000080000048000000000000000000000000004000000080000000000180000000000000000000020000000000000010000000040024000040000000000000000000010000000000000000000000000000200000000000000008000000000000",
  },
];

export const cashAddresses = [
  [
    "ecash",
    "08000102030405060708090a0b0c0d0e0f10111213",
    "ecash:pqqqzqsrqszsvpcgpy9qkrqdpc83qygjzvkm4ar5kg",
  ],
  [
    "ectest",
    "08000102030405060708090a0b0c0d0e0f10111213",
    "ectest:pqqqzqsrqszsvpcgpy9qkrqdpc83qygjzvsstaye4e",
  ],
  [
    "bchtest",
    "0b000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f",
    "bchtest:pvqqzqsrqszsvpcgpy9qkrqdpc83qygjzv2p29shrqv35xcur50p75dfqqc8x",
  ],
  ["other", "fc0001", "other:lsqqz2nhtdmv8"],
  ["p", "ff", "p:lu3sc5gnla"],
] as const;
