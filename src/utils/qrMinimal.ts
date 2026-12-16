/**
 * Pure JavaScript/TypeScript ISO/IEC 18004 QR Code encoder (Byte mode, ECC Level M, Versions 1-9).
 * Zero external dependencies — embedded inside the standalone single-file HTML export for 100% offline UPI QR rendering.
 */

export const QR_MINIMAL_SOURCE = `
(function(global) {
  var GF_EXP = new Array(512);
  var GF_LOG = new Array(256);
  (function() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEcc(data, eccLen) {
    var gen = rsGeneratorPoly(eccLen);
    var res = new Array(data.length + eccLen).fill(0);
    for (var i = 0; i < data.length; i++) res[i] = data[i];
    for (var i = 0; i < data.length; i++) {
      var coef = res[i];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version 1..9 ECC Level M spec: [totalDataCodewords, eccPerBlock, group1Blocks, group1DataLen, group2Blocks, group2DataLen, alignCoords]
  var VERSIONS_M = [
    null,
    [16,  10, 1, 16, 0, 0,  []],
    [28,  16, 1, 28, 0, 0,  [6, 18]],
    [44,  26, 1, 44, 0, 0,  [6, 22]],
    [64,  18, 2, 32, 0, 0,  [6, 26]],
    [86,  24, 2, 43, 0, 0,  [6, 30]],
    [108, 16, 4, 27, 0, 0,  [6, 34]],
    [124, 18, 4, 31, 0, 0,  [6, 22, 38]],
    [154, 22, 2, 38, 2, 39, [6, 24, 42]],
    [182, 22, 3, 36, 2, 37, [6, 26, 46]]
  ];

  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 128) out.push(c);
      else if (c < 2048) { out.push((c >> 6) | 192, (c & 63) | 128); }
      else { out.push((c >> 12) | 224, ((c >> 6) & 63) | 128, (c & 63) | 128); }
    }
    return out;
  }

  function encodeData(bytes) {
    var version = 0;
    for (var v = 1; v < VERSIONS_M.length; v++) {
      var capBytes = VERSIONS_M[v][0] - 2; // 4-bit mode + 8-bit len + 4-bit terminator fits inside 2 bytes overhead
      if (bytes.length <= capBytes) { version = v; break; }
    }
    if (!version) version = VERSIONS_M.length - 1;
    var spec = VERSIONS_M[version];
    var totalDataCw = spec[0];

    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    }

    pushBits(4, 4); // Byte mode
    pushBits(bytes.length, 8);
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    var maxBits = totalDataCw * 8;
    var termLen = Math.min(4, maxBits - bits.length);
    pushBits(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);

    var padBytes = [0xec, 0x11];
    var padIdx = 0;
    while (bits.length < maxBits) {
      pushBits(padBytes[padIdx % 2], 8);
      padIdx++;
    }

    var dataCw = [];
    for (var i = 0; i < bits.length; i += 8) {
      var b = 0;
      for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCw.push(b);
    }

    var eccLen = spec[1];
    var g1Blocks = spec[2], g1Len = spec[3];
    var g2Blocks = spec[4], g2Len = spec[5];
    var blocks = [];
    var eccBlocks = [];
    var offset = 0;

    for (var b = 0; b < g1Blocks; b++) {
      var blk = dataCw.slice(offset, offset + g1Len);
      offset += g1Len;
      blocks.push(blk);
      eccBlocks.push(rsComputeEcc(blk, eccLen));
    }
    for (var b = 0; b < g2Blocks; b++) {
      var blk = dataCw.slice(offset, offset + g2Len);
      offset += g2Len;
      blocks.push(blk);
      eccBlocks.push(rsComputeEcc(blk, eccLen));
    }

    var interleaved = [];
    var maxDataLen = Math.max(g1Len, g2Len);
    for (var i = 0; i < maxDataLen; i++) {
      for (var b = 0; b < blocks.length; b++) {
        if (i < blocks[b].length) interleaved.push(blocks[b][i]);
      }
    }
    for (var i = 0; i < eccLen; i++) {
      for (var b = 0; b < eccBlocks.length; b++) {
        interleaved.push(eccBlocks[b][i]);
      }
    }

    return { version: version, codewords: interleaved, align: spec[6] };
  }

  function buildMatrix(encoded) {
    var version = encoded.version;
    var size = version * 4 + 17;
    var modules = Array.from({ length: size }, function() { return new Array(size).fill(false); });
    var isFunc = Array.from({ length: size }, function() { return new Array(size).fill(false); });

    function setMod(r, c, dark, func) {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      modules[r][c] = !!dark;
      if (func) isFunc[r][c] = true;
    }

    function drawFinder(r0, c0) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var r = r0 + dr, c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          var dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
          var dark = dist !== 2 && dist !== 4;
          setMod(r, c, dark, true);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (var i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0, true);
      setMod(i, 6, i % 2 === 0, true);
    }

    var align = encoded.align;
    for (var i = 0; i < align.length; i++) {
      for (var j = 0; j < align.length; j++) {
        var ar = align[i], ac = align[j];
        if (isFunc[ar][ac]) continue;
        for (var dr = -2; dr <= 2; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            var d = Math.max(Math.abs(dr), Math.abs(dc));
            setMod(ar + dr, ac + dc, d !== 1, true);
          }
        }
      }
    }

    setMod(size - 8, 8, true, true);

    // Reserve format areas
    for (var i = 0; i < 9; i++) {
      if (i !== 6) {
        isFunc[8][i] = true;
        isFunc[i][8] = true;
      }
    }
    for (var i = 0; i < 8; i++) {
      isFunc[8][size - 1 - i] = true;
      if (i < 7) isFunc[size - 1 - i][8] = true;
    }

    // Reserve version info for V7+
    if (version >= 7) {
      for (var i = 0; i < 6; i++) {
        for (var j = 0; j < 3; j++) {
          isFunc[i][size - 11 + j] = true;
          isFunc[size - 11 + j][i] = true;
        }
      }
    }

    // Place data bits
    var cw = encoded.codewords;
    var bitIdx = 0;
    var totalBits = cw.length * 8;
    var up = true;
    for (var col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (var rowOffset = 0; rowOffset < size; rowOffset++) {
        var r = up ? size - 1 - rowOffset : rowOffset;
        for (var dc = 0; dc < 2; dc++) {
          var c = col - dc;
          if (!isFunc[r][c]) {
            var bit = false;
            if (bitIdx < totalBits) {
              bit = ((cw[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
              bitIdx++;
            }
            modules[r][c] = bit;
          }
        }
      }
      up = !up;
    }

    function applyMask(m, mat) {
      var res = mat.map(function(row) { return row.slice(); });
      for (var r = 0; r < size; r++) {
        for (var c = 0; c < size; c++) {
          if (isFunc[r][c]) continue;
          var inv = false;
          if (m === 0) inv = (r + c) % 2 === 0;
          else if (m === 1) inv = r % 2 === 0;
          else if (m === 2) inv = c % 3 === 0;
          else if (m === 3) inv = (r + c) % 3 === 0;
          else if (m === 4) inv = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
          else if (m === 5) inv = ((r * c) % 2) + ((r * c) % 3) === 0;
          else if (m === 6) inv = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
          else inv = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
          if (inv) res[r][c] = !res[r][c];
        }
      }
      return res;
    }

    function writeFormatAndVersion(mat, mask) {
      var data = (0 << 3) | mask; // ECC M = 00
      var rem = data;
      for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((data << 10) | rem) ^ 0x5412;

      for (var i = 0; i <= 5; i++) mat[8][i] = ((bits >>> (14 - i)) & 1) === 1;
      mat[8][7] = ((bits >>> 8) & 1) === 1;
      mat[8][8] = ((bits >>> 7) & 1) === 1;
      mat[7][8] = ((bits >>> 6) & 1) === 1;
      for (var i = 0; i <= 5; i++) mat[i][8] = ((bits >>> i) & 1) === 1;

      for (var i = 0; i < 7; i++) mat[size - 1 - i][8] = ((bits >>> (14 - i)) & 1) === 1;
      for (var i = 0; i < 8; i++) mat[8][size - 8 + i] = ((bits >>> (7 - i)) & 1) === 1;
      mat[size - 8][8] = true;

      if (version >= 7) {
        var vRem = version;
        for (var i = 0; i < 12; i++) vRem = (vRem << 1) ^ ((vRem >>> 11) * 0x1f25);
        var vBits = (version << 12) | vRem;
        for (var i = 0; i < 18; i++) {
          var bit = ((vBits >>> i) & 1) === 1;
          var a = size - 11 + (i % 3);
          var b = Math.floor(i / 3);
          mat[b][a] = bit;
          mat[a][b] = bit;
        }
      }
    }

    function penalty(mat) {
      var score = 0;
      for (var r = 0; r < size; r++) {
        var run = 1;
        for (var c = 1; c < size; c++) {
          if (mat[r][c] === mat[r][c - 1]) {
            run++;
            if (run === 5) score += 3;
            else if (run > 5) score += 1;
          } else run = 1;
        }
      }
      for (var c = 0; c < size; c++) {
        var run = 1;
        for (var r = 1; r < size; r++) {
          if (mat[r][c] === mat[r - 1][c]) {
            run++;
            if (run === 5) score += 3;
            else if (run > 5) score += 1;
          } else run = 1;
        }
      }
      for (var r = 0; r < size - 1; r++) {
        for (var c = 0; c < size - 1; c++) {
          var v = mat[r][c];
          if (mat[r][c + 1] === v && mat[r + 1][c] === v && mat[r + 1][c + 1] === v) score += 3;
        }
      }
      return score;
    }

    var bestMat = null;
    var bestScore = Infinity;
    for (var m = 0; m < 8; m++) {
      var cand = applyMask(m, modules);
      writeFormatAndVersion(cand, m);
      var sc = penalty(cand);
      if (sc < bestScore) {
        bestScore = sc;
        bestMat = cand;
      }
    }
    return bestMat;
  }

  global.generateQrSvg = function(text, pxSize) {
    pxSize = pxSize || 110;
    var bytes = toUtf8Bytes(text);
    var encoded = encodeData(bytes);
    var mat = buildMatrix(encoded);
    var n = mat.length;
    var border = 2;
    var dim = n + border * 2;
    var paths = [];
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (mat[r][c]) {
          paths.push('M' + (c + border) + ',' + (r + border) + 'h1v1h-1z');
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + pxSize + '" height="' + pxSize + '" viewBox="0 0 ' + dim + ' ' + dim + '" shape-rendering="crispEdges"><rect width="' + dim + '" height="' + dim + '" fill="#ffffff"/><path d="' + paths.join('') + '" fill="#000000"/></svg>';
  };
})(window);
`;
