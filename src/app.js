/* ============================================================================
 * Malla de puesta a tierra · IEEE Std 80-2013 — interfaz (i18n + render + SVG)
 * ========================================================================== */
(function () {
  "use strict";

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ================================ i18n ================================= */
  const DICT = {
    es: {
      appTitle: "Malla de puesta a tierra",
      appSub: "Cálculo y verificación de seguridad — IEEE Std 80-2013",
      btnPrint: "Generar informe PDF",
      printTip: "Abre el diálogo de impresión: elige «Guardar como PDF» como destino",
      btnReset: "Restablecer valores del ejemplo",
      gDesigner: "Diseñador",
      fDesignerName: "Nombre completo",
      fDesignerTitle: "Título profesional",
      fDesignerReg: "Matrícula profesional",
      fSignature: "Firma",
      sigHint: "Firma aquí (ratón, lápiz o dedo) o carga una imagen de firma",
      sigFile: "Cargar archivo…",
      sigFileHint: "También puedes pegar (Ctrl+V) una imagen copiada o un archivo de firma, o arrastrarlo al recuadro.",
      sigFileErr: "No se pudo leer el archivo como imagen.",
      sigClear: "Borrar firma",
      signTitle: "Responsable del informe",
      signRole: "Diseñado por",
      signRegLabel: "Matrícula Profesional:",
      signCap: "Firma del diseñador",
      signDate: "Fecha: {d}",
      gProject: "Proyecto",
      fProjName: "Proyecto / Subestación",
      fAuthor: "Autor",
      fDateLabel: "Fecha",
      gSoil: "Suelo y superficie",
      fRho: "Resistividad del suelo (ρ)",
      fHasSurface: "Capa superficial de grava o piedra triturada",
      fRhoS: "Resistividad de la capa (ρs)",
      fHs: "Espesor de la capa (hs)",
      wenner: "¿Solo tienes lecturas de campo? Calculadora Wenner (IEEE 81)",
      wennerA: "Separación entre electrodos (a)",
      wennerR: "Resistencia medida (R)",
      wennerApply: "Usar como ρ",
      wennerOut: "ρ = 2π·a·R = {v} Ω·m",
      gFault: "Falla a tierra",
      fIf: "Corriente de falla 3I₀ (rms)",
      fSf: "División de corriente (Sf)",
      fXR: "Relación X/R",
      fFreq: "Frecuencia (f)",
      fTf: "Duración de falla (tf)",
      fTs: "Duración de la descarga (ts)",
      fTc: "Duración para el conductor (tc)",
      fIcon: "Corriente para el conductor (Icon)",
      fWeight: "Peso corporal",
      fDfRule: "Df = 1 para tf ≥ 30 ciclos (§15.10)",
      hFault: "tf: factor de decremento · ts: tensiones tolerables · tc: conductor · Icon: corriente máx. que conduce un conductor; vacío = 3I₀.",
      gGeom: "Geometría de la malla",
      fLx: "Largo (Lx)",
      fLy: "Ancho (Ly)",
      fNx: "Conductores ∥ a x (Nx)",
      fNy: "Conductores ∥ a y (Ny)",
      fH: "Profundidad (h)",
      fD: "Diámetro del conductor (d)",
      geoLine1: "D<sub>x</sub> = {dx} m · D<sub>y</sub> = {dy} m → D = <b>{d} m</b> · L<sub>C</sub> = {lc} m",
      geoLine2: "A = {a} m² · L<sub>p</sub> = {lp} m · {rod}",
      geoRod: "{nr} jabalinas × {lr} m → L<sub>R</sub> = {lr2} m",
      geoNoRods: "sin jabalinas (L<sub>R</sub> = 0)",
      gRods: "Jabalinas verticales",
      fNRods: "Número de jabalinas (Nr)",
      fLr: "Longitud de cada jabalina (Lr)",
      fPlace: "Disposición de las jabalinas",
      optPerim: "Esquinas y perímetro — Kii = 1, LM Ec. (96)",
      optInterior: "Interiores, sin esquinas ni perímetro — Kii Ec. (87), LM Ec. (95)",
      hRods: "Con jabalinas en esquinas o perímetro: Kii = 1 y LM por Ec. (96). Pocas jabalinas interiores, ninguna en esquinas ni perímetro: Kii = 1/(2n)^(2/n) y LM = LC + LR.",
      gCond: "Conductor — dimensionamiento térmico",
      fMat: "Material (Tabla 1)",
      fTm: "Temperatura máx. (Tm)",
      fTa: "Temperatura ambiente (Ta)",
      fUseDf: "Incluir asimetría: IF = Df·If (§11.3.2.1)",
      hTm: "Tm = fusión o límite admisible de la unión. En cobre hard-drawn con exigencia mecánica, §11.3.3 sugiere ≤ 250 °C.",
      phAutoTm: "auto: {v}",
      mat_cu_annealed: "Cobre recocido, soft-drawn (100 % IACS)",
      mat_cu_hard: "Cobre comercial hard-drawn (97 %)",
      mat_ccs_40: "Acero cobreado, alambre 40 %",
      mat_ccs_30: "Acero cobreado, alambre 30 %",
      mat_ccs_rod: "Acero cobreado, varilla 17 %",
      mat_acs_20: "Acero aluminizado, alambre 20,3 %",
      mat_steel_1020: "Acero 1020 (10,8 %)",
      mat_ss_clad: "Varilla de acero inoxidable-clad (9,8 %)",
      mat_zn_steel: "Varilla de acero galvanizado (8,6 %)",
      mat_ss_304: "Acero inoxidable 304 (2,4 %)",
      preset_custom: "— Personalizado —",
      preset_B1: "Ej. B.1 · 70×70 m sin jabalinas (no cumple)",
      preset_B2: "Ej. B.2 · 70×70 m, 20 jabalinas (cumple)",
      preset_B3: "Ej. B.3 · 63×84 m, 38 jabalinas (cumple)",
      preset_C1: "Caso 60×40 m · D = 10 m (falla → rediseño)",

      /* --- veredicto --- */
      verdictPass: "CUMPLE — diseño seguro",
      verdictFail: "NO CUMPLE — revisar el diseño",
      verdictErr: "Revisa los datos de entrada",
      vSubPass: "Em = {em} V ≤ Etouch = {et} V · Es = {es} V ≤ Estep = {est} V. Toque y paso dentro de los límites tolerables (16.4, pasos 9 y 10).",
      vSubFail: "Em = {em} V vs Etouch = {et} V · Es = {es} V vs Estep = {est} V. Ver la verificación y el asistente de rediseño.",
      chipTouch: "Toque",
      chipStep: "Paso",
      chipCond: "Conductor",
      chipGPR: "GPR",

      /* --- KPIs --- */
      kTouch: "Tensión de malla (toque)",
      kStep: "Tensión de paso",
      kRg: "Resistencia de malla",
      kGPR: "Elevación de potencial (GPR)",
      kIG: "Corriente de malla (IG)",
      kCond: "Sección del conductor",
      kLimTouch: "≤ {v} V · Etouch · Ec. ({eq})",
      kLimStep: "≤ {v} V · Estep · Ec. ({eq})",
      kLimRg: "Sverak, Ec. (57)",
      kFootRg: "Ec. (56): {a} Ω · Ec. (55): {b} Ω",
      kGPRbelow: "GPR < Etouch → Paso 7: análisis no requerido",
      kGPRabove: "GPR > Etouch → analizar malla y paso",
      kFootGPR: "GPR = IG·Rg · Etouch = {et} V",
      kFootIG: "Df = {df} · Sf = {sf} · 3I₀ = {i} A",
      kFootIG2: "Ig = Sf·3I₀ = {ig} A",
      kLimCond: "≥ A<sub>mín</sub> = {v} mm²",
      kFootCond: "A<sub>mín</sub>/A = {r} · d<sub>mín</sub> = {d} mm · I<sub>adm</sub> = {i} kA",
      kFootRatio: "{a} / {b} = {r} · margen {m}",

      /* --- verificaciones --- */
      checksTitle: "Verificación de criterios",
      thCheck: "Verificación",
      thCalc: "Calculado",
      thLimit: "Límite",
      thRes: "Resultado",
      rCond: "Conductor: sección mínima por falla (Ec. 45)",
      rGPR: "GPR frente a Etouch (Paso 7)",
      rMesh: "Malla: Em ≤ Etouch (Paso 9)",
      rStep: "Paso: Es ≤ Estep (Paso 10)",
      bOK: "CUMPLE",
      bFAIL: "NO CUMPLE",
      bInfoGPR: "Analizar malla y paso",

      /* --- notas --- */
      notesTitle: "Notas y advertencias",
      wCs: "ρs < ρ: la Ec. (27) no es aplicable (§7.4). Se usa Cs = 1 de forma conservadora; se recomienda un análisis de suelo multicapa.",
      wNonUniform: "Espaciamiento no uniforme: Dx = {dx} m, Dy = {dy} m. Las ecuaciones de 16.5 suponen espaciamiento uniforme; se usa D = {d} m (promedio).",
      wHs: "Espesor de capa superficial fuera del rango habitual (0,08–0,15 m).",
      wDsmall: "d = {dmm} mm es menor que 2/0 AWG (≈10,5 mm); IEEE 80 prefiere ese mínimo por robustez mecánica (Ej. B.1, Paso 2).",
      wSfGt1: "Sf > 1: el factor de división de corriente normalmente es ≤ 1.",
      wDf30: "tf = {tf} s (≥ 30 ciclos): se aplica Df = 1,0 según §15.10; la Ec. (84) daría {raw}.",
      wNoRods: "Sin jabalinas: Kii = 1/(2n)^(2/n) (Ec. 87) y LM = LC + LR (Ec. 95).",
      wRodInterior: "Jabalinas interiores (sin esquinas ni perímetro): Kii = 1/(2n)^(2/n) (Ec. 87) y LM = LC + LR (Ec. 95).",
      wUniformSoil: "Las ecuaciones de 16.5 son aproximadas y válidas para suelo uniforme y malla rectangular con espaciamiento uniforme; para suelos bicapa/multicapa o formas irregulares, usar análisis computacional (§16.8).",

      /* --- errores --- */
      errPos: "«{f}» debe ser un número mayor que cero.",
      errNonNeg: "«{f}» debe ser un número mayor o igual que cero.",
      errInt: "«{f}» debe ser un entero mayor o igual que 2.",
      errXR: "La relación X/R no puede ser negativa.",
      errTmTa: "Tm debe ser mayor que Ta.",
      errGeom: "La geometría ingresada produce valores no válidos; revisa las dimensiones y el diámetro.",

      /* --- asistente --- */
      adviceTitle: "Asistente de rediseño (Paso 11)",
      adviceLead: "Cambios que cumplirían el criterio (misma área, mismos datos de falla):",
      adviceMesh: "Más conductores en la misma área: D ≈ {d} m → Nx = {nx}, Ny = {ny}",
      adviceRods: "Más jabalinas perimetrales: {nr} × {lr} m",
      advicePlacement: "Mover las jabalinas existentes a esquinas y perímetro (Kii = 1, Ec. 96)",
      adviceResult: "Em = {em} V ≤ {et} V · Es = {es} V ≤ {est} V",
      adviceNone: "No se encontró una solución sencilla cambiando solo el espaciamiento o las jabalinas. Considera: ampliar el área, reducir IG (Sf), mejorar la capa superficial (mayor ρs o hs), o un análisis computacional (16.8).",
      adviceCondFail: "El conductor no cumple: se requiere d ≥ {d} mm (o menor Tm, mayor tc u otro material).",
      adviceApply: "Aplicar",

      /* --- diagrama --- */
      diagramTitle: "Esquema de la malla",
      legendCond: "conductor",
      legendRod: "jabalina",
      diagCaption: "Nx = {nx} · Ny = {ny} · {nr} jabalina(s) × {lr} m · h = {h} m · d = {d} mm",

      /* --- factores --- */
      factorsTitle: "Factores y parámetros intermedios",
      fDused: "D (media, usada en 16.5)",

      /* --- memoria --- */
      memoryTitle: "Memoria de cálculo",
      mcInputs: "Datos de entrada",
      mcSurface: "Capa superficial y tensiones tolerables (§7.4, §8.4)",
      mcCurrent: "Corriente de malla (§15.9 – §15.10)",
      mcRes: "Resistencia de malla y GPR (§14.2)",
      mcGeomS: "Factores geométricos (§16.5.1 – §16.5.2)",
      mcVolt: "Tensiones de malla y de paso (§16.5)",
      mcCondS: "Conductor (§11.3.1, Ec. 37)",
      mcSummary: "Conclusión",
      mRhoS: "ρs · hs",
      mNoSurface: "sin capa superficial → Cs = 1, ρs = ρ",
      mGrid: "Malla Lx × Ly · conductores",
      mSpacing: "Espaciamiento",
      mDepthD: "Profundidad · diámetro",
      mRods: "Jabalinas",
      mPerim: "en esquinas y perímetro",
      mInterior: "interiores",
      mNoRods: "sin jabalinas",
      mWeight: "Peso corporal",
      mMaterial: "Material del conductor",
      mcCs: "Factor de derrateo de la capa superficial",
      mcEt: "Tensión de toque tolerable",
      mcEs: "Tensión de paso tolerable",
      mcBothWeights: "Referencia: Etouch(50 kg) = {t50} V · Etouch(70 kg) = {t70} V · Estep(50 kg) = {s50} V · Estep(70 kg) = {s70} V",
      mcTa: "Constante de tiempo del componente continuo",
      mcDf: "Factor de decremento",
      mcDf30: "D<sub>f</sub> = 1,0 — tf = {tf} s ≥ 30 ciclos (§15.10); la Ec. (84) daría {raw}",
      mcIg: "Corriente de malla",
      mcRg: "Resistencia de malla (Sverak)",
      mcRgAlt: "Contraste con las fórmulas simplificadas",
      mcConsistent: "coherentes",
      mcGPR: "Elevación de potencial de tierra (GPR)",
      mcGPRbelow: "GPR = {gpr} V < Etouch = {et} V → Paso 7: no se requiere análisis posterior",
      mcGPRabove: "GPR = {gpr} V > Etouch = {et} V → Paso 7: se requiere el análisis de malla y paso",
      mcGeom: "Geometría y longitudes",
      mcN: "Número efectivo de conductores paralelos",
      mcK: "Factor de irregularidad, profundidad y corrección por jabalinas",
      mcKm: "Factor geométrico de malla",
      mcKs: "Factor geométrico de paso",
      mcL: "Longitudes efectivas enterradas",
      mcEm: "Tensión de malla",
      mcEs2: "Tensión de paso",
      mcEmOK: "Em = {em} V ≤ Etouch = {et} V → CUMPLE (margen {m})",
      mcEmNO: "Em = {em} V > Etouch = {et} V → NO CUMPLE (margen {m})",
      mcEsOK: "Es = {es} V ≤ Estep = {est} V → CUMPLE (margen {m})",
      mcEsNO: "Es = {es} V > Estep = {est} V → NO CUMPLE (margen {m})",
      mcA: "Sección mínima del conductor",
      mcCondSel: "Conductor elegido y capacidad de corriente",
      mcCondOK: "A = {a} mm² ≥ A_mín = {amin} mm² → CUMPLE",
      mcCondNO: "A = {a} mm² < A_mín = {amin} mm² → NO CUMPLE",

      /* --- pie --- */
      refLine: "<b>Referencia:</b> IEEE Std 80-2013 (incorpora IEEE Std 80-2013/Cor 1-2015), <i>IEEE Guide for Safety in AC Substation Grounding</i>. La revisión P80 está en desarrollo (PAR aprobado en 2025); la edición publicada vigente es la 80-2013. Ecuaciones según §7.4, §8.4, §11.3, §14.2, §15.9–15.10 y §16.5.",
      disclaimer: "<b>Aviso:</b> herramienta de apoyo al diseño. Las ecuaciones de 16.5 son aproximadas y suponen suelo uniforme; no sustituyen los estudios de resistividad y de falla del sitio ni la revisión de un ingeniero responsable.",
      phNoProject: "(sin nombre)",
      printToolTitle: "Memoria de cálculo — malla de puesta a tierra"
    },

    en: {
      appTitle: "Grounding grid design",
      appSub: "Safety calculation & verification — IEEE Std 80-2013",
      btnPrint: "Generate PDF report",
      printTip: "Opens the print dialog — choose “Save as PDF” as the destination",
      btnReset: "Reset to example values",
      gDesigner: "Designer",
      fDesignerName: "Full name",
      fDesignerTitle: "Professional title",
      fDesignerReg: "Professional license",
      fSignature: "Signature",
      sigHint: "Sign here (mouse, pen or finger) or load a signature image",
      sigFile: "Load file…",
      sigFileHint: "You can also paste (Ctrl+V) a copied image or signature file, or drag it onto the box.",
      sigFileErr: "The file could not be read as an image.",
      sigClear: "Clear signature",
      signTitle: "Report responsible",
      signRole: "Designed by",
      signRegLabel: "Professional license:",
      signCap: "Designer's signature",
      signDate: "Date: {d}",
      gProject: "Project",
      fProjName: "Project / Substation",
      fAuthor: "Author",
      fDateLabel: "Date",
      gSoil: "Soil & surface layer",
      fRho: "Soil resistivity (ρ)",
      fHasSurface: "Crushed-rock / gravel surface layer",
      fRhoS: "Surface layer resistivity (ρs)",
      fHs: "Surface layer thickness (hs)",
      wenner: "Field readings only? Wenner helper (IEEE 81)",
      wennerA: "Electrode spacing (a)",
      wennerR: "Measured resistance (R)",
      wennerApply: "Use as ρ",
      wennerOut: "ρ = 2π·a·R = {v} Ω·m",
      gFault: "Ground fault",
      fIf: "Fault current 3I₀ (rms)",
      fSf: "Current division factor (Sf)",
      fXR: "X/R ratio",
      fFreq: "Frequency (f)",
      fTf: "Fault duration (tf)",
      fTs: "Shock duration (ts)",
      fTc: "Conductor current duration (tc)",
      fIcon: "Conductor sizing current (Icon)",
      fWeight: "Body weight",
      fDfRule: "Df = 1 for tf ≥ 30 cycles (§15.10)",
      hFault: "tf: decrement factor · ts: tolerable voltages · tc: conductor · Icon: max. current carried by any conductor; blank = 3I₀.",
      gGeom: "Grid geometry",
      fLx: "Length (Lx)",
      fLy: "Width (Ly)",
      fNx: "Conductors ∥ to x (Nx)",
      fNy: "Conductors ∥ to y (Ny)",
      fH: "Burial depth (h)",
      fD: "Conductor diameter (d)",
      geoLine1: "D<sub>x</sub> = {dx} m · D<sub>y</sub> = {dy} m → D = <b>{d} m</b> · L<sub>C</sub> = {lc} m",
      geoLine2: "A = {a} m² · L<sub>p</sub> = {lp} m · {rod}",
      geoRod: "{nr} rods × {lr} m → L<sub>R</sub> = {lr2} m",
      geoNoRods: "no rods (L<sub>R</sub> = 0)",
      gRods: "Ground rods",
      fNRods: "Number of rods (Nr)",
      fLr: "Rod length (Lr)",
      fPlace: "Rod placement",
      optPerim: "Corners & perimeter — Kii = 1, LM Eq. (96)",
      optInterior: "Interior only, no corners/perimeter — Kii Eq. (87), LM Eq. (95)",
      hRods: "Rods at corners or along the perimeter: Kii = 1 and LM from Eq. (96). A few interior rods, none at corners or perimeter: Kii = 1/(2n)^(2/n) and LM = LC + LR.",
      gCond: "Conductor — thermal sizing",
      fMat: "Material (Table 1)",
      fTm: "Max. temperature (Tm)",
      fTa: "Ambient temperature (Ta)",
      fUseDf: "Include asymmetry: IF = Df·If (§11.3.2.1)",
      hTm: "Tm = fusing or allowable joint temperature limit. For hard-drawn copper with mechanical requirements, §11.3.3 suggests ≤ 250 °C.",
      phAutoTm: "auto: {v}",
      mat_cu_annealed: "Copper, annealed soft-drawn (100% IACS)",
      mat_cu_hard: "Copper, commercial hard-drawn (97%)",
      mat_ccs_40: "Copper-clad steel wire, 40%",
      mat_ccs_30: "Copper-clad steel wire, 30%",
      mat_ccs_rod: "Copper-clad steel rod, 17%",
      mat_acs_20: "Aluminum-clad steel wire, 20.3%",
      mat_steel_1020: "Steel, 1020 (10.8%)",
      mat_ss_clad: "Stainless-clad steel rod (9.8%)",
      mat_zn_steel: "Zinc-coated steel rod (8.6%)",
      mat_ss_304: "Stainless steel, 304 (2.4%)",
      preset_custom: "— Custom —",
      preset_B1: "Ex. B.1 · 70×70 m, no rods (fails)",
      preset_B2: "Ex. B.2 · 70×70 m, 20 rods (passes)",
      preset_B3: "Ex. B.3 · 63×84 m, 38 rods (passes)",
      preset_C1: "60×40 m case · D = 10 m (fails → fixed)",

      verdictPass: "PASS — design is safe",
      verdictFail: "FAIL — design must be revised",
      verdictErr: "Check the input data",
      vSubPass: "Em = {em} V ≤ Etouch = {et} V · Es = {es} V ≤ Estep = {est} V. Touch and step within tolerable limits (16.4, steps 9 and 10).",
      vSubFail: "Em = {em} V vs Etouch = {et} V · Es = {es} V vs Estep = {est} V. See the checks and the redesign assistant.",
      chipTouch: "Touch",
      chipStep: "Step",
      chipCond: "Conductor",
      chipGPR: "GPR",

      kTouch: "Mesh voltage (touch)",
      kStep: "Step voltage",
      kRg: "Grid resistance",
      kGPR: "Ground potential rise (GPR)",
      kIG: "Grid current (IG)",
      kCond: "Conductor cross-section",
      kLimTouch: "≤ {v} V · Etouch · Eq. ({eq})",
      kLimStep: "≤ {v} V · Estep · Eq. ({eq})",
      kLimRg: "Sverak, Eq. (57)",
      kFootRg: "Eq. (56): {a} Ω · Eq. (55): {b} Ω",
      kGPRbelow: "GPR < Etouch → Step 7: no further analysis",
      kGPRabove: "GPR > Etouch → mesh & step analysis required",
      kFootGPR: "GPR = IG·Rg · Etouch = {et} V",
      kFootIG: "Df = {df} · Sf = {sf} · 3I₀ = {i} A",
      kFootIG2: "Ig = Sf·3I₀ = {ig} A",
      kLimCond: "≥ A<sub>min</sub> = {v} mm²",
      kFootCond: "A<sub>min</sub>/A = {r} · d<sub>min</sub> = {d} mm · I<sub>adm</sub> = {i} kA",
      kFootRatio: "{a} / {b} = {r} · margin {m}",

      checksTitle: "Verification of criteria",
      thCheck: "Check",
      thCalc: "Calculated",
      thLimit: "Limit",
      thRes: "Result",
      rCond: "Conductor: minimum fault-rated section (Eq. 45)",
      rGPR: "GPR vs Etouch (Step 7)",
      rMesh: "Mesh: Em ≤ Etouch (Step 9)",
      rStep: "Step: Es ≤ Estep (Step 10)",
      bOK: "PASS",
      bFAIL: "FAIL",
      bInfoGPR: "Mesh & step analysis required",

      notesTitle: "Notes and warnings",
      wCs: "ρs < ρ: Eq. (27) is not applicable (§7.4). Cs = 1 is used conservatively; a multilayer soil analysis is recommended.",
      wNonUniform: "Non-uniform spacing: Dx = {dx} m, Dy = {dy} m. The 16.5 equations assume uniform spacing; D = {d} m (average) is used.",
      wHs: "Surface layer thickness outside the usual range (0.08–0.15 m).",
      wDsmall: "d = {dmm} mm is below 2/0 AWG (≈10.5 mm); IEEE 80 prefers that minimum for mechanical robustness (Ex. B.1, Step 2).",
      wSfGt1: "Sf > 1: the current split factor is normally ≤ 1.",
      wDf30: "tf = {tf} s (≥ 30 cycles): Df = 1.0 is applied per §15.10; Eq. (84) would give {raw}.",
      wNoRods: "No ground rods: Kii = 1/(2n)^(2/n) (Eq. 87) and LM = LC + LR (Eq. 95).",
      wRodInterior: "Interior rods (no corners/perimeter): Kii = 1/(2n)^(2/n) (Eq. 87) and LM = LC + LR (Eq. 95).",
      wUniformSoil: "The 16.5 equations are approximate and valid for uniform soil and a rectangular grid with uniform spacing; for two-layer/multilayer soils or irregular shapes use computer analysis (§16.8).",

      errPos: "“{f}” must be a number greater than zero.",
      errNonNeg: "“{f}” must be a number ≥ 0.",
      errInt: "“{f}” must be an integer ≥ 2.",
      errXR: "The X/R ratio cannot be negative.",
      errTmTa: "Tm must be greater than Ta.",
      errGeom: "The geometry entered produces invalid values; check dimensions and diameter.",

      adviceTitle: "Redesign assistant (Step 11)",
      adviceLead: "Changes that would meet the criteria (same area, same fault data):",
      adviceMesh: "Denser mesh in the same area: D ≈ {d} m → Nx = {nx}, Ny = {ny}",
      adviceRods: "More perimeter rods: {nr} × {lr} m",
      advicePlacement: "Move the existing rods to corners and perimeter (Kii = 1, Eq. 96)",
      adviceResult: "Em = {em} V ≤ {et} V · Es = {es} V ≤ {est} V",
      adviceNone: "No simple solution was found by changing only spacing or rods. Consider: larger area, lower IG (Sf), better surface layer (higher ρs or hs), or computer analysis (16.8).",
      adviceCondFail: "The conductor fails: d ≥ {d} mm is required (or lower Tm, longer tc, another material).",
      adviceApply: "Apply",

      diagramTitle: "Grid layout",
      legendCond: "conductor",
      legendRod: "ground rod",
      diagCaption: "Nx = {nx} · Ny = {ny} · {nr} rod(s) × {lr} m · h = {h} m · d = {d} mm",

      factorsTitle: "Factors and intermediate values",
      fDused: "D (average, used in 16.5)",

      memoryTitle: "Calculation sheet",
      mcInputs: "Input data",
      mcSurface: "Surface layer and tolerable voltages (§7.4, §8.4)",
      mcCurrent: "Grid current (§15.9 – §15.10)",
      mcRes: "Grid resistance and GPR (§14.2)",
      mcGeomS: "Geometrical factors (§16.5.1 – §16.5.2)",
      mcVolt: "Mesh and step voltages (§16.5)",
      mcCondS: "Conductor (§11.3.1, Eq. 37)",
      mcSummary: "Conclusion",
      mRhoS: "ρs · hs",
      mNoSurface: "no surface layer → Cs = 1, ρs = ρ",
      mGrid: "Grid Lx × Ly · conductors",
      mSpacing: "Spacing",
      mDepthD: "Depth · diameter",
      mRods: "Ground rods",
      mPerim: "at corners & perimeter",
      mInterior: "interior",
      mNoRods: "no rods",
      mWeight: "Body weight",
      mMaterial: "Conductor material",
      mcCs: "Surface layer derating factor",
      mcEt: "Tolerable touch voltage",
      mcEs: "Tolerable step voltage",
      mcBothWeights: "Reference: Etouch(50 kg) = {t50} V · Etouch(70 kg) = {t70} V · Estep(50 kg) = {s50} V · Estep(70 kg) = {s70} V",
      mcTa: "DC component time constant",
      mcDf: "Decrement factor",
      mcDf30: "D<sub>f</sub> = 1.0 — tf = {tf} s ≥ 30 cycles (§15.10); Eq. (84) would give {raw}",
      mcIg: "Grid current",
      mcRg: "Grid resistance (Sverak)",
      mcRgAlt: "Cross-check with simplified formulas",
      mcConsistent: "consistent",
      mcGPR: "Ground potential rise (GPR)",
      mcGPRbelow: "GPR = {gpr} V < Etouch = {et} V → Step 7: no further analysis required",
      mcGPRabove: "GPR = {gpr} V > Etouch = {et} V → Step 7: mesh and step analysis required",
      mcGeom: "Geometry and lengths",
      mcN: "Effective number of parallel conductors",
      mcK: "Irregularity, depth and rod correction factors",
      mcKm: "Mesh geometrical factor",
      mcKs: "Step geometrical factor",
      mcL: "Effective buried lengths",
      mcEm: "Mesh voltage",
      mcEs2: "Step voltage",
      mcEmOK: "Em = {em} V ≤ Etouch = {et} V → PASS (margin {m})",
      mcEmNO: "Em = {em} V > Etouch = {et} V → FAIL (margin {m})",
      mcEsOK: "Es = {es} V ≤ Estep = {est} V → PASS (margin {m})",
      mcEsNO: "Es = {es} V > Estep = {est} V → FAIL (margin {m})",
      mcA: "Minimum conductor cross-section",
      mcCondSel: "Selected conductor and ampacity",
      mcCondOK: "A = {a} mm² ≥ A_min = {amin} mm² → PASS",
      mcCondNO: "A = {a} mm² < A_min = {amin} mm² → FAIL",

      refLine: "<b>Reference:</b> IEEE Std 80-2013 (incorporating IEEE Std 80-2013/Cor 1-2015), <i>IEEE Guide for Safety in AC Substation Grounding</i>. The P80 revision is in progress (PAR approved 2025); the current published edition is 80-2013. Equations per §7.4, §8.4, §11.3, §14.2, §15.9–15.10 and §16.5.",
      disclaimer: "<b>Notice:</b> design aid. The 16.5 equations are approximate and assume uniform soil; they do not replace site resistivity and fault studies or review by the responsible engineer.",
      phNoProject: "(unnamed)",
      printToolTitle: "Calculation sheet — grounding grid"
    }
  };

  const LOC = { es: "es-CO", en: "en-US" };
  let lang = "es";

  function t(key, vars) {
    const d = DICT[lang] || DICT.es;
    let s = (d[key] !== undefined) ? d[key] : DICT.es[key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined && vars[k] !== null) ? String(vars[k]) : m);
    return s;
  }
  function eqs(n) { return (lang === "es" ? "Ec. (" : "Eq. (") + n + ")"; }
  function fv(v, d) {
    if (!Number.isFinite(v)) return "—";
    return v.toLocaleString(LOC[lang], { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function fs(v, sig) {
    if (!Number.isFinite(v)) return "—";
    if (v === 0) return "0";
    const mag = Math.floor(Math.log10(Math.abs(v)));
    let dec = Math.max(0, sig - 1 - mag);
    if (dec > 12) dec = 12;
    return v.toLocaleString(LOC[lang], { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function mn(v) { return Number(v).toLocaleString(LOC[lang], { maximumFractionDigits: 4 }); }
  function pct(x) { return (x < 0 ? "−" : "") + fv(Math.abs(x) * 100, 0) + " %"; }
  function num(v) { if (typeof v === "number") return v; if (v === null || v === undefined) return NaN; const s = String(v).trim().replace(",", "."); return s === "" ? NaN : parseFloat(s); }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function isoToday() { const d = new Date(), p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }

  /* ============================== estado ================================= */
  const DEFAULTS = {
    project: "", date: isoToday(),
    designerName: "Carlos Gustavo García Atencia", designerTitle: "Ingeniero Electricista", designerReg: "AT205-41637", signature: "",
    rho: 400, hasSurface: true, rhoS: 2500, hs: 0.102,
    If: 3180, Sf: 0.6, XR: 3.33, f: 60, tf: 0.5, ts: 0.5, tc: 0.5, Icon: 6814, weight: 70, dfRule30: true,
    Lx: 70, Ly: 70, Nx: 11, Ny: 11, h: 0.5, d: 10,
    nRods: 20, Lr: 7.5, rodPlacement: "perimeter",
    material: "cu_hard", Tm: "", Ta: 40, useDfForCond: true
  };

  const PRESETS = {
    B1: { rho: 400, hasSurface: true, rhoS: 2500, hs: 0.102, If: 3180, Sf: 0.6, XR: 3.33, f: 60, tf: 0.5, ts: 0.5, tc: 0.5, Icon: 6814, weight: 70, dfRule30: true, Lx: 70, Ly: 70, Nx: 11, Ny: 11, h: 0.5, d: 10, nRods: 0, Lr: 7.5, rodPlacement: "perimeter", material: "cu_hard", Tm: "", Ta: 40, useDfForCond: true },
    B2: { rho: 400, hasSurface: true, rhoS: 2500, hs: 0.102, If: 3180, Sf: 0.6, XR: 3.33, f: 60, tf: 0.5, ts: 0.5, tc: 0.5, Icon: 6814, weight: 70, dfRule30: true, Lx: 70, Ly: 70, Nx: 11, Ny: 11, h: 0.5, d: 10, nRods: 20, Lr: 7.5, rodPlacement: "perimeter", material: "cu_hard", Tm: "", Ta: 40, useDfForCond: true },
    B3: { rho: 400, hasSurface: true, rhoS: 2500, hs: 0.102, If: 3180, Sf: 0.6, XR: 3.33, f: 60, tf: 0.5, ts: 0.5, tc: 0.5, Icon: 6814, weight: 70, dfRule30: true, Lx: 63, Ly: 84, Nx: 13, Ny: 10, h: 0.5, d: 10, nRods: 38, Lr: 10, rodPlacement: "perimeter", material: "cu_hard", Tm: "", Ta: 40, useDfForCond: true },
    C1: { rho: 80, hasSurface: true, rhoS: 2500, hs: 0.1, If: 10000, Sf: 0.6, XR: 15, f: 50, tf: 0.5, ts: 0.5, tc: 0.5, Icon: "", weight: 70, dfRule30: true, Lx: 60, Ly: 40, Nx: 5, Ny: 7, h: 0.6, d: 12, nRods: 12, Lr: 3, rodPlacement: "perimeter", material: "cu_hard", Tm: "", Ta: 50, useDfForCond: true }
  };

  const LS_KEY = "ieee80.malla.v1";
  let state = clone(DEFAULTS);
  let currentPreset = "B2";
  let R = null;
  let lastAlts = [];
  let updateWenner = function () {};
  let sigLoad = null;
  let sigLoaded = "";
  let titleBeforePrint = null;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function save() { try { localStorage.setItem(LS_KEY, JSON.stringify({ v: 1, lang: lang, currentPreset: currentPreset, state: state })); } catch (e) {} }
  function restore() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const o = JSON.parse(raw);
      if (!o || typeof o !== "object") return;
      if (o.lang === "en" || o.lang === "es") lang = o.lang;
      if (o.state && typeof o.state === "object") Object.keys(DEFAULTS).forEach(k => { if (o.state[k] !== undefined) state[k] = o.state[k]; });
      /* migración: matrícula corregida (sin la "Y" final) en estados guardados anteriores */
      if (String(state.designerReg).trim() === "AT205-41637Y") state.designerReg = DEFAULTS.designerReg;
      if (typeof o.currentPreset === "string" && (o.currentPreset === "custom" || PRESETS[o.currentPreset])) currentPreset = o.currentPreset;
    } catch (e) {}
  }

  /* ============================== i18n DOM =============================== */
  function applyI18n() {
    document.documentElement.lang = lang;
    document.title = t("appTitle") + " · IEEE Std 80-2013";
    $$("[data-i18n]").forEach(el => {
      const k = el.dataset.i18n;
      if (k === "refLine" || k === "disclaimer") el.innerHTML = t(k);
      else el.textContent = t(k);
    });
    buildMaterialOptions();
    buildPresetOptions();
    updateLangButtons();
    const bp = $("#btnPrint"); if (bp) bp.title = t("printTip");
    updateWenner();
    syncForm();
  }
  function updateLangButtons() {
    $("#langEs").classList.toggle("on", lang === "es");
    $("#langEn").classList.toggle("on", lang === "en");
  }
  function buildMaterialOptions() {
    const sel = $("#in-mat");
    const cur = state.material;
    sel.innerHTML = Object.keys(IEEE80.MATERIALS).map(k => `<option value="${k}">${esc(t("mat_" + k))}</option>`).join("");
    sel.value = cur;
  }
  function buildPresetOptions() {
    const sel = $("#presetSelect");
    sel.innerHTML = ["custom", "B1", "B2", "B3", "C1"].map(k => `<option value="${k}">${esc(t("preset_" + k))}</option>`).join("");
    sel.value = currentPreset;
  }
  function updatePresetSelect() { const s = $("#presetSelect"); if (s) s.value = currentPreset; }

  /* ============================ form binding ============================= */
  function syncForm() {
    $$("[data-key]").forEach(el => {
      const k = el.dataset.key, v = state[k];
      if (el === document.activeElement && (el.type === "number" || el.type === "text")) return;
      if (el.type === "checkbox") el.checked = !!v;
      else if (el.type === "radio") el.checked = (String(el.value) === String(v));
      else el.value = (v === null || v === undefined) ? "" : v;
    });
    const mat = IEEE80.MATERIALS[state.material] || IEEE80.MATERIALS.cu_hard;
    const tmEl = $("#in-Tm"); if (tmEl) tmEl.placeholder = t("phAutoTm", { v: mat.Tm });
    $$("[data-surface]").forEach(el => { el.disabled = !state.hasSurface; });
    const placeEl = $('[data-key="rodPlacement"]'); if (placeEl) placeEl.disabled = !(num(state.nRods) > 0);
    const sig = state.signature || "";
    if (sig !== sigLoaded && sigLoad) { sigLoaded = sig; sigLoad(); }
    updatePresetSelect();
  }
  function readControl(el) {
    const k = el.dataset.key;
    if (el.type === "checkbox") state[k] = el.checked;
    else if (el.type === "radio") { if (el.checked) state[k] = Number(el.value); }
    else state[k] = el.value;
  }
  function bindInputs() {
    $$("[data-key]").forEach(el => {
      const ev = (el.tagName === "SELECT" || el.type === "checkbox" || el.type === "radio") ? "change" : "input";
      el.addEventListener(ev, () => {
        readControl(el);
        if (el.dataset.key === "material") { state.Tm = ""; syncForm(); }
        currentPreset = "custom";
        onStateChange(false);
      });
    });
  }
  function onStateChange(forceSync) {
    if (forceSync) syncForm();
    save();
    updatePresetSelect();
    render();
  }

  /* ============================== render ================================= */
  function render() {
    R = IEEE80.compute(state);
    renderGeoLine();
    renderVerdict();
    renderKpis();
    renderDiagram();
    renderChecks();
    renderAdvice();
    renderNotes();
    renderFactors();
    renderMemory();
    renderSignCard();
    renderPrintHead();
  }

  function renderGeoLine() {
    const el = $("#geoLine");
    const Lx = num(state.Lx), Ly = num(state.Ly), Nx = num(state.Nx), Ny = num(state.Ny);
    if (!(Lx > 0 && Ly > 0 && Nx >= 2 && Ny >= 2)) { el.textContent = "—"; return; }
    const Dx = Lx / (Ny - 1), Dy = Ly / (Nx - 1), D = (Dx + Dy) / 2;
    const LC = Nx * Lx + Ny * Ly, A = Lx * Ly, Lp = 2 * (Lx + Ly);
    const nr = Math.max(0, Math.round(num(state.nRods) || 0));
    const lr = Math.max(0, num(state.Lr) || 0);
    const rodTxt = nr > 0 ? t("geoRod", { nr: nr, lr: fv(lr, 1), lr2: fv(nr * lr, 1) }) : t("geoNoRods");
    el.innerHTML = t("geoLine1", { dx: fv(Dx, 2), dy: fv(Dy, 2), d: fv(D, 2), lc: fv(LC, 1) }) + "<br>" +
      t("geoLine2", { a: fv(A, 1), lp: fv(Lp, 1), rod: rodTxt });
  }

  function errVars(vars) { return { f: vars && vars.f ? t(vars.f) : "" }; }
  function warnVars(w) {
    const v = Object.assign({}, w.vars);
    if (v.dx !== undefined) v.dx = fv(v.dx, 2);
    if (v.dy !== undefined) v.dy = fv(v.dy, 2);
    if (v.d !== undefined) v.d = fv(v.d, 2);
    if (v.tf !== undefined) v.tf = fv(v.tf, 3);
    if (v.raw !== undefined) v.raw = fv(v.raw, 4);
    if (v.dmm !== undefined) v.dmm = fv(v.dmm, 1);
    return v;
  }

  function renderVerdict() {
    const el = $("#verdict");
    if (!R || !R.errors || R.errors.length) {
      el.className = "verdict err";
      const list = (R && R.errors ? R.errors : []).map(e => `<li>${t(e.key, errVars(e.vars))}</li>`).join("");
      el.innerHTML = `<div class="v-top"><div class="v-title"><span class="v-ico">!</span>${t("verdictErr")}</div></div><ul class="errlist">${list}</ul>`;
      return;
    }
    const r = R, pass = r.overall;
    el.className = "verdict " + (pass ? "ok" : "fail");
    const cmp = (a, b) => (a <= b ? "≤" : "&gt;");
    const chips = [
      `<span class="chip ${r.touchOK ? "ok" : "bad"}">${r.touchOK ? "✓" : "✗"} ${t("chipTouch")} · Em ${cmp(r.Em, r.Etouch)} Etouch</span>`,
      `<span class="chip ${r.stepOK ? "ok" : "bad"}">${r.stepOK ? "✓" : "✗"} ${t("chipStep")} · Es ${cmp(r.Es, r.Estep)} Estep</span>`,
      `<span class="chip ${r.gprBelowTouch ? "ok" : "info"}">${t("chipGPR")} · ${fv(r.GPR, 0)} V ${r.gprBelowTouch ? "&lt;" : "&gt;"} Etouch</span>`,
      `<span class="chip ${r.condOK ? "ok" : "bad"}">${r.condOK ? "✓" : "✗"} ${t("chipCond")} · ${fv(r.Asel, 1)} ${r.condOK ? "≥" : "&lt;"} ${fv(r.Amin, 1)} mm²</span>`
    ].join("");
    const sub = t(pass ? "vSubPass" : "vSubFail", { em: fv(r.Em, 1), et: fv(r.Etouch, 1), es: fv(r.Es, 1), est: fv(r.Estep, 1) });
    el.innerHTML = `<div class="v-top"><div class="v-title"><span class="v-ico">${pass ? "✓" : "✕"}</span>${pass ? t("verdictPass") : t("verdictFail")}</div></div>
      <div class="v-sub">${sub}</div><div class="v-chips">${chips}</div>`;
  }

  function kpiTile(o) {
    const rr = o.ratio;
    const bar = (typeof rr === "number" && Number.isFinite(rr))
      ? `<div class="bar"><i style="width:${(Math.max(0, Math.min(1, rr)) * 100).toFixed(1)}%"></i></div>` : "";
    return `<div class="kpi ${o.cls || ""}">
      <div class="k-label">${o.label}</div>
      <div class="k-value">${o.value}<span class="u">${o.unit || ""}</span></div>
      <div class="k-limit">${o.limit || ""}</div>${bar}
      <div class="k-foot">${o.foot || ""}</div>
    </div>`;
  }

  function renderKpis() {
    const el = $("#kpis");
    if (!R || R.errors.length) { el.innerHTML = ""; return; }
    const r = R;
    const eqTouch = r.weight === 50 ? 32 : 33, eqStep = r.weight === 50 ? 29 : 30;
    const tiles = [
      kpiTile({ cls: r.touchOK ? "ok" : "bad", label: t("kTouch"), value: fv(r.Em, 1), unit: "V",
        limit: t("kLimTouch", { v: fv(r.Etouch, 1), eq: eqTouch }), ratio: r.Em / r.Etouch,
        foot: t("kFootRatio", { a: "Em", b: "Etouch", r: fv(r.Em / r.Etouch, 2), m: pct(r.marginTouch - 1) }) }),
      kpiTile({ cls: r.stepOK ? "ok" : "bad", label: t("kStep"), value: fv(r.Es, 1), unit: "V",
        limit: t("kLimStep", { v: fv(r.Estep, 1), eq: eqStep }), ratio: r.Es / r.Estep,
        foot: t("kFootRatio", { a: "Es", b: "Estep", r: fv(r.Es / r.Estep, 2), m: pct(r.marginStep - 1) }) }),
      kpiTile({ label: t("kRg"), value: fv(r.Rg, 3), unit: "Ω", limit: t("kLimRg"),
        foot: t("kFootRg", { a: fv(r.Rg56, 3), b: fv(r.Rg55, 3) }) }),
      kpiTile({ cls: r.gprBelowTouch ? "ok" : "warn", label: t("kGPR"), value: fv(r.GPR, 1), unit: "V",
        limit: r.gprBelowTouch ? t("kGPRbelow") : t("kGPRabove"),
        foot: t("kFootGPR", { et: fv(r.Etouch, 1) }) }),
      kpiTile({ label: t("kIG"), value: fv(r.IG, 1), unit: "A",
        limit: t("kFootIG", { df: fv(r.Df, 4), sf: fv(r.Sf, 2), i: fv(r.If, 0) }),
        foot: t("kFootIG2", { ig: fv(r.Ig, 1) }) }),
      kpiTile({ cls: r.condOK ? "ok" : "bad", label: t("kCond"), value: fv(r.Asel, 1), unit: "mm²",
        limit: t("kLimCond", { v: fv(r.Amin, 2) }), ratio: r.Amin / r.Asel,
        foot: t("kFootCond", { r: fv(r.Amin / r.Asel, 2), d: fv(r.dmin, 2), i: fv(r.ampacity, 1) }) })
    ];
    el.innerHTML = tiles.join("");
  }

  /* ------------------------------- diagram ------------------------------- */
  function rodPositions(r) {
    const pts = [], n = r.nRods, Lx = r.Lx, Ly = r.Ly;
    if (n <= 0) return pts;
    if (r.placement === "perimeter") {
      const Lp = 2 * (Lx + Ly);
      for (let j = 0; j < n; j++) {
        const s = j * Lp / n;
        let p;
        if (s <= Lx) p = [s, 0];
        else if (s <= Lx + Ly) p = [Lx, s - Lx];
        else if (s <= 2 * Lx + Ly) p = [Lx - (s - Lx - Ly), Ly];
        else p = [0, Ly - (s - 2 * Lx - Ly)];
        pts.push(p);
      }
    } else {
      const cols = Math.max(1, Math.ceil(Math.sqrt(n * Lx / Ly)));
      const rows = Math.ceil(n / cols);
      for (let j = 0; j < n; j++) {
        const c = j % cols, rw = Math.floor(j / cols);
        pts.push([((c + 0.5) / cols) * Lx, ((rw + 0.5) / rows) * Ly]);
      }
    }
    return pts;
  }

  function diagramSVG(r) {
    const W = 760, H = 448;
    const padL = 78, padR = 26, padT = 66, padB = 66;
    const aw = W - padL - padR, ah = H - padT - padB;
    const sc = Math.min(aw / r.Lx, ah / r.Ly);
    const gw = r.Lx * sc, gh = r.Ly * sc;
    const x0 = padL + (aw - gw) / 2, y0 = padT + (ah - gh) / 2;
    const X = x => x0 + x * sc, Y = y => y0 + y * sc;
    const f1 = v => v.toFixed(1);
    let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(t("diagramTitle"))}">`;
    s += `<defs><marker id="ar80" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#475569"/></marker></defs>`;
    s += `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>`;
    const st = (r.Ny > 34 || r.Nx > 34) ? 0.55 : 1.1;
    for (let k = 0; k < r.Ny; k++) {
      const x = X(k * r.Lx / (r.Ny - 1));
      s += `<line x1="${f1(x)}" y1="${f1(Y(0))}" x2="${f1(x)}" y2="${f1(Y(r.Ly))}" stroke="#7d9bbd" stroke-width="${st}"/>`;
    }
    for (let k = 0; k < r.Nx; k++) {
      const y = Y(k * r.Ly / (r.Nx - 1));
      s += `<line x1="${f1(X(0))}" y1="${f1(y)}" x2="${f1(X(r.Lx))}" y2="${f1(y)}" stroke="#7d9bbd" stroke-width="${st}"/>`;
    }
    s += `<rect x="${f1(X(0))}" y="${f1(Y(0))}" width="${f1(gw)}" height="${f1(gh)}" fill="none" stroke="#0b2545" stroke-width="2.4" stroke-linejoin="round"/>`;
    if (r.nRods > 0) {
      const rr = r.nRods > 60 ? 2.3 : 3.4;
      rodPositions(r).forEach(p => {
        s += `<circle cx="${f1(X(p[0]))}" cy="${f1(Y(p[1]))}" r="${rr}" fill="#d97706" stroke="#ffffff" stroke-width="1.1"/>`;
      });
    }
    const dim = "#475569";
    const yd = y0 + gh + 24;
    s += `<line x1="${f1(X(0))}" y1="${f1(yd)}" x2="${f1(X(r.Lx))}" y2="${f1(yd)}" stroke="${dim}" stroke-width="1.1" marker-start="url(#ar80)" marker-end="url(#ar80)"/>`;
    s += `<text x="${f1((X(0) + X(r.Lx)) / 2)}" y="${f1(yd + 17)}" text-anchor="middle" font-size="12" font-weight="700" fill="${dim}">Lx = ${fv(r.Lx, 1)} m</text>`;
    const xd = x0 - 22;
    s += `<line x1="${f1(xd)}" y1="${f1(Y(0))}" x2="${f1(xd)}" y2="${f1(Y(r.Ly))}" stroke="${dim}" stroke-width="1.1" marker-start="url(#ar80)" marker-end="url(#ar80)"/>`;
    s += `<text x="${f1(xd - 9)}" y="${f1((Y(0) + Y(r.Ly)) / 2)}" text-anchor="middle" font-size="12" font-weight="700" fill="${dim}" transform="rotate(-90 ${f1(xd - 9)} ${f1((Y(0) + Y(r.Ly)) / 2)})">Ly = ${fv(r.Ly, 1)} m</text>`;
    if (r.Ny >= 2) {
      const yt = y0 - 17;
      s += `<line x1="${f1(X(0))}" y1="${f1(yt)}" x2="${f1(X(r.Dx))}" y2="${f1(yt)}" stroke="${dim}" stroke-width="1" marker-start="url(#ar80)" marker-end="url(#ar80)"/>`;
      s += `<text x="${f1((X(0) + X(r.Dx)) / 2)}" y="${f1(yt - 5)}" text-anchor="middle" font-size="11" font-weight="650" fill="${dim}">D = ${fv(r.Dx, 2)} m</text>`;
    }
    const lx0 = W - 180, ly0 = 24;
    s += `<line x1="${lx0}" y1="${ly0}" x2="${lx0 + 22}" y2="${ly0}" stroke="#0b2545" stroke-width="2"/>`;
    s += `<text x="${lx0 + 28}" y="${ly0 + 4}" font-size="11" fill="#475569">${esc(t("legendCond"))}</text>`;
    s += `<circle cx="${lx0 + 11}" cy="${ly0 + 17}" r="3.4" fill="#d97706" stroke="#ffffff" stroke-width="1.1"/>`;
    s += `<text x="${lx0 + 28}" y="${ly0 + 21}" font-size="11" fill="#475569">${esc(t("legendRod"))}</text>`;
    s += `<text x="${f1(x0)}" y="${H - 16}" font-size="11" fill="#64748b">${esc(t("diagCaption", { nx: r.Nx, ny: r.Ny, nr: r.nRods, lr: fv(r.Lr, 1), h: fv(r.h, 2), d: fv(r.dmm, 1) }))}</text>`;
    s += `</svg>`;
    return s;
  }

  function renderDiagram() {
    const el = $("#diagram");
    if (!R || R.errors.length) { el.innerHTML = `<div class="diag-note">—</div>`; return; }
    el.innerHTML = diagramSVG(R);
  }

  /* ------------------------------- checks -------------------------------- */
  function renderChecks() {
    const el = $("#checks");
    if (!R || R.errors.length) { el.innerHTML = ""; return; }
    const r = R;
    const rows = [
      { c: t("rCond"), calc: fv(r.Asel, 1) + " mm²", lim: "≥ " + fv(r.Amin, 2) + " mm²", res: r.condOK ? "ok" : "bad" },
      { c: t("rGPR"), calc: fv(r.GPR, 1) + " V", lim: "≤ " + fv(r.Etouch, 1) + " V", res: r.gprBelowTouch ? "ok" : "info" },
      { c: t("rMesh"), calc: fv(r.Em, 1) + " V", lim: "≤ " + fv(r.Etouch, 1) + " V", res: r.touchOK ? "ok" : "bad" },
      { c: t("rStep"), calc: fv(r.Es, 1) + " V", lim: "≤ " + fv(r.Estep, 1) + " V", res: r.stepOK ? "ok" : "bad" }
    ];
    const badge = (res) => res === "ok" ? `<span class="badge ok">${t("bOK")}</span>`
      : res === "bad" ? `<span class="badge bad">${t("bFAIL")}</span>`
        : `<span class="badge info">${t("bInfoGPR")}</span>`;
    el.innerHTML = `<table class="t"><thead><tr><th>${t("thCheck")}</th><th class="num">${t("thCalc")}</th><th class="num">${t("thLimit")}</th><th class="res">${t("thRes")}</th></tr></thead><tbody>` +
      rows.map(x => `<tr><td>${x.c}</td><td class="num">${x.calc}</td><td class="num">${x.lim}</td><td class="res">${badge(x.res)}</td></tr>`).join("") +
      `</tbody></table>`;
  }

  /* ------------------------------- advice -------------------------------- */
  function renderAdvice() {
    const card = $("#adviceCard"), body = $("#adviceBody");
    lastAlts = [];
    if (!R || R.errors.length || R.overall) { card.style.display = "none"; body.innerHTML = ""; return; }
    card.style.display = "";
    lastAlts = IEEE80.alternatives(state);
    let html = "";
    if (!R.condOK) html += `<div class="adv-note">${t("adviceCondFail", { d: fv(R.dmin, 2) })}</div>`;
    if (lastAlts.length) {
      html += `<div class="adv-lead">${t("adviceLead")}</div>`;
      lastAlts.forEach((a, idx) => {
        let desc = "";
        if (a.kind === "mesh") desc = t("adviceMesh", { d: fv(a.r.D, 2), nx: a.r.Nx, ny: a.r.Ny });
        else if (a.kind === "rods") desc = t("adviceRods", { nr: a.r.nRods, lr: fv(a.r.Lr, 1) });
        else desc = t("advicePlacement");
        html += `<div class="adv-item">
          <div class="adv-desc">${desc}</div>
          <button type="button" class="btn-apply" data-alt="${idx}">${t("adviceApply")}</button>
          <div class="adv-res">${t("adviceResult", { em: fv(a.r.Em, 1), et: fv(a.r.Etouch, 1), es: fv(a.r.Es, 1), est: fv(a.r.Estep, 1) })}</div>
        </div>`;
      });
    } else {
      html += `<div class="adv-lead">${t("adviceNone")}</div>`;
    }
    body.innerHTML = html;
    $$("[data-alt]", body).forEach(b => b.addEventListener("click", () => {
      const a = lastAlts[Number(b.dataset.alt)];
      if (!a) return;
      Object.assign(state, a.patch);
      currentPreset = "custom";
      syncForm(); onStateChange(false);
    }));
  }

  /* ------------------------------- notes --------------------------------- */
  function renderNotes() {
    const el = $("#notes");
    if (!R || R.errors.length) { el.innerHTML = ""; return; }
    const items = R.warnings.map(w => `<li class="note ${w.level === "warn" ? "warn" : "info"}"><span class="n-ico">${w.level === "warn" ? "!" : "i"}</span><span>${t(w.key, warnVars(w))}</span></li>`);
    items.push(`<li class="note info"><span class="n-ico">i</span><span>${t("wUniformSoil")}</span></li>`);
    el.innerHTML = `<ul class="notes">${items.join("")}</ul>`;
  }

  /* ------------------------------ factors -------------------------------- */
  function renderFactors() {
    const el = $("#factors");
    if (!R || R.errors.length) { el.innerHTML = ""; return; }
    const r = R;
    const rows = [
      [`A = L<sub>x</sub>·L<sub>y</sub>`, fv(r.A, 1) + " m²", ""],
      [`L<sub>p</sub> = 2(L<sub>x</sub>+L<sub>y</sub>)`, fv(r.Lp, 1) + " m", ""],
      [`D<sub>x</sub> = L<sub>x</sub>/(N<sub>y</sub>−1)`, fv(r.Dx, 2) + " m", ""],
      [`D<sub>y</sub> = L<sub>y</sub>/(N<sub>x</sub>−1)`, fv(r.Dy, 2) + " m", ""],
      [t("fDused"), fv(r.D, 2) + " m", "16.5"],
      [`L<sub>C</sub> = N<sub>x</sub>L<sub>x</sub> + N<sub>y</sub>L<sub>y</sub>`, fv(r.LC, 1) + " m", ""],
      [`L<sub>R</sub> = N<sub>r</sub>·L<sub>r</sub>`, fv(r.LR, 1) + " m", ""],
      [`L<sub>T</sub> = L<sub>C</sub> + L<sub>R</sub>`, fv(r.LT, 1) + " m", ""],
      [`D<sub>m</sub> = √(L<sub>x</sub>²+L<sub>y</sub>²)`, fv(r.Dm, 1) + " m", ""],
      [`C<sub>s</sub>`, fv(r.Cs, 4), "(27)"],
      [`T<sub>a</sub> = (X/R)/(2πf)`, fs(r.TaDC, 4) + " s", "15.10"],
      [`D<sub>f</sub>`, fv(r.Df, 4), "(84)"],
      [`n<sub>a</sub> = 2L<sub>C</sub>/L<sub>p</sub>`, fv(r.na, 3), "(90)"],
      [`n<sub>b</sub> = √(L<sub>p</sub>/(4√A))`, fv(r.nb, 4), "(91)"],
      [`n<sub>c</sub> · n<sub>d</sub>`, `${fv(r.nc, 0)} · ${fv(r.nd, 0)}`, "(92)(93)"],
      [`n = n<sub>a</sub>n<sub>b</sub>n<sub>c</sub>n<sub>d</sub>`, fv(r.n, 4), "(89)"],
      [`K<sub>i</sub> = ${mn(0.644)} + ${mn(0.148)}·n`, fv(r.Ki, 4), "(94)"],
      [`K<sub>ii</sub>`, fv(r.Kii, 4), r.rodsPerim ? "1" : "(87)"],
      [`K<sub>h</sub> = √(1 + h/h<sub>0</sub>)`, fv(r.Kh, 4), "(88)"],
      [`K<sub>m</sub>`, fv(r.Km, 4), "(86)"],
      [`K<sub>s</sub>`, fv(r.Ks, 4), "(99)"],
      [`L<sub>M</sub>`, fv(r.LM, 1) + " m", r.rodsPerim ? "(96)" : "(95)"],
      [`L<sub>S</sub> = ${mn(0.75)}L<sub>C</sub> + ${mn(0.85)}L<sub>R</sub>`, fv(r.LS, 1) + " m", "(98)"],
      [`I<sub>F</sub> (conductor)`, fv(r.IFc / 1000, 3) + " kA", "(48)"],
      [`R<sub>g</sub>`, fv(r.Rg, 4) + " Ω", "(57)"],
      [`GPR = I<sub>G</sub>·R<sub>g</sub>`, fv(r.GPR, 1) + " V", ""]
    ];
    el.innerHTML = `<div class="kv">` + rows.map(x =>
      `<div class="row"><span class="sym">${x[0]}${x[2] ? `<i>${x[2]}</i>` : ""}</span><span class="val">${x[1]}</span></div>`).join("") + `</div>`;
  }

  /* ------------------------------- memory -------------------------------- */
  function renderMemory() {
    const el = $("#memory");
    if (!R || R.errors.length) { el.innerHTML = ""; return; }
    const r = R;
    let cnt = 0;
    const step = (title, ref, eq, sub, res, cls) => {
      cnt++;
      return `<div class="mc-step"><div class="mc-head"><span class="mc-num">${cnt}</span><span>${title}</span>${ref ? `<span class="pill">${ref}</span>` : ""}</div>` +
        (eq ? `<div class="mc-eq">${eq}</div>` : "") + (sub ? `<div class="mc-sub">${sub}</div>` : "") +
        (res ? `<div class="mc-res ${cls || ""}">${res}</div>` : "") + `</div>`;
    };

    /* --- datos de entrada --- */
    const inpRows = [];
    const add = (k, v) => inpRows.push([k, v]);
    add("ρ", fv(r.rho, 1) + " Ω·m");
    add(t("mRhoS"), r.hasSurface ? `${fv(r.rhoS, 1)} Ω·m · h<sub>s</sub> = ${fv(r.hs, 3)} m` : t("mNoSurface"));
    add(t("mGrid"), `${fv(r.Lx, 1)} × ${fv(r.Ly, 1)} m · N<sub>x</sub>×N<sub>y</sub> = ${r.Nx}×${r.Ny}`);
    add(t("mSpacing"), `D<sub>x</sub> = ${fv(r.Dx, 2)} m · D<sub>y</sub> = ${fv(r.Dy, 2)} m`);
    add(t("mDepthD"), `h = ${fv(r.h, 2)} m · d = ${fv(r.dmm, 1)} mm`);
    add(t("mRods"), r.nRods > 0 ? `${r.nRods} × ${fv(r.Lr, 1)} m · ${t(r.rodsPerim ? "mPerim" : "mInterior")}` : t("mNoRods"));
    add(`3I<sub>0</sub> · S<sub>f</sub> · X/R`, `${fv(r.If, 0)} A · ${fv(r.Sf, 2)} · ${fv(r.XR, 2)}`);
    add(`f · t<sub>f</sub> · t<sub>s</sub> · t<sub>c</sub>`, `${fv(r.f, 0)} Hz · ${fv(r.tf, 3)} · ${fv(r.ts, 3)} · ${fv(r.tc, 3)} s`);
    add(t("mWeight"), `${r.weight} kg`);
    add(t("mMaterial"), `${t("mat_" + r.matKey)} · T<sub>m</sub> = ${fv(r.Tm, 0)} °C · T<sub>a</sub> = ${fv(r.Ta, 0)} °C`);

    /* --- B: superficie y tensiones tolerables --- */
    let B = "";
    if (!r.hasSurface) {
      B += step(t("mcCs"), eqs(27), `C<sub>s</sub> = 1`, null, `C<sub>s</sub> = 1 · ρ<sub>s</sub> = ρ = ${fv(r.rho, 1)} Ω·m`);
    } else if (r.rhoS >= r.rho) {
      B += step(t("mcCs"), eqs(27),
        `C<sub>s</sub> = 1 − ${mn(0.09)}·(1 − ρ/ρ<sub>s</sub>) / (2·h<sub>s</sub> + ${mn(0.09)})`,
        `C<sub>s</sub> = 1 − ${mn(0.09)}·(1 − ${fv(r.rho, 1)}/${fv(r.rhoS, 1)}) / (2·${fv(r.hs, 3)} + ${mn(0.09)}) = ${fv(r.Cs, 4)}`,
        `C<sub>s</sub> = ${fv(r.Cs, 4)}`);
    } else {
      B += step(t("mcCs"), "§7.4", null, null, t("wCs"));
    }
    B += step(t("mcEt"), eqs(r.weight === 50 ? 32 : 33),
      `E<sub>touch</sub> = (1000 + ${mn(1.5)}·C<sub>s</sub>·ρ<sub>s</sub>) · k / √t<sub>s</sub> &nbsp;·&nbsp; k = ${mn(r.kW)} (${r.weight} kg)`,
      `E<sub>touch</sub> = (1000 + ${mn(1.5)}·${fv(r.Cs, 4)}·${fv(r.rhoS, 1)}) · ${mn(r.kW)} / √${fv(r.ts, 2)} = ${fv(r.Etouch, 1)} V`,
      `E<sub>touch</sub> = ${fv(r.Etouch, 1)} V`);
    B += step(t("mcEs"), eqs(r.weight === 50 ? 29 : 30),
      `E<sub>step</sub> = (1000 + 6·C<sub>s</sub>·ρ<sub>s</sub>) · k / √t<sub>s</sub>`,
      `E<sub>step</sub> = (1000 + 6·${fv(r.Cs, 4)}·${fv(r.rhoS, 1)}) · ${mn(r.kW)} / √${fv(r.ts, 2)} = ${fv(r.Estep, 1)} V`,
      `E<sub>step</sub> = ${fv(r.Estep, 1)} V`);
    B += `<div class="mc-sub" style="margin-top:8px">${t("mcBothWeights", { t50: fv(r.Etouch50, 1), t70: fv(r.Etouch70, 1), s50: fv(r.Estep50, 1), s70: fv(r.Estep70, 1) })}</div>`;

    /* --- C: corriente de malla --- */
    let C = "";
    C += step(t("mcTa"), "§15.10",
      `T<sub>a</sub> = (X/R) / (2π·f)`,
      `T<sub>a</sub> = ${fv(r.XR, 2)} / (2π·${fv(r.f, 0)}) = ${fs(r.TaDC, 4)} s`,
      `T<sub>a</sub> = ${fs(r.TaDC, 4)} s`);
    {
      const use30 = r.dfRule30 && r.rule30;
      const subDf = r.XR > 0
        ? `D<sub>f</sub> = √[ 1 + (${fs(r.TaDC, 4)}/${fv(r.tf, 3)})·(1 − e<sup>−2·${fv(r.tf, 3)}/${fs(r.TaDC, 4)}</sup>) ] = ${fv(r.DfEq, 4)}`
        : `D<sub>f</sub> = 1 &nbsp;(X/R = 0)`;
      const resDf = use30 ? t("mcDf30", { tf: fv(r.tf, 3), raw: fv(r.DfEq, 4) }) : `D<sub>f</sub> = ${fv(r.Df, 4)}`;
      C += step(t("mcDf"), eqs(84),
        `D<sub>f</sub> = √[ 1 + (T<sub>a</sub>/t<sub>f</sub>)·(1 − e<sup>−2·t<sub>f</sub>/T<sub>a</sub></sup>) ]`, subDf, resDf);
    }
    C += step(t("mcIg"), eqs(69) + " · (78)",
      `I<sub>g</sub> = S<sub>f</sub>·3I<sub>0</sub> &nbsp;;&nbsp; I<sub>G</sub> = D<sub>f</sub>·I<sub>g</sub>`,
      `I<sub>g</sub> = ${fv(r.Sf, 2)}·${fv(r.If, 0)} = ${fv(r.Ig, 1)} A &nbsp;;&nbsp; I<sub>G</sub> = ${fv(r.Df, 4)}·${fv(r.Ig, 1)} = ${fv(r.IG, 1)} A`,
      `I<sub>G</sub> = ${fv(r.IG, 1)} A`);

    /* --- D: resistencia y GPR --- */
    let D = "";
    D += step(t("mcRg"), eqs(57),
      `R<sub>g</sub> = ρ·[ 1/L<sub>T</sub> + (1/√(20A))·(1 + 1/(1 + h·√(20/A))) ]`,
      `R<sub>g</sub> = ${fv(r.rho, 1)}·[ 1/${fv(r.LT, 1)} + (1/√(20·${fv(r.A, 1)}))·(1 + 1/(1 + ${fv(r.h, 2)}·√(20/${fv(r.A, 1)}))) ] = ${fv(r.Rg, 4)} Ω`,
      `R<sub>g</sub> = ${fv(r.Rg, 4)} Ω`);
    D += step(t("mcRgAlt"), eqs(56) + " · (55)",
      `ρ·√(π/A)/4 + ρ/L<sub>T</sub> = ${fv(r.Rg56, 4)} Ω &nbsp;·&nbsp; ρ·√(π/A)/4 = ${fv(r.Rg55, 4)} Ω`,
      null, `R<sub>g</sub>(57) = ${fv(r.Rg, 4)} Ω &nbsp;vs&nbsp; ${fv(r.Rg56, 4)} Ω (56) → ${t("mcConsistent")}`);
    D += step(t("mcGPR"), "—",
      `GPR = I<sub>G</sub>·R<sub>g</sub>`,
      `GPR = ${fv(r.IG, 1)}·${fv(r.Rg, 4)} = ${fv(r.GPR, 1)} V`,
      t(r.gprBelowTouch ? "mcGPRbelow" : "mcGPRabove", { gpr: fv(r.GPR, 1), et: fv(r.Etouch, 1) }), r.gprBelowTouch ? "ok" : "");

    /* --- E: factores geométricos --- */
    let E = "";
    E += step(t("mcGeom"), "16.5", null,
      `A = ${fv(r.Lx, 1)}·${fv(r.Ly, 1)} = ${fv(r.A, 1)} m² &nbsp;;&nbsp; L<sub>p</sub> = 2(${fv(r.Lx, 1)} + ${fv(r.Ly, 1)}) = ${fv(r.Lp, 1)} m` +
      `<br>D<sub>x</sub> = ${fv(r.Lx, 1)}/(${r.Ny}−1) = ${fv(r.Dx, 3)} m &nbsp;;&nbsp; D<sub>y</sub> = ${fv(r.Ly, 1)}/(${r.Nx}−1) = ${fv(r.Dy, 3)} m &nbsp;;&nbsp; D = ${fv(r.D, 3)} m` +
      `<br>L<sub>C</sub> = ${r.Nx}·${fv(r.Lx, 1)} + ${r.Ny}·${fv(r.Ly, 1)} = ${fv(r.LC, 1)} m &nbsp;;&nbsp; L<sub>R</sub> = ${r.nRods}·${fv(r.Lr, 1)} = ${fv(r.LR, 1)} m &nbsp;;&nbsp; L<sub>T</sub> = ${fv(r.LT, 1)} m` +
      `<br>D<sub>m</sub> = √(${fv(r.Lx, 1)}² + ${fv(r.Ly, 1)}²) = ${fv(r.Dm, 2)} m`, null);
    E += step(t("mcN"), eqs(89) + "–(93)",
      `n<sub>a</sub> = 2L<sub>C</sub>/L<sub>p</sub> &nbsp;;&nbsp; n<sub>b</sub> = √(L<sub>p</sub>/(4√A)) &nbsp;;&nbsp; n<sub>c</sub> = n<sub>d</sub> = 1 (malla rectangular) &nbsp;;&nbsp; n = n<sub>a</sub>·n<sub>b</sub>·n<sub>c</sub>·n<sub>d</sub>`,
      `n<sub>a</sub> = 2·${fv(r.LC, 1)}/${fv(r.Lp, 1)} = ${fv(r.na, 3)} &nbsp;;&nbsp; n<sub>b</sub> = √(${fv(r.Lp, 1)}/(4·√${fv(r.A, 1)})) = ${fv(r.nb, 4)} &nbsp;;&nbsp; n = ${fv(r.n, 4)}`,
      `n = ${fv(r.n, 4)}`);
    E += step(t("mcK"), eqs(94) + " · (88) · (87)",
      `K<sub>i</sub> = ${mn(0.644)} + ${mn(0.148)}·n &nbsp;;&nbsp; K<sub>h</sub> = √(1 + h/h<sub>0</sub>) &nbsp;;&nbsp; K<sub>ii</sub> = ${r.rodsPerim ? "1" : "1/(2n)<sup>2/n</sup>"}`,
      `K<sub>i</sub> = ${mn(0.644)} + ${mn(0.148)}·${fv(r.n, 4)} = ${fv(r.Ki, 4)} &nbsp;;&nbsp; K<sub>h</sub> = √(1 + ${fv(r.h, 2)}/1) = ${fv(r.Kh, 4)} &nbsp;;&nbsp; K<sub>ii</sub> = ${fv(r.Kii, 4)}`, null);
    E += step(t("mcKm"), eqs(86),
      `K<sub>m</sub> = (1/2π)·[ ln( D²/(16·h·d) + (D+2h)²/(8·D·d) − h/(4d) ) + (K<sub>ii</sub>/K<sub>h</sub>)·ln( 8/(π·(2n−1)) ) ]`,
      `K<sub>m</sub> = (1/2π)·[ ln(${fs(r.argKm1, 5)}) + (${fv(r.Kii, 4)}/${fv(r.Kh, 4)})·ln(${fs(r.argKm2, 4)}) ] = ${fv(r.Km, 4)}`,
      `K<sub>m</sub> = ${fv(r.Km, 4)}`);
    E += step(t("mcKs"), eqs(99),
      `K<sub>s</sub> = (1/π)·[ 1/(2h) + 1/(D+h) + (1/D)·(1 − ${mn(0.5)}<sup>n−2</sup>) ]`,
      `K<sub>s</sub> = (1/π)·[ 1/(2·${fv(r.h, 2)}) + 1/(${fv(r.D, 3)}+${fv(r.h, 2)}) + (1/${fv(r.D, 3)})·(1 − ${mn(0.5)}<sup>${fv(r.n, 3)}−2</sup>) ] = ${fv(r.Ks, 4)}`,
      `K<sub>s</sub> = ${fv(r.Ks, 4)}`);
    E += step(t("mcL"), r.rodsPerim ? eqs(96) + " · (98)" : eqs(95) + " · (98)",
      r.rodsPerim
        ? `L<sub>M</sub> = L<sub>C</sub> + [${mn(1.55)} + ${mn(1.22)}·(L<sub>r</sub>/√(L<sub>x</sub>²+L<sub>y</sub>²))]·L<sub>R</sub> &nbsp;;&nbsp; L<sub>S</sub> = ${mn(0.75)}·L<sub>C</sub> + ${mn(0.85)}·L<sub>R</sub>`
        : `L<sub>M</sub> = L<sub>C</sub> + L<sub>R</sub> &nbsp;;&nbsp; L<sub>S</sub> = ${mn(0.75)}·L<sub>C</sub> + ${mn(0.85)}·L<sub>R</sub>`,
      r.rodsPerim
        ? `L<sub>M</sub> = ${fv(r.LC, 1)} + [${mn(1.55)} + ${mn(1.22)}·(${fv(r.Lr, 1)}/${fv(r.Dm, 2)})]·${fv(r.LR, 1)} = ${fv(r.LM, 1)} m &nbsp;;&nbsp; L<sub>S</sub> = ${fv(r.LS, 1)} m`
        : `L<sub>M</sub> = ${fv(r.LC, 1)} + ${fv(r.LR, 1)} = ${fv(r.LM, 1)} m &nbsp;;&nbsp; L<sub>S</sub> = ${fv(r.LS, 1)} m`,
      `L<sub>M</sub> = ${fv(r.LM, 1)} m · L<sub>S</sub> = ${fv(r.LS, 1)} m`);

    /* --- F: tensiones resultantes --- */
    let F = "";
    F += step(t("mcEm"), eqs(85),
      `E<sub>m</sub> = ρ·K<sub>m</sub>·K<sub>i</sub>·I<sub>G</sub> / L<sub>M</sub>`,
      `E<sub>m</sub> = ${fv(r.rho, 1)}·${fv(r.Km, 4)}·${fv(r.Ki, 4)}·${fv(r.IG, 1)} / ${fv(r.LM, 1)} = ${fv(r.Em, 1)} V`,
      t(r.touchOK ? "mcEmOK" : "mcEmNO", { em: fv(r.Em, 1), et: fv(r.Etouch, 1), m: pct(r.marginTouch - 1) }), r.touchOK ? "ok" : "bad");
    F += step(t("mcEs2"), eqs(97),
      `E<sub>s</sub> = ρ·K<sub>s</sub>·K<sub>i</sub>·I<sub>G</sub> / L<sub>S</sub>`,
      `E<sub>s</sub> = ${fv(r.rho, 1)}·${fv(r.Ks, 4)}·${fv(r.Ki, 4)}·${fv(r.IG, 1)} / ${fv(r.LS, 1)} = ${fv(r.Es, 1)} V`,
      t(r.stepOK ? "mcEsOK" : "mcEsNO", { es: fv(r.Es, 1), est: fv(r.Estep, 1), m: pct(r.marginStep - 1) }), r.stepOK ? "ok" : "bad");

    /* --- G: conductor --- */
    let G = "";
    const ifTxt = r.useDfForCond ? `${fv(r.Df, 4)}·${fv(r.Icon, 0)} = ${fv(r.IFc, 0)} A` : `${fv(r.Icon, 0)} A`;
    G += step(t("mcA"), eqs(37) + " · (45)",
      `A<sub>mm²</sub> = I<sub>F</sub> / √[ (TCAP·10<sup>−4</sup>/(t<sub>c</sub>·α<sub>r</sub>·ρ<sub>r</sub>))·ln((K<sub>0</sub>+T<sub>m</sub>)/(K<sub>0</sub>+T<sub>a</sub>)) ]`,
      `I<sub>F</sub> = ${ifTxt} &nbsp;;&nbsp; A<sub>mm²</sub> = ${fv(r.IFc / 1000, 3)} / √[ (${mn(r.mat.tcap)}·10<sup>−4</sup>/(${fv(r.tc, 2)}·${mn(r.mat.ar)}·${mn(r.mat.rho)}))·ln((${fv(r.mat.K0, 0)}+${fv(r.Tm, 0)})/(${fv(r.mat.K0, 0)}+${fv(r.Ta, 0)})) ] = ${fv(r.Amin, 2)} mm²`,
      `A<sub>mín</sub> = ${fv(r.Amin, 2)} mm² → d<sub>mín</sub> = √(4·A/π) = ${fv(r.dmin, 2)} mm`);
    G += step(t("mcCondSel"), eqs(37),
      `A = π·d²/4 &nbsp;;&nbsp; I<sub>adm</sub> = A·√[ (TCAP·10<sup>−4</sup>/(t<sub>c</sub>·α<sub>r</sub>·ρ<sub>r</sub>))·ln((K<sub>0</sub>+T<sub>m</sub>)/(K<sub>0</sub>+T<sub>a</sub>)) ]`,
      `A = π·${fv(r.dmm, 1)}²/4 = ${fv(r.Asel, 1)} mm² &nbsp;;&nbsp; I<sub>adm</sub> = ${fv(r.ampacity, 2)} kA &nbsp;vs&nbsp; I<sub>F</sub> = ${fv(r.IFc / 1000, 3)} kA`,
      t(r.condOK ? "mcCondOK" : "mcCondNO", { a: fv(r.Asel, 1), amin: fv(r.Amin, 2) }), r.condOK ? "ok" : "bad");

    /* --- conclusión --- */
    cnt++;
    const H = `<div class="mc-step"><div class="mc-head"><span class="mc-num">${cnt}</span><span>${t("mcSummary")}</span></div>
      <div class="mc-res ${r.overall ? "ok" : "bad"}">${t(r.overall ? "verdictPass" : "verdictFail")}</div>
      <div class="mc-sub">${t(r.overall ? "vSubPass" : "vSubFail", { em: fv(r.Em, 1), et: fv(r.Etouch, 1), es: fv(r.Es, 1), est: fv(r.Estep, 1) })}</div></div>`;

    el.innerHTML =
      `<div class="mc-sec"><div class="mc-sect">${t("mcInputs")}</div><div class="kv kv-in">${inpRows.map(x => `<div class="row"><span class="sym">${x[0]}</span><span class="val">${x[1]}</span></div>`).join("")}</div></div>` +
      `<div class="mc-sec"><div class="mc-sect">${t("mcSurface")}</div>${B}</div>` +
      `<div class="mc-sec"><div class="mc-sect">${t("mcCurrent")}</div>${C}</div>` +
      `<div class="mc-sec"><div class="mc-sect">${t("mcRes")}</div>${D}</div>` +
      `<div class="mc-sec"><div class="mc-sect">${t("mcGeomS")}</div>${E}</div>` +
      `<div class="mc-sec"><div class="mc-sect">${t("mcVolt")}</div>${F}</div>` +
      `<div class="mc-sec"><div class="mc-sect">${t("mcCondS")}</div>${G}</div>` +
      `<div class="mc-sec">${H}</div>`;
  }

  /* ------------------------------ print head ----------------------------- */
  function fmtDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!m) return "—";
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString(LOC[lang], { year: "numeric", month: "long", day: "numeric" });
  }
  function renderPrintHead() {
    const ph = $("#printHead");
    const proj = (state.project || "").trim() || t("phNoProject");
    const des = (state.designerName || "").trim() || "—";
    const dti = (state.designerTitle || "").trim();
    const dreg = (state.designerReg || "").trim();
    ph.innerHTML = `<div class="ph-title">${t("appTitle")}</div>
      <div class="ph-sub">${t("appSub")}</div>
      <div class="ph-meta">
        <span><b>${t("fProjName")}:</b> ${esc(proj)}</span>
        <span><b>${t("gDesigner")}:</b> ${esc(des)}${dti ? " · " + esc(dti) : ""}</span>
        ${dreg ? `<span><b>${t("fDesignerReg")}:</b> ${esc(dreg)}</span>` : ""}
        <span><b>${t("fDateLabel")}:</b> ${esc(fmtDate(state.date))}</span>
        <span><b>IEEE Std 80-2013</b></span>
      </div>`;
  }

  /* --------------------- responsable del informe / firma ------------------ */
  function renderSignCard() {
    const who = $("#signWho"), img = $("#signImg"), cap = $("#signCap");
    if (!who) return;
    const name = (state.designerName || "").trim();
    const title = (state.designerTitle || "").trim();
    const reg = (state.designerReg || "").trim();
    who.innerHTML = `<div class="sw-role">${t("signRole")}</div>
      <div class="sw-name">${esc(name || "—")}</div>
      ${title ? `<div class="sw-title">${esc(title)}</div>` : ""}
      ${reg ? `<div class="sw-reg"><b>${t("signRegLabel")}</b> ${esc(reg)}</div>` : ""}
      <div class="sw-date">${t("signDate", { d: fmtDate(state.date) })}</div>`;
    img.innerHTML = state.signature ? `<img src="${state.signature}" alt="${esc(t("fSignature"))}">` : "";
    cap.textContent = t("signCap");
  }

  function initSignature() {
    const cv = $("#sigPad");
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext("2d");
    const wrap = $("#sigWrap"), fileInput = $("#sigFile"), fileBtn = $("#sigFileBtn"), msg = $("#sigMsg");
    let drawing = false, moved = false, msgTimer = null;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) }; };
    const clear = () => ctx.clearRect(0, 0, cv.width, cv.height);
    const showMsg = (txt) => {
      if (!msg) return;
      msg.textContent = txt || "";
      if (msgTimer) clearTimeout(msgTimer);
      if (txt) msgTimer = setTimeout(() => { msg.textContent = ""; }, 6000);
    };
    const setSignature = (dataUrl) => {
      state.signature = dataUrl || "";
      sigLoaded = state.signature;
      sigLoad();
      save();
      render();
    };
    sigLoad = function () {
      clear();
      cv.classList.toggle("has", !!state.signature);
      if (!state.signature) return;
      const im = new Image();
      im.onload = () => { clear(); ctx.drawImage(im, 0, 0, cv.width, cv.height); };
      im.src = state.signature;
    };

    /* --- firma desde un archivo de imagen: botón, pegar (Ctrl+V) o arrastrar --- */
    function imageToSignature(src) {
      const im = new Image();
      im.onload = () => {
        try {
          const W0 = im.naturalWidth || im.width, H0 = im.naturalHeight || im.height;
          const sc = Math.min(1, 1200 / Math.max(W0, H0));
          const tw = Math.max(1, Math.round(W0 * sc)), th = Math.max(1, Math.round(H0 * sc));
          const tmp = document.createElement("canvas");
          tmp.width = tw; tmp.height = th;
          const tc = tmp.getContext("2d");
          tc.drawImage(im, 0, 0, tw, th);
          /* recorte automático de márgenes casi blancos */
          let x0 = 0, y0 = 0, x1 = tw, y1 = th;
          try {
            const d = tc.getImageData(0, 0, tw, th).data;
            let minX = tw, minY = th, maxX = -1, maxY = -1;
            for (let y = 0; y < th; y++) {
              for (let x = 0; x < tw; x++) {
                const i = (y * tw + x) * 4;
                const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
                if (d[i + 3] > 40 && lum < 225) {
                  if (x < minX) minX = x; if (x > maxX) maxX = x;
                  if (y < minY) minY = y; if (y > maxY) maxY = y;
                }
              }
            }
            if (maxX >= minX && maxY >= minY) {
              const bw = maxX - minX + 1, bh = maxY - minY + 1;
              if (bw * bh < tw * th * 0.97) {
                const pad = Math.round(Math.max(3, 0.05 * Math.max(bw, bh)));
                x0 = Math.max(0, minX - pad); y0 = Math.max(0, minY - pad);
                x1 = Math.min(tw, maxX + 1 + pad); y1 = Math.min(th, maxY + 1 + pad);
              }
            }
          } catch (_) {}
          const sw = x1 - x0, sh = y1 - y0;
          const k = Math.min((cv.width - 14) / sw, (cv.height - 12) / sh);
          const dw = Math.max(1, sw * k), dh = Math.max(1, sh * k);
          clear();
          ctx.drawImage(tmp, x0, y0, sw, sh, (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh);
          setSignature(cv.toDataURL("image/png"));
          showMsg("");
        } catch (err) { showMsg(t("sigFileErr")); }
      };
      im.onerror = () => showMsg(t("sigFileErr"));
      im.src = src;
    }
    function fileToSignature(file) {
      if (!file) return;
      if (!/^image\//.test(file.type || "")) { showMsg(t("sigFileErr")); return; }
      const fr = new FileReader();
      fr.onload = () => imageToSignature(String(fr.result));
      fr.onerror = () => showMsg(t("sigFileErr"));
      fr.readAsDataURL(file);
    }
    if (fileBtn && fileInput) {
      fileBtn.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", () => {
        const f = fileInput.files && fileInput.files[0];
        fileInput.value = "";
        if (f) fileToSignature(f);
      });
    }
    if (wrap) {
      wrap.addEventListener("dragover", (e) => { e.preventDefault(); wrap.classList.add("drag"); });
      wrap.addEventListener("dragleave", () => wrap.classList.remove("drag"));
      wrap.addEventListener("drop", (e) => {
        e.preventDefault(); wrap.classList.remove("drag");
        const dt = e.dataTransfer;
        const f = dt && dt.files && dt.files[0];
        if (f) fileToSignature(f);
      });
    }
    window.addEventListener("paste", (e) => {
      const cd = e.clipboardData; if (!cd) return;
      let file = null;
      if (cd.files && cd.files.length) file = cd.files[0];
      if (!file && cd.items) {
        for (let i = 0; i < cd.items.length; i++) {
          const it = cd.items[i];
          if (it.kind === "file" && /^image\//.test(it.type || "")) { file = it.getAsFile(); break; }
        }
      }
      if (!file || !/^image\//.test(file.type || "")) return;
      const tgt = e.target;
      const inField = tgt && (tgt.tagName === "INPUT" || tgt.tagName === "TEXTAREA");
      const types = cd.types ? Array.from(cd.types) : [];
      if (inField && types.indexOf("text/plain") >= 0) return;   /* pegar texto normal en un campo */
      e.preventDefault();
      fileToSignature(file);
    });

    /* --- firma dibujada a mano --- */
    cv.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      drawing = true; moved = false;
      const p = pos(e);
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#0b2545"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 0.01, p.y + 0.01); ctx.stroke();
    });
    cv.addEventListener("pointermove", (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.lineTo(p.x, p.y); ctx.stroke();
      moved = true;
    });
    const end = () => {
      if (!drawing) return;
      drawing = false;
      if (moved) {
        state.signature = cv.toDataURL("image/png");
        sigLoaded = state.signature;
        cv.classList.add("has");
        save(); render();
      }
    };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", end);
    $("#sigClear").addEventListener("click", () => { showMsg(""); setSignature(""); });
    sigLoaded = state.signature || "";
    sigLoad();
  }

  /* --------------------------- nombre del archivo ------------------------- */
  function reportFileName() {
    const proj = (state.project || "").trim();
    const base = "Informe malla " + (proj ? "- " + proj : "- IEEE 80");
    const safe = base.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.test(String(state.date || "")) ? state.date : isoToday();
    return safe + " (" + d + ")";
  }

  /* ------------------------------- wenner -------------------------------- */
  function initWenner() {
    const a = $("#wenA"), rr = $("#wenR"), out = $("#wenOut"), btn = $("#wenApply");
    updateWenner = function () {
      const av = parseFloat(a.value), rv = parseFloat(rr.value);
      const rho = (Number.isFinite(av) && Number.isFinite(rv) && av > 0 && rv > 0) ? 2 * Math.PI * av * rv : NaN;
      out.textContent = Number.isFinite(rho) ? t("wennerOut", { v: fv(rho, 1) }) : "—";
      btn.disabled = !Number.isFinite(rho);
      btn.dataset.rho = Number.isFinite(rho) ? rho.toFixed(2) : "";
    };
    a.addEventListener("input", updateWenner);
    rr.addEventListener("input", updateWenner);
    btn.addEventListener("click", () => {
      const v = parseFloat(btn.dataset.rho);
      if (!(v > 0)) return;
      state.rho = String(Math.round(v * 10) / 10);
      currentPreset = "custom";
      syncForm(); onStateChange(false);
    });
  }

  /* ------------------------------ arranque ------------------------------- */
  function init() {
    restore();
    applyI18n();
    bindInputs();
    initWenner();
    updateWenner();
    initSignature();

    $("#langEs").addEventListener("click", () => { if (lang !== "es") { lang = "es"; applyI18n(); save(); render(); } });
    $("#langEn").addEventListener("click", () => { if (lang !== "en") { lang = "en"; applyI18n(); save(); render(); } });

    $("#presetSelect").addEventListener("change", (e) => {
      const k = e.target.value;
      if (k === "custom") { currentPreset = "custom"; updatePresetSelect(); save(); return; }
      const p = PRESETS[k];
      if (!p) return;
      Object.keys(p).forEach(key => { state[key] = p[key]; });
      currentPreset = k;
      syncForm(); save(); render();
    });

    $("#btnReset").addEventListener("click", () => {
      const keep = { project: state.project, date: state.date, designerName: state.designerName, designerTitle: state.designerTitle, designerReg: state.designerReg, signature: state.signature };
      state = clone(DEFAULTS);
      Object.keys(keep).forEach(k => { state[k] = keep[k]; if (k === "date") state[k] = keep[k] || isoToday(); });
      currentPreset = "B2";
      syncForm(); save(); render();
    });

    $("#btnPrint").addEventListener("click", () => window.print());
    window.addEventListener("beforeprint", () => {
      const f = $("#facDetails"), m = $("#memDetails");
      if (f) f.open = true;
      if (m) m.open = true;
      titleBeforePrint = document.title;
      document.title = reportFileName();
    });
    window.addEventListener("afterprint", () => {
      if (titleBeforePrint !== null) { document.title = titleBeforePrint; titleBeforePrint = null; }
    });

    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
