// validacion.mjs — contraste del motor src/engine.js contra valores publicados
//   * IEEE Std 80-2013, Anexo B, ejemplos B.1, B.2 y B.3 (los valores "de libro")
//   * Ejemplo resuelto de ieccalc.com (malla 60×40 m, suelo uniforme 80 Ω·m)
//   * Casos de referencia de fast.engineer (grid 6×6 y 9×9, d = 12,8 mm)
// Uso:  node validacion.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const code = readFileSync(new URL('./src/engine.js', import.meta.url), 'utf8');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(code + '\n;globalThis.__IEEE80 = IEEE80;', ctx);
const { compute, alternatives } = ctx.__IEEE80;

/* ------------------------------ utilidades ------------------------------- */
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
let pass = 0, fail = 0;
function check(name, got, exp, tolPct) {
  const tol = Math.abs(exp) * (tolPct / 100);
  const ok = Number.isFinite(got) && Math.abs(got - exp) <= tol;
  if (ok) pass++; else fail++;
  const d = exp !== 0 ? ((got - exp) / exp) * 100 : 0;
  console.log(`${ok ? 'OK  ' : 'FALLA'}  ${name.padEnd(44)} calc=${Number(got).toFixed(4).padStart(12)}  ref=${String(exp).padStart(10)}  (${d >= 0 ? '+' : ''}${d.toFixed(2)} %)`);
}
function checkBool(name, got, exp) {
  const ok = got === exp;
  if (ok) pass++; else fail++;
  console.log(`${ok ? 'OK  ' : 'FALLA'}  ${name.padEnd(44)} calc=${String(got).padStart(12)}  ref=${String(exp).padStart(10)}`);
}
function showErrors(name, r) {
  if (r.errors && r.errors.length) {
    fail++;
    console.log(`FALLA  ${name}: errores inesperados: ${JSON.stringify(r.errors)}`);
    return true;
  }
  return false;
}

/* --------------------- Base: IEEE 80-2013 Anexo B ----------------------- */
// Datos comunes de B.1: 115 kV bus fault 3I0 = 3180 A, Sf = 0.6, Df = 1.0,
// ρ = 400 Ω·m, ρs = 2500 Ω·m, hs = 0.102 m, ts = 0.5 s, 70 kg,
// malla 70×70 m, 11×11 conductores, d = 10 mm, h = 0.5 m, tc = 0.5 s, cobre hard-drawn.
const B = {
  rho: 400, hasSurface: true, rhoS: 2500, hs: 0.102,
  If: 3180, Sf: 0.6, Icon: 6814, XR: 3.33, f: 60, tf: 0.5, ts: 0.5, tc: 0.5,
  weight: 70, dfRule30: true, useDfForCond: true,
  Lx: 70, Ly: 70, Nx: 11, Ny: 11, h: 0.5, d: 10,
  nRods: 0, Lr: 7.5, rodPlacement: 'perimeter',
  material: 'cu_hard', Tm: '', Ta: 40
};

console.log('\n== IEEE Std 80-2013, Anexo B.1 — malla 70×70 m sin jabalinas ==');
{
  const r = compute(B);
  if (showErrors('B.1', r)) { /* sigue */ } else {
    check('Cs', r.Cs, 0.74, 0.5);
    check('Etouch70 (Ec. 33)', r.Etouch70, 838.2, 0.4);
    check('Estep70 (Ec. 30)', r.Estep70, 2686.6, 0.4);
    check('Df (regla 30 ciclos)', r.Df, 1.0, 0.01);
    check('IG (Ec. 69/78) [A]', r.IG, 1908, 0.2);
    check('Rg (Ec. 57) [Ω]', r.Rg, 2.78, 0.5);
    check('GPR [V]', r.GPR, 5304, 0.5);
    check('n', r.n, 11, 0.1);
    check('Ki (Ec. 94)', r.Ki, 2.272, 0.1);
    check('Kii (Ec. 87)', r.Kii, 0.57, 0.6);
    check('Km (Ec. 86)', r.Km, 0.89, 0.5);
    check('Em (Ec. 85) [V]', r.Em, 1002.1, 0.5);
    check('A min (Ec. 37) [mm²]', r.Amin, 17.2, 2.5);
    checkBool('touchOK (Em > Etouch → false)', r.touchOK, false);
    checkBool('overall (no cumple)', r.overall, false);
    // Df con Eq. 84 sin la regla de 30 ciclos: 1.0088
    const r2 = compute(Object.assign({}, B, { dfRule30: false }));
    check('Df (Ec. 84, sin regla) ', r2.Df, 1.0088, 0.2);
  }
}

console.log('\n== IEEE Std 80-2013, Anexo B.2 — + 20 jabalinas de 7,5 m ==');
{
  const r = compute(Object.assign({}, B, { nRods: 20 }));
  if (!showErrors('B.2', r)) {
    check('LT [m]', r.LT, 1690, 0.01);
    check('Rg (Ec. 57) [Ω]', r.Rg, 2.75, 0.5);
    check('Kii (con jabalinas perimetrales)', r.Kii, 1.0, 0.01);
    check('Km (Ec. 86)', r.Km, 0.77, 0.5);
    check('LM (Ec. 96) [m]', r.LM, 1786.4, 0.3);
    check('Em (Ec. 85) [V]', r.Em, 747.4, 0.5);
    check('Ks (Ec. 99)', r.Ks, 0.406, 0.5);
    check('LS (Ec. 98) [m]', r.LS, 1282.5, 0.01);
    check('Es (Ec. 97) [V]', r.Es, 548.9, 0.5);
    checkBool('overall (cumple)', r.overall, true);
  }
}

console.log('\n== IEEE Std 80-2013, Anexo B.3 — malla 63×84 m, 38 jabalinas de 10 m ==');
{
  const r = compute(Object.assign({}, B, { Lx: 63, Ly: 84, Nx: 13, Ny: 10, nRods: 38, Lr: 10 }));
  if (!showErrors('B.3', r)) {
    check('LC [m]', r.LC, 1659, 0.01);
    check('LT [m]', r.LT, 2039, 0.01);
    check('Rg (Ec. 57) [Ω]', r.Rg, 2.62, 0.6);
    check('GPR [V]', r.GPR, 4998.96, 0.6);
    check('n (Ec. 89-93)', r.n, 11.35, 0.3);
    check('Ki (Ec. 94)', r.Ki, 2.324, 0.3);
    check('Km (Ec. 86)', r.Km, 0.77, 0.5);
    check('LM (Ec. 96) [m]', r.LM, 2292.2, 0.3);
    check('Em (Ec. 85) [V]', r.Em, 595.8, 0.6);
    checkBool('overall (cumple)', r.overall, true);
  }
}

console.log('\n== ieccalc.com — malla 60×40 m, D = 10 m, ρ = 80 Ω·m (suelo uniforme) ==');
{
  // 5 conductores de 60 m (∥x) + 7 de 40 m (∥y); 12 jabalinas × 3 m perimetrales;
  // capa 100 mm / 2500 Ω·m; 10 kA, 0,5 s, Sf = 0,6, X/R = 15, 50 Hz; Cs y Kii = 1
  const p = {
    rho: 80, hasSurface: true, rhoS: 2500, hs: 0.1,
    If: 10000, Sf: 0.6, Icon: 6280, XR: 15, f: 50, tf: 0.5, ts: 0.5, tc: 0.5,
    weight: 70, dfRule30: true, useDfForCond: false, /* el ejemplo usa I = IG = 6,28 kA (Df ya incluido) */
    Lx: 60, Ly: 40, Nx: 5, Ny: 7, h: 0.6, d: 12,
    nRods: 12, Lr: 3, rodPlacement: 'perimeter',
    material: 'cu_hard', Tm: '', Ta: 50
  };
  const r = compute(p);
  if (!showErrors('iec', r)) {
    check('Cs', r.Cs, 0.6996, 0.2);
    check('Etouch70 [V]', r.Etouch, 804.5, 0.3);
    check('Estep70 [V]', r.Estep, 2552.0, 0.3);
    check('Df (Ec. 84; 25 ciclos < 30)', r.Df, 1.0467, 0.2);
    check('IG [A]', r.IG, 6280, 0.3);
    check('Rg Sverak (Ec. 57) [Ω]', r.Rg, 0.8412, 0.5);
    check('n', r.n, 5.8595, 0.2);
    check('Km (Ec. 86)', r.Km, 0.91635, 0.2);
    check('Ki (Ec. 94)', r.Ki, 1.5112, 0.2);
    check('LM (Ec. 96) [m]', r.LM, 637.6, 0.2);
    check('Em (Ec. 85) [V]', r.Em, 1091, 0.4);
    check('Ks (Ec. 99)', r.Ks, 0.32493, 0.3);
    check('LS [m]', r.LS, 465.6, 0.1);
    check('Es (Ec. 97) [V]', r.Es, 530, 0.5);
    check('A min [mm²] (6,28 kA · 0,5 s)', r.Amin, 16.06, 1.0);
    checkBool('touchOK (falla)', r.touchOK, false);
    // Alternativas: con 5 m de espaciamiento + 20 jabalinas × 4 m (el ejemplo lo logra)
    const r2 = compute(Object.assign({}, p, { Nx: 9, Ny: 13, nRods: 20, Lr: 4 }));
    check('rediseño 5 m / 20×4 m: Em [V] ≤ Etouch', r2.Em < r2.Etouch ? 600 : 0, 600, 5);
  }
}

console.log('\n== fast.engineer — F1: malla 20×20 m, 6×6, 4 jabalinas × 3 m, ρ = 50, IG = 1000 A, d = 12,8 mm ==');
{
  const p = {
    rho: 50, hasSurface: false, rhoS: 50, hs: 0,
    If: 1000, Sf: 1, XR: 0, f: 60, tf: 0.5, ts: 0.5, tc: 0.5,
    weight: 70, dfRule30: false, useDfForCond: false,
    Lx: 20, Ly: 20, Nx: 6, Ny: 6, h: 0.5, d: 12.8,
    nRods: 4, Lr: 3, rodPlacement: 'perimeter',
    material: 'cu_annealed', Tm: '', Ta: 40
  };
  const r = compute(p);
  if (!showErrors('F1', r)) {
    check('Kii (jabalinas en esquinas)', r.Kii, 1.0, 0.01);
    check('Km', r.Km, 0.6592, 0.3);
    // Em de la referencia (200,4 V) usa LM = LC + LR; IEEE 80-2013 Ec. (96) da LM = LC + [1,55 + 1,22·Lr/√(Lx²+Ly²)]·LR
    check('LM (Ec. 96) [m]', r.LM, 260.15, 0.2);
    check('Em (Ec. 85, con Ec. 96) [V]', r.Em, 194.03, 0.4);
    check('Ks', r.Ks, 0.4636, 0.3);
    check('LS [m]', r.LS, 190.2, 0.01);
    check('Es [V]', r.Es, 186.7, 0.4);
  }
}

console.log('\n== fast.engineer — F2: malla 40×40 m, 9×9, sin jabalinas, ρ = 100, IG = 3000 A, h = 2 m, d = 12,8 mm ==');
{
  const p = {
    rho: 100, hasSurface: false, rhoS: 100, hs: 0,
    If: 3000, Sf: 1, XR: 0, f: 60, tf: 0.5, ts: 0.5, tc: 0.5,
    weight: 70, dfRule30: false, useDfForCond: false,
    Lx: 40, Ly: 40, Nx: 9, Ny: 9, h: 2, d: 12.8,
    nRods: 0, Lr: 0, rodPlacement: 'perimeter',
    material: 'cu_annealed', Tm: '', Ta: 40
  };
  const r = compute(p);
  if (!showErrors('F2', r)) {
    check('Cs (sin capa)', r.Cs, 1.0, 0.01);
    check('Etouch70 (sin capa)', r.Etouch70, 255.3, 0.5);
    check('Kii (Ec. 87, sin jabalinas)', r.Kii, 0.5261, 0.3);
    check('Kh (Ec. 88, h = 2 m)', r.Kh, 1.7321, 0.1);
    check('Km', r.Km, 0.7351, 0.3);
    check('Em [V]', r.Em, 605.2, 0.4);
    check('Ks', r.Ks, 0.1882, 0.3);
    check('Es [V]', r.Es, 206.6, 0.4);
  }
}

console.log('\n== Caso de falla + asistente de rediseño (B.1 → sugiere cambios) ==');
{
  const r = compute(B);
  const alts = alternatives(B);
  const okAlt = alts.length > 0 && alts.every(a => a.r.overall);
  if (okAlt) pass++; else fail++;
  console.log(`${okAlt ? 'OK  ' : 'FALLA'}  alternatives(B.1) → ${alts.map(a => a.kind + (a.kind === 'mesh' ? ` Nx=${a.r.Nx},Ny=${a.r.Ny}` : a.kind === 'rods' ? ` Nr=${a.r.nRods}` : '')).join(' | ') || '(ninguna)'}`);
  // Un caso que ya cumple no debe tener alternativas
  const rB2 = alternatives(Object.assign({}, B, { nRods: 20 }));
  const okNone = rB2.length === 0;
  if (okNone) pass++; else fail++;
  console.log(`${okNone ? 'OK  ' : 'FALLA'}  alternatives(B.2, ya cumple) → ${rB2.length} candidatas`);
}

console.log(`\n===== RESULTADO: ${pass} OK, ${fail} fallas =====`);
process.exit(fail ? 1 : 0);
