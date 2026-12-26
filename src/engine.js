/* ============================================================================
 * IEEE Std 80-2013 — Motor de cálculo de malla de puesta a tierra
 * (IEEE Guide for Safety in AC Substation Grounding, incorpora Cor 1-2015)
 *
 * Implementa el procedimiento de diseño de §16.4 con las ecuaciones de:
 *   §7.4  Ec. (27)        Cs  (capa superficial)
 *   §8.4  Ec. (29)-(33)   Estep / Etouch tolerables (50 kg y 70 kg)
 *   §11.3 Ec. (37)/(45)   dimensionamiento térmico del conductor
 *   §14.2 Ec. (55)-(57)   resistencia de malla (Sverak)
 *   §15.9 Ec. (69), (78)  corriente de malla IG
 *   §15.10 Ec. (84)       factor de decremento Df
 *   §16.5 Ec. (85)-(99)   Km, Ki, Kii, Kh, Ks, LM, LS, Em, Es
 *
 * El motor no toca el DOM: se puede probar en Node (ver validacion.mjs).
 * ========================================================================== */
const IEEE80 = (function () {
  "use strict";

  /* Tabla 1 — constantes de materiales (IEEE Std 80-2013, corrigenda 2015)
   *   iacs : conductividad (% IACS)
   *   ar   : coeficiente de temperatura a 20 °C (1/°C)      alpha_r
   *   K0   : 1/alpha_0 (°C)
   *   Tm   : temperatura de fusión (°C)
   *   rho  : resistividad a 20 °C (µΩ·cm)                   rho_r
   *   tcap : capacidad térmica (J/(cm³·°C))                 TCAP
   */
  const MATERIALS = {
    cu_annealed: { iacs: 100.0, ar: 0.00393, K0: 234, Tm: 1083, rho: 1.72, tcap: 3.4 },
    cu_hard:     { iacs: 97.0,  ar: 0.00381, K0: 242, Tm: 1084, rho: 1.78, tcap: 3.4 },
    ccs_40:      { iacs: 40.0,  ar: 0.00378, K0: 245, Tm: 1084, rho: 4.40, tcap: 3.8 },
    ccs_30:      { iacs: 30.0,  ar: 0.00378, K0: 245, Tm: 1084, rho: 5.86, tcap: 3.8 },
    ccs_rod:     { iacs: 17.0,  ar: 0.00378, K0: 245, Tm: 1084, rho: 10.10, tcap: 3.8 },
    acs_20:      { iacs: 20.3,  ar: 0.00360, K0: 258, Tm: 657,  rho: 8.48, tcap: 3.56 },
    steel_1020:  { iacs: 10.8,  ar: 0.00377, K0: 245, Tm: 1510, rho: 15.90, tcap: 3.8 },
    ss_clad:     { iacs: 9.8,   ar: 0.00377, K0: 245, Tm: 1400, rho: 17.50, tcap: 4.4 },
    zn_steel:    { iacs: 8.6,   ar: 0.00320, K0: 293, Tm: 419,  rho: 20.10, tcap: 3.9 },
    ss_304:      { iacs: 2.4,   ar: 0.00130, K0: 749, Tm: 1400, rho: 72.00, tcap: 4.0 }
  };

  function num(v) {
    if (typeof v === "number") return v;
    if (v === null || v === undefined) return NaN;
    const s = String(v).trim().replace(",", ".");
    if (s === "") return NaN;
    return parseFloat(s);
  }

  /* --------------------------------------------------------------------------
   * compute(inp) -> resultado completo (o { errors, warnings })
   *
   * Campos de entrada (números o cadenas numéricas):
   *   rho, hasSurface, rhoS, hs
   *   Lx, Ly, Nx, Ny, h, d            (d en mm)
   *   nRods, Lr, rodPlacement         ('perimeter' | 'interior')
   *   If, Sf, XR, f, tf, ts, tc
   *   weight                          (50 | 70)
   *   material, Tm ('' = usar Tm del material), Ta
   *   dfRule30, useDfForCond          (booleanos)
   * ------------------------------------------------------------------------ */
  function compute(inp) {
    inp = inp || {};
    const errors = [];
    const warnings = [];
    const warn = (key, level, vars) => warnings.push({ key: key, level: level || "warn", vars: vars || {} });

    const rho = num(inp.rho);
    const hasSurface = !!inp.hasSurface;
    const rhoSIn = num(inp.rhoS);
    const hsIn = num(inp.hs);
    const Lx = num(inp.Lx), Ly = num(inp.Ly);
    const Nx = Math.round(num(inp.Nx)), Ny = Math.round(num(inp.Ny));
    const h = num(inp.h), dmm = num(inp.d), d = dmm / 1000;
    const nRodsRaw = num(inp.nRods);
    const nRods = Math.round(nRodsRaw === 0 ? 0 : nRodsRaw);
    const LrRaw = num(inp.Lr);
    const Lr = nRods > 0 ? LrRaw : (Number.isFinite(LrRaw) && LrRaw > 0 ? LrRaw : 0);
    const If = num(inp.If), Sf = num(inp.Sf);
    const IconRaw = num(inp.Icon);                   /* corriente para dimensionar el conductor (vacío = If) */
    const Icond = (Number.isFinite(IconRaw) && IconRaw > 0) ? IconRaw : If;
    const XR = num(inp.XR);
    const f = num(inp.f);
    const tf = num(inp.tf), ts = num(inp.ts), tc = num(inp.tc);
    const weight = num(inp.weight) === 50 ? 50 : 70;
    const matKey = (inp.material && MATERIALS[inp.material]) ? inp.material : "cu_hard";
    const mat = MATERIALS[matKey];
    const TmAuto = (inp.Tm === "" || inp.Tm === null || inp.Tm === undefined);
    const Tm = TmAuto ? mat.Tm : num(inp.Tm);
    const Ta = num(inp.Ta);
    const dfRule30 = inp.dfRule30 !== false;
    const useDfForCond = inp.useDfForCond !== false;

    /* ------------------------------ validación ---------------------------- */
    const pos = (v, fk) => { if (!(Number.isFinite(v) && v > 0)) errors.push({ key: "errPos", vars: { f: fk } }); };
    const nonneg = (v, fk) => { if (!(Number.isFinite(v) && v >= 0)) errors.push({ key: "errNonNeg", vars: { f: fk } }); };

    pos(rho, "fRho");
    if (hasSurface) { pos(rhoSIn, "fRhoS"); pos(hsIn, "fHs"); }
    pos(Lx, "fLx"); pos(Ly, "fLy"); pos(h, "fH"); pos(dmm, "fD");
    pos(If, "fIf"); pos(Sf, "fSf"); pos(f, "fFreq"); pos(tf, "fTf"); pos(ts, "fTs"); pos(tc, "fTc");
    nonneg(Ta, "fTa");
    if (!(Number.isFinite(XR) && XR >= 0)) errors.push({ key: "errXR", vars: {} });
    if (!(Number.isFinite(Nx) && Nx >= 2)) errors.push({ key: "errInt", vars: { f: "fNx" } });
    if (!(Number.isFinite(Ny) && Ny >= 2)) errors.push({ key: "errInt", vars: { f: "fNy" } });
    if (!(Number.isFinite(nRods) && nRods >= 0)) errors.push({ key: "errNonNeg", vars: { f: "fNRods" } });
    if (nRods > 0) pos(LrRaw, "fLr");
    if (!TmAuto) {
      if (!Number.isFinite(Tm)) errors.push({ key: "errPos", vars: { f: "fTm" } });
      else if (Number.isFinite(Ta) && !(Tm > Ta)) errors.push({ key: "errTmTa", vars: {} });
    }
    if (errors.length) return { errors: errors, warnings: warnings, partial: true };

    const rhoS = hasSurface ? rhoSIn : rho;
    const hs = hasSurface ? hsIn : 0;

    /* ------------- 1. Capa superficial y tensiones tolerables ------------- */
    /* §7.4 Ec. (27): Cs = 1 - 0.09·(1 - rho/rhoS)/(2·hs + 0.09)              */
    let Cs;
    if (!hasSurface) Cs = 1;
    else if (rhoS >= rho) Cs = 1 - 0.09 * (1 - rho / rhoS) / (2 * hs + 0.09);
    else { Cs = 1; warn("wCs", "warn"); }

    /* §8.4 Ec. (29)-(33): k = 0.116 (50 kg) · 0.157 (70 kg)                 */
    const kW = weight === 50 ? 0.116 : 0.157;
    const sqts = Math.sqrt(ts);
    const Etouch = (1000 + 1.5 * Cs * rhoS) * kW / sqts;
    const Estep = (1000 + 6 * Cs * rhoS) * kW / sqts;
    const Etouch50 = (1000 + 1.5 * Cs * rhoS) * 0.116 / sqts;
    const Etouch70 = (1000 + 1.5 * Cs * rhoS) * 0.157 / sqts;
    const Estep50 = (1000 + 6 * Cs * rhoS) * 0.116 / sqts;
    const Estep70 = (1000 + 6 * Cs * rhoS) * 0.157 / sqts;

    /* --------------------- 2. Corriente de malla IG ----------------------- */
    /* §15.10 Ec. (84): Df = sqrt(1 + (Ta/tf)·(1 - e^(-2·tf/Ta))), Ta = X/R/(2πf) */
    const TaDC = XR > 0 ? XR / (2 * Math.PI * f) : 0;
    let DfEq = 1;
    if (XR > 0) DfEq = Math.sqrt(1 + (TaDC / tf) * (1 - Math.exp(-2 * tf / TaDC)));
    const rule30 = tf >= 30 / f;                     /* >= 30 ciclos -> Df = 1 (§15.10) */
    const Df = (dfRule30 && rule30) ? 1 : DfEq;
    const Ig = Sf * If;                              /* §15.9 Ec. (78): Ig = Sf·3I0 */
    const IG = Df * Ig;                              /* §15.9 Ec. (69): IG = Df·Ig  */

    /* ------------------------------ 3. Geometría -------------------------- */
    const A = Lx * Ly;                               /* área de la malla */
    const Lp = 2 * (Lx + Ly);                        /* perímetro */
    const Dx = Lx / (Ny - 1);                        /* separación entre conductores ∥ a y */
    const Dy = Ly / (Nx - 1);                        /* separación entre conductores ∥ a x */
    const D = (Dx + Dy) / 2;                         /* separación media usada en 16.5 */
    const LC = Nx * Lx + Ny * Ly;                    /* longitud de conductor horizontal */
    const LR = nRods * Lr;                           /* longitud total de jabalinas */
    const LT = LC + LR;                              /* longitud enterrada total */
    const Dm = Math.hypot(Lx, Ly);                   /* distancia máxima entre dos puntos */
    const placement = nRods === 0 ? "none" : (inp.rodPlacement === "interior" ? "interior" : "perimeter");
    const rodsPerim = placement === "perimeter";

    /* ------------------------- 4. Factores 16.5 --------------------------- */
    const na = 2 * LC / Lp;                          /* Ec. (90) */
    const nb = Math.sqrt(Lp / (4 * Math.sqrt(A)));   /* Ec. (91) = 1 en malla cuadrada */
    const nc = 1;                                    /* 1 en malla rectangular */
    const nd = 1;                                    /* 1 en malla rectangular */
    const n = na * nb * nc * nd;                     /* Ec. (89) */
    const Ki = 0.644 + 0.148 * n;                    /* Ec. (94) */
    const Kh = Math.sqrt(1 + h / 1);                 /* Ec. (88), h0 = 1 m */
    const Kii = rodsPerim ? 1 : 1 / Math.pow(2 * n, 2 / n);   /* Ec. (87) */
    const argKm1 = D * D / (16 * h * d) + Math.pow(D + 2 * h, 2) / (8 * D * d) - h / (4 * d);
    const argKm2 = 8 / (Math.PI * (2 * n - 1));
    const Km = (1 / (2 * Math.PI)) * (Math.log(argKm1) + (Kii / Kh) * Math.log(argKm2)); /* Ec. (86) */
    const Ks = (1 / Math.PI) * (1 / (2 * h) + 1 / (D + h) + (1 / D) * (1 - Math.pow(0.5, n - 2))); /* Ec. (99) */
    const Krod = 1.55 + 1.22 * (Lr / Dm);            /* término de Ec. (96) */
    const LM = rodsPerim ? LC + Krod * LR : LC + LR; /* Ec. (96) / Ec. (95) */
    const LS = 0.75 * LC + 0.85 * LR;                /* Ec. (98) */

    if (![na, nb, n, Ki, Kh, Kii, Km, Ks, LM, LS].every(Number.isFinite)) {
      return { errors: [{ key: "errGeom", vars: {} }], warnings: warnings, partial: true };
    }

    /* ------------------- 5. Tensiones de malla y de paso ------------------- */
    const Em = rho * Km * Ki * IG / LM;              /* Ec. (85) */
    const Es = rho * Ks * Ki * IG / LS;              /* Ec. (97) */

    /* --------------------- 6. Resistencia de malla y GPR ------------------- */
    const Rg = rho * (1 / LT + (1 / Math.sqrt(20 * A)) * (1 + 1 / (1 + h * Math.sqrt(20 / A)))); /* Ec. (57) Sverak */
    const Rg56 = rho * Math.sqrt(Math.PI / A) / 4 + rho / LT;   /* Ec. (56) Laurent–Nieman */
    const Rg55 = rho * Math.sqrt(Math.PI / A) / 4;              /* Ec. (55) placa circular */
    const GPR = IG * Rg;

    /* ------------------------ 7. Conductor (§11.3) ------------------------- */
    /* Ec. (37)/(45): Amm2 = I / sqrt[(TCAP·1e-4/(tc·ar·rho_r))·ln((K0+Tm)/(K0+Ta))], I en kA */
    const IFc = useDfForCond ? Icond * Df : Icond;   /* §11.3.2.1 Ec. (48): IF = If·Df */
    const lnT = Math.log((mat.K0 + Tm) / (mat.K0 + Ta));
    const kFac = Math.sqrt((mat.tcap * 1e-4 / (tc * mat.ar * mat.rho)) * lnT); /* kA/mm² */
    const Amin = (IFc / 1000) / kFac;
    const dmin = Math.sqrt(4 * Amin / Math.PI);
    const Asel = Math.PI * dmm * dmm / 4;
    const ampacity = Asel * kFac;
    const condOK = Asel >= Amin;

    if (![Em, Es, Rg, GPR, Amin, ampacity, Df].every(Number.isFinite)) {
      return { errors: [{ key: "errGeom", vars: {} }], warnings: warnings, partial: true };
    }

    /* --------------------------- 8. Verificaciones ------------------------- */
    const touchOK = Em <= Etouch;
    const stepOK = Es <= Estep;
    const gprBelowTouch = GPR < Etouch;              /* §16.4 paso 7 */
    const overall = condOK && stepOK && (touchOK || gprBelowTouch);
    const marginTouch = Etouch / Em;                 /* > 1 cumple */
    const marginStep = Estep / Es;

    /* ------------------------------ Notas ---------------------------------- */
    if (Math.abs(Dx - Dy) / Math.max(Dx, Dy) > 0.15) warn("wNonUniform", "warn", { dx: Dx, dy: Dy, d: D });
    if (hasSurface && (hs < 0.05 || hs > 0.3)) warn("wHs", "warn");
    if (dmm < 10.5) warn("wDsmall", "info", { dmm: dmm });
    if (Sf > 1) warn("wSfGt1", "warn");
    if (dfRule30 && rule30 && XR > 0) warn("wDf30", "info", { tf: tf, cyc: tf * f, raw: DfEq });
    if (nRods === 0) warn("wNoRods", "info");
    else if (!rodsPerim) warn("wRodInterior", "info");

    return {
      errors: errors, warnings: warnings, partial: false,
      rho: rho, hasSurface: hasSurface, rhoS: rhoS, hs: hs,
      Lx: Lx, Ly: Ly, Nx: Nx, Ny: Ny, h: h, dmm: dmm, d: d,
      nRods: nRods, Lr: Lr, placement: placement, rodsPerim: rodsPerim,
      If: If, Sf: Sf, Icon: Icond, XR: XR, f: f, tf: tf, ts: ts, tc: tc, weight: weight,
      matKey: matKey, mat: mat, Tm: Tm, TmAuto: TmAuto, Ta: Ta,
      dfRule30: dfRule30, useDfForCond: useDfForCond,
      Cs: Cs, kW: kW, Etouch: Etouch, Estep: Estep,
      Etouch50: Etouch50, Etouch70: Etouch70, Estep50: Estep50, Estep70: Estep70,
      TaDC: TaDC, DfEq: DfEq, rule30: rule30, Df: Df, Ig: Ig, IG: IG,
      A: A, Lp: Lp, Dx: Dx, Dy: Dy, D: D, LC: LC, LR: LR, LT: LT, Dm: Dm,
      na: na, nb: nb, nc: nc, nd: nd, n: n, Ki: Ki, Kh: Kh, Kii: Kii,
      argKm1: argKm1, argKm2: argKm2, Km: Km, Ks: Ks, Krod: Krod, LM: LM, LS: LS,
      Em: Em, Es: Es, Rg: Rg, Rg56: Rg56, Rg55: Rg55, GPR: GPR,
      IFc: IFc, lnT: lnT, kFac: kFac, Amin: Amin, dmin: dmin, Asel: Asel, ampacity: ampacity,
      condOK: condOK, touchOK: touchOK, stepOK: stepOK, gprBelowTouch: gprBelowTouch,
      overall: overall, marginTouch: marginTouch, marginStep: marginStep
    };
  }

  /* --------------------------------------------------------------------------
   * alternatives(inp): si la malla no cumple, busca cambios sencillos que sí
   * cumplan (paso 11 de §16.4): jabalinas al perímetro, malla más densa en la
   * misma área, o más jabalinas perimetrales. Devuelve hasta 3 candidatos.
   * ------------------------------------------------------------------------ */
  function alternatives(inp) {
    const base = compute(inp);
    if (!base || (base.errors && base.errors.length) || base.overall) return [];
    const out = [];
    const ok = (r) => r && r.errors && r.errors.length === 0 && r.overall;
    /* Se prefieren soluciones con un margen del 5 % en Em y Es; si no hay, basta cumplir. */
    const good = (r) => ok(r) && r.Em <= 0.95 * r.Etouch && r.Es <= 0.95 * r.Estep;
    const LrIn = num(inp.Lr);

    function search(accept) {
      const found = [];

      /* a) Mover las jabalinas existentes al perímetro / esquinas (Kii = 1, Ec. 96) */
      if (base.nRods > 0 && !base.rodsPerim) {
        const r = compute(Object.assign({}, inp, { rodPlacement: "perimeter" }));
        if (accept(r)) found.push({ kind: "placement", patch: { rodPlacement: "perimeter" }, r: r });
      }

      /* b) Aumentar la densidad de conductores en la misma área */
      if (Number.isFinite(base.D) && base.D > 1.01) {
        for (let Dt = base.D - 0.25; Dt >= 0.99; Dt -= 0.25) {
          const Nx = Math.max(2, Math.round(base.Ly / Dt) + 1);
          const Ny = Math.max(2, Math.round(base.Lx / Dt) + 1);
          if (Nx === base.Nx && Ny === base.Ny) continue;
          if (Nx > 90 || Ny > 90) continue;
          const r = compute(Object.assign({}, inp, { Nx: Nx, Ny: Ny }));
          if (accept(r)) { found.push({ kind: "mesh", patch: { Nx: Nx, Ny: Ny }, r: r }); break; }
        }
      }

      /* c) Agregar jabalinas perimetrales (misma Lr) */
      if (Number.isFinite(LrIn) && LrIn > 0) {
        const start = Math.max(4, base.nRods + (base.rodsPerim ? 1 : 0));
        for (let nr = start; nr <= 240; nr++) {
          if (nr === base.nRods && base.rodsPerim) continue;
          const r = compute(Object.assign({}, inp, { nRods: nr, rodPlacement: "perimeter" }));
          if (accept(r)) { found.push({ kind: "rods", patch: { nRods: nr, rodPlacement: "perimeter" }, r: r }); break; }
        }
      }
      return found;
    }

    const byKind = (arr) => { const m = {}; arr.forEach(o => { if (!m[o.kind]) m[o.kind] = o; }); return m; };
    const m1 = byKind(search(good)), m2 = byKind(search(ok));
    return ["placement", "mesh", "rods"].filter(k => m1[k] || m2[k]).map(k => m1[k] || m2[k]);
  }

  return { MATERIALS: MATERIALS, compute: compute, alternatives: alternatives };
})();
